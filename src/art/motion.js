// Field space is in pixels, with positive y down. Times are normalized per
// shot, so seeking or playing at a different speed always gives the same pose.
export const clamp = v => Math.max(0,Math.min(1,v))
export const mix = (a,b,t) => a+(b-a)*t
export const ramp = (t,a,b) => clamp((t-a)/(b-a))
export function ease(t,a,b) {
  const s=ramp(t,a,b)
  return s*s*(3-2*s)
}

// Intersection of the two bone-length circles. Bend selects the anatomical
// side of the joint. A target beyond full extension leaves the limb straight.
export function joint([x,y],[u,v],upper,lower,bend=1) {
  const dx=u-x, dy=v-y, d=Math.hypot(dx,dy)
  if (d<.01) return [x+bend*upper,y]
  const along=clamp((d*d+upper*upper-lower*lower)/(2*d*d))
  const height=bend*Math.sqrt(Math.max(0,upper*upper-(along*d)**2))/d
  return [x+dx*along+dy*height,y+dy*along-dx*height]
}
export const knee=(hip,foot)=>joint(hip,foot,87,85)
export const elbow=(shoulder,wrist)=>joint(shoulder,wrist,64,59,-1)

// A projectile with given endpoints. Sag is half g * flight time squared
// in the scene's scale. The tangent keeps trails aligned through the apex.
export function flight([x0,y0],[x1,y1],s,sag) {
  const dx=x1-x0, vy=y1-y0+sag*(2*s-1)
  return {x:x0+s*dx,y:mix(y0,y1,s)-sag*s*(1-s),angle:Math.atan2(vy,dx)*180/Math.PI}
}

// Cubic Hermite interpolation in time with a continuous velocity at the
// sample boundaries. At the end of the swing the foot travels backwards
// relative to the hip at ground speed, giving zero slip on foot strike.
function swing(p) {
  const keys=[
    // phase, relative x, ground clearance, toe pitch, then derivatives
    [.28,-46.7,42.8,48, -480,0,0],
    [.44,-132,119,85, -100,220,32],
    [.56,-111,142,73,390,-26,-208],
    [.71,-18,111,30,780,-295,-295],
    [.88,96,61,-14,165,-375,-114],
    [1,58,24,0,-480,0,0],
  ]
  const index=keys.findIndex(row=>row[0]>=p)
  const a=keys[index-1], b=keys[index], dt=b[0]-a[0]
  const t=(p-a[0])/dt
  return [1,2,3].map(i=>mix(a[i],b[i],t*t*(3-2*t))+
    dt*t*(1-t)*((1-t)*a[i+3]-t*b[i+3]))
}

// Phase comes from distance, not a screen clock. The foot is planted for
// the first 28% of each leg cycle. Rotate around the toe during push-off.
export function footPose(hip,phase,ground=504) {
  let offset, clearance, pitch
  if (phase<=.28) {
    pitch=48*ease(phase,.15,.28)
    const a=pitch*Math.PI/180
    offset=58-480*phase+36*(1-Math.cos(a))+24*Math.sin(a)
    clearance=24*Math.cos(a)+36*Math.sin(a)
  } else [offset,clearance,pitch]=swing(phase)
  const ankle=[hip[0]+offset,ground-clearance]
  return {ankle,knee:knee(hip,ankle),pitch}
}

export function sprint(x) {
  const phase=(1+(x-429)/480)%1
  const lift=ease(x,340,429)
  const hip=[x,340+14*Math.cos((phase-.14)*4*Math.PI)-9*lift]
  const front=footPose(hip,phase,504-30*lift)
  front.ankle[0]+=25*lift
  front.knee=knee(hip,front.ankle)
  const rear=footPose(hip,(phase+.5)%1)
  return {hip,front,rear,phase}
}
