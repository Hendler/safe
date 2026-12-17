import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-700.css'
import '@fontsource/inter/latin-800.css'
import '@fontsource/montserrat/latin-900-italic.css'
import './style.css'
import {mountCourses} from './courses.js'
import {offerSupport,supportInFooter,supportOnProgress} from './support.js'
import {mountExams} from './academy/view.js'
import {notice,terms,rulesUrl} from './terms.js'
import { icon,logo } from './icons.js'
import { signal } from './art/signals.js'
import { drawing } from './art/scene.js'
import { poster } from './film/view.js'
import { mountScenes } from './film/scenes.js'
import { downloadClip } from './art/export.js'
import { mountReplay,chime,speedOptions } from './replay.js'
import { initial,restore,storageKey,byId,topics,drills,sameIds,lineup,newSession,answer,advance,score } from './game.js'

const header=document.querySelector('header'), main=document.querySelector('main')
const dialog=document.querySelector('dialog'), storage=document.querySelector('#storage')
let state=initial()
try { state=restore(localStorage.getItem(storageKey)) } catch { storage.hidden=false }
function save(){
  try {
    localStorage.setItem(storageKey,JSON.stringify(state))
    storage.hidden=true
  } catch { storage.hidden=false }
}

const pages={practice:'Practice',library:'Play library',scenes:'Scenes',exams:'Exams',progress:'Progress'}
const footer=document.createElement('footer')
footer.innerHTML='<p>Independent umpire practice · Free to use · No warranty</p><p><a href="'+rulesUrl+'">Little League rulebooks</a> · '+notice+'</p>'
supportInFooter(footer)
document.body.append(footer)
const hints={
  first:'Compare two moments. When does the fielder have both the ball and the base? When does the runner touch first?',
  tag:'Watch the glove all the way through the slide. Check the runner’s contact with second when the glove touches them.',
  fair:'Watch where the ball stops or crosses first. The chalk is part of fair territory.',
  catch:'Look for ground contact, secure possession, and whether the fielder starts a voluntary transfer.',
  third:'Check first base and count the outs at the time of the pitch.',
  fly:'Check the runners, outs and type of hit. Could an infielder catch it with ordinary effort?',
}
let page='practice', filter='All topics', savedOnly=false, stop
const current=()=>byId.get(state.session[state.cursor])
const number=n=>String(n).padStart(2,'0')
const btn=(action,label,symbol,extra='')=>`<button data-do="${action}" class="icon-btn" aria-label="${label}" title="${label}" ${extra}>${icon(symbol)}</button>`
function nav(){
  header.innerHTML=`<div class="wrap">
    <a href="#practice" aria-label="Safe — Practice">${logo}</a>
    <nav aria-label="Main">${Object.entries(pages).map(([key,label])=>`
      <a href="#${key}" ${page===key?'aria-current="page"':''}>${icon(key,19)}${label}</a>`).join('')}</nav>
    <div class="tools">
      ${btn('audio',state.sound?'Mute sounds':'Enable sounds',state.sound?'sound':'mute')}
      ${btn('settings','Practice settings','settings')}
    </div>
  </div>`
}
function topicIds(topic){
  if (topic==='All topics') return lineup
  return drills.find(d=>d.name===topic)?.ids ?? lineup.filter(id=>byId.get(id).topic===topic)
}
function selectTopic(value) {
  const option=t=>`<option ${t===value?'selected':''}>${t}</option>`
  const label=drills.some(d=>d.name===value)?value.split(' · ')[0]:value
  return `<label class="filter">${icon('filter',18)}<span>${label}</span>${icon('down',16)}
    <select aria-label="Filter by topic">
      ${value==='Missed plays'?'<option disabled selected>Missed plays</option>':''}
      ${option('All topics')}
      <optgroup label="Rounds">${drills.map(d=>option(d.name)).join('')}</optgroup>
      <optgroup label="Topics">${topics.map(option).join('')}</optgroup>
    </select></label>`
}
function heading(text,end=''){
  return `<div class="heading"><h1 tabindex="-1">${text}<i aria-hidden="true"></i></h1>${end}</div>`
}
function bookmark(id){
  const marked=state.saved.includes(id)
  return btn('bookmark',marked?'Remove from saved plays':'Save play','bookmark',`data-id="${id}" aria-pressed="${marked}"`)
}
function positionLabel(){
  return `<div class="meta"><span>Play ${number(state.cursor+1)} <span>of ${state.session.length}</span></span>${bookmark(current().id)}</div>`
}
function questionCard(play) {
  return `${positionLabel()}
    <h2>${play.title}</h2>
    <p class="setup">${play.prompt??play.setup}</p>
    <fieldset class="${play.beats?'academy-choices':''}"><legend>${play.question}</legend><div class="choices">
    ${play.choices.map((choice,i)=>`<button data-do="answer" data-index="${i}">${play.beats?'<span aria-hidden="true">'+(i+1)+'</span>':signal(choice)}${choice}</button>`).join('')}
    </div></fieldset>
    <div class="hint" hidden id="hint">${play.hint??hints[play.id.split('-')[0]]}
      ${play.prompt?`<details><summary>Play description</summary>${play.setup}</details>`:''}</div>
    <div class="card-tools">
      <button data-do="hint" aria-expanded="false" aria-controls="hint">${icon('hint',18)}Get a hint</button>
      ${score(state).answered.length<state.session.length-1?`<button data-do="skip">Skip play${icon('arrow',17)}</button>`:''}
    </div>`
}
function resultCard(play) {
  const pick=state.picks[play.id], correct=pick===play.answer
  const done=score(state).answered.length===state.session.length
  return `${positionLabel()}
    <div id="decision" class="ruling ${correct?'correct':'missed'}">
      <span class="dot">${icon(correct?'check':'close',16)}</span>${correct?'Correct call!':'Incorrect call'}
    </div>
    <h2 tabindex="-1" aria-describedby="decision reason">${play.choices[play.answer]}</h2>
    <p class="your-call">You called <strong>${play.choices[pick]}</strong></p>
    <p class="reason" id="reason">${play.explanation}</p>
    <div class="refs"><a class="source" href="${play.source}" target="_blank" rel="noopener noreferrer" title="${play.source.includes('spanish-baseball')?'Official Spanish rulebook':'Little League guidance'}">${icon('book',18)}${play.rule}${play.source.includes('spanish-baseball')&&!play.rule.includes('ES')?' · ES':''}${icon('external',15)}</a>
      <button class="source" data-do="download" title="Download this teaching animation as an SVG">${icon('download',17)}Save SVG</button></div>
    <button data-do="next" class="primary">${done?'See results':'Next play'}${icon('arrow',20)}</button>`
}
function scorecard(){
  const {correct,missed}=score(state)
  const groups=sameIds(state.session,lineup)?drills:[{ids:state.session}]
  return `<section class="scorecard" aria-label="Session scorecard">
    <div class="score-info"><h2>${icon('score',20)}Scorecard</h2>
    <div class="score"><span><i class="dot correct">${icon('check',13)}</i>${correct} correct</span><span><i class="dot missed">${icon('close',13)}</i>${missed.length} missed</span></div></div>
    ${groups.map(({name,ids})=>`${name?`<h3>${name}</h3>`:''}
    <div class="track">${ids.map(id=>{
      const i=state.session.indexOf(id)
      const status=!(id in state.picks)?'unanswered':missed.includes(id)?'missed':'correct'
      const title=`Play ${i+1}, ${byId.get(id).title}, ${status}`
      return `<button title="${title}" aria-label="${title}" class="${status}" data-do="jump" data-index="${i}" ${i===state.cursor&&!state.finished?'aria-current="step"':''}>${i+1}</button>`
    }).join('')}</div>`).join('')}</section>`
}
function practice(){
  if (state.finished) return summary()
  const play=current(), explained=play.id in state.picks
  const topic=sameIds(state.session,lineup) ? 'All topics' :
    drills.find(d=>sameIds(d.ids,state.session))?.name ??
    (sameIds(state.session,topicIds(play.topic))?play.topic:'Missed plays')
  main.innerHTML=heading('Make the call',`<div class="context"><span>${icon('cap',22)}Little League Majors</span>${selectTopic(topic)}</div>`)+
    `<div class="workspace">
      <section class="replay" aria-label="Animated play"></section>
      <section class="call-card ${explained?'response':''}" aria-label="Umpire call" aria-live="polite">
        ${explained?resultCard(play):questionCard(play)}
      </section>
    </div>`+scorecard()
  stop=mountReplay(main.querySelector('.replay'),play,state,explained,save)
}
function summary() {
  const {correct,missed}=score(state)
  main.innerHTML=heading('Session results')+`<section class="summary">
    ${signal(missed.length?'Out':'Safe')}
    <h2>${correct} of ${state.session.length} correct</h2>
    <p>${missed.length?'Select any play on the scorecard to review the call.':'Perfect session! You got every call right.'}</p>
    <div class="actions">
    ${missed.length?`<button class="primary" data-do="misses">Retry missed plays ${icon('repeat',18)}</button>`:''}
    <button class="${missed.length?'secondary':'primary'}" data-do="restart">Practice again</button>
    <a class="secondary" href="#library/courses">Browse courses</a>
    </div></section>`+scorecard()
  offerSupport(main,state.session)
}

const thumbnails=new Map()
function thumbnail(id){
  if(!state.diagram && (!state.three || byId.get(id).beats)) {
    const {src,size,left,top}=poster(id)
    return `<span class="photo-tile"><img alt="" loading="lazy" src="${src}" style="width:${size}%;height:${size}%;left:-${left}%;top:-${top}%"></span>`
  }
  if(!thumbnails.has(id)){
    const t=id.startsWith('first')?.68:id.startsWith('fly')?.54:.74
    const svg=drawing(id,t).replace('<svg ','<svg width="540" height="360" ')
    thumbnails.set(id,URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'})))
  }
  return `<img src="${thumbnails.get(id)}" alt="" width="540" height="360" loading="lazy">`
}
function library(){
  const courses=location.hash==='#library/courses'
  const controls=courses
    ? '<button class="secondary course-toggle" aria-controls="courses">Expand all</button>'
    : selectTopic(filter)
  main.innerHTML=heading('Play library',controls)+`
    <div class="subnav">
      <button aria-pressed="${!courses&&!savedOnly}" data-do="all">All plays</button>
      <a href="#library/courses" ${courses?'aria-current="page"':''}>Courses</a>
      <button aria-pressed="${!courses&&savedOnly}" data-do="saved">Saved</button>
    </div>`
  if(courses)return mountCourses(main,state,thumbnail)
  const active=new Set(topicIds(filter))
  const ids=Array.from(byId.keys()).filter(id=>active.has(id)&&(!savedOnly||state.saved.includes(id)))
  main.insertAdjacentHTML('beforeend',`
    <div class="catalog">${ids.map(id=>{
      const p=byId.get(id)
      return `<article><button class="tile" data-do="open" data-id="${id}">
        ${thumbnail(id)}
        <span>${p.topic} · ${id.at(-1)} of 3</span><strong>${p.title}</strong>
        </button>${bookmark(id)}</article>`
    }).join('')}</div>
    ${ids.length?'':'<p class="empty">No saved plays here yet. Use the bookmark on a play to save it.</p>'}`)
}
function progress(){
  const history=Object.values(state.history), attempts=history.reduce((n,r)=>n+r.attempts,0)
  const correct=history.reduce((n,r)=>n+r.correct,0)
  const missed=history.filter(r=>!r.last).length
  main.innerHTML=heading('Your progress')+`
    <section class="stats">
      <div><strong>${history.length} / ${lineup.length}</strong>Plays tried</div>
      <div><strong>${attempts}</strong>Calls made</div>
      <div><strong>${attempts?Math.round(100*correct/attempts)+'%':'—'}</strong>Accuracy</div>
    </section>
    <div class="history"><h2>Latest calls by topic</h2>
      ${topics.map(topic=>{
        const ids=lineup.filter(id=>byId.get(id).topic===topic)
        const count=ids.filter(id=>state.history[id]?.last).length
        return `<button data-do="topic" data-topic="${topic}"><strong>${topic}</strong><span>${count} / 3 correct</span>${icon('arrow',17)}</button>`
      }).join('')}
    </div>
    <div class="actions">
      <button class="primary" data-do="restart">Practice all ${icon('arrow',18)}</button>
      ${missed?`<button class="secondary" data-do="review">Retry missed plays (${missed})</button>`:''}
    </div><p class="note">Attempts and bookmarks are stored in this browser only.</p>`
  supportOnProgress(main)
}

function scenes(){
  main.innerHTML=heading('Scene review',`<button class="secondary export-review">${icon('download',17)}Export review</button>`)+
    '<div id="scenes"></div>'
  stop=mountScenes(main.querySelector('#scenes'),main.querySelector('.export-review'),current().id)
}

function exams(){stop=mountExams(main,state)}
function licensing(){main.innerHTML=terms()}
function render(focus=true){
  stop?.()
  stop=null
  nav()
  ;({practice,library,scenes,exams,terms:licensing,progress})[page]()
  if (focus) {
    main.querySelector('h1').focus({preventScroll:true})
    window.scrollTo(0,0)
  }
}
function changePage(){
  const route=location.hash.slice(1).split('/')[0]
  page=Object.hasOwn(pages,route)||route==='terms'?route:'practice'
  render(false)
  window.scrollTo(0,0)
}
function showPlay(){
  save()
  if (page!=='practice') location.hash='practice'
  else render()
}
function start(ids) {
  newSession(state,ids)
  showPlay()
}
function settings(){
  dialog.innerHTML=`
    <div class="dialog-top"><h2 id="settings-title">Practice settings</h2>${btn('close','Close','close')}</div>
    <fieldset class="views"><legend>Play view</legend>
      <label><input type="radio" name="view" value="film" ${!state.three&&!state.diagram?'checked':''}>Photo replay</label>
      <label><input type="radio" name="view" value="three" ${state.three?'checked':''}>3D motion</label>
      <label><input type="radio" name="view" value="diagram" ${state.diagram?'checked':''}>Diagram</label>
    </fieldset>
    <label>Autoplay new plays<input type="checkbox" name="autoplay" ${state.autoplay?'checked':''}></label>
    <label>Sound effects<input name="sound" type="checkbox" ${state.sound?'checked':''}></label>
    <label>Playback speed<select name="speed">${speedOptions(state.speed)}</select></label>
    <p>Photos are AI-generated illustrations. Rounds 4–10 use photo introductions and animated diagrams. Rounds 1–3 also support 3D with WebGL 2.</p>
    <p>After each call, a replay highlights the ruling. If reduced motion is on, press play to animate.</p>
    <p>Practice uses Little League Baseball Majors regular-season rules. Independent training aid.</p>
    <button class="primary" data-do="close">Done</button>`
  dialog.showModal()
}
document.addEventListener('change',event=>{
  const el=event.target
  if(el.closest('.filter')) {
    if (page==='library') {filter=el.value;library()}
    else { newSession(state,topicIds(el.value),false); showPlay() }
  }
  if (el.closest('dialog')){
    if(el.name==='view') {
      state.diagram=el.value==='diagram'
      state.three=el.value==='three'
      render(false)
    }
    if(el.name==='speed') state.speed=Number(el.value)
    if(el.name==='autoplay') state.autoplay=el.checked
    if(el.name==='sound') {
      state.sound=el.checked
      if(state.sound) chime(true)
    }
    save()
  }
})
dialog.addEventListener('close',()=>{
  const speed=main.querySelector('.speed select')
  if(speed) {
    speed.value=String(state.speed)
    speed.dispatchEvent(new Event('change'))
  }
  nav()
  header.querySelector('[data-do=settings]').focus()
})
document.addEventListener('click',event=>{
  const control=event.target.closest('button[data-do]')
  if(!control) return
  const {do:action,id,index,topic}=control.dataset
  switch(action) {
    case 'download': downloadClip(current());break
    case 'settings': settings();break
    case 'close': dialog.close();break
    case 'audio':
      state.sound=!state.sound
      if(state.sound) chime(true)
      nav()
      header.querySelector('[data-do=audio]').focus()
      save()
      break
    case 'hint': {
      const hint=main.querySelector('.hint')
      hint.hidden=!hint.hidden
      control.setAttribute('aria-expanded',String(!hint.hidden))
      control.innerHTML=icon('hint',18)+(hint.hidden?'Get a hint':'Hide hint')
      break
    }
    case 'answer': {
      const play=current()
      if(play.id in state.picks) return
      answer(state,Number(index))
      save()
      if(state.sound) chime(play.answer===Number(index))
      render(false)
      main.querySelector('.response h2').focus({preventScroll:true})
      const top=main.querySelector('.replay').getBoundingClientRect().top
      // Bring the next action into reach on phones without scrolling the
      // replay off screen, even after a long question or hint.
      const bottom=main.querySelector('[data-do=next]').getBoundingClientRect().bottom
      const shift=matchMedia('(max-width: 680px)').matches ? Math.max(0,bottom+12-innerHeight) : 0
      if(top<0 || shift>0) window.scrollBy(0,Math.min(top-8,shift))
      break
    }
    case 'skip':
    case 'next': advance(state);showPlay();break
    case 'jump': state.cursor=Number(index);state.finished=false;showPlay();break
    case 'bookmark': {
      state.saved=state.saved.includes(id)?state.saved.filter(key=>key!==id):[...state.saved,id]
      save()
      if (page==='library'&&savedOnly) library()
      else {
        const parent=control.parentNode
        control.outerHTML=bookmark(id)
        parent.querySelector('[data-do=bookmark]').focus({preventScroll:true})
      }
      break
    }
    case 'open':
      if (!state.session.includes(id)) newSession(state,lineup,false)
      state.cursor=state.session.indexOf(id)
      state.finished=false
      showPlay()
      break
    case 'topic': start(topicIds(topic));break
    case 'course': {
      const ids=topic?topicIds(topic):drills[Number(index)].ids
      newSession(state,ids,false)
      if(id) state.cursor=ids.indexOf(id)
      showPlay()
      break
    }
    case 'restart': start(page==='practice'?state.session:lineup);break
    case 'misses': start(score(state).missed);break
    case 'review': start(lineup.filter(id=>state.history[id]?.last===false));break
    case 'all':
    case 'saved':
      savedOnly=action==='saved'
      if(location.hash==='#library/courses')location.hash='library'
      else library()
      break
  }
})
window.addEventListener('storage',event=>{
  if (event.key!==storageKey && event.key!==null) return
  state=restore(event.newValue)
  if(page==='scenes'||page==='exams') return
  if (dialog.open) dialog.close()
  render(false)
})
window.addEventListener('hashchange',changePage)
changePage()
