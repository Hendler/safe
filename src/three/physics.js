// World units are meters, kilograms and seconds, with +Y up. Trajectories
// are solved once per play. The animation clock only samples the solution.
export const G=9.80665
export const radius=.037
export const baseWidth=.381, baseHeight=.067, baseline=18.288
export const clamp=t=>Math.max(0,Math.min(1,t))
export const ramp=(t,a,b)=>clamp((t-a)/(b-a))
export const smooth=(t,a,b)=>{ const u=ramp(t,a,b); return u*u*(3-2*u) }
export const mix=(a,b,t)=>a+(b-a)*t
export const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
export const add=(a,b)=>a.map((v,i)=>v+b[i])

// dV/dt = gravity - k |V| V + spin x V. The spin vector is an
// effective lift rate (s^-1), not the angular speed of the seams.
// See Nathan, Simplified Models for the Drag Coefficient of a Pitched Baseball.
// Cd=.35 is an approximation for the short throws in these lessons.
const drag=.5*1.2*.35*Math.PI*radius**2/.145
export function acceleration([vx,vy,vz],[x,y,z]=[0,0,0]){
  const k=drag*Math.hypot(vx,vy,vz)
  return [y*vz-z*vy-k*vx,z*vx-x*vz-k*vy-G,x*vy-y*vx-k*vz]
}

function integrate(origin,v,duration,spin) {
  const count=Math.ceil(duration*240), dt=duration/count, points=[origin]
  // Explicit midpoint, small fixed steps independent of display refresh.
  for(let i=0;i<count;i++){
    const a=acceleration(v,spin)
    const half=v.map((n,j)=>n+a[j]*dt/2)
    const mid=acceleration(half,spin)
    points.push(points[i].map((x,j)=>x+half[j]*dt))
    v=v.map((n,j)=>n+mid[j]*dt)
  }
  return points
}

// Find the launch velocity needed to hit a specified contact point at a
// specified time, then look up positions at arbitrary (even reversed) times.
export function throwTo(start,end,seconds,spin=[0,0,0]) {
  if (!(seconds>0)) throw new RangeError('Flight duration must be positive')
  let velocity=end.map((v,i)=>(v-start[i])/seconds+(i===1?G*seconds/2:0))
  let path
  for(let n=0;n<14;n++){
    path=integrate(start,velocity,seconds,spin)
    const error=end.map((x,i)=>x-path.at(-1)[i])
    if (Math.hypot(...error)<1e-7) break
    velocity=velocity.map((v,i)=>v+error[i]/seconds)
  }
  const sample=t=>{
    const q=clamp(t/seconds)*(path.length-1), i=Math.min(path.length-2,Math.floor(q))
    return lerp(path[i],path[i+1],q-i)
  }
  return Object.assign(sample,{velocity,seconds})
}

// Sliding under approximately constant kinetic friction until at rest.
export function slideDistance(speed,friction,seconds) {
  const a=friction*G, t=Math.min(speed/a,Math.max(0,seconds))
  return t*(speed-.5*a*t)
}

// Bounce height from the incoming vertical speed and normal restitution.
export function rebound(seconds,incoming,cor) {
  let speed=Math.abs(incoming)*cor, t=Math.max(0,seconds)
  while(speed>.12){
    const duration=2*speed/G
    if(t<duration) return speed*t-G*t*t/2
    t-=duration
    speed*=cor
  }
  return 0
}
