import {tools} from '../app/tools.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
test('42 distinct tool addresses',()=>assert.equal(new Set(tools.map(t=>t.slug)).size,42))
for(const t of tools) test(t.name,()=>{
  assert.equal(t.run(t.example),t.expected)
  assert.throws(()=>t.run('   '))
})
for(const [slug,input] of [['days','2025-02-29 2025-03-01'],['contrast','#ZZZ #FFF'],['discount','12 110'],['split','0 0'],['pretty','{'],['shift','24:10 25:00'],['columns','20 5 6'],['weighted','90 -1']]) test('Reject invalid '+slug,()=>assert.throws(()=>tools.find(t=>t.slug===slug).run(input)))

