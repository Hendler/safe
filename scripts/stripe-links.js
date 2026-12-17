import {readFileSync} from 'node:fs'

// Only the owner's Pages build gets the checked-in public URLs by default.
export function pagesStripeLinks({SAFE_PAGES_REPOSITORY, SAFE_STRIPE_LINKS}) {
  const override=SAFE_STRIPE_LINKS?.trim()
  if(override==='off')return ''
  if(override || SAFE_PAGES_REPOSITORY!=='Hendler/safe')return override
  return readFileSync(new URL('../.github/stripe-links.json',import.meta.url),'utf8')
}

// Parse only on the build machine. A bad variable should fail before any
// assets are published, without printing the supplied value to CI logs.
export function stripeTags(raw, test=false) {
  if(!raw?.trim())return []
  let links
  try { links=JSON.parse(raw) }
  catch { throw Error('SAFE_STRIPE_LINKS must be a JSON object of public Payment Links') }
  const amounts=['5','10','20','50']
  const format=test ? /^https:\/\/buy\.stripe\.com\/test_[a-zA-Z0-9]+$/ : /^https:\/\/buy\.stripe\.com\/[a-zA-Z0-9]+$/
  if(!links || Object.keys(links).length!==amounts.length ||
      !amounts.every(k=>typeof links[k]==='string' && format.test(links[k])) ||
      new Set(Object.values(links)).size!==amounts.length) {
    throw Error('SAFE_STRIPE_LINKS needs four distinct '+(test?'test':'live')+' buy.stripe.com links for 5, 10, 20 and 50')
  }
  return amounts.map(k=>({tag:'meta',attrs:{name:'safe-stripe-'+k,content:links[k]}}))
}
