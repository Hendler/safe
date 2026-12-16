import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3,Vector3 } from 'three'
import { byId, lineup } from '../src/game.js'
import { playTime } from '../src/art/scene.js'
import { acceleration,G,baseHeight,baseWidth,throwTo,rebound,slideDistance,radius } from '../src/three/physics.js'
import { world } from '../src/three/world.js'
import { race,slide,catchState } from '../src/three/sidelines.js'
import { step } from '../src/three/stride.js'
import { plateTrack,boxFoot } from '../src/three/overhead.js'
import { athlete } from '../src/three/athlete.js'

const near=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<=tolerance,a+' differs from '+b)

test('flight is repeatable in either direction, reaches its target and loses horizontal speed',()=>{
  const start=[-3,1.2,-16], target=[.1,1,0]
  const path=throwTo(start,target,.73,[0,.067,0])
  assert.deepEqual(path(0),start)
  const mid=path(.365)
  path(.65)
  assert.deepEqual(path(.365),mid)
  assert.ok(mid[1]>start[1])
  path(.73).forEach((n,i)=>near(n,target[i]))
  assert.ok(path(.01)[2]-start[2]>target[2]-path(.72)[2])
  near(acceleration([0,0,0])[1],-G)
  assert.ok(acceleration([0,0,22])[2]<0)
  assert.equal(rebound(2,4,.4),0)
  near(rebound(.17,4,.55),4*.55*.17-.5*G*.17**2)
  near(slideDistance(4,.6,1),slideDistance(4,.6,3))
})

test('the toe stays planted as the trailing heel rises',()=>{
  for(let i=0;i<28;i++){
    const p=i/100
    const [x,y,pitch]=step(p)
    near(2.46*p+x+.175*Math.cos(pitch)-.08*Math.sin(pitch),.415)
    near(y-.175*Math.sin(pitch)-.08*Math.cos(pitch),0)
  }
})

const shoes=player=>{
  player.root.updateMatrixWorld()
  return player.root.children.filter(p=>p.name==='Cleated shoe').map(p=>new Box3().setFromObject(p,true))
}

test('rendered cleats and mitt prove the three first-base calls at the frozen instant',()=>{
  const blue=athlete('blue','fielder',12),red=athlete('red','runner',23)
  red.root.position.set(-.151,0,.065)
  for (const v of [1,2,3]){
    const state=race(v)(playTime('first-'+v,1))
    red.pose(state.runner)
    blue.pose(state.defender)
    const [lead]=shoes(red),[,post]=shoes(blue)
    if(v===1) assert.ok(lead.min.y>baseHeight+.05)
    else {
      near(lead.min.y,baseHeight,.002)
      assert.ok(lead.max.x>-baseWidth/2 && lead.min.z<baseWidth/2)
    }
    if(v===3) assert.ok(post.min.x>baseWidth/2)
    else near(post.min.y,baseHeight,.002)
    const gap=new Vector3(...state.ball).distanceTo(new Vector3(...state.defender.mitt))
    if(v===2) assert.ok(gap>.15 && gap<.35)
    else near(gap,0)
  }
})

test('slides, misses and tags are separated in time and space',()=>{
  const red=athlete('red','runner',7)
  function cleat(t,v) {
    red.pose(slide(t,v,false).runner)
    return shoes(red)[0]
  }
  assert.ok(cleat(1,1).max.x<-baseWidth/2)
  near(cleat(.76,2).min.y,baseHeight,.002)
  near(cleat(1,2).min.y,baseHeight,.002)
  near(cleat(.56,3).min.y,baseHeight,.002)
  assert.ok(cleat(.8,3).min.y>baseHeight+.14)
  const first=slide(1,1,true),second=slide(1,2,true),third=slide(1,3,true)
  assert.deepEqual(first.ball,first.pocket)
  near(second.ball[1],radius)
  assert.deepEqual(third.ball,third.fielder.grip[0])
  assert.notDeepEqual(third.ball,third.pocket)
})

test('grass contact, a secure catch and a voluntary transfer are different events',()=>{
  const [secure,low,exchange]=[1,2,3].map(catchState)
  assert.deepEqual(secure(1).ball,secure(1).pose.mitt)
  near(low(.65).ball[1],radius)
  assert.ok(low(.64).ball[1]>radius && low(.66).ball[1]>radius)
  assert.deepEqual(exchange(.872).ball,exchange(.872).pose.grip[0])
  near(exchange(1).ball[1],radius)
})

test('a batted ball first touches home, then stops fair, foul or on the plate',()=>{
  for (const v of [1,2,3]){
    const [x,y,z]=plateTrack(.31,v)
    near(y,radius+.007)
    assert.ok(Math.abs(x)<.216 && Math.abs(z)<.216)
    const [endX,,endZ]=plateTrack(1,v)
    assert.equal(Math.abs(endX)>endZ+.216,v===2)
    assert.equal(Math.hypot(endX,endZ)<.216,v===3)
  }
  near(boxFoot(.42,1)[1],.08)
  assert.ok(boxFoot(.42,2)[2]>.914+.05)
  assert.ok(boxFoot(.42,3)[1]>.15)
  near(boxFoot(1,3)[1],.08)
})

test('every 3D play supports deterministic seeking without a network or GPU',()=>{
  for(const id of lineup.filter(id=>!byId.get(id).beats)) {
    const shot=world(id)
    function read(t) {
      shot.frame(playTime(id,t),true)
      const matrices=[]
      shot.root.traverseVisible(part=>{
        if(part.isMesh) matrices.push(...part.matrixWorld.elements)
      })
      assert.ok(matrices.length>0 && matrices.every(Number.isFinite),id)
      return matrices
    }
    const contact=read(.81)
    assert.notDeepEqual(read(.23),contact,id)
    read(1)
    assert.deepEqual(read(.81),contact,id)
    shot.dispose()
    assert.equal(shot.root.children.length,0)
  }
})

test('the batter plants one foot at a time and releases the bat on a chopper',()=>{
  const shot=world('plate-2')
  const actor=shot.root.children.find(m=>m.name.startsWith('batter '))
  const feet=actor.children.filter(p=>p.name==='Cleated shoe')
  const bat=shot.root.children.find(m=>m.children.some(c=>c.geometry?.type==='LatheGeometry'))
  shot.frame(.385,false)
  const held=feet[1].position.clone()
  shot.frame(.49,false)
  assert.ok(feet[0].position.y>.20)
  assert.deepEqual(feet[1].position,held)
  shot.frame(.61,false)
  near(feet[0].position.y,.08)
  assert.ok(feet[1].position.y>.20)
  shot.frame(.81,false)
  const atRest=bat.position.clone()
  near(atRest.y,.034)
  shot.frame(1,false)
  assert.deepEqual(bat.position,atRest)
  shot.dispose()
})
