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
  const target=wide?[.42,1.675,-.29]:v===2?[.057,.783,-.26]:[-.078,.874,-.229]
  const flight=throwTo([-5.832,1.31,-3.27],target,duration*catchTime,[0,-.02,.08])
  return t=>{
    const plantWeight=smooth(t,-.09,.50)
    const reach=smooth(t,.065,.653)
    const pull=wide?smooth(t,.302,.695):0
    const give=smooth(t,catchTime,catchTime+.083)
    const set=smooth(t,-.04,.238)*(1-smooth(t,.232,.538))
    // Settle into the front knee, then drive the glove ahead of the body.
    // The throwing hand counterbalances the reach. A high throw pulls the
    // foot off the bag and reverses that weight transfer.
    const arc=Math.sin(Math.PI*reach)
    const mitt=add(lerp([.263,.993,-.215],target,reach),
      [.072*give-(wide?.18:.035)*arc,-.057*set-.029*give,.047*give+.048*arc])
    const hip=[.62-.073*plantWeight+.282*pull,.709-.085*plantWeight-.026*set+.196*pull,-.327-.116*pull]
    const balance=smooth(t,.102,.657)
    const defender={
      hip,feet:[[.961,.08,-.552],
        [.138+.46*pull,plant-.067*pull+.254*Math.sin(pull*Math.PI*.83),-.092-.22*pull]],
      yaw:-1.18+.113*balance,lean:.192+.233*reach+.071*set-.221*pull,
      twist:-.242-.114*reach+.184*pull,
      gaze:-.621+.23*reach+.061*pull,nod:-.203+.115*reach-.541*pull+.12*give,
      footYaw:[-.83,-1.03],pitch:[0,.33*pull],
      knees:[[.37,.304,-.474],[.136,.37,.07]],
      hands:[add(hip,[-.243+.372*balance-.112*pull,.246-.153*balance+.031*arc,-.307-.048*arc]),null],
      elbows:[add(hip,[.113+.039*balance,.215-.132*pull,-.341]),[.363+.349*pull,.596+.153*reach,.085]],
      mitt,mittRotation:[-.11-.11*pull-(v===2?.20:0)*reach,
        -.745+.34*give+(wide?-.10:v===1?.19:0)*reach,1.23-(wide?1.08:-.061)*reach],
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
  // Let the arms rise a beat after the hips drop. As friction slows the
  // runner, the torso rolls forward over the planted leg and it bends.
  const reach=smooth(t,.108,.592)
  const recover=smooth(t,.519,1.067)
  const hip=[x-.744+.037*lift+.049*recover,.122+.165*(1-settle),.01]
  const runner={
    hip,feet:[foot,[hip[0]+.298,.102+.092*trailLift,-.073-.052*trailLift]],
    knees:[[hip[0]+.36,.42,.115],[hip[0]+.245,.33,-.50]],
    pitch:[-1.12-.08*lift,-.49],footYaw:[side,2.10],
    yaw:side,lean:-.39-.36*settle+.219*recover,twist:-.191+.206*reach-.135*recover,
    gaze:-.153+.115*reach,nod:.561+.22*settle-.181*recover,
    hands:[add(hip,[-.355-.12*reach+.226*recover,.09+.277*reach-.029*recover,.37+.116*reach]),
      add(hip,[.158-.254*reach+.273*recover,.42+.191*reach-.124*recover,-.32-.03*reach])],
    elbows:[add(hip,[-.345-.111*reach,.08,.41]),add(hip,[-.285+.23*recover,.23,-.42])],
  }
  const tagAt=v===1?.694:past?.806:home?.597:.862
  const start=home||v===1?.18:.462
  const gather=smooth(t,-.07,start+.018)
  const sweep=smooth(t,start,tagAt)
  const lunge=smooth(t,start-.092,tagAt)
  const follow=smooth(t,tagAt,tagAt+.239)
  const hitX=v===1?-.53:past?.065:home?-.263:-.141
  const shift=hitX+.141
  // Gather the ball to the chest, then let the hips lead the sweep.
  // Keep the pocket on the leg while the throwing arm counterbalances.
  const arc=Math.sin(Math.PI*sweep)
  const pocket=[hitX+(.116+shift*.71-hitX)*(1-sweep)-.052*(1-gather)-.043*arc+.045*follow,
    .907-.690*sweep+high*sweep+.188*lift+.092*(1-gather)+.019*follow,
    -.08+.201*sweep+.068*arc]
  const pivot=[.578+shift-.157*lunge+.038*(1-gather)+.026*follow,
    .637-.201*lunge+.064*(1-gather)-.016*follow,-.331]
  const throwing=home&&v===3
  const hand=add(pivot,[-.281+.206*gather+.063*sweep+.063*arc-(throwing?.041:.112)*follow,
    .246-.092*gather+.237*sweep-(throwing?.084:.16)*follow,-.186-.071*gather+.097*sweep])
  const heel=1.1*lunge-.067*follow
  const toe=.175*(1-Math.cos(heel))+.08*Math.sin(heel)
  const rearYaw=-1.143
  const fielder={
    hip:pivot,yaw:-.86,lean:.29+.783*lunge-.145*lift-.048*(1-gather)-.038*follow,
    twist:-.017+.073*sweep-.091*follow,nod:.249-.154*lunge+.118*follow,gaze:-.278+.171*sweep,
    feet:[[.742+shift-Math.sin(rearYaw)*toe,.08*Math.cos(heel)+.175*Math.sin(heel),-.638-Math.cos(rearYaw)*toe],
      [.296+shift,.08,-.367]],footYaw:[rearYaw,-1.14],pitch:[heel,0],
    knees:[[.311+shift,.146,-.647],[.033+shift,.33,-.27]],
    hands:[hand,null], elbows:[add(pivot,[-.203+.138*sweep,.161-.059*sweep,-.618]),add(pivot,[.156,.028,.371])],
    mitt:pocket,mittRotation:[-.134,.124,1.361+.847*sweep-.567*lift],
  }
  const spill=home&&v===2 && t>tagAt
  const loose=ramp(t,tagAt,1)
  // In the empty-mitt play, turn the ball with the forearm as it swings
  // behind the body. It stays cradled in the throwing hand throughout.
  const grip=lerp([.017,-.041,.066],[.053,-.034,.049],gather)
  const ball=throwing?add(hand,lerp(grip,[.061,.046,.023],sweep)):spill?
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
    // Step under the ball, set the glove, then let the elbow and knees
    // take the impact. Keep following the ball during the exchange.
    const set=smooth(t,-.17,low?.33:.227)
    const load=Math.sin(Math.PI*set)
    const extend=smooth(t,.028,hit)
    const give=smooth(t,hit,hit+.112)
    const secure=v===1?smooth(t,.602,.982):0
    const scoop=low?smooth(t,.821,1):0
    const pull=v===3?smooth(t,.538,.749):0
    const transfer=smooth(t,.749,.868)*pull
    const release=v===3?ramp(t,.876,1):0
    const drop=smooth(t,.766,1.042)*pull
    const pocket=add(lerp(low?[.221,.763,.123]:[.179,1.163,.078],center,extend),
      [-.167*pull-.122*drop-.114*secure-.071*scoop-.052*give*(1-pull),
       -.246*pull-.167*drop-.237*secure+.086*scoop-(low?.006:.045)*give*(1-pull),
       .025*pull+.044*secure+.029*load-.013*give*(1-pull)])
    // The throwing hand backs up the glove, takes the ball on the
    // camera side of the web and opens only after it has cleared it.
    const backup=low?[.012+.176*extend,.922-.426*extend,.273+.122*extend]:
      [.011+.032*extend,1.036+.199*extend,.234+.052*extend]
    const grip=lerp(pocket,[.328,1.20,.291],transfer)
    const offset=[-.061-.003*transfer,-.036-.009*transfer,.037-.037*transfer]
    const take=add(add(grip,offset),[-.048*release,.075*release,0])
    const cover=lerp(backup,add(pocket,[-.077,-.064,.097]),secure)
    const hand=lerp(add(cover,[-.047*load,-.056*load-.041*give*(1-secure),.038*load]),take,pull)
    const ball=t<hit?(low&&t>.65?hop((t-.65)*seconds):path(t*seconds)):
      release?[.328+.255*release,1.20-1.163*release**2,.291+.053*release]:grip
    const pose={
      hip:[-.226+.092*extend-.043*load-.031*give,
        .714+(low?-.193:.055)*extend-.063*load-.034*give+.047*scoop,-.071+.029*load],
      yaw:.86+.106*load,
      lean:.235+(low?.782:-.126)*extend+.113*load+.076*give-.148*scoop+.134*drop,
      twist:-.12+.36*transfer-.091*load+.108*secure,
      gaze:.374-.458*pull-.228*secure,
      nod:low?.071+.168*extend-.18*give:-.715+.221*extend+.597*pull+.473*secure+.305*release,
      feet:[[-.478,.08,.049],[.116-.171*(1-set),.08+.071*load,-.193+.048*(1-set)]],
      footYaw:[1.064,.697-.139*(1-set)],pitch:[0,-.185*load],
      hands:[hand,null],mitt:pocket,
      elbows:[[-.38+.185*pull,.812,.392],low?[.18,.74,.33]:[-.285+.315*pull+.322*secure-.071*drop,.54,-.12]],
      mittRotation:low?[-.916+.56*extend,.704+.493*extend,4.36-.824*extend]:
        [.217-.132*extend+.256*pull+.258*secure+.727*drop,.769-.56*pull-.592*secure,-.619+.312*pull+.126*secure],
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
