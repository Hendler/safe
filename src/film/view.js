import { story } from './story.js'
import { paint, sample } from './render.js'

// Vite hands us URLs here. Only decode the sheets for this play and keep a
// small cache so the immediate review doesn't flash or refetch the photos.
const urls=import.meta.glob('./*.webp',{eager:true,query:'?url',import:'default'})
const url=sheet=>urls['./'+sheet+'.webp']
const cache=new Map()
export function loadSheet(sheet) {
  const cached=cache.get(sheet)
  cache.delete(sheet)
  if(cached) {
    cache.set(sheet,cached)
    return cached
  }
  const image=new Image()
  image.src=url(sheet)
  const decoding=image.decode().then(()=>image).catch(error=>{
    if(cache.get(sheet)===decoding) cache.delete(sheet)
    throw error
  })
  cache.set(sheet,decoding)
  if(cache.size>8) cache.delete(cache.keys().next().value)
  return decoding
}

export function poster(id) {
  const shots=story(id)
  // Vary the preview across the three situations in a topic.
  const variation=Number(id.at(-1))-1
  const {cell,grid=2,sheet}=shots.at(-1).board
    ? sample(shots,id==='lane-2'?.36:variation*.16).shot
    : sample(shots,[.38,.55,.24][variation]).shot
  return {src:url(sheet),size:grid*100,left:cell%grid*100,top:Math.floor(cell/grid)*100}
}

export function mountFilm(host,id,label,onReady,onFallback) {
  const shots=story(id)
  const canvas=document.createElement('canvas')
  canvas.width=768
  canvas.height=512
  canvas.className='field filmfield'
  canvas.setAttribute('aria-hidden','true')
  const ctx=canvas.getContext('2d',{alpha:false})
  if(!ctx || !shots?.length) return null
  host.replaceChildren(canvas)
  const sheets=new Map()
  let disposed=false,ready=false
  const names=[...new Set(shots.map(shot=>shot.sheet))]
  Promise.all(names.map(async name=>sheets.set(name,await loadSheet(name)))).then(()=>{
    if(disposed) return
    ready=true
    onReady()
  }).catch(()=>{ if(!disposed) onFallback() })

  return {
    get ready(){return ready},
    draw(t,review) {
      if(!ready || disposed) return
      const {shot,index,local}=sample(shots,t)
      paint(ctx,sheets.get(shot.sheet),shot,local,review)
      if(canvas.dataset.shot!==String(index)){
        canvas.dataset.shot=index
        label.textContent=shot.caption || 'Frame '+(index+1)+' of '+shots.length
      }
    },
    stop(){disposed=true},
  }
}
