import {loadEnv} from 'vite'
import {pagesStripeLinks,stripeTags} from './scripts/stripe-links.js'

export default ({command,mode})=>{
  const {SAFE_STRIPE_LINKS}=loadEnv(mode,process.cwd(),'SAFE_STRIPE_LINKS')
  const raw=command==='build'
    ? pagesStripeLinks({SAFE_STRIPE_LINKS,SAFE_PAGES_REPOSITORY:process.env.SAFE_PAGES_REPOSITORY})
    : SAFE_STRIPE_LINKS
  const tags=stripeTags(raw,command==='serve' && mode==='stripe-test')
  return {
    plugins:[{name:'safe-stripe-links',transformIndexHtml:()=>tags}],
    // Keep the dynamic app import in the single script packed by standalone.js.
    build: { rollupOptions: { output: { inlineDynamicImports: true } } },
  }
}
