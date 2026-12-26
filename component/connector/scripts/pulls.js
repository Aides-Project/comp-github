// Pull only the pages needed by this view. Ignore duplicate PRs if the remote
// collection changed between requests. Never follow a URL returned by a row.
function main(input, sdk) {
  const {resource, state, limit} = input
  if (typeof resource !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}\/(?!\.{1,2}$)[A-Za-z0-9_.-]{1,100}$/.test(resource) ||
      state !== 'open' || !Number.isInteger(limit) || limit < 1 || limit > 30) {
    throw new Error('Invalid pull request options')
  }
  const items = [], seen = new Set()
  let clipped = false
  const per_page = Math.min(10, limit)
  for (let page = 1; page <= 8; page++) {
    const response = sdk.operations.read('pull-page', {resource, state, page, per_page})
    const rows = response.items
    if (!Array.isArray(rows) || rows.length > per_page) throw new Error('Invalid page')
    for (const row of rows) {
      const number = row.number, sha = row.head?.sha
      if (!Number.isSafeInteger(number) || number < 1 || typeof row.title !== 'string' ||
          typeof sha !== 'string' || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(sha)) {
        throw new Error('Invalid pull request')
      }
      if (row.state !== state || seen.has(number)) continue
      seen.add(number)
      const head = row.head.repo?.id, base = row.base?.repo?.id
      const headSource = Number.isSafeInteger(head) && Number.isSafeInteger(base) && head > 0 && base > 0
        ? head === base ? 'same' : 'fork'
        : 'unknown'
      if (row.title.length > 256) clipped = true
      const title = row.title.slice(0,256).replace(/[\ud800-\udbff]$/, '')
      items.push({id:resource+"#"+number, repository:resource, number, title, author:row.user?.login || 'unknown',
                  sha, headSource, state, updated:row.updated_at})
      if (items.length === limit) return {items, pages:page, partial:clipped || rows.length === per_page || row !== rows[rows.length-1]}
    }
    if (rows.length < per_page) return {items, pages:page, partial:clipped}
  }
  return {items, pages:8, partial:true}
}
