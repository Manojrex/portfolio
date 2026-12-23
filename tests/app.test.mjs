import {parseCSV,makeCSV,summarize,sampleCSV} from '../app/sales.ts'
import {samples,priority,updateSchema} from '../app/model.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
test('import 108 orders, round-trip works',()=>{
 const a=parseCSV(sampleCSV);assert.equal(a.length,108);assert.deepEqual(parseCSV(makeCSV(a)),a)
 assert.equal(summarize(a).months.length,12)
})
test('quoted commas, cents and averaging',()=>{
 const a=parseCSV('id,date,category,amount\n1,2026-07-01,"A, B",0.10\n2,2026-07-02,C,0.20')
 assert.equal(a[0].category,'A, B');assert.equal(summarize(a).total,30);assert.equal(summarize(a).avg,15)
})
test('invalid dates and repeated IDs are rejected',()=>{
 const r='id,date,category,amount\n1,2026-02-22,A,100'
 assert.throws(()=>parseCSV(r.replace('-22','-30')));assert.throws(()=>parseCSV(r+'\n1,2026-03-04,A,200'))
})
test('highest impact and urgency outrank minor issues',()=>{assert.equal(priority(2,2),'P1');assert.equal(priority(0,0),'P4')})
for(const app of ['triage','pipeline'])test(app+' rejects duplicate IDs and invalid stages',()=>{
 const entries=samples(app),data={app,entries,revision:0};assert.ok(updateSchema.safeParse(data).success)
 assert.ok(!updateSchema.safeParse({...data,entries:[...entries,entries[0]]}).success)
 entries[0].stage='broken';assert.ok(!updateSchema.safeParse(data).success)
})
