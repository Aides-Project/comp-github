// Read only the selected repository. A fork head never grants access to
// another repository. Only the broker can decide whether to dispatch a read.
function main({resource, number, sha, headSource = 'unknown'}, sdk) {
  if (typeof resource !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}\/(?!\.{1,2}$)[A-Za-z0-9_.-]{1,100}$/.test(resource) ||
      !Number.isSafeInteger(number) || number < 1 ||
      typeof sha !== 'string' || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(sha) ||
      !['same', 'fork', 'unknown'].includes(headSource)) {
    throw new Error('Choose a valid pull request')
  }

  const checks = {rows:[], seen:new Set(), pages:0, bytesLeft:240*1024}
  const comments = {rows:[], seen:new Set(), pages:0, bytesLeft:720*1024}
  // Never return an exception message, URL or response body as a status.
  // Revocation and invalid requests terminate the invocation at the broker.
  function read(section, operation, args) {
    try {
      return sdk.operations.read(operation, args)
    } catch (error) {
      const code = error?.code
      section.status = ['denied','expired','missing','limit','unavailable'].includes(code) ||
        (operation === 'checks' && code === 'patChecks') ? code : 'failed'
    }
  }

  function add(section, item, kind, name, detail) {
    if (typeof name !== 'string' || typeof detail !== 'string') {
      section.status = 'failed'
      return
    }
    if (Number.isSafeInteger(item.id)) {
      if (section.seen.has(item.id)) {
        section.partial = true
        return
      }
      section.seen.add(item.id)
    }
    if (detail.length > 1600 || name.length > 256) section.partial = true
    // Avoid cutting a surrogate pair at the boundary of a displayed value.
    const clip = (text, size) => text.slice(0,size).replace(/[\ud800-\udbff]$/, '')
    const row = {kind, name:clip(name,256), detail:clip(detail,1600)}
    // The runner and host each cap one JSON frame at 1 MiB. Bound both
    // sections separately, including escaped controls and Foundation's
    // escaped slashes, so one section can never crowd out the other.
    const encoded = JSON.stringify(row)
    for (let i = 0; i < encoded.length; i++) {
      const c = encoded.charCodeAt(i)
      section.bytesLeft -= c === 47 ? 2 : c < 128 ? 1 : c < 2048 ? 2 : 3
    }
    if (section.bytesLeft < 0) {
      section.status = 'partial'
      return
    }
    section.rows.push(row)
  }

  function checkPage(page) {
    const data = read(checks, 'checks', {resource, sha, page, per_page:10})?.data
    if (checks.status) return
    if (!Array.isArray(data?.check_runs) || data.check_runs.length > 10 ||
        !Number.isSafeInteger(data.total_count) || data.total_count < data.check_runs.length) {
      checks.status = 'failed'
      return
    }
    if (checks.pages && checks.total !== data.total_count) checks.partial = true
    checks.total = data.total_count
    for (const run of data.check_runs) {
      if (run?.head_sha != null && run.head_sha !== sha) {
        checks.status = 'failed'
        return
      }
      add(checks, run, 'Check', run?.name, run?.conclusion || run?.status)
      if (checks.status) return
    }
    checks.pages++
    if (data.check_runs.length < 10 || page === 3 || checks.rows.length >= checks.total) {
      if (checks.partial || checks.rows.length !== checks.total) checks.status = 'partial'
      else if (checks.total === 0) checks.status = headSource === 'fork' ? 'forkEmpty' : 'empty'
      else checks.status = 'ok'
    }
  }

  function commentPage(page) {
    const batch = read(comments, 'comments', {resource, number, page, per_page:20})?.items
    if (comments.status) return
    if (!Array.isArray(batch) || batch.length > 20) {
      comments.status = 'failed'
      return
    }
    for (const comment of batch) {
      add(comments, comment, 'Comment', comment?.user?.login || 'unknown', comment?.body)
      if (comments.status) return
    }
    comments.pages++
    if (batch.length < 20) {
      comments.status = comments.partial ? 'partial' : comments.rows.length ? 'ok' : 'empty'
    } else if (page === 5) comments.status = 'partial'
  }

  // Get both first pages before either continuation. At most eight reads.
  for (let page = 1; page <= 5; page++) {
    if (!checks.status) checkPage(page)
    if (!comments.status) commentPage(page)
  }
  const items = []
  let partial = false
  for (const [kind, section] of [['Checks',checks],['Comments',comments]]) {
    if (section.status !== 'ok') items.push({kind, name:'', detail:section.status})
    if (!['ok','empty','forkEmpty'].includes(section.status)) partial = true
    items.push(...section.rows)
  }
  // The View keeps the mixed result. Chat gets a separate, closed list
  // built only from validated check rows, never discussion or raw errors.
  const outcomes = new Set(['success','failure','skipped','neutral','action_required','cancelled',
    'timed_out','stale','startup_failure','queued','in_progress','requested','waiting','pending','completed'])
  const runs = checks.rows.map(({name, detail}) => ({
    checkName:name, outcome:outcomes.has(detail) ? detail : 'unknown'
  }))
  return {repository:resource, number, sha, runs,
          items, partial, checksStatus:checks.status, commentsStatus:comments.status,
          checksPages:checks.pages, commentsPages:comments.pages}
}
