import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {world} from '../src/three/world.js'
import {byId,lineup} from '../src/game.js'

const vec=(...xyz)=>new Vector3(...xyz)
const near=(value,target,where)=>assert.ok(Math.abs(value-target)<1e-6,where+' expected '+target+', got '+value)
const players=scene=>scene.root.children.filter(m=>m.userData.joints)
const find=(actor,name)=>actor.children.filter(m=>m.name.startsWith(name))

test('all 54 3D plays preserve limb lengths and reach the authored contacts with unscaled bones',()=>{
  const supported=lineup.filter(id=>!byId.get(id).beats)
  assert.equal(supported.length,54)
  for(const id of supported) {
    const s=world(id)
    const actors=players(s)
    assert.ok(actors.length,id)
    for(let i=0;i<=40;i++) {
      s.frame(i/40,false)
      for(const actor of actors) {
        const where=id+' '+actor.name+' at '+i/40
        const parts=actor.children.filter(m=>m.name)
        for(const m of parts) assert.deepEqual(m.scale.toArray(),[1,1,1],where+' '+m.name)
        for(const e of Object.values(actor.userData.reach)) near(e,0,where)
        for(const [side,j] of actor.userData.joints.entries()) {
          const {shoulder,elbow,wrist,socket,knee,ankle}=j
          near(shoulder.distanceTo(elbow),.27,where)
          near(elbow.distanceTo(wrist),.24,where)
          near(socket.distanceTo(knee),.4,where)
          near(knee.distanceTo(ankle),.39,where)
          // Verify the mesh transforms too. A scaled forearm used to place
          // the glove correctly even with an impossible shoulder target.
          const arm=find(actor,'Forearm')[side]
          const leg=find(actor,'Knee cuff')[side]
          near(vec(0,-.24,0).applyMatrix4(arm.matrix).distanceTo(wrist),0,where)
          near(vec(0,-.39,0).applyMatrix4(leg.matrix).distanceTo(ankle),0,where)
          const mitt=actor.getObjectByName('Rawhide glove')
          if(side===1 && mitt)near(vec(0,-.12,0).applyMatrix4(mitt.matrix).distanceTo(wrist),0,where)
        }
      }
    }
    s.dispose()
  }
})

test('both grips stay on the bat while the wrists clear the handle in either box',()=>{
  for(const id of ['tip-1','tip-3','third-1','hit-2','box-1','plate-2']) {
    const s=world(id)
    const bat=s.root.children.find(m=>m.children[0]?.geometry?.type==='LatheGeometry')
    const batter=players(s).find(m=>m.name.startsWith('batter'))
    const gloves=find(batter,'Batting glove')
    assert.equal(gloves.length,2)
    for(let i=0;i<=50;i++){
      const t=i/50*(id==='plate-2'?.385:1)
      s.frame(t,false)
      const along=gloves.map((hand,index)=>{
        const side=index?1:-1
        const grip=bat.worldToLocal(hand.localToWorld(vec(-side*.023,-.058,.032)))
        near(Math.hypot(grip.x,grip.z),0,id)
        assert.ok(grip.y>.045 && grip.y<.29,id)
        const wrist=bat.worldToLocal(hand.getWorldPosition(vec()))
        assert.ok(Math.hypot(wrist.x,wrist.z)>.055,id)
        return grip.y
      })
      assert.ok(Math.abs(along[1]-along[0])>.075,id)
    }
    s.dispose()
  }
})

test('the throwing hand surrounds the ball during a tag and both transfers',()=>{
  for(const [id,t] of [['home-3',.69],['drop-2',.823],['catch-3',.87]]) {
    const s=world(id)
    s.frame(t,true)
    const ball=s.root.children.find(m=>m.children[0]?.geometry?.type==='SphereGeometry')
    const hand=s.root.getObjectByName('Throwing hand')
    const center=hand.localToWorld(vec(.044,-.066,.009))
    near(center.distanceTo(ball.position),0,id)
    s.dispose()
  }
})

test('the hands unwind on bat release and the pivoting elbow stays on the same side',()=>{
  const s=world('plate-1')
  const hands=find(s.root.getObjectByName('batter 4'),'Batting glove')
  let previous
  for(let frame=380;frame<=530;frame++) {
    s.frame(frame/1000,false)
    // The handle runs diagonally across the gripped palm. Compare
    // actual wrist-to-knuckle directions as each batting glove opens.
    const next=hands.map(hand=>vec(0,-1,hand.children[1].visible?.38:0).applyQuaternion(hand.quaternion))
    if(previous)next.forEach((v,i)=>assert.ok(v.angleTo(previous[i])<.17,'release '+frame))
    previous=next
  }
  s.dispose()
  const force=world('force-2')
  const arm=find(force.root.getObjectByName('fielder 3'),'Forearm')[1]
  let elbow
  for(let frame=300;frame<=430;frame++) {
    force.frame(frame/1000,false)
    if(elbow)assert.ok(arm.position.distanceTo(elbow)<.05,'elbow '+frame)
    elbow=arm.position.clone()
  }
  force.dispose()
})

test('the wrist follows the forearm while carrying the ball',()=>{
  for(const id of ['home-3','catch-3','drop-2']){
    const s=world(id)
    const hand=s.root.getObjectByName('Throwing hand')
    const ball=s.root.children.find(m=>m.children[0]?.geometry?.type==='SphereGeometry')
    let carrying=0
    for(let i=0;i<=100;i++){
      s.frame(i/100,true)
      const center=hand.localToWorld(vec(.044,-.066,.009))
      if(center.distanceTo(ball.position)>.0001) continue
      const {elbow,wrist}=hand.parent.userData.joints[0]
      const palm=vec(0,-1,0).applyQuaternion(hand.quaternion)
      const bend=wrist.clone().sub(elbow).angleTo(palm)
      assert.ok(bend<40*Math.PI/180,id+' at '+i/100)
      carrying++
    }
    assert.ok(carrying>5,id)
    s.dispose()
  }
})
