import {drills, lineup, sameIds} from './game.js'
import {icon} from './icons.js'
import sponsors from './sponsors.json'

const dismissalKey='safe.support.dismissed.v1'
let dismissed=false

// Only public Payment Links are embedded. Never infer a successful payment
// or a sponsor's identity from a URL, a click or a browser storage value.
function supportCard(placement) {
  const links=[5,10,20,50].map(amount=>({
    amount, url:document.querySelector('meta[name="safe-stripe-'+amount+'"]')?.content,
  }))
  if(!links.every(({url})=>url))return
  const modal=placement==='footer'
  const offer=placement==='offer'
  const titleId=modal?'donate-title':'support-title'
  const card=document.createElement(modal?'dialog':'section')
  card.className='support'
  card.setAttribute('aria-labelledby',titleId)
  card.innerHTML=`
    <div class="support-heading">
      <h2 id="${titleId}">${offer?'Did SAFE help?':modal?'Donate to SAFE':'Support SAFE'}</h2>
      ${offer?'<button type="button">Dismiss</button>':''}
      ${modal?'<button type="button" class="icon-btn" aria-label="Close">'+icon('close')+'</button>':''}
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

// Open in place so a donation never changes the current play or exam.
export function supportInFooter(footer) {
  const dialog=supportCard('footer')
  if(!dialog)return
  const button=document.createElement('button')
  button.type='button'
  button.className='primary donate'
  button.setAttribute('aria-haspopup','dialog')
  button.innerHTML=icon('heart',21)+'Donate to SAFE'
  button.onclick=()=>{
    document.body.append(dialog)
    dialog.showModal()
  }
  dialog.querySelector('button').onclick=()=>dialog.close()
  dialog.onclose=()=>{
    dialog.remove()
    button.focus({preventScroll:true})
  }
  footer.prepend(button)
}

export function offerSupport(main,session) {
  if(!sameIds(session,lineup) && !drills.some(d=>sameIds(d.ids,session)))return
  try { if(localStorage.getItem(dismissalKey)==='1')return } catch { /* Use an in-memory dismissal. */ }
  if(dismissed)return
  const card=supportCard('offer')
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
  const card=supportCard('progress')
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
