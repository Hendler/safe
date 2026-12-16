import { test } from 'node:test'
import assert from 'node:assert/strict'
import { flight, footPose, joint } from '../src/art/motion.js'
import { firstPose, slidePose } from '../src/art/sideline.js'

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} differs from ${b}`)
const length=([ax,ay],[bx,by])=>Math.hypot(ax-bx,ay-by)

test('planted toes stay on the dirt through the ankle pivot',()=>{
  for (let i=0;i<=28;i++){
    const phase=i/100
    const {ankle,pitch}=footPose([480*phase,340],phase)
    const radians=pitch*Math.PI/180
    near(ankle[0]+36*Math.cos(radians)-24*Math.sin(radians),94)
    near(ankle[1]+24*Math.cos(radians)+36*Math.sin(radians),504)
  }
  assert.ok(footPose([0,340],.56).ankle[1]<370)
})
test('joint solver preserves each bone length for reachable targets',()=>{
  for(const bend of [-1,1]){
    const a=[160,330], b=[221,450]
    const knee=joint(a,b,87,85,bend)
    near(length(a,knee),87)
    near(length(knee,b),85)
  }
})
test('ball follows a parabola with a tangent that changes sign at the top',()=>{
  const at=t=>flight([0,100],[50,100],t,80)
  near(at(0).y,100)
  near(at(.5).y,80)
  near(at(.5).angle,0)
  near(at(1).y,100)
  assert.ok(at(.25).angle<0 && at(.75).angle>0)
})
test('first base freezes on different contact events, including a pulled foot',()=>{
  const out=firstPose(.69,1), safe=firstPose(.69,2), wide=firstPose(.69,3)
  for (const {ballPos,glove,toss} of [out,wide]) {
    near(toss.x,ballPos[0])
    near(toss.y,ballPos[1])
    near(ballPos[0],960-glove[0])
    near(ballPos[1],glove[1])
  }
  assert.ok(out.x<safe.x)
  assert.ok(safe.ballPos[0]<960-safe.glove[0])
  assert.ok(out.post[0]-wide.post[0]>100)
})
test('slide can stop short, hold the base, or pass over it and lose contact',()=>{
  const [short,safe,past]=[1,2,3].map(v=>slidePose(1,v))
  assert.ok(short.foot[0]<500 && safe.foot[0]>500)
  assert.equal(safe.off,0)
  assert.equal(past.off,1)
  assert.ok(past.foot[1]<safe.foot[1]-50)
  assert.ok(slidePose(1,1,true).foot[0]<slidePose(1,2,true).foot[0])
})
