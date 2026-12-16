import {plays,rounds} from './plays.js'

export const byId = new Map(plays.map(p=>[p.id,p]))
export const topics = [...new Set(plays.map(p=>p.topic))]
// Cycle through all six topics before repeating any within a round.
export const drills = rounds.map(({name,plays},i)=>({
  name: 'Round '+(i+1)+' · '+name,
  ids: plays.map(p=>p.id).sort((a,b)=>a.at(-1)-b.at(-1)),
}))
export const lineup = drills.flatMap(drill=>drill.ids)
export const sameIds = (a,b)=>a.length===b.length && a.every((id,i)=>id===b[i])
export const speeds = [0.25, 0.5, 1, 1.5]
export const storageKey = 'safe.practice.v1'
export const initial = () => ({
  catalogSize:lineup.length, session:lineup.slice(), cursor:0, picks:{}, history:{}, saved:[],
  sound:false, diagram:false, three:false, autoplay:true, speed:1, finished:false
})

const validIds = ids => Array.isArray(ids) ? [...new Set(ids.filter(id=>byId.has(id)))] : []
export function restore(raw) {
  const state=initial()
  let data
  try { data=JSON.parse(raw) } catch { return state }
  if (!data || typeof data !== 'object') return state
  state.saved=validIds(data.saved)
  const ids=validIds(data.session)
  // Only a prior full-course session grows. Keep custom drills, retries
  // and intentionally filtered rounds in their original order.
  const extend=(data.catalogSize==null && sameIds(ids,drills[0].ids)) ||
    (data.catalogSize===54 && sameIds(ids,lineup.slice(0,54)))
  if (ids.length && !extend) state.session=ids
  if (Number.isInteger(data.cursor) && state.session[data.cursor]) state.cursor=data.cursor
  for (const id of lineup) {
    const pick=data.picks?.[id]
    if (pick===0 || pick===1) state.picks[id]=pick
    const record=data.history?.[id]
    if (Number.isSafeInteger(record?.attempts) && record.attempts>0 &&
        Number.isSafeInteger(record.correct) && record.correct>=0 && record.correct<=record.attempts &&
        typeof record.last==='boolean') state.history[id]=record
  }
  if (extend && data.finished && ids.every(id=>id in state.picks)) state.cursor=ids.length
  state.diagram=data.diagram===true
  state.three=!state.diagram && data.three===true
  state.sound=data.sound===true
  state.autoplay=data.autoplay!==false
  if (speeds.includes(data.speed)) state.speed=data.speed
  state.finished=!!data.finished && state.session.every(id=>id in state.picks)
  return state
}

// Changing the topic is a view of the same scorecard. Starting a new
// drill clears only its calls, never the long-term record.
export function newSession(state, ids=lineup, reset=true) {
  const valid=validIds(ids)
  if (!valid.length) return
  if(reset) for (const id of valid) delete state.picks[id]
  const cursor=Math.max(0,valid.findIndex(id=>!(id in state.picks)))
  Object.assign(state,{session:valid,cursor,finished:false})
}

export function answer(state,index) {
  const id=state.session[state.cursor]
  if (id in state.picks || (index!==0 && index!==1)) return
  const last=byId.get(id).answer===index
  state.picks[id]=index
  const prev=state.history[id]
  state.history[id]={last,attempts:(prev?.attempts??0)+1,correct:(prev?.correct??0)+Number(last)}
}
export function score(state) {
  const answered=state.session.filter(id=>id in state.picks)
  const missed=answered.filter(id=>state.picks[id]!==byId.get(id).answer)
  return {answered,missed,correct:answered.length-missed.length}
}

export function advance(state) {
  const {session,picks,cursor}=state
  for(let i=1;i<session.length;i++){
    const index=(cursor+i)%session.length
    if (!(session[index] in picks)) {
      state.cursor=index
      return
    }
  }
  state.finished=session[cursor] in picks
}
