import { add, baseHeight, baseline, baseWidth, clamp, mix, lerp, radius, ramp, rebound, smooth, throwTo } from './physics.js'
import { bases, inset } from './park.js'
import { stride } from './stride.js'

// Work in field coordinates from home toward center (-Z). The three
// elevated bases are centered on their actual pads, not on the foul lines.
const [,first,second,third]=bases
const home=[0,0,-.27]
const mark=(point,y)=>[point[0],y,point[2]]
const run=(ctx,n)=>ctx.player('red','runner',n)
const defense=(ctx,n)=>ctx.player('blue','fielder',n)
const white=0xfffbea, amber=0xffd64c
const forward=(a,d)=>[d*Math.sin(a),0,d*Math.cos(a)]

// Anchor each footfall to the ground. Fit a whole number of strides between
// bags so a runner pushes off one pad and lands squarely on the next.
function traverse(runner,start,end,t,{raised=true,depart=true,plant=false}={}) {
  const dx=end[0]-start[0], dz=end[2]-start[2]
  const distance=Math.hypot(dx,dz), angle=-Math.atan2(dz,dx)
  const cycle=2.46, steps=Math.max(1,Math.round(distance/cycle))
  const traveled=clamp(t)*distance
  const x=(clamp(t)-1)*steps*cycle
  const p=stride(x,raised)
  if(plant) {
    // Brake with the rear leg while the front cleat remains on its mark.
    const brake=smooth(x,-.84,0)
    p.feet[1]=lerp(p.feet[1],[-.47,.08,-.14],brake)
    p.pitch[1]=mix(p.pitch[1],0,brake)
    // Keep the elbows behind the wrists while the runner slows. Otherwise
    // the pole can cross the shoulder-to-hand axis and reverse the bend.
    for(const [i,side] of [[0,1],[1,-1]]){
      p.hands[i]=lerp(p.hands[i],add(p.hip,[.166+.072*i,.17+.096*i,.214*side]),brake)
      p.elbows[i]=lerp(p.elbows[i],add(p.hip,[-.173,.149,.239*side]),brake)
    }
    p.lean=mix(p.lean,.13,brake)
  }
  if(depart) {
    const offset=baseHeight*(1-smooth(traveled,.57,1))
    p.feet[0][1]+=offset
    p.hip[1]+=.46*offset
  }
  const shift=traveled-distance-x
  for(const pt of [p.hip,...p.elbows,...p.knees,...p.feet,...p.hands]) {
    pt[0]+=shift
    pt[2]-=.067
  }
  runner.root.position.fromArray(end)
  runner.root.rotation.y=angle
  runner.pose(p)
}

// Receiver keeps a planted foot on the bag. An explicit glove pocket, not
// the center of the avatar, defines the endpoint of each throw.
function receive(actor,foot,yaw,pocket,{bag=true,crouch=0,nod=0,other,roll=0,elbow,guide,grip,release}={}) {
  const offset=forward(yaw-Math.PI/2,.38)
  const hip=mark(add(foot,offset.map(v=>v/2)),.80-.31*crouch)
  const right=mark(add(foot,offset),.08)
  const left=mark(foot,.08+(bag?baseHeight:0))
  const lean=.18+.66*crouch
  actor.pose({
    hip,yaw,lean,nod:nod-lean*.52,feet:[right,left],
    footYaw:[yaw-.45,yaw+.38],
    hands:[other??add(hip,[offset[0]*.76,.16,offset[2]*.76]),null],
    elbows:[elbow?add(hip,elbow):null,guide],release,grip:grip?[grip,null]:undefined,
    mitt:pocket,mittRotation:[-.14,yaw,roll],
  })
}

function trail(ctx,path,t,span,width,explained) {
  const from=Math.max(0,t-span)
  if(from===t) return
  const points=Array.from({length:12},(_,i)=>path(mix(from,t,i/11)))
  ctx.line(points,explained?amber:white,width)
}

function broadcast(ctx,point) {
  // At a 25 m field of view a real baseball is barely one screen pixel.
  // A thin tracking circle keeps the ball visible without changing contact.
  ctx.ball.position.fromArray(point)
  ctx.ring(point,.243)
}

// Let grounders decelerate along a curved path. For the third clip the
// last bounce spans the bag, with its midpoint directly above first.
function fair(ctx,v) {
  const over=v===3, line=v===1
  const bag=baseline-baseWidth/2
  const at=(d,m,h=radius)=>[(d+m)/Math.SQRT2,h,(m-d)/Math.SQRT2]
  const landing=at(bag+1.32,.25)
  const start=at(bag-1.32,-2*inset-.25)
  const hop=throwTo(start,landing,.44)
  const defender=defense(ctx,3)
  const runner=run(ctx,7)
  const finish=bag-(line?1.75:2.39)
  function path(t) {
    if(over) {
      if(t<.47) {
        const q=t/.47
        return at(bag-4.01+2.69*q,-1.07+q*(.82-2*inset),radius+.44*4*q*(1-q))
      }
      if(t<=.93) return hop(.44*ramp(t,.47,.93))
      const q=(t-.93)/.07
      return at(bag+1.32+.356*q,.25+.09*q,radius+rebound(.067*q,2.16,.54))
    }
    const q=ramp(t,0,.70), roll=q*(2-q)
    const edge=line ? .26*(1-roll)+.146*Math.sin(roll*Math.PI) :
      -.49+.21*roll+.648*roll*roll
    return at(finish-4.75*(1-roll),edge,radius+rebound(q*1.61,1.91,.64))
  }
  return (t,explained)=>{
    const point=path(t)
    const atRest=t>.7
    const ground=mark(point,0)
    const zoom=smooth(t,.1,.71)
    const focus=mark(lerp(ground,first,over?.2:.08),.09)
    const distance=over?mix(3.78,2.77,zoom):mix(4.74,2.10,zoom)
    ctx.view(add(focus,[distance*.46,distance*.769,distance*.46]),focus,over?43:39)
    const foot=at(bag-.45,-1.21,0)
    receive(defender,foot,1.30,add(foot,[.24,.56,.29]),{crouch:.49,bag:false,nod:.46,roll:2})
    traverse(runner,add(home,[.55,0,.55]),add(first,[.55,0,.55]),.383+.35*t,{raised:false,depart:false})
    ctx.ball.position.fromArray(point)
    ctx.ball.rotation.set(t*-31,0,-t*31)
    trail(ctx,path,t,explained?.39:.102,.014,explained)
    if(over&&t>.47&&t<.93) ctx.line([mark(point,.008),point],white,.009)
    if(!explained) return
    if(over&&atRest) {
      ctx.ring(mark(first,baseHeight),.31)
      ctx.line([mark(first,baseHeight),path(.70)],amber,.019)
      ctx.caption('Over first before landing')
    } else if(atRest) {
      ctx.ring(point,.123)
      ctx.caption(line?'Stopped on the chalk':'Stopped outside the line')
    }
  }
}

function pop(ctx,v) {
  const count=v===2?1:v===3?3:2
  const runners=Array.from({length:count},(_,i)=>run(ctx,[4,15,19][i]))
  const batter=run(ctx,7), short=defense(ctx,6), pitcher=defense(ctx,1)
  const target=[-6.4,1.65,-19.4]
  const arc=throwTo([0,.72,-.22],target,2.42,[0,.04,0])
  const path=t=>arc(t*arc.seconds)
  return (t,explained)=>{
    const focus=[0,.7,-12.2]
    ctx.view([1.1,29,23],focus,35)
    const set=smooth(t,.01,.54), reach=smooth(t,.46,.93)
    const lead=[-5.13-1.5*set,0,-19.75]
    const glove=lerp(add(lead,[.146,.95,.36]),target,reach)
    receive(short,lead,.21,glove,{bag:false,nod:-.64,roll:-.18})
    receive(pitcher,[.53,0,-14.18],-1.71,[.26,.91,-14.43],{bag:false,nod:-.65})
    for(let i=0;i<count;i++) {
      const start=bases[i+1], next=bases[(i+2)%4]
      traverse(runners[i],start,next,smooth(t,0,.32)*.073,{raised:false})
    }
    traverse(batter,home,first,.66*t,{raised:false,depart:false})
    const point=path(t)
    broadcast(ctx,point)
    trail(ctx,path,t,.12,.047,explained)
    if(explained&&t>.46) {
      ctx.ring(mark(first,.53),1.1)
      ctx.ring(mark(second,.53),1.1)
      if(count===3) ctx.ring(mark(third,.53),1.1)
    }
  }
}

// The left fielder starts with a descending ball. On the bobble the ball
// leaves the glove and falls back in, before the actual throw to third.
function appeal(ctx,v) {
  const bobble=v===2, back=v===3
  const leave=bobble?.46:.085, touch=.365, secure=bobble?.62:touch
  const release=secure+.095, arrival=release+.25, returned=.619, turn=.354
  const field=defense(ctx,8), receiver=defense(ctx,5), runner=run(ctx,10)
  const glove=[-15.81,1.41,-23.4]
  const overhead=add(glove,[-.43,.04,-.092])
  const atThird=add(third,[-.15,1.14,-.32])
  const approach=throwTo([-7.14,5.47,-10.3],glove,1.03)
  const bob=throwTo(glove,glove,.71)
  const toss=throwTo(overhead,atThird,.67)
  function path(t) {
    if(t<touch) return approach(approach.seconds*t/touch)
    if(t<secure) return bob(bob.seconds*ramp(t,touch,secure))
    if(t<release) return lerp(glove,overhead,smooth(t,secure,release))
    return toss(toss.seconds*ramp(t,release,arrival))
  }
  const pivot=lerp(third,home,.218)
  return (t,explained)=>{
    const focus=[-12.9,1.82,-17.6]
    ctx.view(add(focus,[-19.7,11,1.5]),focus,38)
    const arm=smooth(t,secure,release)
    const reach=smooth(t,.04,touch)
    const step=add(glove,[1.11*(1-reach)-.06,-1.41,-.435])
    const ready=lerp(add(step,[.073,.96,.33]),glove,reach)
    const palm=[-.0624,-.0404,.0296]
    receive(field,step,.32,lerp(ready,add(glove,[.11,-.35,.03]),arm),{
      bag:false,nod:-.46*(1-arm),
      other:add(lerp(ready,overhead,arm),palm),
      release:{ball:palm,weight:smooth(t,secure-.062,secure)*(1-smooth(t,release,release+.074))},
      grip:arm>0&&t<=release?path(t):undefined,
      elbow:[-.237,.265,.138],
    })
    receive(receiver,add(third,[.107,0,-.068]),-2.84,atThird)
    if(back&&t>turn) traverse(runner,pivot,third,smooth(t,turn,returned),{depart:false,plant:true})
    else if(back) traverse(runner,third,pivot,smooth(t,leave,turn),{raised:false,plant:true})
    else traverse(runner,third,home,ramp(t,leave,1.11),{raised:false})
    broadcast(ctx,path(t))
    trail(ctx,path,t,.07,.032,explained)
    if(t>=arrival) ctx.caption('Appeal at third')
    else if(back&&t>=returned) ctx.caption('Runner back on third')
    else if(bobble&&t>=secure) ctx.caption('Fly secured')
    else if(bobble&&t>=leave) ctx.caption('Runner leaves third')
    else if(t>=touch) ctx.caption(bobble?'First touch · bobble':'Fly caught')
    else if(t>=leave) ctx.caption('Runner leaves third')
    if(!explained) return
    if(t>=touch&&t<release) ctx.ring(glove,.72)
    if(t>=leave) ctx.ring(mark(third,.4),.81)
    if(t>=arrival) ctx.caption(['','Left before the catch','First touch before departure','Retouched before the appeal'][v])
  }
}

// Use the same physical landmarks for the force, tag and scoring lessons.
// Time values match the shared lesson timeline. Flight durations (seconds)
// belong to the ball, not to the slow-motion presentation clock.
function race(ctx,family,v) {
  const scoring=family==='time', steal=scoring&&v!==3
  const pivot=!scoring&&v===2, late=!scoring&&v===3
  const homeFirst=!(scoring&&v===2), plate=homeFirst?.625:.934
  const release=steal?.245:pivot?.54:late?.65:scoring?.52:.35
  const receiveAt=release+(steal?.365:.217)
  const out=steal?.769:receiveAt
  const arrival=late?.585:pivot?.932:1.55
  const runner=run(ctx,12), lead=scoring?run(ctx,8):null
  const batter=steal?null:run(ctx,7)
  const infielder=steal?ctx.player('blue','catcher',2):defense(ctx,3)
  const cover=defense(ctx,4)
  const field=add(first,[-1.27,.22,.22])
  const thrown=steal?[.177,1.452,.434]:pivot?add(first,[.055,1.47,-.395]):add(field,[.536,1.23,-.625])
  const pocket=add(second,steal?[.34,1.13,.78]:[-.567,1.14,.11])
  const tag=add(second,[.676,.85,.648])
  const stop=add(second,[.579,0,.579])
  const toward=lerp([0,.037,-.27],field,.822)
  const hop=mark(toward,radius)
  const grounder=throwTo([0,.58,-.27],hop,.753)
  const bounce=throwTo(hop,field,.204)
  const throwBall=throwTo(thrown,pocket,steal?1.18:.935)
  const pickup=steal?0:.225
  const gather=steal?[-.269,.712,.43]:field
  function path(t) {
    if(!steal&&t<.18) return grounder(grounder.seconds*ramp(t,0,.18))
    if(t<pickup) return bounce(bounce.seconds*ramp(t,.18,pickup))
    if(t<=release) {
      const raised=smooth(t,pickup,pivot?.41:release)
      const step=pivot?smooth(t,pickup,.462):raised
      const p=lerp(gather,thrown,step)
      p[1]=mix(gather[1],thrown[1],raised)
      // Bring the ball around the front of the chest during the transfer.
      // A straight line from the ground passes through the pivot shoulder.
      if(!steal) p[0]-=(pivot?.26:.29)*4*raised*(1-raised)
      return p
    }
    if(t<=receiveAt) return throwBall(throwBall.seconds*ramp(t,release,receiveAt))
    return steal?lerp(pocket,tag,smooth(t,receiveAt,out)):pocket
  }
  function thrower(t) {
    const raised=smooth(t,pickup,pivot?.41:release)
    const transfer=smooth(t,pickup+(release-pickup)*.45,release)
    const hand=path(Math.max(pickup,Math.min(release,t)))
    const yaw=steal?Math.PI:mix(-.83,-2.30,raised)
    const step=pivot?smooth(t,pickup,.462):0
    const foot=steal?[-.31,0,.79]:lerp(add(field,[.37,-.22,-.29]),first,step)
    const glove=lerp(hand,add(foot,steal?[.08,.99,-.24]:[-.21,.99,-.29]),transfer)
    // The hand closes behind the ball, with a different arm slot for
    // the catcher, the pivot and a quick throw from the grass.
    const palm=steal?[.0565,-.0497,.0272]:pivot?[.012,-.053,-.059]:[-.036,-.019,-.069]
    const elbow=steal?[.225,.203,-.078]:pivot?[.022,.245,-.166]:[-.078,.282,-.44]
    const ready=smooth(t,pickup,pickup+.45*(release-pickup))
    const free=add(hand,lerp([-.044,.179,-.067],palm,ready))
    receive(infielder,foot,yaw,glove,{bag:pivot&&step===1,crouch:steal?.68*(1-raised):1-raised,
      other:free,elbow,roll:steal?0:2.72*(1-raised),
      grip:t<=release&&transfer>0?hand:null,
      release:{ball:palm,weight:ready*(1-smooth(t,release,release+.074))},
      guide:pivot?add(foot,[-.26,.48+.49*raised,.236]):null})
  }
  return (t,explained)=>{
    // Look across the line of travel. This keeps the plate and second on
    // screen together on both steals, and avoids hiding the tagger behind
    // the runner as the camera tightens on the finish.
    const zoom=scoring?(homeFirst?smooth(t,.70,1):0):smooth(t,release+.02,out+.166)
    const setup=smooth(t,0,.34)
    const openTarget=scoring?[-2,.5,-13.25]:lerp([-1,.5,-12.7],[6.35,.46,-19.35],setup)
    const openArm=scoring?[-34,24,3]:lerp([-21,34,16],[-14,18,14],setup)
    const split=family==='force'&&v===1
    const focus=lerp(openTarget,split?[2.2,.64,-23.6]:[.46,.68,-25.42],zoom)
    const arm=lerp(openArm,split?[-5.8,5.2,5.8]:[-2.38,1.77,2.38],zoom)
    ctx.view(add(focus,arm),focus,scoring?38:35)
    thrower(t)
    const tackle=steal?smooth(t,receiveAt,out):0
    receive(cover,steal?add(second,[.332,0,.332]):add(second,[-.064,0,-.064]),steal?.23:-.79,
      lerp(pocket,tag,tackle),{bag:!steal,crouch:tackle*.48,roll:1.35*tackle})
    traverse(runner,first,steal?stop:add(second,[.087,0,.087]),ramp(t,.01,steal?out:arrival),{raised:!steal,plant:true})
    if(batter) traverse(batter,home,first,ramp(t,.045,pivot?1.39:1.19),{depart:false})
    if(lead) traverse(lead,third,home,ramp(t,homeFirst?.01:.236,plate),{raised:false,plant:true})
    const point=path(t)
    ctx.ball.position.fromArray(point)
    if(zoom<.92) ctx.ring(point,mix(.25,.072,zoom))
    if(t<out) trail(ctx,path,t,.054,mix(.053,.01,zoom),explained)
    const events=[[out,steal?'Tag at second':'Ball at second']]
    if(scoring) events.push([plate,'Home touched'])
    if(pivot) events.push([.462,'Out at first'])
    if(late||pivot) events.push([arrival,'Runner at second'])
    const facts=events.filter(([when])=>when<=t).sort(([a],[b])=>a-b)
    if(facts.length) ctx.caption(facts.map(([,label])=>label).join(' → '))
    if(!explained) return
    if(pivot&&t>=.462&&t<.66) ctx.ring(mark(first,.27),.55)
    if(scoring&&t>=plate&&zoom<.24) ctx.ring(mark(home,.39),.81)
    if(t>=out) ctx.ring(steal?tag:mark(second,.23),mix(.91,.33,zoom))
    if(late&&t>=arrival&&t<out) ctx.ring(mark(second,.27),.72)
  }
}

export function diamond(ctx,id) {
  const [family,index]=id.split('-'), v=Number(index)
  if(family==='fair') return fair(ctx,v)
  if(family==='fly') return pop(ctx,v)
  if(family==='retouch') return appeal(ctx,v)
  return race(ctx,family,v)
}
