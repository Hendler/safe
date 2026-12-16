import { Color } from 'three'

// Horizontal skull sections [height, half-width, face, occiput] in millimeters.
// The front is sampled more densely than the scalp for the eyes and lips.
const skull = [
  [0,8,67,54],[4,26,72,16],[10,34,75,-20],[18,42,74,-39],
  [32,53,75,-51],[50,63,77,-64],[68,70,78,-75],[82,71,78,-83],
  [98,72,78,-90],[113,73,81,-94],[130,75,82,-98],[154,67,71,-85],
  [177,51,53,-65],[195,29,27,-43],[204,6,-5,-20],
]
const heights = [0,4,10,16,21,25,29,32,35,38,42,46,51,54,57,60,64,68,
  73,79,84,89,93,97,101,105,109,113,117,121,130,150,173,195,204]
const angles = [0,.04,.085,.13,.18,.225,.27,.32,.37,.42,.47,.52,.58,.65,.74,.87,1.03,1.23,1.47,1.73,2.06,2.47,2.82]
const around = [...angles,Math.PI,...angles.slice(1).reverse().map(a=>-a)]
const gauss = x=>Math.exp(-x*x)

function section(y) {
  const i=skull.findIndex(row=>row[0]>=y)
  if(i<=0)return skull[0]
  const a=skull[i-1], b=skull[i]
  const p=(y-a[0])/(b[0]-a[0])
  return b.map((v,j)=>a[j]+(v-a[j])*p)
}

export function sculpt({grid,ell,tube},team,role,number) {
  const red=team==='red'
  const brow=red?0x47251e:0x2a1918
  const skin=new Color(red?0xc88560:0xa96947)
  // Build repeatable, distinct faces for the infield and dugout without
  // allocating textures for each uniform number.
  const seed=Number(number)||({batter:7,runner:11,catcher:3,fielder:5}[role]??1)
  const jaw=Math.sin(1.8*seed), bridge=Math.sin(.94*seed), arch=Math.cos(2.4*seed)
  const width=y=>1+.07*jaw*gauss((y-29)/35)
  const eye=30+1.8*arch
  // One continuous sculpt for the orbital sockets, bridge, nostril wings,
  // cheeks, philtrum, lip ridge and chin. Details sample this same surface.
  function relief(x,y) {
    const a=Math.abs(x), orbit=(a-eye)/18
    return -6.1*gauss(orbit)*gauss((y-100)/11)
      +4*gauss(orbit)*gauss((y-114)/7)
      +5.5*gauss((a-36)/19)*gauss((y-78)/13)
      +10.5*gauss(a/9)*gauss((y-80)/27)
      +(11.5+1.6*bridge)*gauss(a/(9+bridge))*gauss((y-64)/8)
      +7.1*gauss((a-11)/5.2)*gauss((y-61)/6.2)
      -1.6*gauss(a/4)*gauss((y-49)/7)
      +3.3*gauss(a/16)*gauss((y-36)/9)
      -1.4*gauss(a/17)*gauss((y-24)/4)
  }
  function front(x,y) {
    const [,w,f,b]=section(y)
    const s=x/(w*width(y))
    return (f+b)/2+(f-b)/2*Math.sqrt(Math.max(0,1-s*s))+relief(x,y)
  }
  grid(around.length,heights.length,(i,j)=>{
    const y=heights[j], a=around[i]
    const [,w,f,b]=section(y)
    const x=w*width(y)*Math.sin(a), c=Math.cos(a)
    return [x,y,(f+b)/2+(f-b)/2*c+(c>0?relief(x,y):0)]
  },(x,y,z)=>{
    const side=Math.abs(x), light=skin.clone()
    const shadow=z<12 ? .79 : 1
      -.19*gauss((side-eye)/19)*gauss((y-101)/10)
      -.39*gauss((y-129)/15)
      -.27*gauss(side/16)*gauss((y-56)/4)
      -.18*gauss(side/21)*gauss((y-27)/4)
    const blush=gauss((side-39)/21)*gauss((y-71)/16)
    light.r*=1+.08*blush
    light.g*=1-.09*blush
    return light.multiplyScalar(shadow*(.64+.36*Math.min(1,y/13)))
  },'cloth',true)

  for(const side of [-1,1]){
    const x=side*eye, y=98
    // Almond opening, tarsal folds, dark limbal ring, iris and glint.
    const lid=(u,top)=>{
      const px=x+u*12.6
      const py=y+u*side*1.05+top*(1-.99*u*u)*(top>0?4.1:3.7)
      return [px,py,front(px,py)+1.6]
    }
    grid(11,5,(i,j)=>{
      const u=i/5-1, v=j/2-1
      const p=lid(u,v)
      p[2]+=(1-u*u)*(1-v*v)*1.55
      return p
    },0xc9b9a5,'shell')
    const z=front(x,y)
    const iris=[0,side*.41,0]
    ell([x,y,z+3.1],[5,4.48,1.3],0x281c19,'shell',iris,10)
    ell([x,y+.32,z+3.69],[2.65,2.8,1],0x120f0c,'shell',iris)
    ell([x-.93,y+1.18,z+4.75],[.7,.68,.5],0xf7f9f8,'shell',[0,0,0],5)
    const curve=(f,n=9)=>Array.from({length:n},(_,i)=>f(2*i/(n-1)-1))
    tube(curve(u=>lid(u,1)),1.05,brow)
    tube(curve(u=>lid(u,-1)),.94,skin.clone().multiplyScalar(.77))
    tube(curve(u=>{
      const [px,py]=lid(u,1)
      return [px,py+2.8,front(px,py+2.8)+.7]
    }),1.35,skin)
    grid(10,3,(i,j)=>{
      const v=i/9, px=x-17.5+v*35
      const py=110.7+3.3*side*(v-.5)+(3+arch)*Math.sin(Math.PI*v)+(j-1)*(1.1+1.4*Math.sin(Math.PI*v))
      return [px,py,front(px,py)+1.1]
    },brow)
    const nx=side*8.6
    ell([nx,59.5,front(nx,59.5)],[3.55,1.74,1.31],0x51271d,'cloth',[-.72,side*-.06,side*.1])
    // A folded helix and concha wrap behind the jaw.
    const earX=side*71
    ell([earX,82,-9],[10.7,22,11.2],skin,'cloth',[.16,0,-side*.15],10)
    ell([earX+side*6.2,83,-5],[4.8,12.7,7.2],skin.clone().multiplyScalar(.53),'cloth',[.22,0,0])
    tube([[earX+side*4,68,-8],[earX+side*9,83,-15],[earX+side*10,97,-11],
      [earX+side*8,100,-3],[earX+side*5,89,2]],2.3,skin,'cloth',9)
  }

  // Two separate vermilion surfaces meet along a recessed mouth seam.
  const seam=u=>35.6+(1.3+jaw)*u*u+.7*Math.sin(2.8*Math.abs(u))
  for(const sign of [-1,1]) {
    grid(15,4,(i,j)=>{
      const u=i/7-1, v=j/3, x=u*20
      const y=seam(u)+v*sign*(1-.99*u*u)*(sign<0?5.5:3.4+1.55*gauss((Math.abs(u)-.27)/.18))
      return [x,y,front(x,y)+.65+(1-u*u)*(1.1+1.2*Math.sin(Math.PI*v))]
    },skin.clone().lerp(new Color(0x93302e),sign>0?.57:.39))
  }
  tube(Array.from({length:13},(_,i)=>{
    const u=i/6-1, x=u*20,y=seam(u)
    return [x,y,front(x,y)+1.1+(1-u*u)*1.25]
  }),.85,0x54261f,'cloth',12)

  // Hair is a fitted lower scalp with short irregular locks at the nape.
  const hair=red?0x392422:0x211817
  grid(28,6,(i,j)=>{
    const a=i/27*4.43+.93, c=Math.cos(a)
    const y=70+27*c+6*Math.sin(17*a)+j*17
    const [,w,f,b]=section(y)
    return [(w*width(y)+3)*Math.sin(a),y,(f+b)/2+((f-b)/2+4)*c]
  },hair)
  for(let i=0;i<13;i++) {
    const a=1.91+i/12*2.5, c=Math.cos(a), y=67+22*c+5*Math.sin(i*3.7)
    const [,w,f,b]=section(y)
    ell([w*Math.sin(a),y,(f+b)/2+(f-b)/2*c],[7,8,7],hair,'cloth',[.31,0,-.41],6)
  }
}
