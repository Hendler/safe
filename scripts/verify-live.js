import {chromium, expect} from '@playwright/test'
import {setTimeout as delay} from 'node:timers/promises'
import {pagesStripeLinks,stripeTags} from './stripe-links.js'
import {story} from '../src/film/story.js'

const url = new URL(process.env.SITE_URL)
const revision = process.env.GITHUB_SHA
if (!revision) throw new Error('Missing GITHUB_SHA')
url.searchParams.set('rev', revision)
const browser = await chromium.launch({channel:'chrome'})
try {
  const page = await browser.newPage({
    viewport:{width:360, height:780}, hasTouch:true, isMobile:true, reducedMotion:'reduce',
  })
  // Pages can acknowledge deployment before the new index reaches the CDN.
  for (let attempt = 0; attempt < 20; attempt++) {
    url.searchParams.set('attempt', attempt)
    const response = await page.goto(url.href, {waitUntil:'domcontentloaded'})
    if (response.ok() && await page.evaluate(() =>
      document.querySelector('meta[name=revision]')?.content) === revision) break
    if (attempt === 19) throw new Error('Published revision did not reach ' + revision)
    await delay(5000)
  }
  const film = page.locator('.filmfield[data-shot]')
  const last = story('first-1').length
  await expect(film).toHaveAttribute('data-shot', String(last - 1), {timeout:20000})
  await page.locator('[data-do=answer]').first().tap()
  await expect(page.locator('.cue')).toBeVisible()
  await expect(film).toHaveAttribute('data-shot', String(last - 1), {timeout:20000})
  const tags=stripeTags(pagesStripeLinks(process.env))
  async function verifyOptions(panel){
    const links=panel.locator('.tip-options a')
    await expect(links).toHaveText(['$5','$10','$20','Sponsor $50+'])
    for(const [i,{attrs}] of tags.entries()){
      await expect(links.nth(i)).toBeVisible()
      await expect(links.nth(i)).toHaveAttribute('href',attrs.content)
      await expect(links.nth(i)).toHaveAttribute('target','_blank')
      await expect(links.nth(i)).toHaveAttribute('rel','noopener noreferrer')
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  }
  const donate=page.getByRole('contentinfo').getByRole('button',{name:'Donate to SAFE'})
  await expect(donate).toHaveCount(tags.length ? 1 : 0)
  if(tags.length){
    await donate.tap()
    const dialog=page.getByRole('dialog',{name:'Donate to SAFE'})
    await verifyOptions(dialog)
    await dialog.getByRole('button',{name:'Close'}).tap()
    await expect(donate).toBeFocused()
    console.log('Verified Donate to SAFE in the live mobile footer and all four Stripe destinations without opening checkout.')
  }
  await page.getByRole('link',{name:'Progress',exact:true}).tap()
  await expect(page.getByRole('heading',{name:'Your progress',exact:true})).toBeVisible()
  const panel=page.locator('.support-details')
  await expect(panel).toHaveCount(tags.length ? 1 : 0)
  if(tags.length){
    await panel.locator('summary').tap()
    await verifyOptions(panel)
    console.log('Verified all four live SAFE link destinations on mobile without opening checkout.')
  }
  await page.getByRole('link',{name:'Play library',exact:true}).tap()
  await page.getByRole('link',{name:'Courses',exact:true}).tap()
  await page.getByRole('button',{name:'Expand all',exact:true}).tap()
  await expect(page.locator('#courses details[open]')).toHaveCount(10)
  await expect(page.locator('#courses .course-topic')).toHaveCount(60)
  await expect(page.locator('#courses .variants button')).toHaveCount(180)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.getByRole('button',{name:'Collapse all',exact:true}).tap()
  await expect(page.locator('#courses details[open]')).toHaveCount(0)
  await page.getByRole('link', {name:'Scenes', exact:true}).tap()
  await expect(page.locator('canvas[data-preview]')).toHaveAttribute('data-ready', 'true')
  await expect(page.locator('.shot-index')).toHaveText('Shot 1 of ' + last)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('combobox',{name:'Choose play'}).selectOption('struck-1')
  await expect(page.locator('.shot-index')).toHaveText('Shot 1 of 4')
  await expect(page.locator('canvas[data-preview]')).toHaveAttribute('data-ready','true')
  await page.getByRole('link',{name:'Exams',exact:true}).tap()
  await page.getByRole('button',{name:'Start final exam'}).tap()
  await expect(page.locator('[data-part="0"] [data-choice]')).toHaveCount(2)
  await expect(film).toBeVisible({timeout:20000})
  await page.getByRole('link',{name:'Terms & licenses'}).tap()
  await expect(page.locator('.terms-doc')).toContainText('CC BY-NC-ND 4.0')
  await expect(page.locator('.terms-doc a[href*="/tree/"]')).toHaveAttribute('href',new RegExp(revision+'$'))
  console.log('Verified', process.env.SITE_URL, revision, 'with a mobile quiz, replay, 10 expandable courses, scene review, final exam and license links.')
} finally {
  await browser.close()
}
