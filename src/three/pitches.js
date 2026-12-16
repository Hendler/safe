import * as THREE from 'three'
import { G as gravity, radius, mix, lerp, ramp as phase, smooth, throwTo, rebound } from './physics.js'

// Coordinates in metres. The pitcher is on +Z, looking at a left-handed
// batter. Physical time is local to each event so the replay can linger on
// contact without changing the path of the baseball.
const front = .216
const low = .49
const high = 1.115
const up = new THREE.Vector3(0, 1, 0)
const add = (a,b,s=1) => a.map((v,i) => v + s*b[i])
const delta = (a,b) => add(a,b,-1)
const dot = (a,b) => a.reduce((sum,v,i) => sum+v*b[i],0)
const unit = v => v.map(n=>n/Math.hypot(...v))

// The same two-link constraint as the athletes. Anchor inside pitches to the
// batter's actual elbow or shin, even when the batter leans away.
function bend(a,b,pole,length,endLength) {
  const axis = unit(delta(b,a))
  const distance = Math.hypot(...delta(b,a))
  const reach = (distance*distance + length*length - endLength*endLength)/(2*distance)
  const guide = delta(pole,a)
  const direction = unit(add(guide,axis,-dot(axis,guide)))
  return add(add(a,axis,reach),direction,Math.sqrt(Math.max(0,length*length-reach*reach)))
}
function shoulder(p,side) {
  const v = new THREE.Vector3(side*.158,.435,0)
  v.applyAxisAngle(up,p.twist).applyAxisAngle(new THREE.Vector3(1,0,0),p.lean).applyAxisAngle(up,p.yaw)
  return add(p.hip,v.toArray())
}
function interpolate(t,keys) {
  if(t<=keys[0][0]) return keys[0].slice(1)
  for(let i=1;i<keys.length;i++){
    const [start,...a]=keys[i-1], [end,...b]=keys[i]
    if(t>end) continue
    const u = phase(t,start,end)
    // Tangents use key times, not sample numbers. Stop at local extrema
    // to keep the barrel from reversing between adjacent poses.
    const tangent = (k,j) => {
      if(k<=0||k===keys.length-1) return 0
      const prev=keys[k-1], next=keys[k+1], current=keys[k]
      const v=(current[j]-prev[j])/(current[0]-prev[0])
      const w=(next[j]-current[j])/(next[0]-current[0])
      return v*w>0 ? 2*v*w/(v+w) : 0
    }
    return a.map((v,j)=>mix(v,b[j],u*u*(3-2*u)) +
      (end-start)*u*(1-u)*((1-u)*tangent(i-1,j+1)-u*tangent(i,j+1)))
  }
  return keys.at(-1).slice(1)
}

// Right-hand grip position, barrel azimuth and elevation. At contact the
// shaft points across home. The hands continue through into the finish.
const swing = [
  [-.42,-.43,1.17,-.22,-2.56,1.04],
  [-.29,-.44,1.20,-.24,-2.35,.91],
  [-.18,-.393,1.09,-.16,-1.91,.45],
  [-.08,-.327,.966,.024,-.96,-.14],
  [0,-.313,.96,.227,0,-.17],
  [.077,-.354,1.004,.378,1.24,.12],
  [.163,-.546,1.18,.407,2.36,.43],
  [.315,-.761,1.286,.337,3.19,.45],
  [.5,-.786,1.275,.296,3.34,.38],
]
const bunt = [
  [0,-.43,1.17,-.22,-2.56,1.04],
  [.14,-.35,1.045,-.084,-1.84,.78],
  [.27,-.28,.917,.166,-.58,.34],
  [.418,-.281,.835,.304,.04,.033],
  [.53,-.28,.82,.333,.11,.012],
  [.62,-.301,.805,.305,.014,.002],
  [.96,-.323,.785,.267,-.043,-.1],
]
const swingAt = {tip:.53, interference:.61, hit:.67, third:.675}
function hitter(kind,n,t) {
  const taken = kind==='zone'||kind==='drop'||(kind==='hit'&&n!==2)
  const square=kind==='tip'&&n===3
  const crowd=kind==='hit'&&n===3
  const avoid=kind==='hit'&&n===1 ? smooth(t,.275,.67):0
  const elapsed=t-(swingAt[kind]??0)
  const motion = taken ? 0 : square ? smooth(t,.02,.4) : smooth(elapsed,-.25,.16)
  const coil = Math.sin(Math.PI*phase(t,0,.58))*(1-motion)
  const lean=.186-.29*avoid+(crowd?.06:0)+.08*motion
  const yaw=1.42+.065*coil-(square?1.02:1.44)*motion
  const unwind=taken||square?0:smooth(elapsed,-.099,.146)
  const twist=.13+.05*coil-(square?.44*motion:.69*unwind)
  const hip=[(crowd?-.426:-.585)-avoid*.062, .758-.021*coil-.025*motion, -.021-.034*coil+.09*motion]
  const feet=[
    [(crowd?-.479:-.573)-.091*avoid,.08,.218+.094*motion-.094*avoid],
    [crowd?-.485:-.571, .08+.059*motion,-.255+.029*motion],
  ]
  const keys=taken ? [
    (crowd?-.291:-.372)-.087*avoid,1.163+.024*coil,(crowd?-.14:-.196)-.023*coil,-2.47,.99+.06*coil,
  ] : square ? interpolate(t,bunt) : interpolate(elapsed,swing)
  const [x,y,z,azimuth,elevation]=keys
  const hand=[x,y-(kind==='third'?.14*smooth(elapsed,-.2,0)*(1-smooth(elapsed,.03,.22)):0),z]
  const axis=[Math.cos(azimuth)*Math.cos(elevation),Math.sin(elevation),Math.sin(azimuth)*Math.cos(elevation)]
  const grip=[hand,add(hand,axis,.085+(square?.174*motion:0))]
  const hands=[
    add(grip[0],[-.05,-.004,-.049]),
    add(grip[1],[-.01,-.025,-.047]),
  ]
  const elbows=[
    crowd ? [.5,.55,.193] : [-.343-.54*motion,.795,.295],
    [-.616+.462*motion,1.003-.312*motion,-.493+.377*motion+.573*unwind],
  ]
  const knees=[[-.11,.435,.381],[-.054,.443,-.233+.43*motion]]
  const pose={hip,feet,hands,grip,knees,elbows,yaw,lean,twist,
    footYaw:[1.15-1.04*motion,1.53-.86*motion],pitch:[0,.338*motion],
  }
  return {pose,axis,knob:add(hand,axis,-.067)}
}
const barrel = (s,distance) => add(s.knob,s.axis,distance)
const frontJoint = (pose,part) => {
  if(part==='elbow') return bend(shoulder(pose,-1),pose.hands[0],pose.elbows[0],.27,.24)
  const socket=add(pose.hip,[-.078*Math.cos(pose.yaw),0,.078*Math.sin(pose.yaw)])
  return bend(socket,pose.feet[0],pose.knees[0],.4,.39)
}

// Solve the pitch from the release point to the required contact, including
// spin and drag. Only the last few metres show on camera. The brief forward
// extrapolation is for missed balls and the mitt behind the strike zone.
function pitchTo(target, speed, drift) {
  const duration=(12.6-target[2])/speed
  const path=throwTo([.31,1.52,12.6],target,duration,[.064,-drift/speed,0])
  const previous=path(duration-.002)
  const velocity=delta(target,previous).map(n=>n/.002)
  return dt=>dt<=0 ? path(duration+dt) : flight(target,velocity,dt)
}
function flight(origin,velocity,dt) {
  const p=add(origin,velocity,dt)
  p[1]-=.5*gravity*dt*dt
  return p
}
function landing(origin,vY) {
  return (vY+Math.sqrt(vY*vY+2*gravity*(origin[1]-radius)))/gravity
}

function getTarget(kind,n,contact) {
  if(kind==='zone') return [[.232,.835,front],[.354,.788,front],[-.093,.336,front]][n-1]
  if(kind==='drop') return [[-.093,.712,-.753],[.032,.716,-.758],[.138,.671,-.762]][n-1]
  if(kind==='third') return [[.076,radius,.57],[-.072,radius,.425],[.105,radius,.345]][n-1]
  const s=hitter(kind,n,contact)
  if(kind==='hit') {
    if(n===2) return add(s.pose.grip[0],[0,0,.075])
    if(n===3) return add(frontJoint(s.pose,'elbow'),[0,0,.087])
    return add(lerp(s.pose.feet[0],frontJoint(s.pose,'knee'),.67),[0,0,.096])
  }
  if(kind==='tip') {
    // A glancing touch on the lower surface of the barrel.
    const point=barrel(s,[.57,.498,.561][n-1])
    const radial=unit([s.axis[1],-s.axis[0],0])
    return add(point,radial,.067)
  }
  if(n===1) return [.281,.604,.227]
  return add(barrel(s,n===2?.562:.511),[0,0,.068])
}

// Each interaction is a distinct phase of free flight, contact, transfer
// or rolling. The first/last points of adjacent phases agree exactly.
function trajectory(kind,n) {
  const contact={zone:.72,hit:.67,tip:.53,third:.71,drop:.56,interference:.61}[kind]
  const target=getTarget(kind,n,contact)
  const pitch=pitchTo(target,19.5+n*.9,kind==='zone'&&n===2?3.25:-.88+n*.23)
  const receive=kind==='drop'?contact:kind==='third'?.81:.68
  const blocked = kind==='interference'
  const obstacle=blocked ? add(barrel(hitter(kind,n,.53),.626),[.053,-.111,-.037]):null
  const starts=[.074,.694,-.822]
  let pocket=target, after=()=>target
  let bounce
  let roll
  if(kind==='zone') {
    // Stop at the leading plane, keeping the location readable on a phone.
    pocket=add(pitch(.043),[0,n===3?0:-.046,0])
  } else if(kind==='hit') {
    pocket=[-.079,.693,-.779]
  } else if(kind==='third') {
    const zSpeed=14.7+n*.55
    const impactSpeed=(pitch(-.001)[1]-radius)*1000
    const outgoing=[.12,impactSpeed*.55,-zSpeed]
    const dt=(target[2]+.633)/zSpeed
    pocket=flight(target,outgoing,dt)
    after=t=>flight(target,outgoing,dt*phase(t,contact,receive))
    bounce=target
  } else if(kind==='tip' && n===3) {
    pocket=[.035,.649,-.824]
    const velocity=[2.81,-2.77,-3.57]
    const dt=landing(target,velocity[1])
    bounce=flight(target,velocity,dt)
    roll=[.455,0,-.415]
    after=t=>{
      if(t<.743) return flight(target,velocity,dt*phase(t,contact,.743))
      const u=phase(t,.743,1)
      const p=add(bounce,roll,u*(2-u))
      p[1]+=rebound(u*.41,velocity[1]-gravity*dt,.254)
      return p
    }
  } else if(kind==='tip') {
    const outgoing=[-.44,-2.686,-15.56]
    const dt=(target[2]+.737)/15.56
    pocket=flight(target,outgoing,dt)
    const fall=[-.76,.045,.331]
    const land=landing(pocket,fall[1])
    after=t=>{
      if(t<=receive) return flight(target,outgoing,dt*phase(t,contact,receive))
      return n===1?pocket:flight(pocket,fall,land*phase(t,receive,.995))
    }
  } else if(kind==='drop') {
    const transfer=[-.159,.782,-.778]
    const origin=n===2 ? transfer : target
    const escape=n===2?[-.415,.037,.205]:[-.443,.286,.312]
    const land=landing(origin,escape[1])
    after=t=>{
      if(n===3) return flight(target,[.348,2.107,.152],.452*phase(t,contact,.922))
      if(n===2 && t<=.823) return lerp(target,transfer,smooth(t,.698,.823))
      return flight(origin,escape,land*phase(t,n===2?.823:contact,.99))
    }
  } else if(blocked) {
    pocket=obstacle
    const velocity=n===2 ? [17.35,6.12,19.22] : [7.45,19.55,17.11]
    after=t=>n===1?pitch(.105*phase(t,contact,.92)):flight(target,velocity,.24*phase(t,contact,.934))
  }
  const lead={zone:.112,third:.073,tip:.082,interference:.048,hit:.076,drop:.159}[kind]
  // The pocket gives with a hard pitch. When the ball stays in the
  // glove both recoil together. A spill follows its own free flight.
  const held=kind==='third'||(kind==='tip'&&n===1)
  const absorb=t=>add(pocket,[-.017,.018,-.082],smooth(t,receive,receive+.127))
  const position=t=>{
    if(t<contact) return pitch(lead*(t/contact-1))
    if(held && t>=receive) return absorb(t)
    return after(t)
  }
  function mitt(t) {
    const arrival=kind==='zone'?.66:blocked?.53:receive
    const u=smooth(t,blocked?.31:.078,arrival)
    const center=lerp(starts,pocket,u)
    if(t>receive && (held||(kind==='tip'&&n===2)||(kind==='drop'&&n===1))) return absorb(t)
    if(blocked) return add(center,[-.034,-.128,-.258],smooth(t,.53,.616))
    if(kind==='drop'&&n===2) return add(center,[.127,-.102,-.038],smooth(t,.736,.89))
    if(kind==='drop'&&n===3) return lerp(center,position(.922),smooth(t,.57,.922))
    return center
  }
  function spin(t) {
    const pitchTime=lead*phase(t,0,contact)
    let x=125.66*pitchTime
    let z=.18
    if(roll && t>.743) {
      // Rotate through one radian for every radius of rolling distance.
      const travel=delta(position(t),bounce)
      x+=travel[2]/radius
      z-=travel[0]/radius
    } else if(!roll && t>contact) {
      const stop=kind==='drop'&&n===3 ? .922 : kind==='drop'||blocked ? .99 : receive
      const release=kind==='drop'&&n===2?.823:contact
      if(kind!=='zone' && kind!=='hit') x+=phase(t,release,stop)*3.65
    }
    return [x,3*pitchTime,z]
  }
  return {target,contact,position,receive,mitt,bounce,obstacle,spin}
}

// The catcher shifts under the pitch. Roll the mitt palm-up on low pitches
// so the wrist remains above the dirt, and brace it on the receiving side.
function receiver(kind,n,t,path) {
  const mitt=path.mitt(t)
  const [x,y,z]=mitt
  const lowBall=1-smooth(y,.29,.543)
  const reach=kind==='interference'?smooth(t,.16,.535):0
  const lean=.52+.277*lowBall+.119*reach
  const hip=[x*.48-.027,.429-.139*lowBall,-1.248+.091*lowBall+.175*reach]
  const roll=.032+2.67*lowBall-.55*x
  const tilt=kind==='drop'&&n===3?-1.19*smooth(t,.62,.855):0
  const offset=.12*Math.cos(roll)
  const left=[x+.12*Math.sin(roll),y-offset*Math.cos(tilt),z-offset*Math.sin(tilt)]
  const right=[hip[0]-.226,hip[1]+.068,hip[2]+.052]
  const pose={
    hip,lean,yaw:0,twist:0,
    feet:[[-.305,.08,-1.083],[.306,.08,-1.113]],
    footYaw:[-.88,.85],pitch:[.156,.153],
    knees:[[-.604,.39,-.581],[.64,.39,-.568]],
    elbows:[[-.44,.535,-1.262],[.406,.454,-1.03]],
    hands:[right,left],mitt,mittRotation:[tilt,0,roll],
  }
  if(kind==='drop' && n===2) {
    const reachIn=smooth(t,.565,.7)
    const exchange=path.position(Math.max(.69,Math.min(t,.823)))
    const center=lerp(add(right,[0,.024,.05]),exchange,reachIn)
    pose.grip=[add(center,[-.042,-.012,.01]),null]
    pose.hands[0]=add(center,[-.065,-.039,-.024])
  }
  return pose
}

// Convert the line of sight into torso space. Let the head follow the
// pitch while the shoulders rotate independently through the swing.
function track(pose,point) {
  const torso=new THREE.Quaternion().setFromEuler(new THREE.Euler(pose.lean,pose.yaw,0,'YXZ'))
  torso.multiply(new THREE.Quaternion().setFromAxisAngle(up,pose.twist))
  const aim=new THREE.Vector3(...delta(point,pose.hip)).applyQuaternion(torso.invert())
  aim.y-=.596
  pose.gaze=THREE.MathUtils.clamp(Math.atan2(aim.x,aim.z),-1.25,1.25)
  pose.nod=THREE.MathUtils.clamp(-Math.atan2(aim.y,Math.hypot(aim.x,aim.z)),-.58,.465)
  return pose
}

const amber=0xffd859, white=0xffffff
function zoneOutline(ctx,explained,t,kind,n) {
  const z=front
  ctx.line([[-front,low,z],[front,low,z],[front,high,z],[-front,high,z],[-front,low,z]],white,.008)
  if(explained && kind==='zone' && t>.49) {
    const a=n===3?[-front,low,z]:[front,low,z]
    const b=n===3?[front,low,z]:[front,high,z]
    ctx.line([a,b],amber,.012)
    for(const x of [-front,front]) ctx.line([[x,low,z],[x,.006,z]],white,.002)
  }
}
function explain(ctx,kind,n,t,path) {
  const {contact,position,obstacle,bounce,target,receive}=path
  if(t<contact-.15) return
  if(obstacle && t>=.51) {
    // Preserve the point of interference once the swing has moved on.
    const bat=hitter(kind,n,.53)
    const contact=barrel(bat,.626)
    ctx.ring(contact,.114)
    if(t>.573) ctx.line([barrel(bat,.293),barrel(bat,.758)],amber,.018)
    return
  }
  if (bounce && t>=(kind==='third'?contact:.743)) {
    ctx.ring(bounce,.104)
    if(kind==='third') {
      ctx.line([position(contact-.132),bounce,position(Math.min(t,receive))],amber,.006)
      return
    }
  }
  if(t<contact) return
  ctx.ring(position(t),kind==='hit'?.112:.081)
  if(kind==='zone' && n===2) {
    ctx.line([[front,target[1],front],[target[0]-radius,target[1],front]],amber,.008)
  }
  if(kind==='tip'||kind==='drop') {
    const trace=Array.from({length:13},(_,i)=>position(mix(contact,t,i/12)))
    ctx.line(trace,amber,.008)
    if(kind==='drop'&&n===2&&t>.748) ctx.ring(target,.106)
    if(kind==='tip'&&n!==3&&t>.624) ctx.ring(target,.069)
  }
}

function camera(ctx,kind,n,t,explained,path) {
  const follow=(explained?1:.25)*smooth(t,.171,.684)
  const dirt=kind==='third'||kind==='tip'&&n===3
  const side=kind==='interference'||kind==='tip'&&n!==3
  const inside=kind==='hit'&&n!==3
  const angle=side?.426+.388*follow:dirt?.517+.31*follow:
    kind==='drop'?.169+.442*follow:inside?.59+.63*follow:0
  const angleY=dirt?.138:side?.165:kind==='zone'?0:inside?.12:.14
  const focus={
    zone:[0,n===3?.614:.8,front],hit:path.target,drop:[-.015,.518,-.785],
    tip:dirt?[.236+.264*smooth(t,.57,.911),.402,-.19]:[.064,.588,-.349],
    interference:[.055,.743,-.334],third:[.036,.261,-.07],
  }[kind]
  const initial=kind==='third'?[-.067,.558,.194]:dirt?[.132,.622,.102]:
    inside?[-.131,n===1?.642:.738,.211]:[-.107,.785,-.19]
  const target=lerp(initial,focus,follow)
  const eye=add(target,[5.45*Math.sin(angle),5.45*angleY,5.45*Math.cos(angle)])
  ctx.view(eye,target,mix(23.4,kind==='zone'?13.1:kind==='hit'?12:16.8,follow))
}

export function pitches(ctx,id) {
  const [kind,variant]=id.split('-')
  const n=Number(variant)
  const path=trajectory(kind,n)
  const batter=ctx.player('red','batter',7)
  const catcher=ctx.player('blue','catcher',2)
  const batAxis=new THREE.Vector3()
  const showZone=kind==='zone' || (kind==='hit'&&n===3)
  return (t,explained)=>{
    const time=kind==='hit' ? Math.min(t,path.contact) : t
    const {axis,knob,pose}=hitter(kind,n,time)
    const position=path.position(time)
    const pitch=time<path.contact ? position : path.target
    batter.pose(track(pose,pitch))
    const receiving=receiver(kind,n,time,path)
    catcher.pose(track(receiving,kind==='interference'?pitch:position))
    ctx.bat.visible=true
    ctx.bat.position.fromArray(knob)
    ctx.bat.quaternion.setFromUnitVectors(up,batAxis.fromArray(axis))
    ctx.ball.position.fromArray(position)
    ctx.ball.rotation.set(...path.spin(time))
    camera(ctx,kind,n,t,explained,path)
    if(showZone) zoneOutline(ctx,explained,t,kind,n)
    if(explained) explain(ctx,kind,n,t,path)
  }
}
