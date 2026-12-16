import * as T from 'three'
import { head, chestGuard, shinGuard, mitt } from './equipment.js'
import { jersey, fitJersey, flexElbow, waist, thigh, shin, boot, upperArm, forearm } from './uniform.js'
import { hand, handGuide, handWrist, poseHand } from './hands.js'

const vec=(x,y,z)=>new T.Vector3(x,y,z)
const orientation=(x,y,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const delta=(end,start)=>new T.Vector3().subVectors(end,start)
const local=(point,rotation,x,y,z)=>vec(x,y,z).applyQuaternion(rotation).add(point)
const epsilon=1e-7

// Intersect the bones' reach spheres. The pole chooses which way the joint
// bends. Limit the angle at both ends so a knee cannot fold flat or flip at
// extension. An impossible request stops at the reach limit, never scaling
// the radius, ulna or shin to make up for missing distance.
function hinge(start,end,pole,first,second,minimum) {
  const axis=delta(end,start), requested=axis.length()
  if(requested<epsilon) axis.set(0,-1,0)
  else axis.divideScalar(requested)
  const d=T.MathUtils.clamp(requested,minimum,first+second-.0001)
  if(requested!==d)end.copy(start).addScaledVector(axis,d)
  const projection=(first*first-second*second+d*d)/(2*d)
  const height=Math.sqrt(Math.max(0,first*first-projection*projection))
  const out=delta(pole,start).projectOnPlane(axis)
  if(out.lengthSq()<epsilon) out.set(0,1,0).projectOnPlane(axis)
  if(out.lengthSq()<epsilon) out.set(1,0,0).projectOnPlane(axis)
  return start.clone().addScaledVector(axis,projection).addScaledVector(out.normalize(),height)
}

// The planted ankles are fixed. Settle the pelvis into the intersection of
// the two reachable volumes before computing either knee.
function body(p) {
  const {yaw=0,lean=0,twist=0}=p
  const hip=vec(...p.hip), heading=orientation(0,yaw)
  const trunk=orientation(lean,yaw).multiply(orientation(0,twist))
  const legs=[-1,1].map((side,i)=>({
    offset:vec(side*.078,0,0).applyQuaternion(heading),
    ankle:p.feet?.[i]?vec(...p.feet[i]):local(hip,heading,side*.114,-.788,0),
  }))
  for(let j=0;j<6;j++) {
    let adjusted=false
    for(const {offset,ankle} of legs) {
      const dir=delta(ankle,hip).sub(offset), d=dir.length()
      if(d<epsilon){ hip.y+=.19; continue }
      const drift=d-T.MathUtils.clamp(d,.19,.7898)
      if(Math.abs(drift)<epsilon)continue
      hip.addScaledVector(dir,drift/d)
      adjusted=true
    }
    if(!adjusted)break
  }
  return {hip,heading,trunk,legs}
}

export function solveLeg(p,i,state=body(p)) {
  const {hip,heading,legs}=state
  const {ankle,offset}=legs[i], socket=hip.clone().add(offset)
  const pole=p.knees?.[i]?vec(...p.knees[i]):local(socket,heading,(i?1:-1)*.17,-.32,.65)
  const knee=hinge(socket,ankle,pole,.4,.39,.19)
  return {socket,knee,ankle}
}

export function solveArm(p,i,state=body(p)) {
  const {hip,trunk}=state, side=i?1:-1
  const shoulder=local(hip,trunk,side*.158,.435,0)
  const guide=p.elbows?.[i]?vec(...p.elbows[i]):local(shoulder,trunk,side*.55,-.8,-.8)
  const glove=i===1&&p.mitt
  const rotation=glove?new T.Quaternion().setFromEuler(new T.Euler(...(p.mittRotation??[0,(p.yaw??0)+(p.twist??0),0]))):null
  const target=glove?local(vec(...p.mitt),rotation,0,-.12,0):
    p.hands?.[i]?vec(...p.hands[i]):local(shoulder,trunk,side*.059,-.49,.058)
  const grip=p.grip?.[i]?vec(...p.grip[i]):null
  const axis=p.batAxis?vec(...p.batAxis).normalize():null
  const wrist=handWrist(shoulder,guide,side,target,grip,axis)
  // Clavicle and shoulder blade travel with an extended arm. Ease into
  // protraction so the elbow keeps a little bend as the hand reaches out.
  const direction=delta(wrist,shoulder), distance=direction.length()
  const travel=T.MathUtils.clamp((distance-.475)**2/.08,0,.02)
  const shift=distance<=.475?0:distance<.515?travel:Math.min(.08,distance-.495)
  const offset=direction.setLength(shift)
  shoulder.add(offset)
  const desired=wrist.clone()
  const pole=handGuide(guide,shoulder,wrist,side,grip,axis)
  const elbow=hinge(shoulder,wrist,pole,.27,.24,.13)
  return {shoulder,elbow,wrist,offset,grip,axis,rotation,error:desired.distanceTo(wrist)}
}

// -Y runs along the bone. A lateral axis keeps the cloth side seams
// oriented consistently while a joint flexes.
function segment(mesh,start,end,axis) {
  const up=delta(start,end).normalize()
  const z=axis.clone().cross(up)
  if(z.lengthSq()<epsilon) z.copy(vec(0,0,1)).projectOnPlane(up)
  if(z.lengthSq()<epsilon) z.copy(vec(1,0,0)).projectOnPlane(up)
  z.normalize()
  const x=up.clone().cross(z)
  mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,up,z))
  mesh.position.copy(start)
}

export function athlete(team,role,number) {
  const root=new T.Group()
  root.name=role+' '+number
  const gloved=role==='fielder'||role==='catcher'
  const shirt=jersey(team,number), belt=waist(team)
  const fit=fitJersey(shirt)
  const face=head(team,role,number)
  root.add(shirt,belt,face)
  const pocket=gloved?mitt():null
  if(gloved) root.add(pocket)
  if(role==='catcher') {
    const pads=chestGuard()
    pads.position.y=.435
    shirt.add(pads)
  }
  const limbs=[-1,1].map(side=>{
    const leg=thigh(team,side), lower=shin(team,side), shoe=boot(team,side)
    const sleeve=upperArm(team), arm=forearm(team)
    const fingers=side===1&&gloved?null:hand(team,side,!gloved)
    root.add(leg,lower,shoe,sleeve,arm)
    if(fingers) root.add(fingers)
    if(role==='catcher') lower.add(shinGuard())
    return {side,leg,lower,shoe,sleeve,arm,fingers,flex:flexElbow(arm)}
  })

  // The same joint positions drive the meshes and pitch contact tests.
  // Pose inputs use player coordinates, with the right limb first.
  function pose(p) {
    const {yaw=0,lean=0,twist=0,gaze=0,nod=0}=p
    const state=body(p)
    const {hip,trunk}=state
    const headTurn=trunk.clone().multiply(orientation(nod,gaze))
    shirt.position.copy(hip)
    shirt.quaternion.copy(trunk)
    belt.position.copy(hip)
    belt.quaternion.copy(orientation(lean*.38,yaw+twist*.15))
    const neck=local(hip,trunk,0,.506,.018)
    face.position.copy(local(neck,headTurn,0,-.02,0))
    face.quaternion.copy(headTurn)
    const lateral=vec(1,0,0).applyQuaternion(trunk)
    const arms=[solveArm(p,0,state),solveArm(p,1,state)]
    fit(belt,arms[0].offset,arms[1].offset)
    const reach=root.userData.reach={}
    const joints=root.userData.joints=[]
    for(let i=0;i<2;i++) {
      const {side,leg,lower,shoe,sleeve,arm,fingers}=limbs[i]
      const {socket,knee,ankle}=solveLeg(p,i,state)
      const footAngle=p.footYaw?.[i]??(yaw+side*.09)
      const seam=vec(1,0,0).applyQuaternion(orientation(0,footAngle))
      segment(leg,socket,knee,seam)
      segment(lower,knee,ankle,seam)
      shoe.position.copy(ankle)
      shoe.quaternion.copy(orientation(p.pitch?.[i]??0,footAngle))

      const {shoulder,elbow,wrist,rotation,grip,axis,error}=arms[i]
      segment(sleeve,shoulder,elbow,lateral)
      segment(arm,elbow,wrist,lateral)
      limbs[i].flex(shoulder)
      if(fingers) poseHand(fingers,wrist,elbow,lateral,grip,axis,p.release)
      else {
        pocket.quaternion.copy(rotation??trunk)
        pocket.position.copy(local(wrist,pocket.quaternion,0,.12,0))
      }
      joints.push({socket,knee,ankle,shoulder,elbow,wrist})
      reach[i?'leftArm':'rightArm']=error
      reach[i?'leftLeg':'rightLeg']=p.feet?.[i]?ankle.distanceTo(vec(...p.feet[i])):0
    }
  }

  pose({hip:[0,.868,0]})
  return {root,pose}
}
