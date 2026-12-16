import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Line3, PerspectiveCamera, Vector3 } from 'three'
import { pitches } from '../src/three/pitches.js'
import { radius } from '../src/three/physics.js'

// Sample the same object transforms that the renderer receives, without a GPU.
function pitch(id) {
  const bat=new Group(), ball=new Group(), poses={}
  const camera=new PerspectiveCamera(22,1.5,.05,130)
  const update=pitches({
    bat,ball,
    player:(_,role)=>({pose:p=>{poses[role]=p}}),
    view(eye,target,fov) {
      camera.position.fromArray(eye)
      camera.lookAt(...target)
      camera.fov=fov
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    },
    line(){},ring(){},
  },id)
  return (t,explained=false)=>{
    update(t,explained)
    const point=ball.position.clone(), mitt=new Vector3(...poses.catcher.mitt)
    const axis=new Vector3(0,.76,0).applyQuaternion(bat.quaternion)
    const shaft=new Line3(bat.position,axis.add(bat.position))
    const clearance=p=>p.distanceTo(shaft.closestPointToPoint(p,true,new Vector3()))
    return {
      point,mitt,screen:point.clone().project(camera),toMitt:point.distanceTo(mitt),
      toBat:clearance(point),mittToBat:clearance(mitt),...poses,
    }
  }
}

test('the entire ball matters at the leading edge of the strike zone',()=>{
  const [edge,wide,low]=[1,2,3].map(n=>pitch('zone-'+n)(1).point)
  assert.equal(edge.z,.216)
  assert.ok(edge.x>.216 && edge.x-radius<.216)
  assert.ok(wide.x-radius>.216)
  assert.ok(low.y+radius<.49)
})

test('inside pitches freeze on the leg, batting glove or exposed elbow',()=>{
  const [leg,hand,elbow]=[1,2,3].map(n=>pitch('hit-'+n)(1))
  assert.ok(leg.point.x<-.4 && leg.point.y<.45)
  assert.ok(hand.point.distanceTo(new Vector3(...hand.batter.grip[0]))<.08)
  assert.ok(hand.toBat>radius+.014)
  assert.ok(Math.abs(elbow.point.x)<.216 && elbow.point.y<1.115 && elbow.point.y>1)
})

test('foul tips glance off the barrel before the catch or spill, and a bunt rolls foul',()=>{
  const [caught,loose,bunt]=[1,2,3].map(n=>pitch('tip-'+n))
  for(const sample of [caught,loose,bunt]){
    assert.ok(Math.abs(sample(.53).toBat-(radius+.031))<.003)
  }
  assert.ok(caught(.68).toMitt<1e-6)
  assert.ok(caught(1).toMitt<1e-6)
  assert.ok(loose(.68).toMitt<1e-6)
  assert.ok(Math.abs(loose(1).point.y-radius)<1e-6)
  assert.ok(bunt(1).point.z<-.216 && Math.abs(bunt(1).point.y-radius)<1e-6)
})

test('strike three bounces in front of home before arriving in the mitt',()=>{
  for(const n of [1,2,3]) {
    const sample=pitch('third-'+n)
    const {point}=sample(.71)
    assert.ok(point.z>.216 && point.y===radius)
    assert.ok(sample(.7).point.y>radius && sample(.72).point.y>radius)
    assert.ok(sample(.81).toMitt<1e-6)
  }
})

test('the three receptions show a spill, a transfer to the throwing hand, and a recatch',()=>{
  const [spill,transfer,juggle]=[1,2,3].map(n=>pitch('drop-'+n))
  assert.ok(spill(.71).toMitt>.05 && Math.abs(spill(1).point.y-radius)<1e-6)
  assert.ok(transfer(.69).toMitt<1e-6)
  const held=transfer(.823)
  assert.ok(held.toMitt>.2 && held.point.distanceTo(new Vector3(...held.catcher.grip[0]))<.06)
  assert.ok(Math.abs(transfer(1).point.y-radius)<1e-6)
  assert.ok(juggle(.75).point.y>juggle(.75).mitt.y+.15)
  assert.ok(juggle(1).toMitt<1e-6)
})

test('the barrel clips the mitt first, then misses, drives a double or lifts a fly',()=>{
  const [miss,drive,fly]=[1,2,3].map(n=>pitch('interference-'+n))
  for(const sample of [miss,drive,fly]){
    const clip=sample(.53)
    assert.ok(clip.mittToBat<.13 && clip.toBat>.12)
  }
  assert.ok(miss(.61).toBat>.15 && miss(.72).point.z<0)
  assert.ok(drive(.61).toBat<.07 && fly(.61).toBat<.07)
  assert.ok(drive(.72).point.z>1 && fly(.72).point.y>drive(.72).point.y)
})

test('both cameras keep the deciding contacts clear of the playback controls on a reverse seek',()=>{
  const times={zone:.72,hit:.67,tip:.53,interference:.53,third:.71,drop:.56}
  for(const [topic,t] of Object.entries(times)) for(const n of [1,2,3]){
    const id=topic+'-'+n
    const sample=pitch(id)
    const first=sample(t)
    sample(1,true)
    const replay=sample(t,true)
    assert.deepEqual(first.point,replay.point,id)
    for(const {screen} of [first,replay]){
      assert.ok(Math.abs(screen.x)<.9 && Math.abs(screen.y)<.62 && Math.abs(screen.z)<1,id)
    }
  }
})
