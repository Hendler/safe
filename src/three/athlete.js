import * as T from 'three'
import { head, chestGuard, shinGuard, mitt } from './equipment.js'
import { jersey, waist, thigh, shin, boot, upperArm, forearm, fist } from './uniform.js'

const vec=(x,y,z)=>new T.Vector3(x,y,z)
const orientation=(x,y,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const delta=(end,start)=>new T.Vector3().subVectors(end,start)
const local=(point,rotation,x,y,z)=>vec(x,y,z).applyQuaternion(rotation).add(point)
const epsilon=1e-7

// Project a pole onto the plane perpendicular to the limb and intersect
// two spheres centered at the supplied endpoints. Unreachable points use
// a straight limb, with a small amount of stretch to keep contacts exact.
function bend(start,end,pole,first,second) {
  const axis=delta(end,start), distance=axis.length()
  if(distance<epsilon) return start.clone().addScaledVector(delta(pole,start).normalize(),first)
  axis.divideScalar(distance)
  const projection=T.MathUtils.clamp((first*first-second*second+distance*distance)/(2*distance),0,first)
  const height=Math.sqrt(Math.max(0,first*first-projection*projection))
  let out=delta(pole,start).projectOnPlane(axis)
  if(out.lengthSq()<epsilon) out=vec(0,1,0).projectOnPlane(axis)
  if(out.lengthSq()<epsilon) out=vec(1,0,0).projectOnPlane(axis)
  return start.clone().addScaledVector(axis,projection).addScaledVector(out.normalize(),height)
}

// Segment rest axis is local -Y. Keep the side seams aligned to the hinge
// while the joint flexes, including near full extension.
function segment(mesh,start,end,axis,length) {
  const up=delta(start,end)
  const distance=up.length()
  if(distance<epsilon) up.set(0,1,0)
  else up.divideScalar(distance)
  const z=axis.clone().cross(up)
  if(z.lengthSq()<epsilon) z.copy(vec(0,0,1)).projectOnPlane(up)
  if(z.lengthSq()<epsilon) z.copy(vec(1,0,0)).projectOnPlane(up)
  z.normalize()
  const x=up.clone().cross(z)
  mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,up,z))
  mesh.position.copy(start)
  mesh.scale.y=Math.max(.01,distance/length)
}

export function athlete(team,role,number) {
  const root=new T.Group()
  root.name=role+' '+number
  const gloved=role==='fielder'||role==='catcher'
  const shirt=jersey(team,number), belt=waist(team)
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
    const fingers=side===1&&gloved?null:fist(team,side,!gloved)
    root.add(leg,lower,shoe,sleeve,arm)
    if(fingers) root.add(fingers)
    if(role==='catcher') lower.add(shinGuard())
    return {side,leg,lower,shoe,sleeve,arm,fingers}
  })

  // Every input and pole is in root coordinates, RH first. Torso twist
  // turns the shoulder line independently of the stance. Positive pitch
  // lowers the toe, and a positive nod lowers the eyes.
  function pose(p) {
    const { yaw=0, lean=0, twist=0, gaze=0, nod=0 }=p
    const hip=vec(...p.hip)
    const heading=orientation(0,yaw)
    const trunk=orientation(lean,yaw).multiply(orientation(0,twist))
    const headTurn=trunk.clone().multiply(orientation(nod,gaze))
    shirt.position.copy(hip)
    shirt.quaternion.copy(trunk)
    belt.position.copy(hip)
    belt.quaternion.copy(orientation(lean*.38,yaw+twist*.15))
    const neck=local(hip,trunk,0,.5,0)
    face.position.copy(local(neck,headTurn,0,-.02,0))
    face.quaternion.copy(headTurn)
    if(gloved) {
      const rotation=p.mittRotation??[0,yaw+twist,0]
      pocket.quaternion.setFromEuler(new T.Euler(...rotation,'XYZ'))
    }

    for(let i=0;i<2;i++) {
      const {side,leg,lower,shoe,sleeve,arm,fingers}=limbs[i]
      const socket=local(hip,heading,side*.078,0,0)
      const ankle=p.feet?.[i]?vec(...p.feet[i]):local(hip,heading,side*.114,-.788,0)
      const pole=p.knees?.[i]?vec(...p.knees[i]):local(socket,heading,side*.17,-.32,.65)
      const knee=bend(socket,ankle,pole,.4,.39)
      const footAngle=p.footYaw?.[i]??(yaw+side*.09)
      const seam=vec(1,0,0).applyQuaternion(orientation(0,footAngle))
      segment(leg,socket,knee,seam,.4)
      segment(lower,knee,ankle,seam,.39)
      shoe.position.copy(ankle)
      shoe.quaternion.copy(orientation(p.pitch?.[i]??0,footAngle))

      const shoulder=local(hip,trunk,side*.158,.435,0)
      let wrist
      if(p.hands?.[i]) wrist=vec(...p.hands[i])
      else if(!fingers&&p.mitt) wrist=local(vec(...p.mitt),pocket.quaternion,0,-.12,0)
      else wrist=local(shoulder,trunk,side*.059,-.49,.058)
      const guide=p.elbows?.[i]?vec(...p.elbows[i]):local(shoulder,trunk,side*.55,-.8,-.8)
      const joint=bend(shoulder,wrist,guide,.27,.24)
      const lateral=vec(1,0,0).applyQuaternion(trunk)
      segment(sleeve,shoulder,joint,lateral,.27)
      segment(arm,joint,wrist,lateral,.24)
      if(fingers) {
        const palm=p.grip?.[i]?vec(...p.grip[i]):wrist.clone().addScaledVector(delta(wrist,joint).normalize(),.058)
        segment(fingers,wrist,palm,lateral,.058)
      } else {
        pocket.position.copy(p.mitt?vec(...p.mitt):local(wrist,pocket.quaternion,0,.12,0))
      }
    }
  }

  pose({hip:[0,.868,0]})
  return {root,pose}
}
