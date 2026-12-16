import { expect,test } from '@playwright/test'
import { lineup } from '../src/game.js'

test.use({ viewport:{width:480,height:900} })

test.beforeEach(async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  expect(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true)
})

test('WebGL draws the four play views, scrubs, and switches to the offline diagram',async ({page})=>{
  test.setTimeout(150_000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto('/')
  await page.locator('[data-do=settings]').click()
  await page.getByRole('radio',{name:'3D motion'}).check()
  await page.getByRole('button',{name:'Done'}).click()
  const picture=page.getByRole('img')
  const canvas=picture.locator('canvas:not(.filmfield)')
  await expect(canvas).toBeVisible()
  const seek=page.getByRole('slider')
  for(const id of ['first-1','first-2','tag-2','zone-1','box-3','time-1']){
    await page.locator('[data-do=jump]').nth(lineup.indexOf(id)).click()
    await expect(canvas).toBeVisible()
    const end=await canvas.screenshot()
    expect(end.length).toBeGreaterThan(6000)
    await seek.press('Home')
    expect((await canvas.screenshot()).equals(end)).toBe(false)
    await page.locator('[data-do=answer]').first().click()
    await expect(canvas).toBeVisible()
    await expect(page.locator('.cue')).toBeVisible()
  }
  expect(errors).toEqual([])
  await page.locator('[data-do=settings]').click()
  await page.getByRole('radio',{name:'Diagram'}).check()
  await page.getByRole('button',{name:'Done'}).click()
  await expect(picture.locator('svg.field')).toBeVisible()
  await page.reload()
  await expect(picture.locator('svg.field')).toBeVisible()
})

test('a device without WebGL retains playback and annotated feedback',async ({page})=>{
  await page.addInitScript(()=>{
    localStorage.setItem('safe.practice.v1',JSON.stringify({three:true}))
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type==='webgl2'?null:get.call(this,type,...args)
    }
  })
  await page.goto('/')
  await page.locator('[data-do=answer]').first().click()
  await expect(page.getByRole('img').locator('svg.field')).toBeVisible()
  await expect(page.locator('.cue')).toBeVisible()
})

test('every lesson has a six-second photo sequence, a seekable opening and a marked review',async ({page})=>{
  test.setTimeout(180_000)
  await page.setViewportSize({width:360,height:780})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('/')
  const film=page.locator('canvas.filmfield[data-shot]')
  const seek=page.getByRole('slider')
  const pixels=()=>film.evaluate(canvas=>canvas.toDataURL())
  for(const [i,id] of lineup.entries()){
    await page.locator('[data-do=jump]').nth(i).click()
    await expect(film,id).toBeVisible()
    await expect(seek).toHaveValue('6000')
    const end=await film.getAttribute('data-shot')
    expect(Number(end),id).toBeGreaterThan(0)
    const before=i===0 ? await pixels() : null
    await seek.press('Home')
    await expect(film,id).toHaveAttribute('data-shot','0')
    await page.locator('[data-do=answer]').first().click()
    await expect(film,id).toHaveAttribute('data-shot',end)
    await expect(page.locator('.cue')).toBeVisible()
    if(before) expect(before).not.toBe(await pixels())
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id).toBe(true)
  }
  expect(errors).toEqual([])
})

test('a missing photo retains an interactive diagram when 3D is unavailable',async ({page})=>{
  await page.addInitScript(()=>{
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type==='webgl2'?null:get.call(this,type,...args)
    }
  })
  await page.route('**/*.webp',route=>route.abort())
  await page.goto('/')
  await expect(page.locator('svg.field')).toBeVisible()
  await page.locator('[data-do=answer]').first().click()
  await expect(page.locator('svg.field')).toBeVisible()
  await expect(page.locator('.cue')).toBeVisible()
  await page.getByRole('slider').press('Home')
  await expect(page.locator('.cue')).toBeHidden()
})
