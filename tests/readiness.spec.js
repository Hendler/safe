import {expect, test} from '@playwright/test'
import {text} from 'node:stream/consumers'
import {byId, storageKey} from '../src/game.js'
import {begin, examKey, questions, record} from '../src/academy/exams.js'

const button = (page, name) => page.getByRole('button', {name, exact:true})
const choice = (page, part, index) => page.locator(`[data-part="${part}"] [data-choice="${index}"]`)
const saved = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), examKey)
const practice = page => page.evaluate(key => localStorage.getItem(key), storageKey)
const field = page => page.getByRole('checkbox', {name:'On-field practice completed with a mentor'})
const fits = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)

// Seed only prior decisions. The browser must present and grade the last
// play, unlock the field report and generate the actual SVG.
function through(mode, remaining) {
  const run = begin(mode, () => .37)
  if (mode === 'final') {
    const safety = run.ids.findIndex(id => byId.get(id).safety)
    run.ids.push(...run.ids.splice(safety, 1))
  }
  for (let i = 0; i < run.ids.length - remaining; i++) {
    record(mode, run, questions(mode, run, i).map(q => q.answer))
  }
  return run
}

async function seed(page, data) {
  await page.addInitScript(({key, data}) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data))
  }, {key:examKey, data})
  await page.goto('/#exams')
}

async function submit(page, values) {
  for (const [i, value] of values.entries()) await choice(page, i, value).click()
  await button(page, 'Submit call').click()
}

test.use({contextOptions:{reducedMotion:'reduce'}})

test('assessment explains each call immediately and resumes without changing practice', async ({page}) => {
  await page.goto('/')
  await button(page.getByRole('region', {name:'Umpire call'}), 'Out').click()
  const scorecard = await practice(page)
  expect(scorecard).toBeTruthy()
  await page.goto('/#exams')
  await button(page, 'Start assessment').click()
  const {assessment} = await saved(page)
  expect(assessment.ids).toHaveLength(25)
  const first = byId.get(assessment.ids[0])
  const second = byId.get(assessment.ids[1])
  await expect(page.locator('.filmfield[data-shot]')).toBeVisible()
  await button(page, 'Replay from start').click()
  await expect(button(page, 'Replay from start')).toBeDisabled()
  expect((await saved(page)).assessment.replayed).toBe(true)
  await submit(page, [1 - first.answer])
  const feedback = page.locator('.exam-feedback')
  await expect(feedback).toContainText(first.explanation)
  await expect(feedback.getByRole('link').first()).toHaveAttribute('href', first.source)
  await button(page, 'Continue').click()
  await expect(page.locator('main')).toContainText(second.question)
  await page.reload()
  await button(page, 'Resume assessment').click()
  await expect(page.locator('main')).toContainText(second.question)
  await expect(button(page, 'Replay from start')).toBeEnabled()
  expect((await saved(page)).assessment.answers).toEqual([[1 - first.answer]])
  expect(await practice(page)).toEqual(scorecard)
})

test('a final answer advances without disclosing the ruling, even after reload', async ({page}) => {
  await page.goto('/#exams')
  await button(page, 'Start final exam').click()
  const {final} = await saved(page)
  expect(final.ids).toHaveLength(60)
  const [first, second] = final.ids.map(id => byId.get(id))
  await expect(button(page, 'Get a hint')).toBeHidden()
  await expect(button(page, 'Replay from start')).toBeDisabled()
  await expect(page.getByRole('slider', {name:'Play position'})).toBeDisabled()
  await expect(page.locator('main')).not.toContainText(first.explanation)
  await submit(page, [1 - first.answer])
  await expect(page.locator('main')).toContainText(second.question)
  await expect(page.locator('.exam-feedback')).toBeHidden()
  await expect(page.locator('main')).not.toContainText(first.explanation)
  await page.reload()
  await button(page, 'Resume final exam').click()
  await expect(page.locator('main')).toContainText(second.question)
  await expect(page.locator('.exam-feedback')).toBeHidden()
  expect((await saved(page)).final.answers).toEqual([[1 - first.answer]])
})

test('the game submits the pitch and follow-up together, then moves to the other team', async ({page}) => {
  await page.goto('/#exams')
  await button(page, 'Start game').click()
  const {game} = await saved(page)
  expect(game.ids).toHaveLength(12)
  const parts = questions('game', game, 0)
  await choice(page, 0, parts[0].answer).click()
  await expect(button(page, 'Submit call')).toBeDisabled()
  expect((await saved(page)).game.answers).toEqual([])
  await choice(page, 1, parts[1].answer).click()
  await button(page, 'Submit call').click()
  await expect(page.locator('.exam-feedback')).toBeVisible()
  await button(page, 'Continue').click()
  await expect(page.locator('main')).toContainText(questions('game', game, 1)[1].question)
  expect((await saved(page)).game.answers).toEqual([parts.map(q => q.answer)])
})

test.describe('phone readiness', () => {
  test.use({isMobile:true, hasTouch:true, viewport:{width:360, height:780}})

  test('finish the game and final, review calls, then download a named practice certificate', async ({page}) => {
    const game = through('game', 1), final = through('final', 1)
    await seed(page, {game, final})
    await button(page, 'Resume game').tap()
    const parts = questions('game', game, 11)
    expect(parts).toHaveLength(5)
    await expect(page.locator('main')).toContainText(parts[4].question)
    await expect(page.locator('.game-line')).toContainText('Bottom 6')
    expect(await fits(page)).toBe(true)
    await submit(page, parts.map(q => q.answer))
    await expect(page.locator('.exam-feedback')).toBeVisible()
    await button(page, 'Continue').tap()
    await expect(page.locator('.exam-results')).toContainText('12 of 12 plays fully correct')
    await button(page, 'All exams').tap()
    await expect(field(page)).toBeDisabled()
    await button(page, 'Resume final exam').tap()
    await submit(page, [byId.get(final.ids.at(-1)).answer])
    await expect(page.locator('.exam-results')).toContainText('60 of 60 correct')
    await expect(page.locator('.exam-results .exam-status')).toHaveText('Passed')
    await button(page, 'Review calls').tap()
    await expect(page.locator('.exam-feedback')).toContainText(byId.get(final.ids[0]).explanation)
    await expect(button(page, 'Replay from start')).toBeEnabled()
    await button(page, 'All exams').tap()
    await field(page).tap()
    await page.reload()
    await expect(field(page)).toBeChecked()
    await page.getByLabel('Name for certificate').fill('Chris & Ray <Jr>')
    expect(await fits(page)).toBe(true)
    const pending = page.waitForEvent('download')
    await button(page, 'Download certificate').tap()
    const file = await pending
    expect(file.suggestedFilename()).toBe('safe-readiness.svg')
    const source = await text(await file.createReadStream())
    expect(source).toContain('Chris &amp; Ray &lt;Jr&gt;')
    expect(source).toContain('60 / 60')
    expect(source).toContain('not an official certification or appointment')
    expect(JSON.stringify(await saved(page))).not.toContain('Chris')
  })

  test('one missed safety call blocks a certificate despite 59 correct answers', async ({page}) => {
    const final = through('final', 1)
    await seed(page, {game:through('game', 0), final})
    const last = byId.get(final.ids.at(-1))
    expect(last.safety).toBe(true)
    await button(page, 'Resume final exam').tap()
    await submit(page, [1 - last.answer])
    await expect(page.locator('.exam-results')).toContainText('59 of 60 correct')
    await expect(page.locator('.exam-results .exam-status')).toHaveText('More practice needed')
    await expect(page.locator('.exam-results')).toContainText('Safety calls missed 1')
    await button(page, 'All exams').tap()
    await expect(field(page)).toBeDisabled()
    await expect(button(page, 'Download certificate')).toBeHidden()
    expect((await saved(page)).final.answers).toHaveLength(60)
  })
})

test('a fully watched final play stays at its last frame after leaving or reloading',async ({page})=>{
  const final=begin('final')
  final.position=1
  await seed(page,{final})
  for(let i=0;i<2;i++){
    await button(page,'Resume final exam').click()
    const slider=page.getByRole('slider',{name:'Play position'})
    await expect(slider).toHaveValue('6000')
    await expect(button(page,'Play')).toBeDisabled()
    await expect(button(page,'Replay from start')).toBeDisabled()
    if(i===0) await page.reload()
  }
  await submit(page,[0])
  await expect(button(page,'Play')).toBeEnabled()
  expect((await saved(page)).final.position).toBeUndefined()
})

test('terms and source links accompany the app and carry both license notices',async({page})=>{
  await page.goto('/')
  await page.getByRole('link',{name:'Terms & licenses'}).click()
  await expect(page.getByRole('heading',{name:'SAFE terms of use'})).toBeVisible()
  const terms=page.locator('.terms-doc')
  await expect(terms).toContainText('AGPL-3.0-only')
  await expect(terms).toContainText('CC BY-NC-ND 4.0')
  await expect(terms).toContainText('No warranty')
  await expect(terms.locator('a[href*="github.com/Hendler/safe"]')).toHaveCount(1)
  await terms.locator('summary').click()
  await expect(terms.locator('pre')).toContainText('GNU AFFERO GENERAL PUBLIC LICENSE')
  expect(await fits(page)).toBe(true)
})
