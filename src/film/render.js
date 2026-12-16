import {paintBoard} from '../academy/board.js'
import { drawBall } from './baseball.js'
import { ballAt } from './motion.js'
export { position } from './motion.js'
import {trackTime} from './timeline.js'

// Shot times are relative to the whole play. Within one shot every track
// runs from 0 to 1, so an editor can retime one cut without moving its cues.
export function sample(shots,t) {
  let index=0
  while(index+1<shots.length && shots[index+1].at<=t) index++
  const shot=shots[index]
  const local=(t-shot.at)/((shots[index+1]?.at??1)-shot.at)
  return {shot,index,local:Math.min(1,Math.max(0,local))}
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
  const u=trackTime(shot.zoomSpan,local)
  const scale=start+(end-start)*u*u*(3-2*u)
  const w=image.width/grid,h=image.height/grid
  ctx.save()
  ctx.scale(ctx.canvas.width/768,ctx.canvas.height/512)
  ctx.translate((1-scale)*x,(1-scale)*y)
  ctx.scale(scale,scale)
  // Trim the seam between adjacent photos.
  const [left,top,width,height]=shot.crop??[0,0,768,512]
  const dx=(w-6)/768,dy=(h-4)/512
  ctx.drawImage(image,cell%grid*w+3+left*dx,Math.floor(cell/grid)*h+2+top*dy,
    width*dx,height*dy,0,0,768,512)
  if(shot.board) {
    paintBoard(ctx,shot.board,local,explained && !clean)
    ctx.restore()
    return
  }
  if(zone && !clean) {
    ctx.beginPath()
    ctx.rect(...zone)
    outline(ctx,'#fffdf4',2.6)
  }
  if(ball) drawBall(ctx,ballAt(shot,local))
  if(explained && !clean) {
    const time=trackTime(shot.ringSpan,local)
    for(const [cx,cy,r,at=0] of rings) {
      if(time<at) continue
      const settling=Math.max(0,1-(time-at)*6)
      ctx.beginPath()
      ctx.arc(cx,cy,r*(1+settling**2*.18),0,2*Math.PI)
      outline(ctx,'#ffdc52',4/scale)
    }
  }
  ctx.restore()
}
