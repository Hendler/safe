import * as T from 'three'
import { add,lerp,mix,smooth,ramp,radius,G,rebound,slideDistance } from './physics.js'
import { stride } from './stride.js'

const h=radius+.007
const up=new T.Vector3(0,1,0)

export function plateTrack(t,v) {
  // Downward contact, then two dissipating hops with the shadow separating
  // from the ball. The roll loses speed until friction brings it to rest.
  if (t<.19) return [0,.702+.13*(1-t/.19),1.86-1.67*t/.19]
  if (t<.31) {
    const u=(t-.19)/.12
    return [0,mix(.702,h,u)+.021*u*(1-u),.19-.176*u]
  }
  const elapsed=ramp(t,.31,.85)*1.04
  const q=elapsed/1.04
  const s=q*(2-q)
  const x=v===2?-.882*s:.076*s
  const z=.014+(v===1?.726*s:v===2?.418*s:.373*Math.sin(s*Math.PI))
  const y=radius+.007*(1-smooth(Math.hypot(x,z),.18,.226))+rebound(elapsed,7.3,.202)
  return [x,y,z]
}

export function boxFoot(t,v) {
  const atContact=v===3?.77:1
  const step=atContact*smooth(t,.08,.42)+(1-atContact)*smooth(t,.65,.84)
  const planted=v===1?[.316,.08,.077]:[.594,.08,1.047]
  const foot=lerp([.573,.08,v===1?.036:.584],planted,step)
  foot[1]+=.176*Math.sin(step*Math.PI)
  return foot
}

// Push off the rear foot and release the bat behind the plate. Each foot
// lifts, travels, plants and supports the hips until the next stride.
function leaveBox(actor,bat,t,pose) {
  const u=ramp(t,.385,.84)
  function plant(from,to,a,b,height) {
    const step=smooth(u,a,b)
    const point=lerp(from,to,step)
    point[1]+=height*Math.sin(Math.PI*step)
    return point
  }
  const [rear,front]=pose.feet
  const first=plant(rear,[.61,.08,.956],0,.45,.232)
  pose.feet=[
    plant(first,[.164,.08,2.657],.7,1,.312),
    plant(front,[.351,.08,2.012],.365,.793,.298),
  ]
  const push=smooth(u,0,.35)
  pose.hip=add(pose.hip,[-.3*u*u,.051*push+.032*Math.sin(u*17),.718*u+1.65*u*u])
  pose.yaw=mix(pose.yaw,-.45,push)
  pose.twist=mix(pose.twist,-.19*Math.cos(u*9),push)
  pose.gaze*=1-push
  pose.lean+=.154*push
  pose.footYaw=[mix(pose.footYaw[0],-.062,push),mix(pose.footYaw[1],-.251,smooth(u,.36,.71))]
  pose.hands=pose.hands.map((hand,i)=>{
    const side=i===0?-1:1
    const pump=side*.206*Math.cos(u*8.4)
    return lerp(hand,add(pose.hip,[side*.187,.24+pump*.7,.214+pump]),push)
  })
  if(u>0) delete pose.grip
  actor.pose(pose)
  const fall=.794*u
  const drop=fall*fall*G/2
  bat.position.y=Math.max(.034,bat.position.y-drop)
  const land=Math.sqrt(2*(.752+.26-.034)/G)
  const travel=Math.min(fall,land)+slideDistance(.91,.54,fall-land)/.91
  bat.position.x+=.81*travel
  bat.position.z-=.42*travel
  const direction=up.clone().applyQuaternion(bat.quaternion)
  direction.y*=1-smooth(drop,0,.885)
  bat.quaternion.setFromUnitVectors(up,direction.normalize())
}

function chalk(ctx,v,box) {
  const actor=ctx.player('red','batter',4)
  const high=box&&v!==1,contact=box?.42:.19
  const centerZ=high?.681:box?.19:.145, axis=new T.Vector3()
  return (t,explained)=>{
    const approach=box?smooth(t,0,contact):ramp(t,0,contact)
    const follow=box?smooth(t,.65,1):1-(1-ramp(t,.19,.385))**1.25
    const pivot=approach+follow*.45
    const direction=1.77*(1-approach)-1.96*follow
    const foot=box?boxFoot(t,v):[.581,.08,.346]
    const knob=[.518+.024*follow,(box?.702:.752)+.196*(1-approach)+.26*follow,centerZ-.344*(1-approach)+.16*follow]
    axis.set(-Math.cos(direction),.77*(1-approach)+.67*follow,-Math.sin(direction)).normalize()
    function at(dist){return add(knob,axis.clone().multiplyScalar(dist).toArray())}
    const pose={
      hip:[.642-.061*pivot,.735-.032*approach,high?.377+.171*pivot:-.053+.063*pivot],
      feet:[[.631,.08,high?.11:-.305],foot],
      footYaw:[-1.44+.52*pivot,-1.43],yaw:-1.56+.205*pivot,
      lean:.21, twist:-.43+.667*pivot, gaze:.67-.507*pivot, nod:.516,
      hands:[add(at(.113),[.032,.012,-.056]),add(at(.048),[.034,.013,.052])],
      grip:[at(.113),at(.048)],
    }
    ctx.bat.visible=true
    ctx.bat.position.fromArray(knob)
    ctx.bat.quaternion.setFromUnitVectors(up,axis)
    if(!box&&t>.385) leaveBox(actor,ctx.bat,t,pose)
    else actor.pose(pose)
    // Keep the precise contact window still for the box judgment.
    const ball=box?[0,.702+.17*(1-approach),centerZ+.067+1.67*(1-approach)+1.86*follow]:plateTrack(t,v)
    ctx.ball.position.fromArray(ball)
    if(box) {
      const lift=v===3&&t>=.42&&t<.694
      ctx.view([-1.81,2.62,2.85],[.236,.28,high?.557:.16],high?28.8:27.1)
      if(t>=.42&&t<=.65) ctx.caption('Bat contact')
      if(explained&&t>=.42){
        const inspect=boxFoot(.42,v)
        ctx.ring(inspect,.161)
        if (v===3) ctx.line([inspect,[inspect[0],0,inspect[2]]],0xffd952,.012)
        if(lift)ctx.caption('Foot above the dirt')
      }
    } else {
      ctx.view([-.28,3.36,-1.22],[-.076,0,.28],34-4*smooth(t,.45,.78))
      if (explained&&t>=.31){
        ctx.ring(ball,.104)
        ctx.line(Array.from({length:15},(_,i)=>plateTrack(mix(.31,t,i/14),v)))
      }
    }
  }
}

function appeal(ctx,v) {
  const red=ctx.player('red','runner',21)
  const blue=ctx.player('blue','catcher',5)
  return (t,explained)=>{
    const advance=(t-.358)*6.74
    // Approach home along the third base line, clear the plate and leave.
    const x=v===3?.26:.515,z=.068
    red.root.rotation.y=Math.PI*.73
    red.root.position.set(x-.049,0,z+.044)
    red.pose(stride(advance))
    const step=v===1?0:smooth(t,.55,.832)
    const pocket=[-.726+.646*step,.741-.586*step,-.243+.224*step]
    blue.pose({
      hip:[-.863+.328*step,.73-.313*step,-.384],
      yaw:.86,lean:.164+.824*step,nod:.41,feet:[[-.852,.08,-.671],[-.636+.566*step,.08,-.071]],
      footYaw:[.15,1.26],mitt:pocket,mittRotation:[.01,.33,2.64*step],
    })
    ctx.ball.position.fromArray(pocket)
    ctx.view([.084,3.961,-1.283],[0,0,-.024],31)
    if(v!==1 && t>=.823) ctx.caption('Appeal at home')
    if(explained && t>.308) {
      ctx.ring([x,.04,z],.139)
      if(step>.97)ctx.ring(pocket,.112)
    }
  }
}

export function overhead(ctx,id){
  const [kind,n]=id.split('-')
  return kind==='appeal'?appeal(ctx,Number(n)):chalk(ctx,Number(n),kind==='box')
}
