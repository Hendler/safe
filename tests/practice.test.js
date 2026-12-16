import { test } from 'node:test'
import assert from 'node:assert/strict'
import { plays } from '../src/plays.js'
import { advance,answer,byId,drills,initial,lineup,newSession,restore,score,topics } from '../src/game.js'
import { camera,cueTime,drawing,playTime,scene,situation } from '../src/art/scene.js'
import { teachingClip } from '../src/art/export.js'

test('each question has three unique, sourced variations and a matching illustration',()=>{
  assert.equal(topics.length,18)
  assert.equal(byId.size,plays.length)
  assert.equal(lineup.length,54)
  assert.equal(drills.length,3)
  assert.equal(new Set(plays.map(p=>p.title)).size,54)
  for (const {ids} of drills){
    assert.equal(ids.length,18)
    assert.equal(new Set(ids.slice(0,6).map(id=>byId.get(id).topic)).size,6)
    assert.deepEqual(ids.map(id=>Number(id.at(-1))),[1,2,3].flatMap(v=>Array(6).fill(v)))
  }
  assert.equal(new Set(lineup.slice(0,6).map(id=>byId.get(id).topic)).size,6)
  for(const topic of topics){
    const variants=plays.filter(p=>p.topic===topic)
    assert.deepEqual(variants.map(p=>p.id.at(-1)),['1','2','3'])
    assert.equal(new Set(variants.map(p=>p.setup)).size,3)
    assert.equal(new Set(variants.map(p=>p.answer)).size,2)
    assert.equal(new Set(variants.map(p=>scene(p.id,.58))).size,3)
    for (const play of variants) {
      assert.match(play.source,/^https:\/\/www\.littleleague\.org\//)
      assert.ok(play.explanation && play.cue && play.rule && play.question)
      if(play.hint==null) assert.ok(drills[0].ids.includes(play.id),play.id)
      assert.ok(cueTime(play.id)>0 && cueTime(play.id)<=playTime(play.id,1),play.id)
      assert.ok(play.choices[play.answer])
    }
  }
})

test('skip wraps around, review does not rescore, and retry retains history',()=>{
  const state=initial()
  const [a,b,c]=lineup
  newSession(state,[a,b,c])
  advance(state)
  answer(state,1-byId.get(b).answer)
  answer(state,byId.get(b).answer)
  assert.deepEqual(score(state),{answered:[b],missed:[b],correct:0})
  advance(state)
  answer(state,byId.get(c).answer)
  advance(state)
  assert.equal(state.cursor,0)
  assert.equal(state.finished,false)
  answer(state,byId.get(a).answer)
  advance(state)
  assert.equal(state.finished,true)
  newSession(state,score(state).missed)
  assert.deepEqual(state.session,[b])
  assert.equal(state.finished,false)
  answer(state,byId.get(b).answer)
  advance(state)
  assert.equal(state.finished,true)
  assert.deepEqual(state.history[b],{attempts:2,correct:1,last:true})
  assert.equal(score(state).correct,1)
})

test('topic selection, switching back, and reload preserve calls, cursor and preferences',()=>{
  const state=initial()
  answer(state,1)
  newSession(state,['tag-1','tag-2','tag-3'],false)
  answer(state,0)
  advance(state)
  state.saved.push('tag-1')
  state.autoplay=false
  state.speed=.5
  const copy=restore(JSON.stringify(state))
  assert.deepEqual(copy,state)
  newSession(copy,lineup,false)
  assert.equal(copy.cursor,2)
  assert.deepEqual(score(copy),{answered:['first-1','tag-1'],missed:['tag-1'],correct:1})
})

test('invalid storage falls back safely and keeps known bookmarks',()=>{
  for (const bad of [undefined,'','{','null','false','[]','"hi"']) {
    assert.deepEqual(restore(bad),initial())
  }
  const state=restore(JSON.stringify({
    saved:['first-1','invalid','first-1'],session:['bad'],picks:{'first-1':'1','tag-1':12},
    cursor:-1,finished:true,speed:200,history:{'tag-2':{attempts:1,correct:3,last:true}}
  }))
  assert.deepEqual(state,{...initial(),saved:['first-1']})
})

test('base occupancy and outs match the third-strike and infield fly rulings',()=>{
  for(const id of lineup.filter(id=>/^(third|fly)/.test(id))){
    const {outs,runners}=situation(id)
    const yes=id.startsWith('third') ? (outs===2 || runners===0) : (outs<2 && runners>=2)
    assert.equal(byId.get(id).answer,yes?0:1,id)
  }
})

test('every clip moves, pauses at the deciding frame and offers an annotated replay',()=>{
  for (const id of lineup){
    const art=drawing(id,0)
    const ids=new Set(Array.from(art.matchAll(/\bid="([^"]+)"/g),match=>match[1]))
    const stills=new Set()
    let previous=0
    for(let i=0;i<=40;i++){
      const t=playTime(id,i/40)
      assert.ok(t>=previous && t<=1,id)
      previous=t
      const frame=scene(id,t,true)
      assert.doesNotMatch(frame+camera(id,t),/NaN|undefined|Infinity/,id)
      for(const ref of frame.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(ref[1]),id+' '+ref[1])
      stills.add(frame)
    }
    assert.ok(stills.size>12,id)
    const end=playTime(id,1)
    assert.equal(playTime(id,.96),end)
    assert.notEqual(scene(id,end,true),scene(id,end,false))
    const clip=teachingClip(byId.get(id))
    assert.doesNotMatch(clip,/<script|href="(?!#)|NaN|undefined/)
    assert.ok(clip.includes(byId.get(id).cue))
    assert.equal(clip.match(/class="frame /g).length,97)
    assert.match(clip,/prefers-reduced-motion/)
  }
})

test('original course picks and progress survive the expansion to 54 plays',()=>{
  const legacy=initial()
  delete legacy.catalogSize
  legacy.session=drills[0].ids.slice()
  legacy.saved=['third-2']
  answer(legacy,0)
  advance(legacy)
  const part=restore(JSON.stringify(legacy))
  assert.deepEqual(part.session,lineup)
  assert.equal(part.cursor,1)
  assert.deepEqual(part.history,legacy.history)
  assert.deepEqual(part.saved,legacy.saved)
  assert.deepEqual(score(part).missed,['first-1'])
  while(!legacy.finished) {
    answer(legacy,0)
    advance(legacy)
  }
  const expanded=restore(JSON.stringify(legacy))
  assert.equal(expanded.cursor,18)
  assert.equal(expanded.finished,false)
  assert.deepEqual(expanded.picks,legacy.picks)
  newSession(expanded,drills[0].ids,false)
  assert.deepEqual(restore(JSON.stringify(expanded)),expanded)
  newSession(legacy,['first-1','first-2','first-3'],false)
  assert.deepEqual(restore(JSON.stringify(legacy)).session,legacy.session)
})

test('score display can show nobody out, third only, and first and third',()=>{
  assert.equal(situation('force-1').outs,0)
  assert.deepEqual(situation('home-3').occupied,[3])
  assert.deepEqual(situation('time-1'),{occupied:[1,3],runners:2,outs:2,label:'Runners on first and third'})
})

test('plate contact, catch control and foot placement produce distinct calls',()=>{
  function calls(group) {
    return [1,2,3].map(v=>{
      const play=byId.get(group+'-'+v)
      return play.choices[play.answer]
    })
  }
  assert.deepEqual(calls('plate'),['Fair','Foul','Fair'])
  assert.deepEqual(calls('home'),['Out','Safe','Safe'])
  assert.deepEqual(calls('box'),['Legal','Batter out','Legal'])
  assert.deepEqual(calls('appeal'),['Wait','Out','Safe'])
  assert.deepEqual(calls('tip'),['Batter out','Keep batting','Batter out'])
  assert.deepEqual(calls('drop'),['May run','Batter out','Batter out'])
})

test('photo replay is the default and older diagram preferences still work',()=>{
  const mode=raw=>{
    const state=restore(JSON.stringify(raw))
    return [state.diagram,state.three]
  }
  assert.deepEqual(mode({}),[false,false])
  assert.deepEqual(mode({diagram:true}),[true,false])
  assert.deepEqual(mode({three:true}),[false,true])
  assert.deepEqual(mode({three:true,diagram:true}),[true,false])
  assert.deepEqual(mode({three:'true'}),[false,false])
})
