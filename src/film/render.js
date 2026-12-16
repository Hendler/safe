// Shot times are relative to the whole play. Within one shot every track
// runs from 0 to 1, so an editor can retime one cut without moving its cues.
export function sample(shots,t) {
  let index=0
  while(index+1<shots.length && shots[index+1].at<=t) index++
  const shot=shots[index]
  const local=(t-shot.at)/((shots[index+1]?.at??1)-shot.at)
  return {shot,index,local:Math.min(1,Math.max(0,local))}
}

export function position(keys,t) {
  const i=keys.findIndex(k=>k[0]>=t)
  if(i<=0) return keys.at(i).slice(1)
  const a=keys[i-1], b=keys[i]
  const u=(t-a[0])/(b[0]-a[0])
  return a.slice(1).map((v,j)=>v+(b[j+1]-v)*u)
}

function baseball(ctx,keys,t,ground) {
  const [x,y,r]=position(keys,t)
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(r,r)
  if(ground) {
    ctx.fillStyle='rgba(43,20,9,.54)'
    ctx.beginPath()
    ctx.ellipse(.36,.91,1.1,.35,0,0,2*Math.PI)
    ctx.fill()
  }
  const leather=ctx.createRadialGradient(-.36,-.5,.19,-.24,-.31,1.29)
  leather.addColorStop(0,'#fffcf3')
  leather.addColorStop(.52,'#fff8e9')
  leather.addColorStop(.83,'#dacfc1')
  leather.addColorStop(1,'#938679')
  ctx.beginPath()
  ctx.arc(0,0,1,0,2*Math.PI)
  ctx.shadowColor='rgba(26,16,11,.52)'
  ctx.shadowBlur=3
  ctx.shadowOffsetY=2
  ctx.fillStyle=leather
  ctx.fill()
  ctx.shadowColor='transparent'
  ctx.strokeStyle='#412a1980'
  ctx.lineWidth=.065
  ctx.stroke()
  ctx.clip()
  // Tie spin to displacement so a held ball stops rotating.
  ctx.rotate((x+y)*.044)
  ctx.setLineDash([.095,.045])
  ctx.strokeStyle='#a43527'
  ctx.lineWidth=.072
  for (const side of [-1,1]) {
    ctx.beginPath()
    ctx.arc(1.42*side,0,1.05,0,2*Math.PI)
    ctx.stroke()
  }
  ctx.restore()
}

function outline(ctx,color,width) {
  ctx.lineWidth=width+3
  ctx.strokeStyle='rgba(10,21,33,.65)'
  ctx.stroke()
  ctx.lineWidth=width
  ctx.strokeStyle=color
  ctx.stroke()
}

// Browser and offline export share this renderer. Clean frames retain the
// moving baseball but omit every umpiring guide and review annotation.
export function paint(ctx,image,shot,local,explained=false,clean=false) {
  const {grid=2,cell,zoom=[1,1.06],ball,rings=[],zone}=shot
  const [start,end,x=384,y=256]=zoom
  const scale=start+(end-start)*local*local*(3-2*local)
  const w=image.width/grid,h=image.height/grid
  ctx.save()
  ctx.scale(ctx.canvas.width/768,ctx.canvas.height/512)
  ctx.translate((1-scale)*x,(1-scale)*y)
  ctx.scale(scale,scale)
  // Trim the seam between adjacent photos.
  ctx.drawImage(image,cell%grid*w+3,Math.floor(cell/grid)*h+2,w-6,h-4,0,0,768,512)
  if(zone && !clean) {
    ctx.beginPath()
    ctx.rect(...zone)
    outline(ctx,'#fffdf4',2.6)
  }
  if(ball) baseball(ctx,ball,local,shot.ground)
  if(explained && !clean) {
    for(const [cx,cy,r,at=0] of rings) {
      if(local<at) continue
      const settling=Math.max(0,1-(local-at)*6)
      ctx.beginPath()
      ctx.arc(cx,cy,r*(1+settling**2*.18),0,2*Math.PI)
      outline(ctx,'#ffdc52',4/scale)
    }
  }
  ctx.restore()
}
