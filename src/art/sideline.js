import { park } from './park.js'
import { place, at, use, leg, arm, torso, playerDefs } from './players.js'

import { clamp, mix, ramp, ease, knee, elbow, sprint, flight } from './motion.js'

const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('')
const shadow = (x,y,w,h=12) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#482021" opacity=".24"/>`
const mirror = body => place(960,0,0,body,-1,1)
const ball = (x,y,angle=0,size=1) => place(x,y,angle,use('ball'),size)
function flyingBall(x,y,angle,t,streak=1) {
  return place(x,y,angle,`
    <g transform="scale(${streak} 1)"><path fill="white" opacity=".26" d="M-95 -3L-6 -10V10Z"/>
    <path fill="white" opacity=".38" d="M-61 -11L-14 -9L-49 -8ZM-100 10L-21 5L-24 9Z"/></g>
    ${ball(0,0,t*750)}`)
}

function dust(x,y,s,scale=1) {
  return place(x,y,0,repeat(20,i=>{
    const d=clamp(s-(i%4)*.05)
    const size=(i%3 ? 3 : 13)*Math.sin(Math.PI*d)
    const dx=-(i*47%150)*d-i*23%65
    const dy=-Math.sin(Math.PI*d)*(i*13%50)
    return `<ellipse cx="${dx}" cy="${dy}" rx="${size*2}" ry="${size}" fill="${i%2?'#ffde99':'#fff1c6'}" opacity="${.83-d*.7}"/>`
  }),scale)
}
function ring([x,y,r],t) {
  const radius=r+3*Math.sin(t*32)
  return `<circle cx="${x}" cy="${y}" r="${radius}" fill="none" stroke="#1e2237" stroke-width="9" opacity=".48"/>
    <circle cx="${x}" cy="${y}" r="${radius}" fill="none" stroke="#ffeb68" stroke-width="5"/>`
}

const bag = `
  ${shadow(596,503,79,10)}
  <path d="M530 488L547 470L633 470L648 486L645 500L536 502Z" fill="#ccc1af" stroke="#814e38" stroke-width="3"/>
  <path d="M531 488L547 470L633 470L648 486Z" fill="#fffff3"/>
  <path d="M533 489L646 487L645 493L536 495Z" fill="#fff2dc"/>
  <path d="M552 480L568 474L558 482M608 477L629 479L632 485Z" fill="#e7dbbe"/>`
const chalk = `<path d="M-5 516L614 487L970 474L970 480L613 494L-5 529Z" fill="#fffbe2" opacity=".88"/>
  <path d="M0 514L310 503L127 513M98 528L376 511L275 520M708 493L960 482L961 486" fill="#ffeabb"/>`

// Both feet pivot independently. The shoulder girdle counter-rotates with
// the pelvis, and the head stays level while the trunk moves underneath.
function runner(x) {
  const {hip,front,rear,phase}=sprint(x)
  const pump=Math.cos(2*Math.PI*(phase+.09))
  const lean=17+2*Math.sin(4*Math.PI*phase)
  const [sx,sy]=at(hip,lean,-87)
  function arms(side) {
    const shoulder=[sx+side*(6-10*pump),sy-4*side*pump]
    const handDrive=pump*side
    const elbowPos=at(shoulder,12-48*handDrive,63)
    const wrist=at(elbowPos,-84-55*handDrive,58)
    return arm('red',shoulder,elbowPos,wrist)
  }
  const stride=pose=>leg('red',hip,pose.knee,pose.ankle,pose.pitch)
  return shadow(x+52,504,128)+arms(1)+stride(front)+stride(rear)
    +torso('red',hip,lean,4-2*pump)+arms(-1)
}

export function firstPose(t,v) {
  const wide=v===3 ? ease(t,.37,.672) : 0
  const hit=v===2?.81:.69
  const touch=v===1?.865:.69
  const stretch=ease(t,.07,hit)
  const give=10*ease(t,hit,hit+.065)
  const hip=[218+10*stretch-72*wide,335+16*stretch-2*wide]
  const lean=10+20*stretch-11*wide
  const shoulder=at(hip,lean,-87)
  const wrist=[292+72*stretch-67*wide-give,306-48*stretch-57*wide+give*.6]
  const glove=[wrist[0]+21,wrist[1]-12]
  // Aim at the pocket at reception. The ball has its own trajectory and
  // does not follow the outstretched arm until contact.
  const pocket=v===3?[642,189]:[575,246]
  const toss=flight([260,108],pocket,ramp(t,0,hit),254)
  const ballPos=t>=hit ? [960-glove[0],glove[1]]:[toss.x,toss.y]
  const x=mix(125,429,ramp(t,0,touch))
  return {hip,lean,shoulder,wrist,glove,ballPos,toss,x,stretch,wide,hit,
    post:[335-116*wide,450+27*wide-43*Math.sin(wide*Math.PI)]}
}

function first(t,v) {
  const {hip,lean,shoulder,wrist,glove,ballPos,toss,x,stretch,wide,hit,post}=firstPose(t,v)
  const back=[113-6*stretch-15*wide,476]
  const outerElbow=at(shoulder,42+25*stretch,62)
  const spare=at(outerElbow,30+47*stretch,58)
  const def=mirror(
    arm('blue',shoulder,outerElbow,spare)+
    leg('blue',hip,knee(hip,back),back,-5)+
    leg('blue',hip,knee(hip,post),post,7*Math.sin(wide*Math.PI))+
    torso('blue',hip,lean,-15+16*stretch-16*wide)+
    arm('blue',shoulder,elbow(shoulder,wrist),wrist,false)+
    place(...glove,61-13*stretch-26*ease(t,hit,hit+.047),use('mitt')))
  const dirt=dust(292,501,ramp(x,270,536))
  const field=shadow(777,493,175)+bag+def+dirt+runner(x)+
    (t<hit ? flyingBall(...ballPos,toss.angle,t) : ball(...ballPos,45,.8))
  const foot=v===3 ? [685,484,52] : v===1 ? [603,469,53] : [552,465,40]
  return [field,[[960-glove[0],glove[1],46],foot],.635]
}

const plateAtHome=`<path fill="#6d3825" opacity=".5" d="M546 482L620 469L675 489L617 514H537Z"/>
  <path fill="#efe7d2" stroke="#ad7650" stroke-width="3" d="M530 477L616 470L664 487L616 507L530 510Z"/>
  <path d="M534 480L615 474L647 486L554 495L570 489L536 488" fill="#fffef3"/>`

function protectedTorso(hip,lean,gaze) {
  const neck=at(hip,lean,-106)
  return torso('blue',hip,lean,gaze)+place(...hip,lean,`
    <path d="M-3 -95L16 -103Q43 -91 43 -62L31 -8L5 0L-15 -30L-16 -71Z" fill="#213e64" stroke="#13253c" stroke-width="3"/>
    <path d="M0 -77H39M0 -61H40M0 -45H38M-2 -29H35M6 -14H31" stroke="#406593" stroke-width="8"/>
    <path d="M-12 -75V-42L-1 -12" fill="none" stroke="#1e3353" stroke-width="8"/>`)+
    place(...neck,gaze,`
      <path d="M-17 -42L28 -48L42 -33L36 -2L20 4L-10 -15ZM-15 -39L17 -34L37 -35M0 -22L39 -25M16 -11L36 -13M14 -43L20 1M28 -47L30 -2"
         fill="none" stroke="#0f1e32" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M-18 -53Q15 -70 29 -46L-13 -39Z" fill="#204d82" stroke="#172c48" stroke-width="2"/>`)
}

const guard=(k,a)=>place(...k,Math.atan2(k[0]-a[0],a[1]-k[1])*180/Math.PI,`
  <path d="M-4 -18Q25 -20 24 5L15 69L4 80L-1 18Z" stroke="#102337" stroke-width="3" fill="#204b7e"/>
  <path d="M6 -12L17 -7L15 9L9 9M18 16L11 64" stroke="#6089b7" stroke-width="4" fill="none"/>`,1,Math.hypot(a[0]-k[0],a[1]-k[1])/82)

// A slide loses speed to friction. On the overslide the foot rolls up and
// off the bag *after* contact. The glove is driven to meet the moving shin.
export function slidePose(t,v,home=false) {
  const short=home||v===1
  const tagTime=short?.61:v===2?.77:.87
  const end=home&&v!==1?1:short?.65:v===2?.66:.92
  const s=1-(1-ramp(t,0,end))**2
  const travel=home&&v!==1?349:short?275:v===2?344:430
  const off=!home&&v===3?ease(t,.475,.78):0
  const hip=[-4+(travel+4)*s,410+58*ease(t,0,.45)-8*off]
  const foot=[hip[0]+165-10*off,hip[1]-5-60*off]
  const sweep=ease(t,.245,tagTime)
  const angle=18+41*sweep-12*off
  const base=short&&!home?360:home?310:308
  const pivot=[base-23+26*sweep-54*off,344+56*sweep-24*off]
  const gloveX=home?[0,479,465,470][v]:[0,437,516,553][v]
  const glove=[mix(299,960-gloveX,sweep)+39*Math.sin(sweep*Math.PI),mix(280,439,sweep)-54*off]
  return {hip,foot,off,sweep,pivot,angle,glove,tagTime}
}

function tag(t,v,explained,home=false) {
  const {hip,foot,off,sweep,pivot,angle,glove,tagTime}=slidePose(t,v,home)
  const [x,y]=hip
  const lean=-25-25*ease(t,.1,.6)+6*off
  const shoulder=at(hip,lean,-85)
  const highElbow=at(shoulder,-89-23*ease(t,.25,.78),61)
  const highWrist=at(highElbow,-129-18*ease(t,.2,.77),58)
  const backHand=[shoulder[0]-88,Math.min(480,shoulder[1]+70)]
  const trailing=[x+10,Math.min(474,y+7)]
  const slide=shadow(x+16,501,233,17)+dust(x-15,499,ramp(t,.14,1.28),1.7)
    +arm('red',shoulder,highElbow,highWrist)
    +leg('red',hip,knee(hip,foot),foot,-5-21*off)
    +leg('red',hip,[x+49,y-68],trailing,12)
    +torso('red',hip,lean,-14)
    +arm('red',shoulder,elbow(shoulder,backHand),backHand)
    +dust(x-40,496,ramp(t,.32,1.07))
  const start=at(pivot,angle,-86)
  const far=[pivot[0]-110+26*sweep,469],near=[pivot[0]+53-26*sweep,461]
  const bent=[pivot[0]+80,pivot[1]+19]
  const wrist=[glove[0]-5,glove[1]-22]
  const throwing=at(start,60+27*sweep,60)
  const other=at(throwing,64+43*sweep,56)
  const defense=mirror(
    leg('blue',pivot,knee(pivot,far),far,5)+
    arm('blue',start,throwing,other)+
    leg('blue',pivot,bent,near,-7)+
    (home?guard(bent,near)+protectedTorso(pivot,angle,31*sweep):torso('blue',pivot,angle,13+24*sweep)))
  const mitt=mirror(arm('blue',start,elbow(start,wrist),wrist,false)
    +place(...glove,154*sweep+24,use('mitt')))
  const entry=[960-glove[0],glove[1]]
  const loose=ramp(t,tagTime,1)
  const pos=home&&v===2 ? flight(entry,[653,489],loose,204) :
    home&&v===3 ? {x:960-other[0]+12,y:other[1]-2} : {x:entry[0],y:entry[1]}
  const surface=home?plateAtHome:bag
  const marks=[[...entry,41],home&&v!==1?[pos.x,pos.y,27]:[560,476,37]]
  // Reveal foot contact before the glove covers it. During an overslide,
  // shift the ring into the gap, then add the tag while the foot is off.
  const contact=v===2?.52:.48
  const focusFoot=!home && v!==1 && t>=contact
  if (focusFoot) {
    marks[1]=v===3 && t>.6 ? [555,438,32] : [545,474,36]
    if (t<.65) marks.shift()
  }
  return [shadow(960-pivot[0],480,162)+defense+surface+slide+mitt+ball(pos.x,pos.y,home&&v===2?loose*450:0,.8),
    marks,focusFoot?contact:tagTime-.035]
}

function catchPlay(t,v,explained) {
  const low=v===2
  const hit=low?.78:.51
  const reach=ease(t,.04,hit)
  const pull=v===3 ? ease(t,.56,.76):0
  const transfer=v===3 ? ease(t,.74,.865):0
  const release=v===3 ? ramp(t,.875,1):0
  const cushion=ease(t,hit,hit+.11)
  const hip=[395+35*reach,351+(low?42:-17)*reach]
  const angle=12+reach*(low?48:2)
  const shoulder=at(hip,angle,-88)
  const glove=[522+reach*(low?87:31)-pull*43-9*cushion,318+(low?139:-157)*reach+90*pull+9*cushion]
  const hand=[hip[0]+51+pull*13+transfer*66+release*4,hip[1]-24-pull*44-transfer*39-20*release]
  const rear=[328,475], lead=[503,476]
  const wrist=[glove[0]-17,glove[1]+(low?-18:19)]
  const bare=arm('blue',shoulder,elbow(shoulder,hand),hand)
  const taking=v===3 && t>.65
  const fielder=(taking?'':bare)
    +leg('blue',hip,knee(hip,lead),lead,0)
    +leg('blue',hip,knee(hip,rear),rear,0)
    +torso('blue',hip,angle,reach*(low?31:-22)+pull*32)
    +arm('blue',shoulder,elbow(shoulder,wrist),wrist,false)
    +place(...glove,low?141*reach:21,use('mitt'))+(taking?bare:'')
  // Maintain the direction of travel through the hop. The impact absorbs
  // vertical velocity. After a voluntary transfer, start a new free fall.
  const ground=[665,487]
  let p=flight([905,20],low?ground:[553,161],ramp(t,0,low?.65:hit),low?330:115)
  if(low && t>=.65) p=flight(ground,[609,457],ramp(t,.65,hit),91)
  if(t>=hit) p={x:glove[0]+66*transfer,y:glove[1]-39*transfer}
  if(release) p=flight([567,221],[620,482],release,261)
  const streak=low && t>=.65 ? ramp(t,.65,.92):1
  const path=t>=hit ? ball(p.x,p.y,release*240,.88) : flyingBall(p.x,p.y,p.angle,t,streak)
  const trail=explained && low && t>.65 ? '<path d="M699 387Q681 427 665 487Q637 425 609 457" fill="none" stroke="#fff16b" stroke-width="5" stroke-dasharray="6 10"/>' : ''
  const point=taking ? [hand[0]+7,hand[1]-6,39]:[...glove,48]
  const transferTrace=explained && release ?
    '<path d="M501 260Q535 241 567 221" stroke="#fff16b" stroke-width="4" stroke-dasharray="4 8" fill="none"/>' : ''
  return [shadow(434,500,158)+shadow(p.x,501,18,5)+fielder+trail+transferTrace+path,
    [low?[...ground,34]:point],low?.62:.46]
}

function third(t,v,explained) {
  // The front foot plants before the hips turn. The rear heel then rises
  // around the toe, and the hands drive through a foreshortened swing.
  const load=ease(t,0,.18)-ease(t,.18,.36)
  const drive=ease(t,.22,.44), swing=ease(t,.23,.61)
  const finish=ease(t,.49,.77), turn=Math.sin(swing*Math.PI)
  const hip=[298-9*load+20*drive-7*finish,333+7*load+4*turn-9*drive]
  const front=[378+25*ease(t,.15,.32),473-23*load]
  const pitch=32*drive, rad=pitch*Math.PI/180
  const rear=[232-36*Math.cos(rad)+24*Math.sin(rad),497-36*Math.sin(rad)-24*Math.cos(rad)]
  const lean=5-9*load+11*turn-8*finish
  const shoulder=at(hip,lean,-86)
  const hands=[299-13*load+67*turn+90*swing-17*finish,222+8*load+91*turn-13*swing]
  const angle=-32+8*load-261*swing-29*finish
  const length=1-.75*turn**4
  const bat=place(...hands,angle,`
    <path d="M-5 36V-22L-12 -107V-143Q-12 -155 0 -155Q12 -155 12 -143V-107L5 -22V36Z" fill="#efa953" stroke="#55321f" stroke-width="2"/>
    <path d="M-8 -110V-143Q-8 -151 0 -151L4 -146V-109L1 -42H-2Z" fill="#ffda8d"/>
    <path d="M11-146V-108L4-32L4-112L7-147Z" fill="#b16134"/>
    <path d="M-11 -119H11M-11 -126H11" stroke="#ac4227" stroke-width="4"/>
    <path d="M0 -18V39M-6 39H6" stroke="#192c46" stroke-linecap="round" stroke-width="11"/>`,1,length)
  const top=at(hands,angle,-11*length), bottom=at(hands,angle,11*length)
  const far=[shoulder[0]+13,shoulder[1]-3]
  const near=[shoulder[0]-14,shoulder[1]+5]
  const nearElbow=[near[0]-55+100*swing+32*turn,near[1]-15+29*swing+49*turn]
  const farElbow=[far[0]+40+7*swing+4*turn,far[1]+30-19*turn]
  const batter=leg('red',hip,knee(hip,front),front,-8*load)
    +leg('red',hip,knee(hip,rear),rear,pitch)
    +arm('red',far,farElbow,bottom,false)
    +torso('red',hip,lean,6+20*drive-6*finish)+bat
    +arm('red',near,nearElbow,top,false)
    +place(...top,angle+90,use('red-hand'),.93)
    +place(...bottom,angle+90,use('red-hand'),.93)

  // Both arcs have the same gravitational acceleration. Impact reverses
  // and reduces vertical speed, while retaining most horizontal speed.
  const bounce=.59+(v-2)*.035, reception=.81
  const impact=[412+(v-2)*28,481], pocket=[595,447]
  const path=s=>s<bounce
    ? flight([-60,279],impact,ramp(s,0,bounce),535*bounce**2)
    : flight(impact,pocket,ramp(s,bounce,reception),535*(reception-bounce)**2)
  const scoop=ease(t,.27,.76), give=ease(t,reception,.915)
  const pivot=[179+20*scoop-5*give,398+13*scoop]
  const crouch=26+17*scoop-6*give
  const start=at(pivot,crouch,-86)
  const glove=[mix(324,960-pocket[0],scoop)-17*give,mix(339,pocket[1],scoop)-10*give]
  const tilt=72+69*scoop+12*give
  const wrist=at(glove,tilt,25)
  const farFoot=[143,472], nearFoot=[231,478]
  const farKnee=[214+17*scoop,425+8*scoop], nearKnee=knee(pivot,nearFoot)
  const catcher=mirror(
    leg('blue',pivot,farKnee,farFoot,6)+guard(farKnee,farFoot)
    +leg('blue',pivot,nearKnee,nearFoot,0)+guard(nearKnee,nearFoot)
    +protectedTorso(pivot,crouch,13+22*scoop-6*give)
    +arm('blue',start,elbow(start,wrist),wrist,false)
    +place(...glove,tilt,use('mitt'),1.09))
  const plate=place(-67,0,0,plateAtHome)
  const p=t<reception ? path(t) : {x:960-glove[0],y:glove[1]}
  const trail=explained && t>=bounce ? `<polyline points="${repeat(24,i=>{
    const pos=path(mix(bounce-.19,Math.min(t,reception),i/23))
    return pos.x+','+pos.y+' '
  })}" fill="none" stroke="#fff381" stroke-width="5" stroke-linecap="round" stroke-dasharray="5 13"/>` : ''
  return [plate+shadow(311,464,138)+shadow(779,502,119)+place(628,-33,0,batter,-1,1)
    +catcher+shadow(p.x,497,18,4)+trail+dust(impact[0],496,ramp(t,bounce,bounce+.27),.67)
    +(t<reception ? flyingBall(p.x,p.y,p.angle,t) : ball(p.x,p.y,40,.86)),
    [[...impact,39]],bounce-.02]
}

const scenes={first,tag,catch:catchPlay,third,home:(t,v,e)=>tag(t,v,e,true)}
export function backdrop(id) {
  const outfield=id.startsWith('catch')
  return park(outfield)+playerDefs + (id.startsWith('first')?chalk:'')
}
export function sideline(id,time,explained) {
  const [topic,v]=id.split('-')
  const [frame,points,cueAt]=scenes[topic](time,Number(v),explained)
  const highlight=explained && time>=cueAt ?
    `<g opacity="${ease(time,cueAt,cueAt+.05)}">${points.map(pt=>ring(pt,time)).join('')}</g>`:''
  return frame+highlight
}
