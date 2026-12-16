import { expect,test } from '@playwright/test'
import { lineup } from '../src/game.js'

test.use({ reducedMotion:'reduce',viewport:{width:480,height:900} })

test('WebGL draws the four play views, scrubs, and switches to the offline diagram',async ({page})=>{
  test.setTimeout(90_000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto('/')
  const picture=page.getByRole('img')
  const canvas=picture.locator('canvas')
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
    if(process.env.CI) {
      const clip=await canvas.screenshot({type:'jpeg',quality:65})
      console.log('Frame',id,clip.toString('base64'))
    }
  }
  expect(errors).toEqual([])
  await page.locator('[data-do=settings]').click()
  await page.getByRole('checkbox',{name:'Use illustrated diagrams'}).check()
  await page.getByRole('button',{name:'Done'}).click()
  await expect(picture.locator('svg.field')).toBeVisible()
  await page.reload()
  await expect(picture.locator('svg.field')).toBeVisible()
})

test('a device without WebGL retains playback and annotated feedback',async ({page})=>{
  await page.addInitScript(()=>{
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
