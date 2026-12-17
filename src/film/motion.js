import { radius, throwTo, clamp } from '../three/physics.js'
import { trackTime } from './timeline.js'

// Position keys register the ball in a particular photograph. For uncalibrated
// camera cuts, use slope-limited Hermite interpolation so a hold or reversal
// cannot overshoot a bat, plate or glove. Key times are exact.
function slope(a,b,j) { return (b[j]-a[j])/(b[0]-a[0]) }
function tangent(keys,i,j) {
  if(i===0) return slope(keys[0],keys[1],j)
  if(i===keys.length-1) return slope(keys[i-1],keys[i],j)
  const a=slope(keys[i-1],keys[i],j), b=slope(keys[i],keys[i+1],j)
  return a*b>0 ? 2*a*b/(a+b) : 0
}

export function position(keys,t) {
  const i=keys.findIndex(k=>k[0]>=t)
  if(i<=0 || keys[i][0]===t) return keys.at(i).slice(1)
  const a=keys[i-1], b=keys[i], dt=b[0]-a[0]
  const u=(t-a[0])/dt, v=1-u
  return [1,2,3].map(j=>a[j]+(b[j]-a[j])*u*u*(1+2*v)+
    dt*u*v*(tangent(keys,i-1,j)*v-tangent(keys,i,j)*u))
}

// The time of flight is in physical seconds, independent of the six-second
// teaching clock. Calibrate depth at both ends from the image radius and
// a virtual telephoto camera, then project each integrated 3D sample.
const focal=1360
function unproject([x,y,r]) {
  const metersPerPixel=radius/r
  return [(x-384)*metersPerPixel,(256-y)*metersPerPixel,focal*metersPerPixel]
}
function project([x,y,z]) {
  const pixelsPerMeter=focal/z
  return [384+x*pixelsPerMeter,256-y*pixelsPerMeter,radius*pixelsPerMeter]
}

function flight(keys,[start,end,seconds,backspin=0]) {
  const a=position(keys,start), b=position(keys,end)
  const path=throwTo(unproject(a),unproject(b),seconds,[backspin,0,0])
  return {start,end,sample:t=>project(path(seconds*(t-start)/(end-start)))}
}

// Tuples are [release, contact, real seconds, effective transverse spin].
// These are reconstructions, constrained to the recorded contact points.
export function motion(id,shot) {
  const {sheet,cell,ball}=shot
  if(!ball) return
  const air=(seconds,end=1,pocket,spin=.42)=>({
    flights:[[0,end,seconds,spin]],pocket,
  })
  // Side view, 254 pixels in the first half, 203 to the low mitt, then a hold.
  if(id==='check-2') return shot.at===0?air(.030):air(.024,.8,.8)
  if(id==='signals-2') return {flights:[[0,.48,.042],[.56,.88,.019]],pocket:.88}
  if(sheet==='infield' && cell===0) return {
    flights:[[0,.3,.095],[.3,.8,.265]],floor:443,pocket:.8,
  }
  if(sheet==='infield' && cell===1) return air(.041)
  // Split the physical flight at each cut in proportion to replay time.
  // Each first-base play now uses several sheets for the same camera.
  if(id.startsWith('first-')) {
    const [seconds,freeze]=id==='first-3'?[.111,.42]:id==='first-2'?[.108,.26]:[.110,.44]
    const rate=seconds/(.69-.35+.31*freeze)
    if(shot.at<.69) return air(rate*.17)
    return air(rate*.31*freeze,freeze,id==='first-2'?undefined:freeze)
  }
  if(sheet==='swing') {
    if(cell===0) return air(.018)
    if(cell===1) return air(.018)
    if(cell===2) return {flights:[[0,.28,.021,.42],[.54,1,.025]]}
    if(cell===3) return air(.026,.48)
  }
  if(sheet==='force' && cell!==0) {
    if(cell===2) return air(.029,.44)
    return cell===3?air(.055,.56,.56):air(.042,.47,.47)
  }
  if(sheet==='home' && cell===0) return air(.13,.5,.5)
  if(sheet==='home' && cell===2) return {
    flights:[[0,.58,.236],[.58,.89,.221],[.89,1,.091]],floor:434,
  }
  if(sheet==='tag') return id.startsWith('time')?air(.107,.8,.8):air(.112,.5,.5)
  if(sheet==='bases') return air(.062,.42,.42)
  if(sheet==='catch') {
    if(cell===0) return air(.09)
    if(cell===1) {
      const touch=id.startsWith('retouch')?.4:.67
      return air(.049,touch,touch,0)
    }
    if(cell===2) return {flights:[[0,.37,.111],[.58,.97,.225]],floor:467,pocket:.97}
    return {flights:[[.12,.8,.456],[.8,1,.222]],floor:471}
  }
  if(sheet==='defense-steps' && cell===1) return air(.106)
  if(sheet==='box') return cell===0?air(.078):air(.025,.23)
  if(sheet==='chalk') {
    if(cell===2 && shot.at===.4) return {flights:[[0,.19,.082],[.19,1,.542]]}
    if(cell===3) return {flights:[[0,.54,.086],[.75,1,.049]],floor:305}
    return
  }
  if(sheet==='pitch-zone') return cell===0?air(.084):air(.089,.38)
  if(sheet==='pitch-hit') return cell===0?air(.089):air(.063,.26)
  if(sheet==='pitch-drop') {
    if(shot.at===0) return air(.127,1,1)
    if(id==='drop-3') return {flights:[[0,1,.49]],pocket:1}
    if(cell===1) return {flights:[[0,.6,.418],[.6,.91,.248]],floor:440}
    return {flights:[[0,.82,.349],[.82,1,.143]],floor:436}
  }
  if(sheet==='pitch-tip') {
    if(cell===0) return air(.084)
    if(cell===4 && id==='tip-2') return {flights:[[0,.79,.319],[.79,1,.191]],floor:443}
    if(cell===5) return {flights:[[.19,.55,.176],[.55,.69,.186]],floor:452}
    if(cell===6) return {...air(.077),floor:460}
    if(cell===7) return {flights:[[.47,1,.15]],floor:460}
  }
}

// Spin is a function of path length, not frame rate. Use the full 2D arc,
// including a bounce when the ball comes back to the same image location.
function compile(shot) {
  const {ball,motion}=shot
  const flights=motion?.flights.map(span=>flight(ball,span))??[]
  const point=t=>{
    const leg=flights.find(s=>t>s.start && t<s.end)
    return leg?leg.sample(t):position(ball,t)
  }
  // Include exact contacts so a stopped ball never creeps into a new
  // rotation frame between the last sample and a hold.
  const times=new Set(ball.map(key=>key[0]))
  for(let i=0;i<=120;i++) times.add(i/120)
  const ticks=[...times].sort((a,b)=>a-b)
  const distances=[0]
  let prev=point(0)
  for(let i=1;i<ticks.length;i++){
    const p=point(ticks[i])
    const travel=Math.hypot(p[0]-prev[0],p[1]-prev[1])
    distances.push(distances[i-1]+travel*2/(p[2]+prev[2]))
    prev=p
  }
  return {point,ticks,distances}
}

const paths=new WeakMap()
export function ballAt(shot,local) {
  const {ball,ground,motion}=shot
  if(!ball) return null
  const t=trackTime(shot.ballSpan,clamp(local))
  if(!paths.has(ball)) paths.set(ball,compile(shot))
  const {point,ticks,distances}=paths.get(ball)
  const [x,y,r]=point(t)
  const i=Math.max(1,ticks.findIndex(time=>time>=t))
  const fraction=(t-ticks[i-1])/(ticks[i]-ticks[i-1])
  const spin=(shot.phase??0)+(distances[i-1]+(distances[i]-distances[i-1])*fraction)*(ground?1:.54)
  const clearance=motion?.floor!=null?Math.max(0,motion.floor-y-r):ground?0:null
  const pocket=motion?.pocket==null?0:clamp(1-(motion.pocket-t)/.07)
  return {x,y,r,spin,clearance,pocket}
}
