import {chromium, expect} from '@playwright/test'
import {setTimeout as delay} from 'node:timers/promises'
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
  await page.getByRole('link', {name:'Scenes', exact:true}).tap()
  await expect(page.locator('canvas[data-preview]')).toHaveAttribute('data-ready', 'true')
  await expect(page.locator('.shot-index')).toHaveText('Shot 1 of ' + last)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  console.log('Verified', process.env.SITE_URL, revision, 'with a mobile quiz, replay and photo review.')
} finally {
  await browser.close()
}
