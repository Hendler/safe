import { smooth, mix, baseHeight } from './physics.js'

const cycle=2.46
const halfPi=Math.PI/2
const wrap=x=>x-Math.floor(x)
// The heel tucks toward the back of the thigh immediately after toe-off.
// The shin then swings past the knee and starts pulling back before contact.
// Each row holds phase, ankle X/Y, pitch, and their slopes per full cycle.
const swing=[
  [.272,-.266, .192,1.08,-2.46,0,0],
  [.401,-.525,.457,1.52,-.41,2.06,.12],
  [.521,-.421,.564,1.25,2.28,-.12,-4.2],
  [.68,.027,.43,.51,3.36,-1.24,-4.6],
  [.826,.328,.294,-.117,.85,-1.24,-2.16],
  [.887,.353,.206,-.189,0,-1.62,.06],
  [1,.24,.08,0,-2.46,0,0],
]
export function step(phase){
  if(phase<=.272) {
    const pitch=1.08*smooth(phase,.125,.272)
    return [.24-cycle*phase+.175*(1-Math.cos(pitch))+.08*Math.sin(pitch),
      .08*Math.cos(pitch)+.175*Math.sin(pitch),pitch]
  }
  const i=swing.findIndex(k=>k[0]>=phase)
  const a=swing[i-1],b=swing[i],d=b[0]-a[0],u=(phase-a[0])/d
  return [1,2,3].map(j=>mix(a[j],b[j],u*u*(3-2*u))+d*u*(1-u)*((1-u)*a[j+3]-u*b[j+3]))
}

// x is the signed distance from a front-ankle plant. The stance foot stays
// on its mark while the pelvis rotates and crosses over the supporting leg.
export function stride(x,bag=false) {
  const phase=wrap(x/cycle), hipX=x-.24
  const angle=phase*2*Math.PI
  const lift=bag?baseHeight*smooth(x,-.42,0)*(1-smooth(x,.6,1.05)):0
  const compress=Math.cos(2*angle-1.41)
  const hipY=.803-.033*compress+lift*.46
  const hipZ=.025*Math.cos(angle-.74)
  const legs=[step(phase),step(wrap(phase+.5))]
  const feet=legs.map(([dx,y],i)=>[hipX+dx,y+(i===0?lift:0),i===0?.067:-.067])
  // Wind the shoulders back against the hips. The elbow leads each pump
  // and the wrist trails the change of direction at either end of the arc.
  const lean=.256+.036*compress+.014*Math.sin(angle)
  const yaw=halfPi+.103*Math.cos(angle+.88)
  const chest=-.205*Math.cos(angle+.66)
  const elbows=[]
  const hands=[1,-1].map(side=>{
    const upper=-.31-side*.934*Math.cos(angle+.86)
    const lower=1.355-side*1.03*Math.cos(angle+.57)
    const depth=.158*side*Math.sin(chest)
    const shoulderX=hipX+.435*Math.sin(lean)+depth*Math.cos(lean)
    const shoulderY=hipY+.435*Math.cos(lean)-depth*Math.sin(lean)
    const elbow=[shoulderX+.266*Math.sin(upper),shoulderY-.266*Math.cos(upper),hipZ+side*.206]
    elbows.push(elbow)
    const across=.167+.043*side*Math.cos(angle+.49)
    return [elbow[0]+.228*Math.sin(lower),elbow[1]-.228*Math.cos(lower),hipZ+side*across]
  })
  return { hip:[hipX,hipY,hipZ], yaw, lean, twist:halfPi+chest-yaw,
    gaze:-chest+.024*Math.sin(angle+.3),nod:-.203-.032*Math.cos(2*angle-1.72),
    hands,feet,pitch:legs.map(l=>l[2]),
    knees:feet.map(pt=>[hipX+.64,.6,pt[2]]),elbows,footYaw:[halfPi,halfPi],
  }
}
