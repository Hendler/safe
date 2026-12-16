import { smooth, mix, baseHeight } from './physics.js'

const cycle=2.46
const halfPi=Math.PI/2
const wrap=x=>x-Math.floor(x)
// Heel recovers to the back of the thigh, then the knee drives forward.
// Hermite slopes are measured in meters (or radians) per cycle.
const swing=[
  [.272,-.266, .192,1.08,-2.46,0,0],
  [.43,-.57,.49,1.55,-.30,1.54,-.4],
  [.56,-.43,.603,1.19,2.67,-.12,-4.2],
  [.72,.056,.424,.41,3.4,-1.42,-4.3],
  [.89,.346,.217,-.19,.37,-1.65,-.3],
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

// x is the remaining signed distance to a front-ankle plant at the origin.
// The stance foot therefore stays still as the hips travel through the shot.
export function stride(x,bag=false) {
  const phase=wrap(x/cycle), hipX=x-.24
  const drive=Math.cos(phase*2*Math.PI+.35)
  const lift=bag?baseHeight*smooth(x,-.42,0)*(1-smooth(x,.6,1.05)):0
  const hipY=.805-.032*Math.cos((phase-.135)*4*Math.PI)+lift*.46
  const legs=[step(phase),step(wrap(phase+.5))]
  const feet=legs.map(([dx,y],i)=>[hipX+dx,y+(i===0?lift:0),i===0?.067:-.067])
  // Swing the upper arm opposite its leading knee. The lower arm folds
  // toward the chest at the front and opens as it passes the hip.
  const lean=.225+.027*drive, twist=-drive*.21
  const elbows=[]
  const hands=[1,-1].map(side=>{
    const swing=-side*drive
    const upper=-.24+.86*swing, lower=upper+1.58+.30*swing
    const depth=.158*side*Math.sin(twist)
    const shoulderX=hipX+.435*Math.sin(lean)+depth*Math.cos(lean)
    const shoulderY=hipY+.435*Math.cos(lean)-depth*Math.sin(lean)
    const elbow=[shoulderX+.265*Math.sin(upper),shoulderY-.265*Math.cos(upper),side*.205]
    elbows.push(elbow)
    return [elbow[0]+.234*Math.sin(lower),elbow[1]-.234*Math.cos(lower),side*(.183-.027*swing)]
  })
  return { hip:[hipX,hipY,0], yaw:halfPi, lean, twist,
    gaze:-twist,nod:-.19, hands, feet, pitch:legs.map(l=>l[2]),
    knees:feet.map(pt=>[hipX+.64,.6,pt[2]]),
    elbows, footYaw:[halfPi,halfPi],
  }
}
