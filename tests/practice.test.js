import { test } from 'node:test'
import assert from 'node:assert/strict'
import { plays } from '../src/plays.js'
import { advance,answer,byId,initial,lineup,newSession,restore,score,topics } from '../src/game.js'
import { camera,drawing,playTime,scene,situation } from '../src/art/scene.js'
import { teachingClip } from '../src/art/export.js'

test('each question has three unique, sourced variations and a matching illustration',()=>{
  assert.equal(topics.length,6)
  assert.equal(byId.size,plays.length)
  assert.equal(lineup.length,18)
  assert.equal(new Set(lineup.slice(0,6).map(id=>byId.get(id).topic)).size,6)
  for(const topic of topics){
    const variants=plays.filter(p=>p.topic===topic)
    assert.deepEqual(variants.map(p=>p.id.at(-1)),['1','2','3'])
    assert.equal(new Set(variants.map(p=>p.setup)).size,3)
    assert.equal(new Set(variants.map(p=>p.answer)).size,2)
    assert.equal(new Set(variants.map(p=>scene(p.id,.58))).size,3)
    for (const play of variants) {
      assert.match(play.source,/^https:\/\/www\.littleleague\.org\//)
      assert.ok(play.explanation && play.cue && play.rule)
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
