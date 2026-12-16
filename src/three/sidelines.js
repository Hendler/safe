import {add,G,baseHeight,lerp,mix,ramp,smooth,slideDistance,throwTo} from './physics.js'
import {dirtSpray} from './dirt.js'
import {stride} from './stride.js'

const side=Math.PI/2
const plant=baseHeight+.08
// The four seconds of video stretch roughly a third of a second of action.
// For a close safe call the last frame leaves a visible gap to the pocket.
export function race(v){
  const wide=v===3
  const catchTime=v===2?.732:.69
  const footTime=v===1?.815:.69
  const duration=.446
  const target=wide?[.42,1.675,-.29]:[.108,.913,-.077]
  const flight=throwTo([-4.18,1.43,-5.58],target,duration*catchTime,[0,-.02,.08])
  return t=>{
    const reach=smooth(t,.04,.68),pull=wide?smooth(t,.31,.672):0
    const give=smooth(t,catchTime,catchTime+.07)
    const mitt=add(lerp([.336,.828,-.254],target,reach),[.06*give,-.02*give,.048*give])
    const defender={
      hip:[.586-.032*reach+.282*pull,.70-.083*reach+.213*pull,-.286-.16*pull],
      feet:[[.899+.103*reach+.106*pull,.08,-.511-.116*pull],
        [.138+.46*pull,plant-.067*pull+.254*Math.sin(pull*Math.PI*.83),-.092-.22*pull]],
      yaw:-1.10,lean:.24+.241*reach-.246*pull,twist:-.18,
      gaze:-.57,nod:-.28-.38*pull,
      footYaw:[-.09,-1.03],pitch:[0,.33*pull],
      knees:[[.53,.304,-.64],[.136,.37,.07]],
      hands:[[.792+.116*reach+.195*pull,.821-.12*reach+.25*pull,-.447-.26*pull],null],
      mitt,mittRotation:[-.16-.24*pull,-1.02+.47*give,-.19],
    }
    const gap=(t-footTime)*duration*6.27
    const runner=stride(gap,true)
    const ball=t<catchTime?flight(t*duration):mitt
    return {runner,defender,ball,gap,catchTime,footTime}
  }
}

function first(ctx,v) {
  const blue=ctx.player('blue','fielder',12),red=ctx.player('red','runner',23)
  const sample=race(v)
  red.root.position.set(-.151,0,.065)
  return (t,explain)=>{
    const {runner,defender,ball}=sample(t)
    red.pose(runner)
    blue.pose(defender)
    ctx.ball.position.fromArray(ball)
    const dolly=smooth(t,0,.615), zoom=explain?smooth(t,.25,.68):0
    ctx.view([.46+dolly*.67,1.25,5.25-zoom*.32],
      [-.878+.798*dolly,.635+.065*(v===3?1:0),-.19],27-3.3*dolly-1.3*zoom+(v===3?2.7:0))
    if (explain && t>.63) {
      ctx.ring(defender.mitt,.184)
      ctx.ring(v===3?defender.feet[1]:[-.02,.098,.06],v===3?.164:.222)
      if(v===2)ctx.line([ball,defender.mitt],0xffdc53,.009)
    }
  }
}

export function slide(t,v,home){
  const past=!home&&v===3
  const end=v===1?-.36:past?.282:home?.013:-.068
  const speed=past?5.2:4.68, friction=.76, stop=speed/(G*friction)
  const elapsed=t*stop
  const x=end+slideDistance(speed,friction,elapsed)-slideDistance(speed,friction,stop)
  const lift=past?smooth(t,.586,.768):0
  const high=home?.007*smooth(x,-.29,-.168):v===1?0:baseHeight*smooth(x,-.382,-.248)
  const settle=smooth(t,.08,.53)
  const foot=[x,.091+high+.22*lift,.075]
  const hip=[x-.757+.041*lift,.121+.191*(1-settle),.01]
  const runner={
    hip,feet:[foot,[hip[0]+.072,.099,-.178]],
    knees:[[hip[0]+.36,.42,.115],[hip[0]+.38,.22,-.31]],
    pitch:[-1.12-.08*lift,-.15],footYaw:[side,2.32],
    yaw:side,lean:-.43-.37*settle,twist:-.08,gaze:-.08,nod:.86,
    hands:[[hip[0]-.554,.14+.251*(1-settle),.199],[hip[0]-.144,.622+.073*(1-settle),-.319]],
    elbows:[[hip[0]-.46,.322,.31],[hip[0]-.419,.4,-.285]],
  }
  const tagAt=v===1?.694:past?.806:home?.597:.862
  const sweep=smooth(t,home||v===1?.18:.462,tagAt)
  const hitX=v===1?-.53:past?.065:home?-.263:-.141
  const pocket=[hitX+(.266-hitX)*(1-sweep),.943-.726*sweep+high*sweep+.188*lift,-.08+.201*sweep]
  const shift=v===1?-.163:past?.112:0
  const pivot=[.476+shift-.127*sweep,.612-.133*sweep,-.307]
  const throwing=home&&v===3
  const hand=add(pivot,[.242,.104-.053*sweep,-.26])
  const fielder={
    hip:pivot,yaw:-.84,lean:.24+.773*sweep-.187*lift,twist:-.014,nod:.14,
    feet:[[.763+shift,.08,-.467],[.226+shift,.08,-.289]],footYaw:[-.26,-1.054],
    knees:[[.511+shift,.11,-.547],[.011+shift,.31,-.193]],
    hands:[hand,null], mitt:pocket,mittRotation:[.05+.13*sweep,.06,-1.13-1.47*sweep],
  }
  const spill=home&&v===2 && t>tagAt
  const loose=ramp(t,tagAt,1)
  const ball=throwing?add(hand,[.046,-.025,0]):spill?
    [hitX+.694*loose,.217+.201*loose-.381*loose*loose,.121+.16*loose]:pocket
  if(throwing) fielder.grip=[ball,null]
  return {runner,fielder,ball,pocket,tagAt,foot}
}

function tag(ctx,v,home){
  const blue=ctx.player('blue',home?'catcher':'fielder',9)
  const red=ctx.player('red','runner',7)
  const dust=dirtSpray(ctx,t=>slide(t,v,home).runner.hip)
  return (t,explain)=>{
    dust(t)
    const {runner,fielder,ball,pocket,tagAt,foot}=slide(t,v,home)
    blue.pose(fielder)
    red.pose(runner)
    ctx.ball.position.fromArray(ball)
    const track=smooth(t,.04,.68), zoom=explain?smooth(t,.24,.84):0
    ctx.view([-.7+.98*track,1.161,4.487],[-1.042+.628*track,.405,-.07],32-7*track-5*zoom)
    if (explain) {
      if (t>tagAt-.06) ctx.ring(pocket,.162)
      if (v!==1 && t>.49) ctx.ring(home?ball:foot,home?.094:.148)
      if (!home && v===3 && t>.595) ctx.ring([0,.094,.104],.124)
      if (v===1 && t>.56) ctx.ring([-.15,.08,.09],.098)
    }
  }
}

// Start in the final approach to the glove. On the low fly, vertical
// speed reverses on impact, horizontal speed stays almost unchanged.
export function catchState(v){
  const low=v===2, hit=low?.78:.51
  const center=low?[.341,.129,.167]:[.351,1.442,.086]
  const ground=[.547,.037,.216]
  const seconds=.75
  const path=throwTo([1.58,low?2.695:2.28,.46],low?ground:center,(low?.65:hit)*seconds)
  const hop=low && throwTo(ground,center,(hit-.65)*seconds)
  return t=>{
    const extend=smooth(t,.03,hit), pull=v===3?smooth(t,.56,.749):0
    const pocket=add(lerp([.169,.934,.113],center,extend),[-.27*pull,-.361*pull,.046*pull])
    const transfer=smooth(t,.745,.868)*pull
    const release=v===3?ramp(t,.876,1):0
    const wrist=lerp([-.221,.704,-.176],[.071,1.046,.191],pull)
    const hand=add(wrist,[.238*transfer,.114*transfer+.04*release,.005*transfer])
    const grip=add(hand,[.019,.04,.026])
    const ball=t<hit?(low&&t>.65?hop((t-.65)*seconds):path(t*seconds)):
      release?[.328+.255*release,1.20-1.163*release**2,.222+.053*release]:lerp(pocket,grip,transfer)
    const pose={
      hip:[-.241+.084*extend,.714+(low?-.18:.067)*extend,-.071], yaw:.86,
      lean:.235+(low?.782:-.126)*extend,twist:-.12,gaze:.374,nod:low?.16:-.56+.648*pull,
      feet:[[-.478,.08,.049],[.116,.08,-.193]],footYaw:[1.064,.697],
      hands:[hand,null],mitt:pocket,mittRotation:low?[0,1,2.89]:[-.45,1.034,-.04],
    }
    if (transfer>0) pose.grip=[grip,null]
    return {ball,pose,ground}
  }
}
function catchPlay(ctx,v){
  const fielder=ctx.player('blue','fielder',17)
  const sample=catchState(v)
  return (t,explain)=>{
    const {ball,pose,ground}=sample(t)
    fielder.pose(pose)
    ctx.ball.position.fromArray(ball)
    const zoom=explain?smooth(t,.29,.76):0
    const low=v===2
    ctx.view([1.02,1.13,5.07],[.192,.784-(low?.387*zoom:0),0],24.8-zoom*(low?9:3.5))
    if(explain && t>(low?.638:.468)) {
      ctx.ring(low?ground:pose.grip?.[0]??pose.mitt,low?.123:.177)
      if(low) ctx.line([[.675,.561,.251],ground,[.422,.106,.182],[.341,.129,.167]])
    }
  }
}

export function sidelines(ctx,id) {
  const [family,n]=id.split('-'), v=Number(n)
  if(family==='first') return first(ctx,v)
  if(family==='catch') return catchPlay(ctx,v)
  return tag(ctx,v,family==='home')
}
