import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stripeTags} from '../scripts/stripe-links.js'

const amounts = ['5','10','20','50']
const links = Object.fromEntries(amounts.map(a=>[a,'https://buy.stripe.com/fixture'+a]))

test('no Stripe data is emitted by default and test links stay out of production', () => {
  assert.deepEqual(stripeTags(),[])
  assert.deepEqual(stripeTags('  '),[])
  const raw=JSON.stringify(links), sandbox=raw.replaceAll('/fixture','/test_fixture')
  assert.deepEqual(stripeTags(raw).map(t=>t.attrs),amounts.map(k=>({
    name:'safe-stripe-'+k,content:links[k],
  })))
  assert.throws(()=>stripeTags(sandbox))
  assert.throws(()=>stripeTags(raw,true))
  assert.equal(stripeTags(sandbox,true).length,4)
})

test('a partial or unsafe Stripe configuration fails closed without printing it', () => {
  const bad=[
    'sk_live_private','https://buy.stripe.com.evil.example/a','https://buy.stripe.com@example.com/abc',
    'https://buy.stripe.com/test_a','http://buy.stripe.com/foo',links[10],links[5]+'?foo=bar',
    links[5]+'"><script>',null,{},[links[5]],undefined,
  ]
  for(const value of bad)assert.throws(()=>stripeTags(JSON.stringify({...links,5:value})),/SAFE_STRIPE_LINKS/)
  for(const raw of ['sk_live_private','null',JSON.stringify({...links,secret:'sk_live_private'})]){
    assert.throws(()=>stripeTags(raw),err=>!err.message.includes('sk_live_private'))
  }
})
