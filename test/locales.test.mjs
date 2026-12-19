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
    assert.equal(page.presentationVersion,3)
    assert.equal(page.translations,undefined)
    assert.match(page.title,/^@l10n:/)
    for(const [,key] of JSON.stringify(page).matchAll(/"@l10n:([^"]+)"/g)){
      assert.ok(en[key] && zh[key], key)
    }
  }
})
