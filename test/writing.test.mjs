import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import manifest from '../component/component.json' with {type:'json'}
import sample from './fixtures/edit.json' with {type:'json'}

test('The writing entry includes missing-input handling and a preservation rule', () => {
  const entry = manifest.skills.find(s => s.id === 'example')
  const body = readFileSync(new URL('../component/'+entry.entry,import.meta.url),'utf8')
  assert.match(body,/missing, ask/)
  assert.match(body,/names and numbers intact/)
  for (const fact of sample.keep) {
    assert.ok(sample.input.includes(fact))
    assert.ok(sample.example.includes(fact))
  }
})
