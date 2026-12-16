import * as T from 'three'
import {world} from './world.js'
import field from './assets/field.webp?inline'
import clay from './assets/clay.webp?inline'
import backstop from './assets/backstop.webp?inline'

// Keep one WebGL context across questions. Textures are bundled for both
// Pages and the offline file. No CDN, network loader or runtime asset path.
let device, current, redraw
function createDevice() {
  const canvas=document.createElement('canvas')
  const options={alpha:false,antialias:true,powerPreference:'high-performance'}
  const context=canvas.getContext('webgl2',options)
  if(!context) return null
  const renderer=new T.WebGLRenderer({canvas,context,...options})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.toneMapping=T.NeutralToneMapping
  renderer.toneMappingExposure=1.04
  canvas.className='field'
  canvas.setAttribute('aria-hidden','true')
  const loader=new T.TextureLoader()
  function load(url,repeat) {
    const map=loader.load(url,()=>redraw?.(),undefined,()=>{device.failed=true;redraw?.()})
    map.colorSpace=T.SRGBColorSpace
    if (repeat) {
      map.wrapS=map.wrapT=T.RepeatWrapping
      map.repeat.set(repeat,repeat)
      map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
    }
    return map
  }
  const textures={field:load(field),backstop:load(backstop),clay:load(clay,9.4),infield:load(clay,22)}
  const grass=document.createElement('canvas')
  grass.width=grass.height=256
  const ctx=grass.getContext('2d')
  const image=ctx.createImageData(256,256)
  let seed=97
  for(let j=0;j<image.data.length;j+=4) {
    seed=(seed*16807)%2147483647
    const shade=164+88*(seed/2147483647)
    image.data.set([shade,shade,shade,255],j)
  }
  ctx.putImageData(image,0,0)
  textures.turf=new T.CanvasTexture(grass)
  textures.turf.wrapS=textures.turf.wrapT=T.RepeatWrapping
  textures.turf.repeat.set(17,17)
  canvas.addEventListener('webglcontextlost',()=>redraw?.())
  return {renderer,canvas,context,textures}
}

export function mount3D(host,id,onFallback) {
  try {
    if(device===undefined) device=createDevice()
    if(!device || device.failed || device.context.isContextLost()) return null
    const {renderer,canvas,textures,context}=device
    // Upload the next scene before dropping the previous material references.
    // Shared shaders can then stay compiled across successive questions.
    let previous
    if(current?.id!==id) {
      previous=current
      current=world(id,textures)
    }
    host.replaceChildren(canvas)
    const label=document.createElement('div')
    label.className='play-caption'
    host.append(label)
    let last,explained,disposed=false
    let width
    const size=()=>{
      const target=Math.round(Math.max(240,Math.min(1200,host.clientWidth*window.devicePixelRatio)))
      if (target===width) return
      width=target
      renderer.setSize(width,Math.round(width/1.5),false)
      if(last!==undefined) draw(last,explained)
    }
    function draw(t,review) {
      if(disposed) return
      last=t
      explained=review
      if (device.failed || context.isContextLost()) return onFallback()
      try {
        const caption=current.frame(t,review)
        label.hidden=!caption
        if(label.textContent!==caption) label.textContent=caption
        renderer.render(current.root,current.camera)
        if(previous) {previous.dispose();previous=null}
      } catch(error) {
        console.error('3D replay failed',error)
        onFallback()
      }
    }
    size()
    const observer=new ResizeObserver(size)
    observer.observe(host)
    redraw=()=>draw(last,explained)
    return {draw,stop(){
      disposed=true
      previous?.dispose()
      observer.disconnect()
      redraw=null
    }}
  }catch(error){
    console.error('3D view unavailable',error)
    return null
  }
}
