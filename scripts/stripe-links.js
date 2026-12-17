import {readFileSync} from 'node:fs'

// Pages can disable checkout. Changing its destinations requires a code change.
// Explicit JSON is for local builds, including the Stripe sandbox preview.
export function pagesStripeLinks({SAFE_PAGES_REPOSITORY, SAFE_STRIPE_LINKS}) {
  const setting=SAFE_STRIPE_LINKS?.trim()
  if(setting==='off')return ''
  if(!SAFE_PAGES_REPOSITORY)return setting
  if(SAFE_PAGES_REPOSITORY!=='Hendler/safe')return ''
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
      !amounts.every(k=>Object.hasOwn(links,k) && typeof links[k]==='string' && format.test(links[k])) ||
      new Set(Object.values(links)).size!==amounts.length) {
    throw Error('SAFE_STRIPE_LINKS needs four distinct '+(test?'test':'live')+' buy.stripe.com links for 5, 10, 20 and 50')
  }
  return amounts.map(k=>({tag:'meta',attrs:{name:'safe-stripe-'+k,content:links[k]}}))
}

// Check the exact Vite-generated tags before either file is uploaded to Pages.
if(import.meta.main){
  const tags=stripeTags(pagesStripeLinks(process.env))
  const expected=tags.map(({attrs})=>`<meta name="${attrs.name}" content="${attrs.content}">`)
  for(const file of ['dist/index.html','dist/safe.html']){
    const actual=readFileSync(file,'utf8').match(/<meta\b[^>]*\bsafe-stripe-[^>]*>/gi) ?? []
    if(actual.length!==expected.length || actual.some((tag,i)=>tag!==expected[i])){
      throw Error('Unexpected Stripe checkout configuration in '+file)
    }
    console.log('Verified',file,tags.map(({attrs})=>attrs.content.split('/').pop()).join(', ') || 'checkout disabled')
  }
}
