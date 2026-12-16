import { park } from './park.js'
import { place, at, use, leg, arm, torso, playerDefs } from './players.js'

const clamp = v => Math.max(0,Math.min(1,v))
const mix = (a,b,t) => a+(b-a)*t
const ramp = (t,a,b) => clamp((t-a)/(b-a))
function ease(t,a,b) {
  const s = ramp(t,a,b)
  return s*s*(3-2*s)
}
const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('')
const shadow = (x,y,w,h=12) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#48233a" opacity=".24"/>`
const mirror = body => place(960,0,0,body,-1,1)
const ball = (x,y,angle=0,size=1) => place(x,y,angle,use('ball'),size)
function flyingBall(x,y,angle,t) {
  return place(x,y,angle,`
    <path fill="white" opacity=".48" d="M-115 -3L-6 -10V10Z"/>
    <path fill="white" opacity=".85" d="M-77 -11L-14 -9L-49 -8ZM-100 10L-21 5L-24 9Z"/>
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

// In a running step, key poses constrain the ankle to the ground through
// stance and fold the lower leg back on recovery. Values are hip-relative.
const stride = [
  // knee, ankle, shoe angle
  [78,28, 119,97,6],
  [58,62, 43,145,0],
  [-6,78,-67,142,32],
  [-54,64,-142,48,71],
  [-16,82,-90,35,63],
  [59,53,-11,106,33],
  [78,28,119,97,6],
]
function runLeg(hip,phase) {
  const n=phase*6, i=Math.min(Math.floor(n),5)
  const [k,l,x,y,a]=stride[i].map((v,j)=>mix(v,stride[i+1][j],n-i))
  return leg('red', hip,[hip[0]+k,hip[1]+l],[hip[0]+x,Math.min(484,hip[1]+y)],a)
}
function runner(x,phase) {
  const swing=Math.cos(phase*2*Math.PI)
  const y=338+10*Math.sin(phase*4*Math.PI+0.48)
  const hip=[x,y], lean=16+2*swing
  const [sx,sy]=at(hip,lean,-85)
  function pump(side) {
    const shoulder=[sx+side*12,sy]
    const elbow=at(shoulder,-45*swing*side+14,62)
    const wrist=at(elbow,-86-53*swing*side,60)
    return arm('red',shoulder,elbow,wrist)
  }
  return shadow(x-29,509,130)+pump(1)
    +runLeg([x+7,y],phase)+runLeg([x-8,y],(phase+.5)%1)
    +torso('red',hip,lean,8)+pump(-1)
}

function first(t,v) {
  const stretch=ease(t,.15,.68)
  const wide=v===3 ? ease(t,.39,.69) : 0
  const hit=v===2?.83:.69
  const touch=v===1?.84:.69
  const last=Math.min(hit,touch)
  const distance=ramp(t,0,touch)
  const step=mix(.48,1.022,distance**.8)%1
  const x=157+240*distance
  const hip=[208-16*wide,315+38*stretch]
  const lean=8+26*stretch
  const shoulder=at(hip,lean,-84)
  const wrist=[319+67*stretch-27*wide,322-62*stretch-70*wide]
  const glove=[wrist[0]+21,wrist[1]-12]
  const post=[329-114*wide,450+23*wide]
  const def=mirror(
    arm('blue',shoulder,[hip[0]-32,hip[1]-62],[hip[0]-74,hip[1]-24])+
    leg('blue',hip,[172,402-22*(1-stretch)],[121,476],-9)+
    leg('blue',hip,[280-64*wide,394],[...post],0)+
    torso('blue',hip,lean,3)+
    arm('blue',shoulder,[(wrist[0]+shoulder[0])/2,(wrist[1]+shoulder[1])/2+7],wrist,false)+
    place(...glove,54-13*ease(t,hit,hit+.05),use('mitt')))
  const [gx,gy]=[960-glove[0],glove[1]]
  const travel=1-ramp(t,.08,hit)
  const pathX=gx-80*travel-280*travel**2
  const pathY=gy-393*travel+206*travel**2
  const direction=Math.atan2(393-412*travel,80+560*travel)*180/Math.PI
  let field=shadow(731,497,175)+bag+def+
    dust(x-72,503,ramp(t,.05,.58))+
    dust(x-70,506,ramp(t,.43,1.14))+
    runner(x,step)
  field+= t<hit ? flyingBall(pathX,pathY,direction,t) : ball(gx,gy,45,.85)
  const foot=v===3 ? [689,487,41] : v===1 ? [603,469,53] : [552,465,40]
  return [field,[[gx,gy,47],foot],last-.04]
}

// The tag is a sweep on a steal. The foot's horizontal and vertical paths
// separate on an overslide to make loss of contact unambiguous.
function tag(t,v) {
  const s=1-Math.pow(1-ramp(t,0,.74),1.65)
  const off=v===3 ? ease(t,.6,.795) : 0
  const short=v===1?85:0
  const x=42+(317-short)*s+92*off
  const y=419+48*ease(t,0,.48)
  const lean=-34-24*s
  const hip=[x,y], shoulder=at(hip,lean,-87)
  const foot=[x+165,y-1-68*off]
  const slide=shadow(x,504,225)+dust(x-15,498,s*.6,1.8)
    +arm('red',shoulder,[x-16,y-94],[x+9,y-142])
    +leg('red',hip,[x+88,y-18-27*off],foot,-4-22*off)
    +leg('red',hip,[x+65,y-61],[x+8,473],15)
    +torso('red',hip,lean,-13)
    +arm('red',shoulder,[x-151,y-16],[x-201,y+14])
    +dust(x-25,503,ramp(t,.38,1.12))
  const sweep=ease(t,.31,v===3?.865:.74), high=1-sweep
  const fHip=[306+short*.58,368-45*high]
  const angle=10+49*sweep, armStart=at(fHip,angle,-85)
  const glove=[459+short-88*off-142*high,434-177*high-49*off]
  const defense=mirror(
    leg('blue',fHip,[241,405],[198,471],-8)+
    arm('blue',armStart,[fHip[0]-15,313],[fHip[0]-68,301])+
    leg('blue',fHip,[402+short*.4,384],[377+short*.5,461],-10)+
    torso('blue',fHip,angle,18+19*sweep))
  const mitt=mirror(arm('blue',armStart,[373+short*.8,363-92*high], [glove[0]-8,glove[1]-16],false)
    +place(...glove,161*sweep+20,use('mitt')))
  return [shadow(652,482,160)+defense+bag+slide+mitt+ball(960-glove[0],glove[1],0,.8),
    [[960-glove[0],glove[1],43],[545,476,37]],v===3?.8:.69]
}

function catchPlay(t,v,explained) {
  const low=v===2
  const catchTime=low?.78:.51
  const reach=ease(t,.15,catchTime)
  const pull=v===3 ? ease(t,.56,.76):0
  const release=v===3 ? ramp(t,.79,1):0
  const hip=[393+29*reach,325+(low?72:0)*reach]
  const angle=10+reach*(low?48:4)
  const shoulder=at(hip,angle,-88)
  const glove=[534+reach*(low?85:34)-pull*48,323+(low?147:-163)*reach+115*pull]
  const hand=[hip[0]+55+pull*68,hip[1]-9-pull*41]
  const fielder=arm('blue',shoulder,[406+71*pull,311],hand)
    +leg('blue',hip,[hip[0]+69,408],[512,476],0)
    +leg('blue',hip,[hip[0]-43,400],[320,476],0)
    +torso('blue',hip,angle,reach*(low?31:-20)+pull*32)
    +arm('blue',shoulder,[(shoulder[0]+glove[0])/2+19,(shoulder[1]+glove[1])/2+32],[glove[0]-13,glove[1]+(low?-13:20)],false)
    +place(...glove,low?140*reach:21,use('mitt'))
  const fall=ramp(t,.03,low?.65:catchTime)
  let bx=780-(low?225:212)*fall, by=-48+(low?536:208)*fall*fall
  if(low && t>=.65){
    const bounce=ramp(t,.65,.78)
    bx=555+64*bounce
    by=488-18*bounce-34*Math.sin(bounce*Math.PI)
  }
  if(t>=catchTime) {
    bx=glove[0]+release*102
    by=glove[1]+206*release*release
  }
  const path=t>=catchTime ? ball(bx,by,release*240) : flyingBall(bx,by,t>.65?0:114,t)
  const trail=explained && low && t>.65 ? '<path d="M580 378Q568 422 555 488Q585 399 619 470" fill="none" stroke="#fff16b" stroke-width="5" stroke-dasharray="6 10"/>' : ''
  return [shadow(408,500,154)+shadow(bx,503,20,5)+fielder+trail+path,
    [low?[555,488,36]:[glove[0],glove[1],49]],low?.63:.46]
}

function third(t,v,explained) {
  const swing=ease(t,.16,.58)
  const scoop=ease(t,.35,.73)
  const bounce=.59+(v-2)*.035
  const fall=ramp(t,0,bounce)
  const rise=ramp(t,bounce,.81)
  const impact=413+(v-2)*28
  const [x,y]=t<bounce ? [mix(-12,impact,fall),288+188*fall*fall] :
    [mix(impact,590,rise),476-55*Math.sin(rise*2.46)]
  const plate='<path d="M346 476H509L546 497L501 519L352 511Z" fill="#fffdee" stroke="#c28b59" stroke-width="4"/>'
  const hip=[300,336], shoulder=[316,252]
  const hands=[287+134*Math.sin(swing*2.28),206+131*Math.sin(swing*3.16)]
  const bat=place(...hands,-32-279*swing,`
    <path d="M-6 38L-6 -19L-14 -139Q-13 -153 0 -153Q13 -153 14 -139L6 -19L6 38Z" fill="#ffc981" stroke="#402538" stroke-width="3"/>
    <path d="M-7 -108H7M-9 -126H9" stroke="#c26938" stroke-width="6"/>
    <path d="M0 -18V40" stroke="#192c46" stroke-width="13"/>`,1,1-.72*Math.sin(Math.PI*swing)**4)
  const batter=mirror(arm('red',shoulder,[271,296],hands)
    +leg('red',hip,[349,403],[398,473],0)
    +leg('red',hip,[242,410],[204,467],43*swing)
    +torso('red',hip,8*swing,11)+bat+
    arm('red',shoulder,[hands[0]-47,hands[1]+36],hands))
  const catcher=mirror(
    leg('blue',[166,408],[196,410],[123,474],20)
    +leg('blue',[166,408],[246,388],[201,478],0)
    +torso('blue',[166,408],29,21)
    +`<path d="M211 315L239 340L230 390L196 420L168 393Z" fill="#183c6c" stroke="#12243c" stroke-width="4"/>
      <path d="M206 343L233 355M193 360L224 372M182 376L215 390" stroke="#557bae" stroke-width="6"/>
      <path d="M253 414L227 476L187 463L225 392Z" fill="#254f84" stroke="#15263f" stroke-width="4"/>
      <path d="M187 270L232 251L267 264L266 311L236 323L205 305Z M221 259L239 320M263 272L216 285M264 289L221 302" fill="none" stroke="#172b46" stroke-width="6"/>`
    +arm('blue',[205,336],[264,380],[343,366+65*scoop],false)
    +place(370,357+84*scoop,75+51*scoop,use('mitt'),1.16))
  const trail=explained && rise>0 ? `<path d="M${impact-155} 371Q${impact-74} 404 ${impact} 476Q${impact+90} 392 590 441"
    fill="none" stroke="#fff381" stroke-width="5" stroke-linecap="round" stroke-dasharray="5 13"/>` : ''
  return [plate+shadow(260,472,142)+shadow(792,504,106)+place(-416,-33,0,batter)+catcher+trail+
    dust(impact,493,ramp(t,bounce,bounce+.32),.65)+
    (t<.81 ? flyingBall(x,y,t<bounce?23:-12,t):ball(x,y)),
    [[impact,474,42]],bounce-.02]
}

const scenes={first,tag,catch:catchPlay,third}
export function backdrop(id) {
  const outfield=id.startsWith('catch')
  return park()+playerDefs+(outfield?
    `<path d="M0 412H960V640H0Z" fill="#96bd49"/>`+
    repeat(9,i=>`<path d="M${i*136-62} 412h64l${i*56-191} 228h-91Z" fill="#80aa3f"/>`)+
    repeat(150,i=>`<path d="M${i*137%960} ${414+i*i*91%217}l8 -1 6 2h-17Z" fill="#fffaab" opacity=".35"/>`) :
    id.startsWith('first')?chalk:'')
}
export function sideline(id,time,explained) {
  const [topic,v]=id.split('-')
  const [frame,points,cueAt]=scenes[topic](time,Number(v),explained)
  const highlight=explained && time>=cueAt ?
    `<g opacity="${ease(time,cueAt,cueAt+.05)}">${points.map(pt=>ring(pt,time)).join('')}</g>`:''
  return frame+highlight
}
