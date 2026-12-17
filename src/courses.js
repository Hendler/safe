import {byId,drills,lineup,topics} from './game.js'
import {icon} from './icons.js'

// Keep the learner's place when coming back from a play without writing
// navigation choices into the saved practice session.
const expanded=new Set()

function topicRow(topic,ids,picks) {
  return `<div class="course-topic">
    <button data-do="course" data-topic="${topic}">${topic}</button>
    <div class="variants">${ids.map((id,i)=>{
      const play=byId.get(id)
      const status=!(id in picks)?'unanswered':picks[id]===play.answer?'correct':'missed'
      const label=`${play.title}, variation ${i+1}, ${status}`
      return `<button data-do="course" data-topic="${topic}" data-id="${id}" class="${status}"
        title="${label}" aria-label="${label}">${i+1}</button>`
    }).join('')}</div>
  </div>`
}

function round({ids,name},index,state,thumbnail) {
  const [number,title]=name.split(' · ')
  const count=ids.filter(id=>id in state.picks).length
  const action=count===ids.length?'Review round':count?'Continue round':'Start round'
  const groups=new Map()
  for(const id of ids){
    const topic=byId.get(id).topic
    if(!groups.has(topic))groups.set(topic,[])
    groups.get(topic).push(id)
  }
  return `<details ${expanded.has(index)?'open':''}>
    <summary>
      <span class="course-cover">${thumbnail(ids[0])}</span>
      <span class="course-name"><small>${number}</small><strong>${title}</strong></span>
      <span class="course-count">${count} / ${ids.length} played</span>
      ${icon('down',18)}
    </summary>
    <div class="course-content">
      <div class="course-topics">${[...groups].map(([topic,plays])=>topicRow(topic,plays,state.picks)).join('')}</div>
      <button class="primary" data-do="course" data-index="${index}" aria-label="${action} ${index+1} · ${title}">${action} ${icon('arrow',17)}</button>
    </div>
  </details>`
}

export function mountCourses(main,state,thumbnail) {
  main.insertAdjacentHTML('beforeend',`
    <section id="courses" aria-label="Courses">
      <p>${drills.length} rounds · ${topics.length} topics · ${lineup.length} plays</p>
      ${drills.map((drill,i)=>round(drill,i,state,thumbnail)).join('')}
    </section>`)
  const toggle=main.querySelector('.course-toggle')
  const rounds=[...main.querySelectorAll('#courses details')]
  const allOpen=()=>rounds.every(row=>row.open)
  const update=()=>{toggle.textContent=allOpen()?'Collapse all':'Expand all'}
  rounds.forEach((row,i)=>{
    row.ontoggle=()=>{
      if(row.open) expanded.add(i)
      else expanded.delete(i)
      update()
    }
  })
  toggle.onclick=()=>{
    const open=!allOpen()
    for(const row of rounds)row.open=open
    update()
  }
  update()
}
