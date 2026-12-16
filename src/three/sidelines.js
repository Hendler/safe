import {add,G,baseHeight,lerp,ramp,smooth,slideDistance,throwTo} from './physics.js'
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
  const target=wide?[.42,1.675,-.29]:[.108,.89,-.077]
  const flight=throwTo([-5.832,1.31,-3.27],target,duration*catchTime,[0,-.02,.08])
  return t=>{
    const reach=smooth(t,.04,.68),pull=wide?smooth(t,.31,.672):0
    const give=smooth(t,catchTime,catchTime+.07)
    // The glove travels out in front of the face before it rises. Keep
    // the rear cleat fixed as weight moves off the bag on the high throw.
    const arc=wide?Math.sin(Math.PI*reach):0
    const mitt=add(lerp([.216,.976,-.194],target,reach),
      [.06*give-.155*arc,-.02*give,.048*give+.107*arc])
    const defender={
      hip:[.586-.032*reach+.282*pull,.70-.083*reach+.213*pull,-.286-.16*pull],
      feet:[[.961,.08,-.552],
        [.138+.46*pull,plant-.067*pull+.254*Math.sin(pull*Math.PI*.83),-.092-.22*pull]],
      yaw:-1.10,lean:.24+.241*reach-.246*pull,twist:-.18,
      gaze:-.57,nod:-.28-.38*pull,
      footYaw:[-.83,-1.03],pitch:[0,.33*pull],
      knees:[[.37,.304,-.474],[.136,.37,.07]],
      hands:[[.53+.132*reach+.191*pull,.847-.082*reach+.17*pull,-.603-.145*pull],null],
      elbows:[[.726+.26*pull,.946+.151*pull,-.619],[.537+.203*pull,.604+.192*reach,.23]],
      mitt,mittRotation:[-.11-.19*pull,-.713+.34*give,1.23-.956*reach*(wide?1:.17)],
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
      [-.878+.798*dolly,.635+(v===3?.138:0),-.19],27-3.3*dolly-1.3*zoom+(v===3?2.7:0))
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
  const trailLift=past?smooth(t,.536,.691):0
  const high=home?.007*smooth(x,-.29,-.168):v===1?0:baseHeight*smooth(x,-.382,-.248)
  const settle=smooth(t,.08,.53)
  const foot=[x,.091+high+.22*lift,.075]
  // Extend the near leg, fold the other beneath it, and keep both hands
  // above the dirt. The hips settle first as the torso reclines.
  const hip=[x-.744+.037*lift,.122+.165*(1-settle),.01]
  const runner={
    hip,feet:[foot,[hip[0]+.298,.102+.092*trailLift,-.073-.052*trailLift]],
    knees:[[hip[0]+.36,.42,.115],[hip[0]+.245,.33,-.50]],
    pitch:[-1.12-.08*lift,-.49],footYaw:[side,2.10],
    yaw:side,lean:-.39-.36*settle,twist:-.08,gaze:-.08,nod:.73,
    hands:[add(hip,[-.471,.234+.112*settle,.497]),add(hip,[-.092,.441+.093*settle,-.446])],
    elbows:[add(hip,[-.471,.145,.41]),add(hip,[-.336,.21,-.43])],
  }
  const tagAt=v===1?.694:past?.806:home?.597:.862
  const sweep=smooth(t,home||v===1?.18:.462,tagAt)
  const hitX=v===1?-.53:past?.065:home?-.263:-.141
  const shift=hitX+.141
  const pocket=[hitX+(.116+shift*.71-hitX)*(1-sweep),.907-.690*sweep+high*sweep+.188*lift,-.08+.201*sweep]
  const pivot=[.578+shift-.157*sweep,.637-.201*sweep,-.331]
  const throwing=home&&v===3
  const hand=add(pivot,[-.045-.051*sweep,.147+.28*sweep,-.242+.123*sweep])
  const heel=1.1*sweep
  const toe=.175*(1-Math.cos(heel))+.08*Math.sin(heel)
  const rearYaw=-1.143
  const fielder={
    hip:pivot,yaw:-.86,lean:.29+.783*sweep-.145*lift,twist:.056,nod:.095,
    feet:[[.742+shift-Math.sin(rearYaw)*toe,.08*Math.cos(heel)+.175*Math.sin(heel),-.638-Math.cos(rearYaw)*toe],
      [.296+shift,.08,-.367]],footYaw:[rearYaw,-1.14],pitch:[heel,0],
    knees:[[.311+shift,.146,-.647],[.033+shift,.33,-.27]],
    hands:[hand,null], elbows:[add(pivot,[-.121,.018,-.287]),add(pivot,[.156,.028,.371])],
    mitt:pocket,mittRotation:[-.134,.124,1.361+.974*sweep-.694*lift],
  }
  const spill=home&&v===2 && t>tagAt
  const loose=ramp(t,tagAt,1)
  const ball=throwing?add(hand,[.036,.064,.023]):spill?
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
    ctx.view([-.7+.98*track,1.161,4.487],[-1.042+(.628+(!home&&v===3?.111:0))*track,.405,-.07],32-7*track-5*zoom)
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
  const center=low?[.341,.146,.167]:[.351,1.442,.086]
  const ground=[.547,.037,.216]
  const seconds=.75
  const path=throwTo([1.58,low?2.695:2.28,.46],low?ground:center,(low?.65:hit)*seconds)
  const hop=low && throwTo(ground,center,(hit-.65)*seconds)
  return t=>{
    const extend=smooth(t,.03,hit), pull=v===3?smooth(t,.56,.749):0
    const pocket=add(lerp(low?[.221,.763,.123]:[.179,1.163,.078],center,extend),
      [-.167*pull,-.246*pull,.025*pull])
    const transfer=smooth(t,.749,.868)*pull
    const release=v===3?ramp(t,.876,1):0
    // The throwing hand backs up the glove, takes the ball on the
    // camera side of the web and opens only after it has cleared it.
    const backup=low?[.012+.176*extend,.922-.426*extend,.273+.122*extend]:
      [.011+.032*extend,1.036+.199*extend,.234+.052*extend]
    const grip=lerp(pocket,[.328,1.20,.291],transfer)
    const offset=[-.061+.015*transfer,-.036-.019*transfer,.037-.069*transfer]
    const take=add(add(grip,offset),[-.048*release,.11*release,0])
    const hand=lerp(backup,take,pull)
    const ball=t<hit?(low&&t>.65?hop((t-.65)*seconds):path(t*seconds)):
      release?[.328+.255*release,1.20-1.163*release**2,.291+.053*release]:grip
    const pose={
      hip:[-.226+.092*extend,.714+(low?-.193:.055)*extend,-.071], yaw:.86,
      lean:.235+(low?.782:-.126)*extend,twist:-.12+.36*transfer,gaze:.374-.458*pull,
      nod:low?.16:-.56+.648*pull,
      feet:[[-.478,.08,.049],[.116,.08,-.193]],footYaw:[1.064,.697],
      hands:[hand,null],mitt:pocket,
      elbows:[[-.38+.185*pull,.812,.392],low?[.18,.74,.33]:[-.285+.315*pull,.54,-.12]],
      mittRotation:low?[-.62+.38*extend,.92+.243*extend,3.84-.44*extend]:
        [.36-.37*extend+.36*pull,.736-.536*pull,-.647+.347*pull],
    }
    if (pull===1&&!release) pose.grip=[grip,null]
    // Turn the palm to take the ball, then gradually unroll the wrist
    // as the fingers open. The ball itself remains on its free path.
    else if(v===3) pose.release={ball:offset,weight:smooth(t,.61,.749)*(1-smooth(t,.876,.999))}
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
    // Move in on the exchange, then widen to show which hand released
    // the ball and where it landed.
    const exchange=explain && v===3?smooth(t,.452,.715):0
    const drop=exchange*smooth(t,.86,1)
    const height=.784-(low?.387*zoom:0)+.393*exchange-.607*drop
    ctx.view([1.02,1.13,5.07],[.192,height,0],24.8-zoom*(low?9:3.5)-12*exchange+14.1*drop)
    if(explain && t>(low?.638:.468)) {
      ctx.ring(low?ground:pose.grip?.[0]??pose.mitt,low?.123:pose.grip?.096:.177)
      if (drop>.22) ctx.ring(ball,.085)
      if(low) ctx.line([[.675,.561,.251],ground,[.422,.106,.182],[.341,.146,.167]])
    }
  }
}

export function sidelines(ctx,id) {
  const [family,n]=id.split('-'), v=Number(n)
  if(family==='first') return first(ctx,v)
  if(family==='catch') return catchPlay(ctx,v)
  return tag(ctx,v,family==='home')
}
