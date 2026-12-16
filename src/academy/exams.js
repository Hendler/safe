import {byId, drills, topics, lineup} from '../game.js'
import {innings} from './match.js'

// Separate from practice picks so taking or restarting an exam never changes
// the player's scorecard. This is a local learning record, not a credential.
export const examKey='safe.readiness.v1'
export const modes={
  assessment:{name:'Assessment',length:25,minimum:80},
  final:{name:'Final exam',length:60,minimum:90},
  game:{name:'Six-inning game',length:innings.length},
}

function shuffle(items,random) {
  const copy=items.slice()
  for(let i=copy.length-1;i>0;i--) {
    const j=Math.floor(random()*(i+1))
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}

const topicPool=topic=>lineup.filter(id=>byId.get(id).topic===topic)
export function begin(mode,random=Math.random) {
  let ids
  if(mode==='game') ids=innings.map(play=>play.id)
  if(mode==='assessment') {
    // Two topics in each round plus a third from five different rounds.
    const selected=shuffle(drills,random).flatMap(({ids},i)=>
      shuffle([...new Set(ids.map(id=>byId.get(id).topic))],random).slice(0,i<5?3:2))
    ids=shuffle(selected.map(topic=>shuffle(topicPool(topic),random)[0]),random)
  }
  if(mode==='final') {
    // Include safety decisions every time, even in a mixed topic.
    ids=shuffle(topics.map(topic=>{
      const pool=topicPool(topic)
      const safety=pool.filter(id=>byId.get(id).safety)
      return shuffle(safety.length?safety:pool,random)[0]
    }),random)
  }
  if(!ids) throw new Error('Unknown test')
  return {ids,answers:[],replayed:false}
}

export function questions(mode,run,index) {
  const play=mode==='game'?innings[index]:byId.get(run.ids[index])
  return play.questions??[play]
}

export function record(mode,run,values) {
  if(run.answers.length>=run.ids.length) return false
  const list=questions(mode,run,run.answers.length)
  if(!Array.isArray(values)||values.length!==list.length||!values.every(v=>v===0||v===1)) return false
  run.answers.push([...values])
  run.replayed=false
  delete run.position
  return true
}

export function readRecord(raw) {
  let data
  try {data=JSON.parse(raw)} catch {return {}}
  if(!data || typeof data!=='object') return {}
  const restored={}
  for(const [mode,config] of Object.entries(modes)) {
    const run=data[mode]
    if(!Array.isArray(run?.ids)||run.ids.length!==config.length||
       !Array.isArray(run.answers)||run.answers.length>config.length) continue
    if(mode==='game') {
      if(!run.ids.every((id,i)=>id===innings[i].id)) continue
    } else {
      if(!run.ids.every(id=>byId.has(id))||new Set(run.ids.map(id=>byId.get(id).topic)).size!==config.length) continue
      if(mode==='assessment' && drills.some(drill=>{
        const n=run.ids.filter(id=>drill.ids.includes(id)).length
        return n<2 || n>3
      })) continue
      if(mode==='final' && run.ids.some(id=>!byId.get(id).safety &&
        topicPool(byId.get(id).topic).some(other=>byId.get(other).safety))) continue
    }
    const safe={ids:run.ids,answers:[]}
    if(run.answers.every(values=>record(mode,safe,values))) {
      safe.replayed=run.replayed===true
      if(mode!=='game' && safe.answers.length<safe.ids.length &&
        Number.isFinite(run.position) && run.position>0 && run.position<=1) {
        safe.position=run.position
      }
      restored[mode]=safe
    }
  }
  if(data.field===true) restored.field=true
  return restored
}

export function grade(mode,run) {
  if(!run||run.answers.length!==run.ids.length) return null
  const marks=run.ids.map((id,i)=>questions(mode,run,i).every((q,j)=>run.answers[i][j]===q.answer))
  const correct=marks.filter(Boolean).length
  const rounds=drills.map(({name,ids})=>{
    const group=marks.filter((_,i)=>ids.includes(run.ids[i]))
    return {name,correct:group.filter(Boolean).length,total:group.length}
  }).filter(r=>r.total)
  const critical=marks.filter((ok,i)=>!ok&&byId.get(run.ids[i]).safety).length
  const passed=mode==='game'||(correct*100>=marks.length*modes[mode].minimum&&
    (mode!=='final'||(!critical&&rounds.every(r=>r.correct*5>=r.total*4))))
  return {marks,rounds,correct,critical,passed}
}

export function ready(record) {
  return !!(record.field && grade('game',record.game) && grade('final',record.final)?.passed)
}
