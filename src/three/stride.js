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
  [.89,.35,.183,-.19,.37,-1.65,-.3],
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
  const hipY=.812-.039*Math.cos((phase-.135)*4*Math.PI)+lift*.46
  const legs=[step(phase),step(wrap(phase+.5))]
  const feet=legs.map(([dx,y],i)=>[hipX+dx,y+(i===0?lift:0),i===0?.067:-.067])
  const hands=[1,-1].map(side=>{
    const swing=-side*drive
    const elbow=.12+.24*swing
    return [hipX+elbow+.072,hipY+.23+.19*swing,side*(.17+.035*(1-swing*swing))]
  })
  return { hip:[hipX,hipY,0], yaw:halfPi, lean:.243+.027*drive, twist:-drive*.24,
    gaze:drive*.23,nod:-.19, hands, feet, pitch:legs.map(l=>l[2]),
    knees:feet.map(pt=>[hipX+.64,.6,pt[2]]),
    elbows:[1,-1].map(s=>[hipX-.32,.85,s*.28]),
    footYaw:[halfPi,halfPi],
  }
}
