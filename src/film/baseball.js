// The two leather panels meet along one continuous curve on a unit sphere.
// Cache a small bank of spin angles. Sunlight stays fixed in camera space.
const size=192, center=size/2, radius=center-2, tau=2*Math.PI
const sprites=new Map()
let leather
function surface(ctx) {
  const canvas=ctx.canvas.ownerDocument?.createElement('canvas') ?? new ctx.canvas.constructor(size,size)
  canvas.width=canvas.height=size
  return canvas
}

function hide(ctx) {
  const layer=surface(ctx), pen=layer.getContext('2d')
  const pixels=pen.createImageData(size,size)
  let seed=1337
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  for(let j=0;j<size;j++) for(let i=0;i<size;i++) {
    const x=(i+.5-center)/radius,y=(j+.5-center)/radius
    const z2=1-x*x-y*y
    if(z2<=0) continue
    const z=Math.sqrt(z2)
    const dot=-.49*x-.65*y+.56*z
    const sun=(dot+Math.sqrt(dot*dot+.031))/2
    const sky=.78-.22*y
    const clay=Math.max(0,y)**2
    const pore=random()**7
    const grain=7*(random()-.5)-21*pore
    const value=98*sky+68+100*Math.sqrt(sun)+grain
    const p=(j*size+i)*4
    pixels.data[p]=value+32*clay
    pixels.data[p+1]=value-5+11*clay
    pixels.data[p+2]=value-12-3*clay
    pixels.data[p+3]=Math.min(255,z2*radius*128)
  }
  pen.putImageData(pixels,0,0)
  // A few uneven clay scuffs break up the uniform new leather.
  for(let i=0;i<350;i++) {
    const x=random()-.5, y=random()-.5
    if(x*x+y*y>.235) continue
    pen.fillStyle='rgba(131,72,31,'+(.04+random()*.25)+')'
    pen.fillRect((x+.5)*size,(y+.5)*size,random()*4,random()*2)
  }
  return layer
}

function seam(t,angle) {
  const x=.76*Math.cos(t)+.24*Math.cos(3*t)
  const y=.76*Math.sin(t)-.24*Math.sin(3*t)
  const z=2*Math.sqrt(.76*.24)*Math.sin(2*t)
  const a=x*Math.cos(angle)+z*Math.sin(angle)
  const b=z*Math.cos(angle)-x*Math.sin(angle)
  const c=y*.8-b*.6
  return [a*.96-c*.28,a*.28+c*.96,b*.8+y*.6]
}

function stitchFrame(ctx,index) {
  const canvas=surface(ctx),pen=canvas.getContext('2d')
  leather??=hide(ctx)
  pen.drawImage(leather,0,0)
  pen.translate(center,center)
  pen.scale(radius,radius)
  pen.beginPath()
  pen.arc(0,0,1,0,tau)
  pen.clip()
  pen.lineCap='round'
  const angle=.57+index*tau/48
  function line(a,b,width,color) {
    pen.beginPath()
    pen.moveTo(a[0],a[1])
    pen.lineTo(b[0],b[1])
    pen.lineWidth=width
    pen.strokeStyle=color
    pen.stroke()
  }
  // Project the ditch, paired stitch holes and raised waxed threads.
  for(let i=0;i<216;i++) {
    const a=seam(tau*i/216,angle), b=seam(tau*(i+1)/216,angle)
    if(a[2]<0) continue
    line(a,b,.052,'#60311538')
    line(a,b,.016,'#552312a8')
  }
  for(let i=0;i<108;i++) {
    const a=seam(tau*i/108,angle)
    if(a[2]<0) continue
    const b=seam(tau*(i+.53)/108,angle)
    const dx=b[1]*a[2]-b[2]*a[1],dy=b[2]*a[0]-b[0]*a[2],dz=b[0]*a[1]-b[1]*a[0]
    const width=.079/Math.hypot(dx,dy,dz)
    for(const side of [-1,1]) {
      const tip=[b[0]+side*width*dx,b[1]+side*width*dy]
      line(tip,tip,.042,'#4e221ac2')
      line(a,tip,.032,'#791e17')
      line(a,tip,.021,'#cc3524')
      line(a,[(tip[0]+a[0])/2,(tip[1]+a[1])/2],.009,'#ff8770')
    }
  }
  return canvas
}

export function drawBall(ctx,{x,y,r,spin,clearance,pocket=0}) {
  const index=((Math.round(spin*48/tau)%48)+48)%48
  if(!sprites.has(index)) sprites.set(index,stitchFrame(ctx,index))
  ctx.save()
  ctx.translate(x,y)
  if(clearance!=null && clearance<5*r) {
    const height=Math.max(0,clearance/r)
    ctx.save()
    ctx.translate(.52*r+clearance*.42,r*.83+clearance)
    ctx.scale(r*(1.34+height*.06),r*(.42+height*.055))
    const shade=ctx.createRadialGradient(0,0,0,0,0,1)
    shade.addColorStop(0,'#260e03')
    shade.addColorStop(.56,'#331505bb')
    shade.addColorStop(1,'#4e240a00')
    ctx.fillStyle=shade
    ctx.globalAlpha=.78/(1+height)
    ctx.fillRect(-1,-1,2,2)
    ctx.restore()
  }
  // A glove blocks the sun near the pocket. Keep the silhouette readable.
  const half=r*center/radius
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(sprites.get(index),-half,-half,half*2,half*2)
  if(pocket>0){
    const shade=ctx.createLinearGradient(0,-r,0,r)
    shade.addColorStop(0,'#42200700')
    shade.addColorStop(.7,'#40220b49')
    shade.addColorStop(1,'#231008de')
    ctx.fillStyle=shade
    ctx.globalAlpha=pocket
    ctx.beginPath()
    ctx.arc(0,0,r,0,tau)
    ctx.fill()
  }
  ctx.restore()
}
