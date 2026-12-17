// Maintainer tool only. The static site receives public Payment Link URLs.
import {spawnSync} from 'node:child_process'

const amounts = [5, 10, 20, 50]
const key = amount => 'safe_umpire_usd_v1_' + amount
const sponsorFields = {
  'custom_fields[0][key]': 'recognition',
  'custom_fields[0][type]': 'dropdown',
  'custom_fields[0][label][type]': 'custom',
  'custom_fields[0][label][custom]': 'Public sponsor credit',
  'custom_fields[0][optional]': true,
  'custom_fields[0][dropdown][options][0][label]': 'Stay anonymous',
  'custom_fields[0][dropdown][options][0][value]': 'anonymous',
  'custom_fields[0][dropdown][options][1][label]': 'Contact me to confirm my public name',
  'custom_fields[0][dropdown][options][1][value]': 'contact',
  'custom_fields[1][key]': 'feature',
  'custom_fields[1][type]': 'text',
  'custom_fields[1][optional]': true,
  'custom_fields[1][label][type]': 'custom',
  'custom_fields[1][label][custom]': 'One feature idea for review (no personal details)',
  'custom_text[submit][message]': 'One-time sponsorship. Please leave out children’s information. We publish names only after confirmation. We review requests but cannot guarantee delivery.',
}

function priceData(amount) {
  const sponsor = amount === 50
  return {
    currency:'usd', lookup_key:key(amount),
    'product_data[name]':sponsor ? 'SAFE umpire practice sponsorship' : 'Tip for SAFE umpire practice',
    ...(sponsor ? {
      'custom_unit_amount[enabled]':true,
      'custom_unit_amount[minimum]':5000,
      'custom_unit_amount[preset]':5000,
    } : {unit_amount:amount * 100}),
  }
}

function stripe(args) {
  // An environment key can override the CLI's selected account and mode.
  if ('STRIPE_API_KEY' in process.env) throw Error('Unset STRIPE_API_KEY and select the receiving account with stripe login.')
  const {status,stdout} = spawnSync('stripe', args, {
    encoding:'utf8', stdio:['ignore','pipe','pipe'], maxBuffer:8 * 1024 * 1024, timeout:45000,
  })
  let result
  try { result = JSON.parse(stdout) } catch { /* Avoid echoing credentials or account output. */ }
  if (status !== 0 || !result || result.error) {
    throw Error('Stripe CLI failed during ' + args.slice(0,2).join(' ') + '. Check stripe whoami, permissions and the Stripe request log.')
  }
  return result
}

function sponsorOptions(fields) {
  const credit = fields.find(f => f.key === 'recognition' && f.type === 'dropdown' && f.optional)
  const choices = credit?.dropdown?.options.map(o => o.value)
  return choices?.includes('anonymous') && choices.includes('contact') &&
    fields.some(f => f.key === 'feature' && f.type === 'text' && f.optional)
}

export function setup(args, run = stripe) {
  if (!args.length) return {
    mode:'dry-run',
    plan:'One-time USD tips of $5, $10 and $20. Sponsorship from $50 with optional public credit and one feature request.',
    usage:'Check stripe whoami, then run node scripts/setup-stripe.js --test or --live to create or reuse these links.',
  }
  if (args.length !== 1 || !['--test','--live'].includes(args[0])) throw Error('Choose either --test or --live.')
  const live = args[0] === '--live'
  const checkout = live ? /^https:\/\/buy\.stripe\.com\/[a-zA-Z0-9]+$/ : /^https:\/\/buy\.stripe\.com\/test_[a-zA-Z0-9]+$/
  const call = (...cmd) => run([...cmd,'--color=off',...(live ? ['--live'] : [])])
  const create = (resource, amount, data) => call(resource,'create','--confirm',
    '--idempotency=' + key(amount) + '_' + resource,
    ...Object.entries(data).flatMap(([k,v]) => ['-d',k+'='+v]))

  // Stripe expires idempotency keys. Find earlier objects even months later.
  const {data:prices} = call('prices','list',...amounts.map(n => '--lookup-keys=' + key(n)))
  const links = []
  let cursor
  do {
    const page = call('payment_links','list','--expand=data.line_items','--limit=100',
      ...(cursor ? ['--starting-after='+cursor] : []))
    for (const link of page.data) {
      const selected = prices.find(p => link.line_items?.data.some(item => item.price?.id === p.id))
      if (selected && link.metadata?.safe_support !== selected.lookup_key) {
        throw Error('SAFE price already used by an unrecognized payment link. Check Stripe before retrying.')
      }
      if (amounts.some(n => link.metadata?.safe_support === key(n))) links.push(link)
    }
    cursor = page.has_more ? page.data.at(-1).id : null
  } while (cursor)

  const urls = {}
  for (const n of amounts) {
    const matching = links.filter(link => link.metadata.safe_support === key(n))
    const existing = prices.find(price => price.lookup_key === key(n))
    if (matching.length > 1 || (matching.length && !existing)) throw Error('Conflicting SAFE links for $'+n)
    const price = existing ?? create('prices', n, priceData(n))
    const amountOK = n === 50
      ? price.custom_unit_amount?.minimum === 5000 && price.custom_unit_amount.preset === 5000
      : price.unit_amount === n * 100
    if (!price.active || price.livemode !== live || price.type !== 'one_time' || price.currency !== 'usd' || !amountOK) {
      throw Error('Check the SAFE price for $'+n)
    }
    const link = matching[0] ?? create('payment_links', n, {
      'metadata[safe_support]':key(n),
      'line_items[0][price]':price.id, 'line_items[0][quantity]':1,
      'expand[]':'line_items',
      ...(n === 50 ? sponsorFields : {}),
    })
    const items = link.line_items?.data
    if (!link.active || link.livemode !== live || items?.length !== 1 || items[0].price?.id !== price.id ||
        link.line_items.has_more || items[0].adjustable_quantity?.enabled || link.allow_promotion_codes ||
        link.optional_items?.length || link.shipping_options?.length ||
        items[0].quantity !== 1 || !checkout.test(link.url) ||
        (n === 50 && !sponsorOptions(link.custom_fields ?? []))) {
      throw Error('Check the SAFE payment link for $'+n)
    }
    urls[n] = link.url
  }
  return urls
}

if (import.meta.main) {
  try { console.log(JSON.stringify(setup(process.argv.slice(2)))) }
  catch (error) { console.error(error.message); process.exitCode = 1 }
}
