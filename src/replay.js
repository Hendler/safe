import {mountFilm} from './film/view.js'
import {mount3D} from './three/view.js'
import {scene,drawing,camera,situation,cueTime,playTime} from './art/scene.js'
import {icon} from './icons.js'
import {speeds} from './game.js'

const filmContact = {'first-1':.826,'first-3':.82,'catch-1':.508,'catch-2':.78,'catch-3':.344}
const contactTime = {'first-1':.69,'first-3':.69,'catch-1':.51,'catch-2':.78,'catch-3':.51}
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const button = (action,label,symbol) => `<button type="button" data-video="${action}" aria-label="${label}" title="${label}">${icon(symbol)}</button>`
export const speedOptions = speed => speeds.map(n=>`<option value="${n}" ${n===speed?'selected':''}>${n}×</option>`).join('')

let context
export function enableAudio() {
  if (!window.AudioContext) return
  try {
    context ??= new AudioContext()
    if (context.state==='suspended') context.resume().catch(()=>{})
  } catch { /* Audio can be unavailable in embedded browsers. */ }
}
function note(hz,time,length,wave='sine',volume=.07) {
  if (!context || context.state!=='running') return
  const start=context.currentTime+time
  const sound=context.createOscillator(), gain=context.createGain()
  sound.type=wave
  sound.frequency.value=hz
  gain.gain.setValueAtTime(volume,start)
  gain.gain.exponentialRampToValueAtTime(.001,start+length)
  sound.connect(gain).connect(context.destination)
  sound.start(start)
  sound.stop(start+length)
}
export function chime(correct) {
  enableAudio()
  note(correct?523:330,0,.2)
  note(correct?784:247,.1,.3)
}

function scoreBug(play) {
  const {id}=play
  const {outs,occupied,label}=situation(id,play)
  return `<div class="bug${id.startsWith('box-')?' box-view':''}" aria-label="${outs} out${outs===1?'':'s'}, ${label}">
    <div class="bases" aria-hidden="true">${[1,2,3].map(n=>`<i class="${occupied.includes(n)?'occupied':''}"></i>`).join('')}</div>
    <span>${outs} OUT${outs===1?'':'S'}</span></div>`
}

export function mountReplay(host,play,state,explained,save,limit=null) {
  const {id}=play
  let film=(!state.three || !!play.beats) && !state.diagram
  const duration=film?6000:4000
  const startAuto=!reduced.matches && (state.autoplay || explained)
  host.innerHTML=`<div class="broadcast">
    ${scoreBug(play)}
    <span class="shot-caption">Loading play…</span>
    ${explained?`<div class="replay-label">Replay</div><div class="cue ${/^(fly|force)-/.test(id)?'low':id.startsWith('time-')?'middle':''}" hidden>${play.cue}</div>`:''}
    </div>
    <div role="img" aria-label="${play.setup}"></div>
    <div class="controls">
      ${button('toggle','Play','play')}
      ${button('replay','Replay from start','repeat')}
      <input class="timeline" type="range" min="0" max="${duration}" value="0" step="10" aria-label="Play position">
      <span class="clock"></span>
      <label class="speed"><span></span>${icon('down',14)}<select aria-label="Playback speed">${speedOptions(state.speed)}</select></label>
      ${button('expand','Expand animation','fullscreen')}
    </div>`
  const get=s=>host.querySelector(s)
  const picture=get('[role=img]')
  const toggle=get('[data-video=toggle]'), expand=get('[data-video=expand]')
  const timeline=get('.timeline'), clock=get('.clock'), speed=get('.speed select'), cue=get('.cue')
  const restart=get('[data-video=replay]')
  if(limit) {
    timeline.disabled=true
    get('.speed').hidden=true
    restart.disabled=!limit.remaining
  }
  const events=new AbortController()
  const options={signal:events.signal}
  let running=false,frame=0,elapsed=limit?limit.position*duration:startAuto?0:duration,last=0,expanded=false
  let gfx,field,action
  function fallback() {
    gfx?.stop()
    gfx=null
    host.classList.remove('three-d')
    picture.innerHTML=drawing(id,playTime(id,elapsed/duration))
    field=get('.field')
    action=get('.action')
    draw(elapsed)
  }
  function showMotion() {
    gfx?.stop()
    film=false
    host.classList.remove('film')
    if(play.beats) {
      host.classList.add('film')
      get('.shot-caption').textContent=play.topic
    }
    gfx=state.diagram||play.beats?null:mount3D(picture,id,fallback)
    host.classList.toggle('three-d',!!gfx)
    if(!gfx) fallback()
    else draw(elapsed)
    last=performance.now()
  }
  function draw(ms,audible=false) {
    const prev=elapsed
    elapsed=Math.min(duration,Math.max(0,ms))
    // Ease into slow motion approaching the call.
    const fraction=elapsed/duration
    const t=film?fraction:playTime(id,fraction)
    const previous=film?prev/duration:playTime(id,prev/duration)
    const contact=film?(filmContact[id]??(id.startsWith('third')?.54:2)):(contactTime[id]??(id.startsWith('third')?.81:2))
    if (audible && state.sound && t>=contact && previous<contact) {
      note(124,0,.09,'triangle',.35)
      note(352,0,.05,'triangle',.19)
    }
    if(gfx) gfx.draw(t,explained)
    else {
      if (explained) field.setAttribute('viewBox',camera(id,t))
      action.innerHTML=scene(id,t,explained)
    }
    timeline.value=elapsed
    timeline.style.setProperty('--at',fraction*100+'%')
    clock.textContent=`0:0${Math.floor(elapsed/1000)} / 0:0${duration/1000}`
    timeline.setAttribute('aria-valuetext',`${(elapsed/1000).toFixed(1)} of ${duration/1000} seconds`)
    if (cue) {
      cue.hidden=t<(play.beats&&film?.89:film?.84:cueTime(id))
      get('.replay-label').hidden=!cue.hidden
      get('.bug').classList.toggle('hot',!cue.hidden && /^(third|fly)/.test(id))
    }
  }
  function tick(now) {
    if (!running) return
    if(!film || gfx.ready) draw(elapsed+Math.max(0,now-last)*state.speed,true)
    last=now
    if (elapsed>=duration) setRunning(false)
    else frame=requestAnimationFrame(tick)
  }
  function label(btn,text,symbol) {
    btn.title=text
    btn.setAttribute('aria-label',text)
    btn.innerHTML=icon(symbol)
  }
  function setRunning(yes) {
    cancelAnimationFrame(frame)
    running=yes
    label(toggle,yes?'Pause':'Play',yes?'pause':'play')
    if (!yes) {
      limit?.remember(elapsed/duration)
      toggle.disabled=!!limit && elapsed>=duration && !limit.remaining
      return
    }
    if (elapsed>=duration) {
      if(limit) {
        if(!limit.remaining) return setRunning(false)
        restart.disabled=true
        limit.remaining--
        limit.onReplay()
      }
      draw(0)
    }
    last=performance.now()
    frame=requestAnimationFrame(tick)
  }
  function setExpanded(on) {
    expanded=on
    host.classList.toggle('expanded',on)
    document.body.classList.toggle('cinema',on)
    label(expand,on?'Exit expanded view':'Expand animation',on?'shrink':'fullscreen')
    for(const part of document.querySelectorAll('header,main > :not(.workspace),.call-card')) part.inert=on
    if (on) expand.focus()
  }
  get('.speed span').textContent=state.speed+'×'
  speed.addEventListener('change',()=>{
    if(limit) return
    state.speed=Number(speed.value)
    get('.speed span').textContent=state.speed+'×'
    save()
  })
  toggle.onclick=()=>setRunning(!running)
  picture.onclick=()=>toggle.click()
  restart.onclick=()=>{
    if(limit) {
      if(!limit.remaining) return
      limit.remaining--
      restart.disabled=true
      limit.onReplay()
    }
    draw(0)
    setRunning(true)
  }
  expand.onclick=()=>setExpanded(!expanded)
  timeline.oninput=()=>{
    if(limit) return
    const ms=Number(timeline.value)
    setRunning(false)
    draw(ms)
  }
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && expanded) setExpanded(false)
    if (event.target!==document.body || event.metaKey || event.altKey || event.ctrlKey) return
    if (event.code==='Space') { event.preventDefault(); toggle.click() }
  },options)
  document.addEventListener('visibilitychange',()=>{if(document.hidden) setRunning(false)},options)
  reduced.addEventListener('change',()=>{
    if (reduced.matches) { if(!limit) draw(duration); setRunning(false) }
  },options)
  if(film) {
    host.classList.add('film')
    gfx=mountFilm(picture,id,get('.shot-caption'),()=>{
      last=performance.now()
      draw(elapsed)
    },showMotion)
  }
  if(!gfx) showMotion()
  else draw(elapsed)
  setRunning(startAuto&&(!limit||elapsed<duration))
  if(limit) window.addEventListener('pagehide',()=>limit.remember(elapsed/duration),options)
  return ()=>{
    limit?.remember(elapsed/duration)
    gfx?.stop()
    events.abort()
    cancelAnimationFrame(frame)
    if(expanded) setExpanded(false)
  }
}
