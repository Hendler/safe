import { expect, test } from '@playwright/test'
import { text } from 'node:stream/consumers'
import { plays } from '../src/plays.js'

const button = (scope, name) => scope.getByRole('button', { name, exact: true })
const call = page => page.getByRole('region', { name: 'Umpire call' })
const scorecard = page => page.getByRole('region', { name: 'Session scorecard' })
const timeline = page => page.getByRole('slider', { name: 'Play position' })
const topic = page => page.getByRole('combobox', { name: 'Filter by topic' })

test('the player pauses, seeks, and starts an explanation after either call', async ({ page }) => {
  // Step through the animation without depending on the host frame rate.
  await page.clock.install({ time: new Date('2026-01-01T12:00:00Z') })
  await page.clock.pauseAt(new Date('2026-01-01T12:01:00Z'))
  await page.goto('/')
  await expect(page.locator('.filmfield')).toHaveAttribute('data-shot','0')
  const position = async () => Number(await timeline(page).inputValue())
  await page.clock.fastForward(500)
  await button(page, 'Pause').click()
  const paused = await position()
  expect(paused).toBeGreaterThan(0)
  await page.clock.fastForward(500)
  expect(await position()).toBe(paused)
  await timeline(page).press('End')
  expect(await position()).toBeGreaterThan(paused)
  await button(page, 'Play').click()
  await page.clock.fastForward(500)
  expect(await position()).toBeGreaterThan(0)
  await button(page, 'Replay from start').click()
  expect(await position()).toBe(0)
  await button(page, 'Expand animation').click()
  await expect(button(page, 'Exit expanded view')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(button(page, 'Expand animation')).toBeVisible()

  for (const [choice, outcome] of [['Safe', 'missed'], ['Out', 'correct']]) {
    await button(call(page), choice).click()
    await expect(call(page).getByRole('heading', { name: 'Out' })).toBeFocused()
    await expect(scorecard(page).getByText('1 ' + outcome)).toBeVisible()
    await expect(button(page, 'Pause')).toBeVisible()
    await expect(page.locator('.filmfield')).toHaveAttribute('data-shot','0')
    await page.clock.fastForward(500)
    expect(await position()).toBeGreaterThan(0)
    await button(page, 'Next play').click()
  }
})

test('review, skip, and reload preserve previous calls and preferences', async ({ page }) => {
  await page.goto('/')
  await button(page, 'Practice settings').click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('checkbox', { name: /Autoplay/ }).uncheck()
  await dialog.getByRole('combobox').selectOption('0.5')
  await button(dialog, 'Done').click()
  await topic(page).selectOption('Plays at first')
  const steps = scorecard(page).getByRole('button')
  await expect(steps).toHaveCount(3)
  await button(page, 'Get a hint').click()
  await expect(button(page, 'Hide hint')).toHaveAttribute('aria-expanded', 'true')
  await button(page, 'Skip play').click()
  await expect(steps.nth(1)).toHaveAttribute('aria-current', 'step')
  await button(call(page), 'Safe').click()
  await expect(scorecard(page).getByText('1 correct')).toBeVisible()
  await page.reload()
  await expect(steps.nth(1)).toHaveAttribute('aria-current', 'step')
  await expect(call(page).getByRole('heading')).toHaveText('Safe')
  await expect(page.getByRole('combobox', { name: 'Playback speed' })).toHaveValue('0.5')
  await steps.first().click()
  await expect(button(page, 'Play')).toBeVisible()
  await steps.nth(1).click()
  await expect(call(page).getByRole('group')).toHaveCount(0)
  await expect(scorecard(page).getByText('1 correct')).toBeVisible()
  await button(page, 'Next play').click()
  await button(call(page), 'Safe').click()
  await button(page, 'Next play').click()
  await expect(steps.first()).toHaveAttribute('aria-current', 'step')
})

test('library bookmarks survive reload and open the selected variation', async ({ page }) => {
  const play = plays.find(p => p.id === 'fly-2')
  await page.goto('/')
  const library = page.getByRole('link', { name: 'Play library' })
  await library.click()
  const tiles = page.getByRole('article')
  await expect(tiles).toHaveCount(180)
  const lanePhotos = page.locator('[data-id^="lane-"].tile img')
  await expect(lanePhotos).toHaveCount(3)
  const views = await lanePhotos.evaluateAll(images=>images.map(img=>img.src+img.style.cssText))
  expect(new Set(views).size).toBe(3)
  await topic(page).selectOption(play.topic)
  await expect(tiles).toHaveCount(3)
  const tile = tiles.filter({ hasText: play.title })
  await expect.poll(() => tile.locator('img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0)
  await button(tile, 'Save play').click()
  await page.reload()
  await button(page, 'Saved').click()
  await expect(tiles).toHaveCount(1)
  await tile.getByText(play.title).click()
  await expect(call(page).getByRole('heading')).toHaveText(play.title)
  await button(call(page), 'Remove from saved plays').click()
  await library.click()
  await button(page, 'Saved').click()
  await expect(tiles).toHaveCount(0)
  await button(page, 'All plays').click()
  await expect(tiles).toHaveCount(180)
})

test('all 180 plays explain the call, then only the missed play is retried', async ({ page }) => {
  test.setTimeout(480_000)
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'reduce'})
  // In 3D mode the original 54 plays use WebGL. The remaining 126 must
  // decode their own photos instead of displaying a generic 3D scene.
  await page.addInitScript(()=>localStorage.getItem('safe.practice.v1') ||
    localStorage.setItem('safe.practice.v1',JSON.stringify({three:true})))
  const remaining = new Map(plays.map(play => [play.title, play]))
  await page.goto('/')
  await expect(scorecard(page).getByRole('button')).toHaveCount(180)
  for (let i = 0; i < plays.length; i++) {
    const title = await call(page).getByRole('heading').innerText()
    const play = remaining.get(title)
    expect(play, 'Missing or duplicate play: ' + title).toBeDefined()
    remaining.delete(title)
    await expect(page.getByRole('img', { name: play.setup })).toBeVisible()
    const canvas = page.locator(play.beats ? 'canvas.filmfield[data-shot]' : 'canvas.field:not(.filmfield)')
    await expect(canvas, play.id).toBeVisible()
    const choice = i === 0 ? 1 - play.answer : play.answer
    await button(call(page), play.choices[choice]).click()
    await expect(call(page).getByRole('heading')).toHaveText(play.choices[play.answer])
    await expect(call(page)).toContainText(play.explanation)
    await expect(call(page).getByRole('link', { name: play.rule })).toHaveAttribute('href', play.source)
    await timeline(page).press('End')
    await expect(page.locator('.cue')).toHaveText(play.cue)
    await expect(page.locator('.cue')).toBeVisible()
    await expect(canvas, play.id+' replay').toBeVisible()
    await button(page, i === plays.length - 1 ? 'See results' : 'Next play').click()
  }
  expect(remaining.size).toBe(0)
  await expect(page.getByRole('heading', { name: '179 of 180 correct' })).toBeVisible()
  await page.reload()
  await button(page, 'Retry missed plays').click()
  await expect(scorecard(page).getByRole('button')).toHaveCount(1)
  await expect(call(page).getByRole('heading')).toHaveText(plays[0].title)
  await button(call(page), 'Out').click()
  await button(page, 'See results').click()
  await expect(page.getByRole('heading', { name: '1 of 1 correct' })).toBeVisible()
  await page.getByRole('link', { name: 'Progress' }).click()
  await expect(page.getByText('180 / 180', { exact: true })).toBeVisible()
  await expect(page.getByText('181', { exact: true })).toBeVisible()
  await expect(page.getByText('99%', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /Retry missed/ })).toHaveCount(0)
})

test('storage denial warns the umpire and still permits practice', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage disabled', 'SecurityError') },
    })
  })
  await page.goto('/')
  await expect(page.getByRole('status')).toBeVisible()
  await button(call(page), 'Out').click()
  await button(page, 'Next play').click()
  await expect(scorecard(page).getByText('1 correct')).toBeVisible()
  await expect(page.getByRole('status')).toBeVisible()
})

test('a teaching clip downloads as a standalone SVG with the ruling', async ({ page }) => {
  await page.goto('/')
  await button(call(page), 'Safe').click()
  const pending = page.waitForEvent('download')
  await button(call(page), 'Save SVG').click()
  const download = await pending
  expect(download.suggestedFilename()).toMatch(/\.svg$/)
  const source = await text(await download.createReadStream())
  expect(source).toContain(plays[0].cue)
  expect(source).toContain(plays[0].explanation)
  const decoded = await page.evaluate(async svg => {
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
    if (doc.querySelector('parsererror, script')) return false
    const image = new Image()
    image.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
    await image.decode()
    return image.naturalWidth > 0 && image.naturalHeight > 0
  }, source)
  expect(decoded).toBe(true)
})

test.describe('small touch screen', () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 360, height: 780 } })

  test('on a phone the answer keeps the replay and the next action together', async ({page}) => {
    await page.setViewportSize({width:390, height:844})
    await page.goto('/')
    await button(call(page), 'Out').tap()
    await expect(page.locator('.filmfield[data-shot]')).toBeInViewport({ratio:1})
    await expect(button(call(page), 'Next play')).toBeInViewport({ratio:1})
    await button(call(page), 'Next play').tap()
    await expect(page.locator('.filmfield[data-shot]')).toBeInViewport({ratio:1})
    await expect(call(page).locator('fieldset')).toBeVisible()
  })

  test('reduced motion holds the decisive frame and allows manual replay', async ({ page }) => {
    await page.emulateMedia({ reducedMotion:'reduce' })
    await page.addInitScript(()=>localStorage.setItem('safe.practice.v1',JSON.stringify({diagram:true})))
    await page.goto('/')
    await expect(button(page, 'Play')).toBeVisible()
    await expect(timeline(page)).toHaveValue(await timeline(page).getAttribute('max'))
    await button(call(page), 'Safe').tap()
    await expect(page.getByText(plays[0].cue, { exact: true })).toBeInViewport()
    await expect(button(page, 'Play')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

    // Reduced motion must preserve the SVG transforms that position the players.
    const frame = page.getByRole('img')
    const pose = () => frame.locator('.action [transform]').evaluateAll(parts =>
      parts.map(part => {
        const { a,b,c,d,e,f } = part.getScreenCTM()
        return [a,b,c,d,e,f]
      }))
    const heldPose = await pose()
    expect(heldPose.length).toBeGreaterThan(10)
    const still = await frame.screenshot({ animations: 'disabled' })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(button(page, 'Play')).toBeVisible()
    expect(await pose()).toEqual(heldPose)
    const normal = await frame.screenshot({ animations: 'disabled' })
    // Chrome can repaint the shaded field with slightly different edge
    // colors. Bound both the color error and area, keeping pose checks exact.
    if (!normal.equals(still)) {
      const { max, fraction } = await page.evaluate(async shots => {
        const [a,b] = await Promise.all(shots.map(async png => {
          const img = new Image()
          img.src = 'data:image/png;base64,' + png
          await img.decode()
          const ctx = new OffscreenCanvas(img.width,img.height).getContext('2d')
          ctx.drawImage(img,0,0)
          return ctx.getImageData(0,0,img.width,img.height)
        }))
        if (a.width!==b.width || a.height!==b.height) throw Error('Frame size changed')
        let max=0, changed=0
        for (let i=0;i<a.data.length;i+=4) {
          const amount = Math.max(...[0,1,2,3].map(n=>Math.abs(a.data[i+n]-b.data[i+n])))
          if (amount) changed++
          max = Math.max(max,amount)
        }
        return {max, fraction:changed/(a.width*a.height)}
      }, [still,normal].map(shot=>shot.toString('base64')))
      expect(max).toBeLessThanOrEqual(12)
      expect(fraction).toBeLessThan(0.02)
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await button(page, 'Play').tap()
    await button(page, 'Pause').tap()
    await button(page, 'Next play').tap()
    await expect(button(page, 'Play')).toBeVisible()
    await expect(scorecard(page).getByText('1 missed')).toBeVisible()
  })
})

test('opening the project from disk loads an interactive offline play', async ({ page }) => {
  const requests = []
  page.on('request', request => requests.push(request.url()))
  await page.goto(new URL('../index.html', import.meta.url).href, { waitUntil: 'commit' })
  await page.waitForURL(new URL('../dist/safe.html', import.meta.url).href)
  await expect(page.locator('.filmfield[data-shot]')).toBeVisible()
  await button(call(page), 'Out').click()
  await expect(call(page)).toContainText('Correct call!')
  await expect(call(page)).toContainText(plays[0].explanation)
  expect(requests.some(url => url.endsWith('/src/app.js') || /^https?:/.test(url))).toBe(false)
})

test('a round can be practiced separately, resumed and filtered in the library', async ({ page }) => {
  await page.goto('/')
  const round = 'Round 3 · At home plate'
  await topic(page).selectOption(round)
  await expect(scorecard(page).getByRole('button')).toHaveCount(18)
  await expect(call(page).getByRole('heading')).toHaveText('A chopper off the plate')
  await button(call(page), 'Foul').click()
  await timeline(page).press('End')
  await expect(page.getByText('Settles in fair ground')).toBeVisible()
  await button(page, 'Next play').click()
  await page.reload()
  await expect(topic(page)).toHaveValue(round)
  await expect(page.locator('.bug')).toHaveAttribute('aria-label', '1 out, Runner on third')
  await expect(page.locator('.bases i.occupied')).toHaveCount(1)
  await expect(page.locator('.bases i').nth(2)).toHaveClass('occupied')
  await topic(page).selectOption('Securing strike three')
  await button(call(page), 'Get a hint').click()
  await call(page).getByText('Play description').click()
  await expect(call(page)).toContainText('pops out of the catcher’s mitt')
  await button(call(page), 'May run').click()
  await expect(call(page)).toContainText('Correct call!')
  await topic(page).selectOption('All topics')
  await expect(scorecard(page)).toContainText('1 missed')
  await expect(scorecard(page)).toContainText('1 correct')
  await page.getByRole('link', { name: 'Play library' }).click()
  await expect(page.getByRole('heading', { name: 'Play library' })).toBeVisible()
  await topic(page).selectOption(round)
  await expect(page.getByRole('article')).toHaveCount(18)
  await expect(page.getByText('A chopper off the plate')).toBeVisible()
})
