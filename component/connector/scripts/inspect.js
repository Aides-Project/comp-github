// The user selects a concrete pull request. Pass its number and head unchanged
// to the two independently authorized reads. Returned text is display data only.
function main({resource, number, sha}, sdk) {
  if (!resource || !Number.isSafeInteger(number) || number < 1 ||
      typeof sha !== 'string' || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(sha)) {
    throw new Error('Choose a valid pull request')
  }
  const checks = sdk.operations.read('checks', {resource, sha}).data
  if (!Array.isArray(checks.check_runs)) throw new Error('Invalid checks')
  const items = checks.check_runs.map(run => ({
    kind:'Check', name:run.name, detail:run.conclusion || run.status
  }))
  let incomplete = checks.check_runs.length < checks.total_count
  for (let page = 1; page <= 5; page++) {
    const batch = sdk.operations.read('comments', {resource, number, page, per_page:20}).items
    if (!Array.isArray(batch) || batch.length > 20) throw new Error('Invalid comments')
    for (const comment of batch) {
      if (typeof comment.body !== 'string') throw new Error('Invalid comment')
      if (comment.body.length > 1600) incomplete = true
      items.push({kind:'Comment', name:comment.user?.login || 'unknown', detail:comment.body.slice(0,1600)})
    }
    if (batch.length < 20) return {items, partial:incomplete}
  }
  return {items, partial:true}
}
