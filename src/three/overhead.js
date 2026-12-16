import * as T from 'three'
import { add,lerp,mix,smooth,ramp,radius,G,rebound } from './physics.js'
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

function chalk(ctx,v,box) {
  const actor=ctx.player('red','batter',4)
  const high=box&&v!==1,contact=box?.42:.19
  const centerZ=high?.681:.19, axis=new T.Vector3()
  return (t,explained)=>{
    const approach=smooth(t,0,contact), follow=smooth(t,box?.65:.19,box?1:.413)
    const pivot=approach+follow*.45
    const direction=1.77*(1-approach)-1.96*follow
    const out=box?0:smooth(t,.31,.84)
    const foot=box?boxFoot(t,v):[.581,.08,.346]
    const knob=[.518+.024*follow,.702+.196*(1-approach)+.26*follow,centerZ-.344*(1-approach)+.16*follow]
    axis.set(-Math.cos(direction),.77*(1-approach)+.67*follow,-Math.sin(direction)).normalize()
    function at(dist){return add(knob,axis.clone().multiplyScalar(dist).toArray())}
    actor.pose({
      hip:[.642-.061*pivot,.735-.032*approach,high?.377+.171*pivot:-.053+.063*pivot],
      feet:[[.631,.08,high?.11:-.305],foot],
      footYaw:[-1.44+.52*pivot,-1.43],yaw:-1.56+.205*pivot,
      lean:.21, twist:-.43+.667*pivot, gaze:.67-.507*pivot, nod:.516,
      hands:[add(at(.113),[.032,.012,-.056]),add(at(.048),[.034,.013,.052])],
      grip:[at(.113),at(.048)],
    })
    ctx.bat.visible=true
    ctx.bat.position.fromArray(knob)
    ctx.bat.quaternion.setFromUnitVectors(up,axis)
    actor.root.position.set(0,0,1.93*out)
    ctx.bat.position.z+=1.93*out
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
