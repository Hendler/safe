// One drawing vocabulary for Canvas photo replays and script-free SVG clips.
// Geometry is schematic. Place the actors by the facts of each variation,
// independently of the establishing photos.
import {byId} from '../game.js'
import {routes} from './paths.js'
import {drawBall} from '../film/baseball.js'

const navy='#0b1a2e', white='#fffcf1', gold='#ffdf72', clay='#b16e4a'
const colors={runner:'#d7303e',fielder:'#1465bb',umpire:navy}
const clamp=n=>Math.min(1,Math.max(0,n))
const lerp=(a,b,u)=>a+(b-a)*u
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const outline=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]]
function brush(ctx) {
  let markup=''
  function path(points,fill,stroke,width) {
    if(!ctx) {
      markup+='<polyline points="'+points.map(p=>p.join(',')).join(' ')+'" fill="'+(fill||'none')+'" stroke="'+(stroke||'none')+'" stroke-width="'+(width||0)+'"/>'
      return
    }
    ctx.beginPath()
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
  }
  function dot(x,y,r,fill,border,width=3) {
    if(!ctx) {
      markup+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(fill||'none')+'" stroke="'+(border||'none')+'" stroke-width="'+width+'"/>'
      return
    }
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(border){ctx.lineWidth=width;ctx.strokeStyle=border;ctx.stroke()}
  }
  function text(str,x,y,size,color=white,anchor='middle') {
    const font=Math.min(size,675/(str.length*.58))
    if(ctx){
      ctx.font='bold '+font+'px Arial, sans-serif'
      ctx.textAlign=anchor==='middle'?'center':'left'
      ctx.fillStyle=color
      ctx.fillText(str,x,y)
    } else markup+='<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+font+'" text-anchor="'+anchor+'">'+escape(str)+'</text>'
  }
  function ball(x,y,r,turn) {
    if(ctx) drawBall(ctx,{x,y,r,spin:turn,clearance:0})
    else {
      dot(x,y,r,white,navy,1.5)
      for(const n of [-1,1]) path([[-.4,-.8],[-.15,0],[-.4,.8]].map(([a,b])=>
        [x+r*(n*a*Math.cos(turn)-b*Math.sin(turn)),y+r*(b*Math.cos(turn)+n*a*Math.sin(turn))]),null,'#be4240',r*.13)
    }
  }
  const rect=(x,y,w,h,fill)=>path(outline(x,y,w,h),fill)
  const line=(points,color,width)=>path(points,null,color,width)
  function startField() {
    if(ctx) {ctx.save();ctx.translate(57.6,24);ctx.scale(.85,.85)}
    else markup+='<g transform="translate(57.6 24) scale(.85)">'
  }
  function endField() {
    if(ctx) ctx.restore()
    else markup+='</g>'
  }
  return {path,dot,text,ball,rect,line,startField,endField,markup:()=>markup}
}

function trace(points,u) {
  const f=u*(points.length-1), i=Math.min(Math.floor(f),points.length-2)
  const point=points[i].map((v,j)=>lerp(v,points[i+1][j],f-i))
  return [...points.slice(0,i+1),point]
}

const diamond=[[384,391],[584,231],[384,71],[184,231],[384,391]]
function field(p,play,tracks,t) {
  const {rect,path,line,dot,text,ball}=p
  for(let i=0;i<8;i++) rect(i*96,-32,96,550,i%2?'#25664f':'#296e54')
  path([[0,130],[384,420],[768,130],[768,450],[0,450]],'#24553f')
  line(diamond,clay,61)
  line(diamond,'#c88154',48)
  dot(384,238,36,clay)
  rect(370,234,28,7,white)
  line([[0,84],[384,391],[768,84]],white,3)
  if(play.id.startsWith('lane-')) line([[500,328],[600,248]],white,3)
  for(const [x,y] of diamond.slice(1,4)) path([[x-19,y],[x,y-15],[x+19,y],[x,y+15]],white)
  path([[367,379],[401,379],[401,393],[384,404],[367,393]],white)
  if(play.id.startsWith('position-')) {
    // All three starting spots stay visible. Reveal the working angle
    // from the selected position only on the annotated replay.
    const spots={A:[688,193],B:[529,93],C:[239,93]}
    for(const [name,[x,y]] of Object.entries(spots)){
      dot(x,y,27,navy,white,4)
      text(name,x,y+11,32)
    }
    for(const base of play.occupied) {
      const [x,y]=diamond[base]
      dot(x,y,13+6*t,colors.runner,white,3)
    }
    const [x,y]=spots[play.choices[play.answer]]
    return [x,y,36]
  }
  const ordered=tracks.map(([role,...points])=>({role,part:trace(points,t)}))
  const focus=ordered[0].part.at(-1)
  for(const {role,part} of ordered) {
    line(part,'#10233480',role==='ball'?6:9)
    line(part,role==='ball'?white:role==='runner'?'#ff9989':'#a1dfff',role==='ball'?3:5)
  }
  for(const {role,part} of ordered.filter(a=>a.role!=='ball')) {
    const [x,y]=part.at(-1)
    dot(x+2,y+5,19,'#11233977')
    dot(x,y,18,colors[role],white,3)
    text(role==='umpire'?'U':role==='runner'?'R':'F',x,y+7,20)
  }
  for(const obj of ordered.filter(a=>a.role==='ball')) ball(...obj.part.at(-1),10,t*10)
  const roles=[...new Set(ordered.map(a=>a.role))].filter(s=>s!=='ball')
  roles.forEach((role,i)=>{
    rect(8,9+i*37,135,35,'#0b1a2ecc')
    dot(26,26+i*37,9,colors[role],white,2)
    text({umpire:'Umpire',runner:'Offense',fielder:'Defense'}[role],43,34+i*37,22,white,'start')
  })
  return [...focus,37]
}

// The examples all miss the bat, even when the hitter offers. Give the
// pitch and the entire moving barrel separate paths in the camera plane.
export function pitchPose(key,variant,t) {
  const end={height:[[390,98],[382,103],[380,175]],bunt:[[588,223],[393,224],[413,52]],
    check:[[576,194],[361,390],[194,124]]}[key][variant]
  const x=lerp(390,end[0],t), y=lerp(146,end[1],t)-42*t*(1-t)
  const reach=key==='bunt' ? [.9,clamp(1-2.2*t),t][variant] :
    [.95,.28,.78][variant]*Math.sin(Math.PI*.62*t)
  const tip=[108+349*reach,key==='bunt'?[198,214,200-84*t][variant]:183]
  return {x,y,r:lerp(10,21,t),handle:[81,246],tip}
}

function plate(p,play,t) {
  const {dot,rect,line,path,text,ball}=p
  const variant=Number(play.id.at(-1))-1, key=play.id.split('-')[0]
  rect(0,0,768,450,'#153451')
  for(let i=0;i<9;i++) rect(0,45+i*45,768,1,'#244560')
  if(key==='double'||key==='batball'){
    rect(0,0,768,450,'#965735')
    line([[0,40],[384,329],[768,40]],white,4)
    path([[318,243],[450,243],[450,293],[384,344],[318,293]],white)
    line(outline(97,125,174,285),white,6)
    line(outline(497,125,174,285),white,6)
    if(key==='batball'){
      const [x,y]=[[186,153],[328,72],[711,183]][variant]
      const dx=variant?lerp(variant===2?585:165,x,t):x
      line([[dx-16,y-21],[dx-2,y+22]],navy,34)
      line([[dx-16,y-21],[dx-2,y+22]],'#d4ddea',23)
      const a=lerp(378,x+20,t),b=lerp(217,y,t)
      ball(a,b,17,t*6)
      return [a,b,45]
    }
    if(variant===1) {
      // The roller travels beyond a stationary bat before reversing to
      // its narrow handle. It never passes through the barrel.
      line([[324,126],[499,55]],'#472f29',17)
      line([[324,126],[499,55]],'#edbb76',12)
      line([[429,83],[499,55]],'#edbb76',22)
      dot(324,126,11,'#edbb76')
      const [x,y]=trace([[385,255],[298,184],[250,94],[269,104],[299,117]],t).at(-1)
      ball(x,y,16,t<.5?t*8:4-(t-.5)*4)
      return [315,121,42]
    }
    const [x,y]=variant===0?[334,181]:[463,190]
    const lift=variant===0?70*(1-t)+32*Math.abs(Math.sin(t*Math.PI*2)):75*(1-t)
    const a=lerp(385,x,clamp(t*1.8)),b=lerp(255,y,clamp(t*1.8))
    line([[x-180,y-84-lift],[x,y-27-lift]],'#472f29',17)
    line([[x-180,y-84-lift],[x,y-27-lift]],'#edbb76',12)
    line([[x-75,y-51-lift],[x,y-27-lift]],'#edbb76',22)
    ball(a,b,16,t*4)
    return [x,y,44]
  }
  const top=key==='height'?[70,150,100][variant]:101
  rect(255,top,258,351-top,'#1e5364')
  line(outline(255,top,258,351-top),white,4)
  for(let i=1;i<3;i++) {
    line([[255+i*86,top],[255+i*86,351]],'#598494',1.5)
    const y=lerp(top,351,i/3)
    line([[255,y],[513,y]],'#598494',1.5)
  }
  path([[255,400],[285,376],[483,376],[513,400],[384,422]],white)
  const {x,y,r,handle,tip}=pitchPose(key,variant,t)
  if(key==='height') {
    line([[35,top],[244,top]],gold,3)
    text('Armpits',123,top-15,26)
    text('Knees',139,346,26)
    line([[39,351],[244,351]],gold,3)
  }else{
    line([handle,tip],'#eed09f',15)
    line([[lerp(handle[0],tip[0],.59),lerp(handle[1],tip[1],.59)],tip],'#dda76c',31)
  }
  dot(x,y,r,'#fff',navy,3)
  ball(x,y,r-1,t*8)
  return [x,y,39]
}

function steps(p,play,t,review) {
  const {rect,line,dot,text}=p
  rect(0,0,768,450,'#102742')
  rect(0,0,12,450,'#ef5443')
  text(play.topic.toUpperCase(),53,63,29,'#b9ceed','start')
  line([[83,137],[83,373]],'#49647f',5)
  line([[83,137],[83,137+236*t]],gold,5)
  for(let i=0;i<3;i++){
    const y=137+118*i, active=t*2+.16>=i
    const pulse=clamp((t*2-i+.3)*3)
    rect(132,y-46,604,94,active?'#1e4060':'#16314f')
    dot(83,y,27,active?gold:navy,active?gold:'#49647f',3)
    text(String(i+1),83,y+10,28,active?navy:'#93aeca')
    const beat=play.beats[i]
    text(beat,161+12*(1-pulse),y+11,Math.min(34,950/beat.length),active?white:'#9eb4ce','start')
  }
  if(review) line(outline(132,327,604,94),gold,4)
}

function illustrate(p,id,time,explained) {
  const play=byId.get(id), u=clamp(time/.83), t=u*u*(3-2*u)
  const review=explained&&time>=.78
  const tracks=id.startsWith('position-')?[]:routes(play)
  let target
  if(tracks) {
    // Keep badges and paths clear of the caption and off-screen edges.
    p.rect(0,0,768,448,'#25664f')
    p.startField()
    target=field(p,play,tracks,t)
  }
  else if(/^(height|check|bunt|batball|double)-/.test(id)) target=plate(p,play,t)
  else steps(p,play,t,review)
  if(target&&review) {
    const [x,y,r]=target
    p.dot(x,y,r+3,null,navy,7)
    p.dot(x,y,r+3,null,gold,5)
  }
  if(tracks) p.endField()
  p.rect(0,448,768,64,navy)
  const label=target?play.beats[Math.min(2,Math.floor(time*3))]:play.title
  p.text(review?play.choices[play.answer]:label,384,490,30,review?gold:white)
  p.rect(0,506,768*time,6,review?gold:'#ef5443')
}

export function paintBoard(ctx,id,t,review) {
  ctx.lineCap=ctx.lineJoin='round'
  illustrate(brush(ctx),id,t,review)
}

export function boardSVG(id,t,review) {
  const p=brush()
  illustrate(p,id,t,review)
  return '<g font-family="Arial,sans-serif" font-weight="700" stroke-linecap="round" stroke-linejoin="round" transform="scale(1.25)">'+p.markup()+'</g>'
}
