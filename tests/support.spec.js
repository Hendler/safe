import {test, expect} from '@playwright/test'
import {byId,drills,storageKey} from '../src/game.js'
import {stripeTags} from '../scripts/stripe-links.js'

test.use({isMobile:true,hasTouch:true,viewport:{width:320,height:730},reducedMotion:'reduce'})
const amounts = [5,10,20,50]
const links = Object.fromEntries(amounts.map(n=>[n,'https://buy.stripe.com/test_fixture'+n]))
const donate = page=>page.getByRole('contentinfo').getByRole('button',{name:'Donate to SAFE'})
const donationDialog = page=>page.getByRole('dialog',{name:'Donate to SAFE'})

async function openPractice(page,{configured=true,short=false,missed=false,finished=true}={}) {
  const session=drills[0].ids.slice(0,short?3:18)
  const picks=Object.fromEntries(session.map(id=>[id,missed?1-byId.get(id).answer:byId.get(id).answer]))
  const state={session,picks,cursor:session.length-1,catalogSize:180,finished}
  await page.addInitScript(({key,state})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state))
  },{key:storageKey,state})
  // Supply test metadata in the page response only. Never navigate to Stripe.
  const tags=stripeTags(configured?JSON.stringify(links):'',true)
  await page.route('/',async route=>{
    const response=await route.fetch()
    const html=(await response.text()).replace(/<meta name="safe-stripe-.*?>/g,'')
    const head=tags.map(({attrs})=>'<meta name="'+attrs.name+'" content="'+attrs.content+'">').join('')
    await route.fulfill({response,body:html.replace('</head>',head+'</head>')})
  })
  await page.context().route('https://buy.stripe.com/**',route=>route.fulfill({body:'Checkout stub'}))
  await page.goto('/')
}

test('the footer opens the four choices during practice without altering the current call', async({page})=>{
  await openPractice(page,{finished:false})
  await expect(page.getByRole('button',{name:'See results'})).toBeVisible()
  const before=await page.evaluate(key=>localStorage.getItem(key),storageKey)
  await donate(page).tap()
  const dialog=donationDialog(page)
  const options=dialog.locator('.tip-options a')
  await expect(options).toHaveText(['$5','$10','$20','Sponsor $50+'])
  for(const [i,n] of amounts.entries()){
    await expect(options.nth(i)).toHaveAttribute('href',links[n])
    await expect(options.nth(i)).toBeInViewport()
  }
  expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true)
  await dialog.getByRole('button',{name:'Close'}).tap()
  await expect(dialog).toHaveCount(0)
  await expect(donate(page)).toBeFocused()
  await expect(page.getByRole('button',{name:'See results'})).toBeVisible()
  expect(await page.evaluate(key=>localStorage.getItem(key),storageKey)).toBe(before)
})

test.describe('desktop footer',()=>{
  test.use({isMobile:false,hasTouch:false,viewport:{width:1280,height:840}})
  test('keyboard users can open and close the donation dialog from any screen',async({page})=>{
    await openPractice(page,{short:true})
    await page.getByRole('link',{name:'Exams'}).click()
    await expect(page.getByRole('button',{name:'Start final exam'})).toBeVisible()
    await donate(page).press('Enter')
    await expect(donationDialog(page)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(donate(page)).toBeFocused()
    await expect(page).toHaveURL(/#exams$/)
  })
})

test('the invitation follows the finished scorecard, opens only the chosen checkout and remembers dismissal',async({page})=>{
  const requests=[]
  page.context().on('request',r=>{if(r.url().startsWith('https://buy.stripe.com/'))requests.push(r.url())})
  await openPractice(page,{finished:false,missed:true})
  await expect(page.locator('.support')).toHaveCount(0)
  await page.getByRole('button',{name:'See results'}).tap()
  const card=page.locator('.scorecard + .support')
  await expect(card).toBeVisible()
  await expect(card.locator('a')).toHaveText(['$5','$10','$20','Sponsor $50+'])
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  expect(requests).toEqual([])
  const before=await page.evaluate(key=>localStorage.getItem(key),storageKey)
  for(const [i,amount] of amounts.entries()){
    const a=card.locator('a').nth(i)
    await expect(a).toHaveAccessibleName((amount===50?'Sponsor $50+':'$'+amount)+' for SAFE on Stripe (opens in a new tab)')
    await expect(a).toHaveAttribute('href',links[amount])
    await expect(a).toHaveAttribute('rel','noopener noreferrer')
    const opened=page.context().waitForEvent('page')
    await a.tap()
    const popup=await opened
    await expect(popup).toHaveURL(links[amount])
    expect(await popup.evaluate(()=>[window.opener,document.referrer])).toEqual([null,''])
    await popup.close()
  }
  expect(requests).toEqual(Object.values(links))
  await card.getByRole('button',{name:'Dismiss'}).tap()
  await expect(card).toHaveCount(0)
  await expect(page.getByRole('button',{name:'Retry missed plays'})).toBeFocused()
  await page.reload()
  await expect(page.getByRole('heading',{name:'Session results'})).toBeVisible()
  await expect(card).toHaveCount(0)
  expect(await page.evaluate(key=>localStorage.getItem(key),storageKey)).toBe(before)
  await donate(page).tap()
  await expect(donationDialog(page).locator('.tip-options a')).toHaveCount(4)
  await donationDialog(page).getByRole('button',{name:'Close'}).tap()
  await expect(page.locator('dialog.support')).toHaveCount(0)
  await page.getByRole('link',{name:'Progress'}).tap()
  await page.locator('.support-details summary').tap()
  await expect(page.locator('.tip-options a')).toHaveCount(4)
  await page.getByRole('link',{name:'Exams'}).tap()
  await expect(page.locator('.support')).toHaveCount(0)
})

test('no ask on short drills', async({page})=>{
  await openPractice(page,{short:true})
  await expect(page.getByText('3 of 3 correct')).toBeVisible()
  await expect(page.locator('.support')).toHaveCount(0)
})

test('no checkout when unconfigured',async({page})=>{
  await openPractice(page,{configured:false})
  await expect(page.getByText('18 of 18 correct')).toBeVisible()
  await expect(donate(page)).toHaveCount(0)
  await expect(page.locator('.support')).toHaveCount(0)
  await page.getByRole('link',{name:'Progress'}).tap()
  await expect(page.locator('.support-details')).toHaveCount(0)
})
