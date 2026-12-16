import {expect, test} from '@playwright/test'
import {buffer, text} from 'node:stream/consumers'
import {createCanvas, loadImage} from '@napi-rs/canvas'
import {byId, lineup} from '../src/game.js'
import {story} from '../src/film/story.js'
import {reviewKey} from '../src/film/reviews.js'
import {credit} from '../src/film/credit.js'

const button = (page, name) => page.getByRole('button', {name, exact:true})
const radio = (page, name) => page.getByRole('radio', {name, exact:true})
const choose = page => page.getByRole('combobox', {name:'Choose play', exact:true})
const notes = page => page.getByRole('textbox', {name:'Shot notes', exact:true})
const preview = page => page.locator('canvas[data-preview]')

async function download(page, name) {
  const pending = page.waitForEvent('download')
  await button(page, name).click()
  return pending
}

test('shot decisions survive navigation and reload without changing the practice score', async ({page}) => {
  await page.goto('/')
  const scorecard = page.getByRole('region', {name:'Session scorecard', exact:true})
  const call = page.getByRole('region', {name:'Umpire call', exact:true})
  await button(call, 'Out').click()
  await expect(scorecard.getByText('1 correct', {exact:true})).toBeVisible()
  await page.getByRole('link', {name:'Scenes', exact:true}).click()
  await expect(page.getByRole('heading', {name:'Scene review', exact:true})).toBeVisible()
  await expect(choose(page)).toHaveValue('first-1')
  await expect(page).toHaveURL(/#scenes\/first-1\/1$/)
  await expect(preview(page)).toHaveAttribute('data-ready', 'true')
  await expect(radio(page, 'Pending')).toBeChecked()

  const note = 'Check glove & ball.\n</textarea><b data-note-probe>Keep as text</b>'
  await radio(page, 'Needs work').check()
  await notes(page).fill(note)
  await button(page, 'Next shot').click()
  await expect(page).toHaveURL(/#scenes\/first-1\/2$/)
  await expect(notes(page)).toHaveValue('')
  await expect(radio(page, 'Pending')).toBeChecked()
  await radio(page, 'Ready').check()
  await page.reload()
  await expect(radio(page, 'Ready')).toBeChecked()
  await button(page, 'Previous shot').click()
  await expect(page).toHaveURL(/#scenes\/first-1\/1$/)
  await expect(radio(page, 'Needs work')).toBeChecked()
  await expect(notes(page)).toHaveValue(note)
  await expect(page.locator('[data-note-probe]')).toHaveCount(0)

  await choose(page).selectOption('zone-2')
  await expect(page).toHaveURL(/#scenes\/zone-2\/1$/)
  await expect(preview(page)).toHaveAttribute('data-ready', 'true')
  await expect(radio(page, 'Pending')).toBeChecked()
  await expect(notes(page)).toHaveValue('')
  await radio(page, 'Ready').check()
  await radio(page, 'Pending').check()
  await choose(page).selectOption('first-1')
  await expect(radio(page, 'Needs work')).toBeChecked()
  await expect(notes(page)).toHaveValue(note)

  const report = await download(page, 'Export review')
  const {summary, plays, credit:notice} = JSON.parse(await text(await report.createReadStream()))
  expect(notice).toBe(credit)
  expect(plays.map(play => play.id)).toEqual(lineup)
  const total = lineup.reduce((sum, id) => sum + story(id).length, 0)
  expect(total).toBe(1002)
  expect(summary).toEqual({total, revise:1, ready:1, pending:total - 2})
  const {id, title, setup, cue} = byId.get('first-1')
  expect(plays[0]).toMatchObject({
    id, title, setup, cue, durationSeconds:6,
    firstFrame:'first-1/first-1-01-a-start.png',
    lastFrame:plays[0].shots.at(-1).endFrame,
  })
  expect(plays[0].shots[0]).toMatchObject({
    index:0, label:story(id)[0].caption, status:'revise', note,
    startSeconds:0, endSeconds:Math.round(story(id)[1].at * 6000) / 1000,
    startFrame:'first-1/first-1-01-a-start.png', endFrame:'first-1/first-1-01-b-end.png',
  })
  expect(plays[0].shots[1]).toMatchObject({index:1, status:'ready', note:''})
  expect(plays.find(play => play.id === 'zone-2').shots[0]).toMatchObject({status:'pending', note:''})

  await page.getByRole('link', {name:'Practice', exact:true}).click()
  await expect(scorecard.getByText('1 correct', {exact:true})).toBeVisible()
  await expect(call.getByRole('heading', {name:'Out', exact:true})).toBeVisible()
})

test('Scenes resumes on the same play but follows practice after a skip', async ({page}) => {
  const open = name => page.getByRole('link', {name, exact:true}).click()
  await page.goto('/')
  await open('Scenes')
  await button(page, 'Next shot').click()
  await open('Practice')
  await open('Scenes')
  await expect(page).toHaveURL(/#scenes\/first-1\/2$/)
  await open('Practice')
  await button(page, 'Skip play').click()
  await open('Scenes')
  await expect(choose(page)).toHaveValue(lineup[1])
  await expect(page.locator('.shot-index')).toHaveText('Shot 1 of ' + story(lineup[1]).length)
  await page.goto('/#scenes/first-1/3')
  await expect(choose(page)).toHaveValue('first-1')
  await expect(page.locator('.shot-index')).toHaveText('Shot 3 of ' + story('first-1').length)
})

test('Save PNG downloads the selected shot boundary at full resolution', async ({page}) => {
  await page.goto('/#scenes/first-1/1')
  const slider = page.getByRole('slider', {name:'Shot position', exact:true})
  await expect(preview(page)).toHaveAttribute('data-ready', 'true')
  const pixels = () => preview(page).evaluate(canvas => canvas.toDataURL())
  const frames = []
  for (const [key, value, suffix] of [['Home', '0', 'a-start'], ['End', '1000', 'b-end']]) {
    await slider.press(key)
    await expect(slider).toHaveValue(value)
    const frame = await download(page, 'Save PNG')
    expect(frame.suggestedFilename()).toBe(`first-1-01-${suffix}.png`)
    const png = await buffer(await frame.createReadStream())
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
    expect(png.includes(Buffer.from('iTXtCopyright\0\0\0\0\0' + credit))).toBe(true)
    const image = await loadImage(png)
    expect([image.width, image.height]).toEqual([768, 512])
    // Compare decoded pixels, regardless of the PNG encoder's compression.
    const ctx = createCanvas(768, 512).getContext('2d')
    const rgba = source => {
      ctx.drawImage(source, 0, 0)
      return Buffer.from(ctx.getImageData(0, 0, 768, 512).data)
    }
    const saved = rgba(image)
    expect(saved.equals(rgba(await loadImage(await pixels())))).toBe(true)
    frames.push(saved)
  }
  expect(frames[0].equals(frames[1])).toBe(false)
})

test('a failed image cannot be approved or saved until the retry succeeds', async ({page}) => {
  await page.route('**/*.webp', route => route.abort())
  await page.goto('/#scenes/zone-2/1')
  await expect(button(page, 'Retry')).toBeVisible()
  await expect(radio(page, 'Ready')).toBeDisabled()
  await expect(button(page, 'Save PNG')).toBeDisabled()
  await page.unroute('**/*.webp')
  await button(page, 'Retry').click()
  await expect(preview(page)).toHaveAttribute('data-ready', 'true')
  await expect(radio(page, 'Ready')).toBeEnabled()
  await expect(button(page, 'Save PNG')).toBeEnabled()
})

test.describe('mobile scene review', () => {
  test.use({isMobile:true, hasTouch:true, viewport:{width:360, height:780}})

  test('the original filmstrip continues through the new rounds to shot 1002', async ({page}) => {
    const oldLast = lineup[53], next = lineup[54], last = lineup.at(-1)
    await page.goto('/#scenes/' + oldLast + '/' + story(oldLast).length)
    await button(page, 'Next shot').tap()
    await expect(choose(page)).toHaveValue(next)
    await expect(preview(page)).toHaveAttribute('data-ready', 'true')
    const strip = page.getByRole('group', {name:'Shots in this play'})
    await expect(strip.getByRole('button')).toHaveCount(4)
    await button(strip, 'Shot 3, In-between 2 of 2, Pending').tap()
    await expect(preview(page)).toHaveAttribute('data-ready', 'true')
    await notes(page).fill('Check the second insert')
    await radio(page, 'Ready').check()
    await page.reload()
    await expect(choose(page)).toHaveValue(next)
    await expect(notes(page)).toHaveValue('Check the second insert')
    await expect(radio(page, 'Ready')).toBeChecked()
    await expect(page.getByText('1/1002 shots ready', {exact:true})).toBeVisible()
    await choose(page).selectOption(last)
    await button(strip, 'Shot 4, Key frame 2, Pending').tap()
    await expect(preview(page)).toHaveAttribute('data-ready', 'true')
    await expect(notes(page)).toHaveValue('')
    await expect(button(page, 'Next shot')).toBeDisabled()
    await expect(page.locator('.shot-index')).toHaveText('Shot 4 of 4')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })

  test('long filmstrips reveal the selected key frame or in-between on navigation', async ({page}) => {
    await page.addInitScript(key => {
      localStorage.setItem(key, JSON.stringify({
        'retouch-3:5': {status:'ready', note:'Check the appeal', signature:'old photo'},
      }))
    }, reviewKey)
    await page.goto('/#scenes/retouch-3/15')
    const strip = page.getByRole('group', {name:'Shots in this play'})
    const current = strip.locator('[aria-current="step"]')
    const fullyVisible = () => current.evaluate(shot => {
      const frame = shot.getBoundingClientRect()
      const viewport = shot.parentElement.getBoundingClientRect()
      return frame.left >= viewport.left && frame.right <= viewport.right
    })
    await expect(strip.getByRole('button')).toHaveCount(16)
    await expect(current).toHaveAccessibleName('Shot 15, In-between 2 of 2, Pending')
    await expect(page.getByText('In-between 2 of 2', {exact:true})).toBeVisible()
    await expect(page.getByText('0/1002 shots ready', {exact:true})).toBeVisible()
    await expect(notes(page)).toHaveValue('')
    expect(await fullyVisible()).toBe(true)

    await button(page, 'Next shot').tap()
    await expect(page.getByText('Shot 16 of 16', {exact:true})).toBeVisible()
    await expect(current).toHaveAccessibleName('Shot 16, Key frame 6, Pending')
    await expect(notes(page)).toHaveValue('Check the appeal')
    expect(await fullyVisible()).toBe(true)
    await radio(page, 'Needs work').check()
    await choose(page).selectOption('first-1')
    await expect(current).toHaveAccessibleName('Shot 1, Key frame 1, Pending')
    expect(await fullyVisible()).toBe(true)
    await button(page, 'Needs work (1)').tap()
    await expect(page).toHaveURL(/#scenes\/retouch-3\/16$/)
    await expect(current).toHaveAccessibleName('Shot 16, Key frame 6, Needs work')
    expect(await fullyVisible()).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })

  test('a direct shot link works without storage or horizontal scrolling', async ({page}) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() { throw new DOMException('Storage disabled', 'SecurityError') },
      })
    })
    await page.goto('/#scenes/zone-2/2')
    await expect(choose(page)).toHaveValue('zone-2')
    await expect(preview(page)).toHaveAttribute('data-ready', 'true')
    await expect(page.getByText(/Browser storage unavailable/)).toBeVisible()
    await radio(page, 'Needs work').check()
    await notes(page).fill('Watch the outside corner')
    await button(page, 'Previous shot').tap()
    await expect(page).toHaveURL(/#scenes\/zone-2\/1$/)
    await expect(radio(page, 'Pending')).toBeChecked()
    await button(page, 'Next shot').tap()
    await expect(radio(page, 'Needs work')).toBeChecked()
    await expect(notes(page)).toHaveValue('Watch the outside corner')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
})
