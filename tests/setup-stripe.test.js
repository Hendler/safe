import {test} from 'node:test'
import assert from 'node:assert/strict'
import {setup} from '../scripts/setup-stripe.js'

// Match the CLI boundary without invoking Stripe or reading account credentials.
function account(live = false) {
  const prices = [], links = [], writes = []
  function run(args) {
    const [resource, action] = args
    assert.equal(args.includes('--live'), live)
    if (action === 'list') {
      if (resource === 'prices') return {data:prices}
      assert.equal(resource, 'payment_links')
      assert.ok(args.includes('--expand=data.line_items'))
      if (links.length && !args.includes('--starting-after=older')) {
        return {data:[{id:'older',metadata:{}}],has_more:true}
      }
      return {data:links}
    }
    assert.equal(action, 'create')
    assert.ok(args.some(a => a.startsWith('--idempotency=')))
    const data = Object.fromEntries(args.flatMap((a,i) => args[i-1] === '-d' ? [a.split('=')] : []))
    writes.push({resource,data})
    if (resource === 'prices') {
      const price = {
        id:'price_' + prices.length, active:true, livemode:live, type:'one_time',
        currency:data.currency, lookup_key:data.lookup_key, unit_amount:Number(data.unit_amount),
        custom_unit_amount:data['custom_unit_amount[enabled]'] === 'true' ? {
          minimum:Number(data['custom_unit_amount[minimum]']), preset:Number(data['custom_unit_amount[preset]']),
        } : null,
      }
      prices.push(price)
      return price
    }
    assert.equal(resource, 'payment_links')
    const fields = [0,1].map(i=>({
      key:data['custom_fields['+i+'][key]'],type:data['custom_fields['+i+'][type]'],
      optional:data['custom_fields['+i+'][optional]']==='true',
      dropdown:{options:[0,1].map(j=>({value:data['custom_fields['+i+'][dropdown][options]['+j+'][value]']}))},
    })).filter(f=>f.key)
    const link = {
      active:true,livemode:live,metadata:{safe_support:data['metadata[safe_support]']},custom_fields:fields,
      url:'https://buy.stripe.com/'+(live?'':'test_')+'fixture'+links.length,
      line_items:{data:[{price:{id:data['line_items[0][price]']},quantity:Number(data['line_items[0][quantity]'])}]},
    }
    links.push(link)
    return link
  }
  return {run,prices,links,writes}
}

test('no flag only describes the plan and ambiguous flags fail before any CLI call', () => {
  const never = () => assert.fail('unexpected CLI request')
  assert.equal(setup([],never).mode,'dry-run')
  for (const args of [['--test','--live'],['--liv'],['live']]) assert.throws(()=>setup(args,never), /Choose either/)
})

test('one-time tips and sponsorships return only public links, with consent and a request on the $50+ link', () => {
  for (const live of [false,true]) {
    const {run,prices,links,writes} = account(live)
    const args = [live?'--live':'--test']
    const urls = setup(args,run)
    assert.deepEqual(Object.keys(urls),['5','10','20','50'])
    assert.deepEqual(Object.values(urls),links.map(link=>link.url))
    assert.deepEqual(prices.slice(0,3).map(p=>p.unit_amount),[500,1000,2000])
    assert.deepEqual(prices[3].custom_unit_amount,{minimum:5000,preset:5000})
    assert.equal(writes.length,8)
    assert.ok(writes.every(w=>!Object.keys(w.data).some(key=>key.startsWith('recurring'))))
    assert.ok(links.slice(0,3).every(link=>!link.custom_fields.length))
    const sponsor = writes.at(-1).data
    assert.equal(sponsor['custom_fields[0][dropdown][options][0][value]'],'anonymous')
    assert.equal(sponsor['custom_fields[0][dropdown][options][1][value]'],'contact')
    assert.match(sponsor['custom_fields[1][label][custom]'],/no personal details/)
    assert.match(sponsor['custom_text[submit][message]'],/leave out children’s information/)
    assert.deepEqual(setup(args,run),urls)
    assert.equal(writes.length,8)
  }
})

test('a partial setup resumes, while disabled and mismatched links or prices stop setup', () => {
  const {run,prices,links,writes} = account()
  const args = ['--test']
  assert.throws(()=>setup(args,cmd=>{
    if (writes.length === 3) throw Error('interrupted')
    return run(cmd)
  }),/interrupted/)
  setup(args,run)
  assert.equal(writes.length,8)
  links[0].active = false
  assert.throws(()=>setup(args,run),/payment link for \$5/)
  links[0].active = true
  links[0].line_items.data[0].adjustable_quantity={enabled:true}
  assert.throws(()=>setup(args,run),/payment link for \$5/)
  links[0].line_items.data[0].adjustable_quantity=null
  links[3].custom_fields[0].dropdown.options.pop()
  assert.throws(()=>setup(args,run),/payment link for \$50/)
  links[2].line_items.data[0].price.id = prices[0].id
  assert.throws(()=>setup(args,run),/unrecognized payment link/)
  links[2].line_items.data[0].price.id = prices[2].id
  prices[1].type = 'recurring'
  assert.throws(()=>setup(args,run),/price for \$10/)
  assert.equal(writes.length,8)
})
