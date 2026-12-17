import test from 'node:test'
import assert from 'node:assert/strict'
import data from './service-usage.json' with {type:'json'}
import {clean,meanP95} from './usage.js'

test('normalizes payments, removes duplicate and orders dates',()=>{
  const rows = clean(data)
  assert.equal(rows.length,data.length-1)
  assert.deepEqual(rows.map(r=>r.date),rows.map(r=>r.date).sort())
  const payments = rows.filter(r=>r.service==='payments-api')
  for(const day of ['12','19'])
    assert.equal(payments.filter(r=>r.date==='2026-10-'+day).length,day==='12'?1:2)
})

test('corrects the cost sign and excludes missing latency from averages',()=>{
  const rows = clean(data)
  assert.equal(rows.find(r=>r.service==='search' && r.date==='2026-10-09').cost_usd,130.28)
  const missing = rows.filter(r=>r.p95_ms===null)
  assert.equal(missing.length,2)
  assert.equal(meanP95(missing),null)
  assert.equal(meanP95([...missing,{p95_ms:100}]),100)
})
