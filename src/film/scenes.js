import './scenes.css'
import { byId,lineup } from '../game.js'
import { icon } from '../icons.js'
import { paint } from './render.js'
import { story } from './story.js'
import { loadSheet } from './view.js'
import { pngParts } from './credit.js'
import { reviewKey,restoreReviews,getReview,updateReview,reviewSummary,reviewReport,shotMetadata } from './reviews.js'

const order=lineup.flatMap(id=>story(id).map((_,index)=>({id,index})))
const statuses={pending:'Pending',revise:'Needs work',ready:'Ready'}
const kind=({source,step})=>step?'In-between '+step+' of 2':'Key frame '+(source+1)
const num=n=>String(n).padStart(2,'0')
let reviews={},unsaved=false,resume

function download(blob,name) {
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob)
  link.download=name
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

export function mountScenes(host,exportButton,currentId) {
  const events=new AbortController()
  const options={signal:events.signal}
  let pos,id,index,shots,metadata,photo,revision=0
  if(!unsaved) {
    try { reviews=restoreReviews(localStorage.getItem(reviewKey)) }
    catch { unsaved=true }
  }
  host.innerHTML=`
    <div class="scene-nav">
      <select aria-label="Choose play">${lineup.map((key,i)=>`<option value="${key}">${num(i+1)} · ${byId.get(key).title}</option>`).join('')}</select>
      <div class="scene-totals">
        <span aria-live="polite"></span>
        <button data-scene="pending">Next pending ${icon('next',16)}</button>
        <button data-scene="revise">Needs work ${icon('next',16)}</button>
      </div>
    </div>
    <div class="workspace storyboard">
      <section aria-label="Shot preview">
        <div class="replay">
          <div class="scene-picture">
            <canvas width="768" height="512" data-preview></canvas>
            <div class="scene-loading" role="status"></div>
          </div>
          <div class="scene-transport">
            <button data-scene="start">Start</button>
            <input class="timeline" type="range" min="0" max="1000" value="0" aria-label="Shot position">
            <button data-scene="end">End</button>
            <output></output>
            <button data-scene="png">${icon('download',17)}Save PNG</button>
          </div>
        </div>
        <div class="frames" role="group" aria-label="Shots in this play"></div>
      </section>
      <section class="call-card" aria-label="Review this shot">
        <div class="meta"><span class="shot-index"></span><span class="shot-time"></span></div>
        <div class="shot-heading" aria-live="polite"><h2></h2><span class="shot-kind"></span></div>
        <p class="setup"></p>
        <p class="shot-focus"></p>
        <fieldset class="views"><legend>Review status</legend>
          ${Object.entries(statuses).map(([key,name])=>`<label><input type="radio" name="status" value="${key}">${name}</label>`).join('')}
        </fieldset>
        <label for="notes">Shot notes</label>
        <textarea id="notes" maxlength="2000" rows="3" placeholder="What should change in this shot?"></textarea>
        <div class="shot-actions">
          <button class="secondary" data-scene="prev" aria-label="Previous shot">${icon('arrow',19)}</button>
          <button class="primary" data-scene="next">Next shot ${icon('arrow',19)}</button>
        </div>
        <p class="review-storage" role="status"></p>
      </section>
    </div>
    <p class="note">These stills are placeholders. Marking a shot ready records your decision only. Export review saves a JSON file with your notes and timings.</p>`
  const q=selector=>host.querySelector(selector)
  const action=name=>q('[data-scene='+name+']')
  const select=q('select'),frames=q('.frames'),range=q('.timeline'),notes=q('textarea')
  const canvas=q('[data-preview]'),ctx=canvas.getContext('2d'),loading=q('.scene-loading')

  function showStorage() {
    q('.review-storage').textContent=unsaved?'Browser storage unavailable. Export your review before leaving.':'Reviews saved in this browser'
  }
  function refresh() {
    const counts=reviewSummary(reviews)
    q('.scene-totals span').textContent=counts.ready+'/'+counts.total+' shots ready'
    for(const status of ['pending','revise']) {
      const button=action(status)
      button.disabled=counts[status]===0
      button.innerHTML=(status==='pending'?'Next pending':'Needs work')+' ('+counts[status]+') '+icon('next',14)
    }
    const reviewed=getReview(reviews,id,index)
    notes.value=reviewed.note
    q('input[value='+reviewed.status+']').checked=true
    for(const [i,button] of [...frames.children].entries()) {
      const {status}=getReview(reviews,id,i)
      button.dataset.status=status
      button.title=`Shot ${i+1}, ${kind(shots[i])}, ${statuses[status]}`
      button.setAttribute('aria-label',button.title)
      button.querySelector('b').textContent=status==='ready'?'✓':status==='revise'?'!':num(i+1)
    }
    showStorage()
  }
  function save(change) {
    // Merge changes to other shots from another tab before writing.
    if(!unsaved) {
      try { reviews=restoreReviews(localStorage.getItem(reviewKey)) }
      catch { unsaved=true }
    }
    updateReview(reviews,id,index,change)
    try {
      localStorage.setItem(reviewKey,JSON.stringify(reviews))
      unsaved=false
    } catch { unsaved=true }
    if(change.status) refresh()
    else showStorage()
  }
  function draw() {
    const t=Number(range.value)/1000
    const seconds=metadata.startSeconds+(metadata.endSeconds-metadata.startSeconds)*t
    q('output').textContent=seconds.toFixed(2)+'s'
    range.setAttribute('aria-valuetext',seconds.toFixed(2)+' seconds')
    range.style.setProperty('--at',t*100+'%')
    action('start').setAttribute('aria-pressed',String(t===0))
    action('end').setAttribute('aria-pressed',String(t===1))
    if(photo) paint(ctx,photo,shots[index],t,false,true)
  }
  // Move just the filmstrip so selecting a shot leaves the page in place.
  function revealShot() {
    const strip=frames.getBoundingClientRect()
    const shot=frames.children[index].getBoundingClientRect()
    if(shot.left<strip.left+6) frames.scrollLeft+=shot.left-strip.left-6
    else if(shot.right>strip.right-6) frames.scrollLeft+=shot.right-strip.right+6
  }
  function selectShot(position,scroll=false) {
    if(!order[position]) return
    pos=position
    resume={currentId,position}
    const target=order[position]
    const changed=target.id!==id
    id=target.id
    index=target.index
    select.value=id
    shots=story(id)
    const play=byId.get(id)
    metadata=shotMetadata(id,index,shots)
    const route='#scenes/'+id+'/'+(index+1)
    if(location.hash!==route) {
      try { history.replaceState(null,'',route) } catch { /* File URLs can restrict history. */ }
    }
    if(changed || frames.querySelector('canvas[hidden]')) {
      frames.innerHTML=shots.map((shot,i)=>`<button data-scene="pick" data-i="${i}">
        <canvas width="216" height="144" aria-hidden="true"></canvas><b></b>
      </button>`).join('')
      for(const [i,shot] of shots.entries()) {
        const thumb=frames.children[i].querySelector('canvas')
        loadSheet(shot.sheet).then(image=>{
          if(thumb.isConnected) paint(thumb.getContext('2d'),image,shot,1,false,true)
        }).catch(()=>{thumb.hidden=true})
      }
    }
    for(const [i,button] of [...frames.children].entries()) {
      if(i===index) button.setAttribute('aria-current','step')
      else button.removeAttribute('aria-current')
    }
    q('.shot-index').textContent='Shot '+(index+1)+' of '+shots.length
    q('.shot-time').textContent=metadata.startSeconds.toFixed(2)+' – '+metadata.endSeconds.toFixed(2)+'s'
    q('h2').textContent=shots[index].caption || play.title
    q('.shot-kind').textContent=kind(shots[index])
    q('.setup').textContent=play.setup
    q('.shot-focus').textContent=play.cue
    action('prev').disabled=pos===0
    action('next').disabled=pos===order.length-1
    range.value=0
    photo=null
    delete canvas.dataset.ready
    action('png').disabled=true
    q('input[value=ready]').disabled=true
    canvas.setAttribute('aria-label',play.title+', '+metadata.label)
    loading.hidden=false
    loading.textContent='Loading shot…'
    draw()
    refresh()
    revealShot()
    const ticket=++revision
    loadSheet(shots[index].sheet).then(image=>{
      if(ticket!==revision) return
      photo=image
      draw()
      canvas.dataset.ready='true'
      action('png').disabled=false
      q('input[value=ready]').disabled=false
      loading.hidden=true
    }).catch(()=>{
      if(ticket===revision) loading.innerHTML='Photo unavailable. <button data-scene="retry">Retry</button>'
    })
    if(scroll && q('.scene-nav').getBoundingClientRect().top<0) q('.scene-nav').scrollIntoView()
  }

  function findNext(status) {
    for(let step=1;step<=order.length;step++) {
      const target=(pos+step)%order.length
      const {id,index}=order[target]
      if(getReview(reviews,id,index).status===status) return selectShot(target,true)
    }
  }
  host.addEventListener('click',event=>{
    const button=event.target.closest('[data-scene]')
    if(!button) return
    const name=button.dataset.scene
    if(name==='pick') selectShot(pos-index+Number(button.dataset.i))
    if(name==='prev' || name==='next') selectShot(pos+(name==='next'?1:-1),true)
    if(name==='pending' || name==='revise') findNext(name)
    if(name==='retry') selectShot(pos)
    if(name==='start' || name==='end') { range.value=name==='end'?1000:0;draw() }
    if(name==='png' && photo) {
      const path=range.value==='0'?metadata.startFrame:range.value==='1000'?metadata.endFrame:
        metadata.startFrame.replace('a-start','at-'+range.value)
      canvas.toBlob(blob=>{
        if(blob) download(new Blob(pngParts(blob),{type:'image/png'}),path.split('/').at(-1))
      },'image/png')
    }
  },options)
  select.onchange=()=>selectShot(order.findIndex(shot=>shot.id===select.value))
  window.addEventListener('resize',revealShot,options)
  range.oninput=draw
  notes.oninput=()=>save({note:notes.value})
  host.addEventListener('change',event=>{
    if(event.target.name==='status') save({status:event.target.value})
  },options)
  exportButton.onclick=()=>{
    const json=JSON.stringify(reviewReport(reviews),null,2)
    download(new Blob([json],{type:'application/json'}),'safe-scene-review.json')
  }
  window.addEventListener('storage',event=>{
    if(unsaved || (event.key!==null && event.key!==reviewKey)) return
    reviews=restoreReviews(event.newValue)
    refresh()
  },options)

  const [,requested,number]=location.hash.split('/')
  const initial=order.findIndex(s=>s.id===requested && s.index===Number(number??1)-1)
  // Resume a review only while the practice play is unchanged. A shared
  // shot link always takes priority over the last in-session selection.
  const start=resume?.currentId===currentId ? resume.position : order.findIndex(s=>s.id===currentId)
  selectShot(initial>=0 ? initial : Math.max(0,start))
  return ()=>{revision++;events.abort()}
}
