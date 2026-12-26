import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const load = name => JSON.parse(readFileSync(new URL('../component/'+name,import.meta.url),'utf8'))
test('English and Simplified Chinese cover every page and widget',()=>{
  const manifest=load('component.json')
  const en=load('locales/en.json'), zh=load('locales/zh-Hans.json')
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort())
  for(const entry of [...manifest.views,...manifest.widgets??[]]){
    const page=load(entry.entry)
    assert.equal(page.presentationVersion,4)
    assert.equal(page.translations,undefined)
    assert.match(page.title,/^@l10n:/)
    for(const [,key] of JSON.stringify(page).matchAll(/"@l10n:([^"]+)"/g)){
      assert.ok(en[key] && zh[key], key)
    }
  }
})

test('the two dictionaries cover the host-rendered status vocabulary',()=>{
  const inspect = load('connector/repository.json').operations.find(op=>op.id==='inspect')
  const fields = inspect.output.properties
  for(const language of ['en','zh-Hans']) {
    const messages=load('locales/'+language+'.json')
    for (const kind of ['Check','Comment','Checks','Comments']) assert.ok(messages['ui.kind.'+kind])
    for (const code of [...fields.checksStatus.enum,...fields.commentsStatus.enum,'listPartial']) {
      if(code!=='ok') assert.ok(messages['ui.status.'+code],language+' '+code)
    }
    assert.match(messages['ui.status.patChecks'],/GitHub App/)
  }
})

test('Chat covers the target, check results and unknown private checks in both languages',()=>{
  const page=load('views/pulls.json')
  const inspect=load('connector/repository.json').operations.find(op=>op.id==='inspect').output.properties
  for(const language of ['en','zh-Hans']) {
    const labels=load('locales/'+language+'.json')
    assert.ok(labels['connector.repository.name'] && labels[page.emptyState.slice(6)])
    for(const path of page.chat.flatMap(card=>card.fields)) {
      const leaf=path.split('.').at(-1)
      const column=path.startsWith('items.') && page.layout[1].columns[leaf]
      assert.ok(labels[column ? column.label.slice(6) : 'field.'+leaf],path)
    }
    for(const status of inspect.checksStatus.enum) assert.ok(labels['ui.checksStatus.'+status])
    for(const outcome of inspect.runs.items.properties.outcome.enum) assert.ok(labels['ui.outcome.'+outcome])
    for(const status of ['patChecks','denied','expired','missing','failed','limit','unavailable'])
      assert.match(labels['ui.checksStatus.'+status],language==='en'?/Unknown/:/未知/)
  }
})
