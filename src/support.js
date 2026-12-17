import {drills, lineup, sameIds} from './game.js'
import {icon} from './icons.js'
import sponsors from './sponsors.json'

const dismissalKey='safe.support.dismissed.v1'
let dismissed=false

// Only public Payment Links are embedded. Never infer a successful payment
// or a sponsor's identity from a URL, a click or a browser storage value.
function supportCard(offer) {
  const links=[5,10,20,50].map(amount=>({
    amount, url:document.querySelector('meta[name="safe-stripe-'+amount+'"]')?.content,
  }))
  if(!links.every(({url})=>url))return
  const card=document.createElement('section')
  card.className='support'
  card.setAttribute('aria-labelledby','support-title')
  card.innerHTML=`
    <div class="support-heading">
      <h2 id="support-title">${offer?'Did SAFE help?':'Support SAFE'}</h2>
      ${offer?'<button type="button">Dismiss</button>':''}
    </div>
    <p>One-time tips help us create more practice plays. Every lesson stays free.</p>
    <div class="tip-options"></div>
    <p class="sponsor-note">At $50 or more, you can submit one feature request for review and opt into a sponsor credit. We’ll confirm your public name by email first. Please leave out children’s information.</p>
    <p class="checkout-note">USD · Stripe opens in a new tab ${icon('external',14)}</p>`
  for(const {amount,url} of links){
    const link=document.createElement('a')
    link.href=url
    link.target='_blank'
    link.rel='noopener noreferrer'
    link.textContent=amount===50?'Sponsor $50+':'$'+amount
    link.setAttribute('aria-label',link.textContent+' for SAFE on Stripe (opens in a new tab)')
    card.querySelector('.tip-options').append(link)
  }
  return card
}

export function offerSupport(main,session) {
  if(!sameIds(session,lineup) && !drills.some(d=>sameIds(d.ids,session)))return
  try { if(localStorage.getItem(dismissalKey)==='1')return } catch { /* Use an in-memory dismissal. */ }
  if(dismissed)return
  const card=supportCard(true)
  if(!card)return
  main.append(card)
  card.querySelector('button').onclick=()=>{
    dismissed=true
    try { localStorage.setItem(dismissalKey,'1') } catch { /* Dismiss for this visit. */ }
    card.remove()
    main.querySelector('.summary button').focus()
  }
}

// Leave a quiet way to find checkout again after dismissing the invitation.
export function supportOnProgress(main) {
  const card=supportCard(false)
  if(card){
    const details=document.createElement('details')
    details.className='support-details'
    details.innerHTML='<summary>Support SAFE</summary>'
    details.append(card)
    main.querySelector('.stats').after(details)
  }
  if(sponsors.length){
    const credits=document.createElement('section')
    credits.className='support'
    credits.innerHTML='<h2>Thank you to our sponsors</h2><p></p>'
    credits.querySelector('p').textContent=sponsors.join(' · ')
    main.append(credits)
  }
}
