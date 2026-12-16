import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { sculpt } from './face.js'

// Dimensions are millimeters until the parts are assembled. Surface tints and
// contact shadows live in the vertices, so colors don't cost extra draw calls.
const tau = Math.PI * 2
const {sin, cos, PI} = Math
const finishes = {
  cloth: {roughness:.76},
  leather: {roughness:.53},
  shell: {roughness:.28},
  metal: {roughness:.37,metalness:.54},
}
function kit() {
  const layers = new Map()
  function put(geometry, color, finish = 'cloth') {
    const position = geometry.getAttribute('position')
    const array = new Float32Array(position.count*3)
    const constant = typeof color === 'function' ? null : new T.Color(color)
    for (let i=0;i<position.count;i++) {
      const tint = constant ?? color(position.getX(i),position.getY(i),position.getZ(i),i)
      tint.toArray(array,i*3)
    }
    geometry.deleteAttribute('uv')
    geometry.setAttribute('color',new T.BufferAttribute(array,3))
    if (!layers.has(finish)) layers.set(finish,[])
    layers.get(finish).push(geometry)
  }
  function ell(center, radii, color, finish, angles=[0,0,0], segments=8) {
    const geometry = new T.SphereGeometry(1,segments,Math.max(4,Math.round(segments*.58)))
    geometry.scale(...radii).applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...angles)))
    put(geometry.translate(...center),color,finish)
  }
  function tube(points, radius, color, finish, steps=points.length, sides=4, closed=false) {
    const curve = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed)
    curve.arcLengthDivisions=Math.max(16,steps*3)
    put(new T.TubeGeometry(curve,steps,radius,sides,closed),color,finish)
  }
  // Sweep adjacent rows of an anatomical profile or an open surface patch.
  function grid(n, rows, vertex, color, finish, wrap=false) {
    const xyz=[], index=[]
    for (let row=0;row<rows;row++) {
      for (let i=0;i<n;i++) {
        xyz.push(...vertex(i,row))
        if (row && (wrap || i<n-1)) {
          const a = (row-1)*n+i, b = (row-1)*n+(i+1)%n
          index.push(a,b,a+n,b,b+n,a+n)
        }
      }
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geometry.setIndex(index)
    geometry.computeVertexNormals()
    put(geometry,color,finish)
  }
  function assemble(name) {
    const group=new T.Group()
    group.name=name
    for (const [key,parts] of layers) {
      const geometry=mergeGeometries(parts)
      geometry.scale(.001,.001,.001)
      const material=new T.MeshStandardMaterial({...finishes[key],vertexColors:true,side:T.DoubleSide})
      const mesh=new T.Mesh(geometry,material)
      mesh.name=name+' '+key
      mesh.castShadow=true
      mesh.receiveShadow=true
      group.add(mesh)
    }
    return group
  }
  return {ell,tube,grid,assemble}
}

// The cap's crown is stitched in six panels. The helmet wraps lower around
// the nape, with a padded ear cup on each side and a vent above the temple.
function cover({grid,ell,tube}, red, catcher) {
  const shell=red||catcher
  const finish=shell?'shell':'cloth'
  const dark=red ? 0x881127 : 0x092349
  const base=red ? 0xbd1a25 : 0x104487
  const edge=red ? 0xea3c3b : 0x2359a2
  const radius=shell?87:82
  const crown=(angle,v)=>{
    const scale = cos(v*PI/2)
    const y=131-(shell?21:11)*(1-cos(angle))
    return [radius*sin(angle)*scale,y+(218-y)*sin(v*PI/2),-9+105*cos(angle)*scale]
  }
  grid(28,9,(i,j)=>crown(tau*i/28,j/8),(_x,y,z)=>
    new T.Color(base).multiplyScalar(.78+.21*y/218+.13*z/105),finish,true)
  tube(Array.from({length:24},(_,i)=>crown(tau*i/24,0)),2.3,dark,finish,24,5,true)
  if (!shell) {
    for(let i=0;i<6;i++){
      const a=PI*i/3
      tube(Array.from({length:8},(_,j)=>crown(a,j/7)),.95,dark)
      ell(crown(a+PI/6,.62),[2.3,2.1,2.3],dark)
    }
    ell([0,218,-9],[7,3.5,7],dark)
  }
  // The visor curves down at the sides. A contrasting welt follows its lip.
  if (!catcher) {
    const brim=(u,v,h=0)=>[u*81,141-16*u*u-10*v+h,15+(55+78*v)*Math.sqrt(1-.97*u*u)]
    grid(21,5,(i,j)=>brim(i/10-1,1-j/4),base,finish)
    grid(21,5,(i,j)=>brim(i/10-1,j/4,-4),0x161a24)
    tube(Array.from({length:21},(_,i)=>brim(i/10-1,1,-2)),2.8,dark,finish,24,5)
    tube(Array.from({length:17},(_,i)=>brim(i/8-1,.943,.55)),.78,edge,finish,19)
  }
  if (shell) for (const s of [-1,1]) {
    ell([81*s,91,4],[12,36,36],dark,'leather')
    ell([82*s,98,5],[12,42,41],base,'shell',[.27,0,0],12)
    ell([94*s,88,10],[1.5,10,9],0x261b20)
    tube(Array.from({length:10},(_,i)=>[94*s,88+10*cos(tau*i/10),10+9*sin(tau*i/10)]),1.5,edge,finish,12,4,true)
    for(const d of [-1,1]) {
      const a=.95+d*.13
      tube([crown(s*a,.26),crown(s*a,.36),crown(s*a,.46)],3,dark,'leather',4)
    }
  }
  // Embroidered marks sit on the curved panel, even in profile.
  const mark=red
    ? [[12,8],[7,13],[-3,14],[-10,8],[-12,0],[-9,-9],[-2,-14],[7,-13],[12,-9]]
    : [[12,10],[8,14],[-7,14],[-12,9],[-11,4],[10,-4],[12,-9],[7,-14],[-8,-14],[-12,-10]]
  const points=mark.map(([x,y])=>[x,164+y,105*Math.sqrt(1-((33+y)/87)**2-(x/radius)**2)-9])
  tube(points,4.5,dark,'cloth',16,6)
  tube(points.map(([x,y,z])=>[x,y,z+2.6]),3.4,0xfff3d7,'cloth',16,6)
}

function mask({tube,ell}) {
  const bar=0x293749
  for (const y of [126,83,58,27]) {
    const z = y===27 ? 93 : y===126 ? 107 : 115
    tube([[-85,y-3,24],[-67,y,80],[-31,y,z-2],[0,y+1,z],[31,y,z-2],[67,y,80],[85,y-3,24]],3.2,bar,'metal',12,5)
  }
  for(const side of [-1,1]){
    tube([[side*88,126,24],[side*85,85,24],[side*85,58,24],[side*85,27,24],[side*61,13,60],[side*27,12,82]],4.1,bar,'metal',10,5)
    tube([[side*69,130,76],[side*65,83,84],[side*53,34,80],[side*32,18,86]],4,bar,'metal',6,5)
    tube([[side*18,126,106],[side*18,81,114],[side*15,60,115],[side*11,24,95]],3,bar,'metal',6,5)
    ell([side*84,105,30],[10,20,17],0x1c2d45,'leather')
  }
  ell([0,16,78],[44,16,17],0x0f2e59,'leather',[.18,0,0],12)
}

export function head(team, role, number) {
  const model=kit()
  const catcher=role==='catcher'
  sculpt(model,team,role,number)
  cover(model,team==='red',catcher)
  if(catcher)mask(model)
  return model.assemble(team+' '+role+' head')
}

// A rolled leather shell. Each section gives the centerline, radii and
// the amount the heel or fingers wrap toward the ball on either side.
function leather(model, sections, color, segments=12) {
  model.grid(segments,sections.length,(i,j)=>{
    const [x,y,z,w,d,wrap=0]=sections[j], a=tau*i/segments
    return [x+w*sin(a),y,z+d*cos(a)+wrap*sin(a)**2]
  },(x,y,z,i)=>{
    const edge=Math.abs(sin(tau*i/segments))**5
    const pocket=Math.exp(-((x*x+y*y)/4000))
    const grain=.046*sin(x*.44+y*.745)*cos(z*.82+y*.4)
    return new T.Color(color).multiplyScalar(.9-.35*edge-.57*pocket+.08*sin(y*.121)+grain)
  },'leather',true)
}

export function mitt() {
  const model=kit()
  const {tube,grid,ell}=model
  const hide=0xb5652a, binding=0x633119, rawhide=0xe3af6c, cord=0x452518
  // Roll a depression behind the pocket. The center of the ball is at
  // the origin and the innermost leather is one ball radius behind it.
  leather(model,[
    [0,-127,-18,46,17,6],[0,-115,-18,65,30,9],[0,-89,-24,76,29,24],
    [-1,-61,-38,83,25,41],[-1,-32,-50,92,20,47],[1,0,-55,97,18,46],
    [5,23,-50,94,16,42],[11,46,-40,85,13,28],[13,59,-32,76,4,18],
  ],0x995026,20)
  // Stalls flare away from the palm, then curl forward over the ball.
  for(let i=0;i<4;i++) {
    const x=-14+i*33, y=[135,138,124,101][i], z=[-8,-14,0,19][i]
    const tilt=[0,4,8,12][i]
    leather(model,[
      [x,-16,z-48,15,6],[x,11,z-42,20,17],[x+tilt,53,z-22,21,19],
      [x+tilt,y-23,z-5,19,18],[x+tilt,y-9,z+5,18,15],
      [x+tilt,y,z+10,12,9],[x+tilt,y+3,z+11,4,3],
    ],i%2?0xb6642d:0xc17432)
    tube([[x+tilt-15,37,z-6],[x+tilt-16,y-20,z+8],[x+tilt-11,y-4,z+19],[x+tilt+5,y,z+20],[x+tilt+15,y-21,z+10]],2.6,binding,'leather',9)
    // Long welt on the back joins each stall to its metacarpal channel.
    const joinX=x*.64
    const seam=[[joinX,-80,-60+joinX*joinX*.007],[x*.82,-39,-72+x*x*.004],
      [x,3,-78+x*x*.006],[x+tilt,55,z-44],[x+tilt,y-21,z-24],[x+tilt,y-5,z-7]]
    tube(seam,5.2,binding,'leather',9)
    tube(seam.map(([a,b,c])=>[a,b,c-3.6]),1.8,rawhide,'leather',9)
    // Paired cross-lacing between neighboring fingers.
    if(i<3) for(const dir of [-1,1]){
      const nextY=[138,124,101][i], nextZ=[-14,0,19][i]
      tube([[x+tilt+5,y-24+dir*6,z+13],[x+tilt+19,y-24,z+23],[x+tilt+33,nextY-24-dir*6,nextZ+13]],2.55,cord,'leather',4)
    }
  }
  leather(model,[
    [-53,-84,-5,16,10],[-72,-58,1,26,19],[-92,-17,6,29,24],
    [-108,26,12,26,23],[-110,63,22,23,23],[-107,81,25,16,16],[-104,87,24,4,4],
  ],hide,14)
  // Open web between thumb and index with a double-stitched top band.
  for(const t of [0,.5,1]){
    const a=-88+t*58, b=-95+t*66
    grid(4,4,(i,j)=>[a+(b-a)*j/3+6*(i-1.5),22+j*(23+t*4),10-37*t-9*sin(j*PI/3)+3*sin(PI*i/3)],0x894120,'leather')
    tube([[a-8,27,11-37*t],[b-8,90+12*t,12-37*t]],2.1,rawhide,'leather',2)
  }
  for(const band of [0,1]){
    grid(8,3,(i,j)=>[-105+i*12,48+i*4+j*12+31*band,23-6*i+3*sin(PI*j/2)],hide,'leather')
    tube([[-105,69+31*band,23],[-63,84+31*band,4],[-21,97+31*band,-19]],2.1,cord,'leather',5)
  }
  for(let i=0;i<7;i++){
    const x=-104+i*12, y=92+i*4, z=25-6*i
    tube([[x,y-6,z],[x+6,y+11,z+2],[x+9,y+13,z-12],[x+7,y-1,z-21]],2.8,binding,'leather',5)
  }
  tube([[-100,69,44],[-94,12,30],[-71,-41,20],[-36,-70,2],[33,-73,3],[76,-39,8],[96,28,7],[108,70,28]],4,binding,'leather',24,5)
  // Heel binding holes, rawhide lacing and wrist strap.
  for(let i=-3;i<=3;i++){
    const x=18*i,z=6+.46*i*i
    ell([x,-90,z],[5.5,5.5,3],cord,'leather',[0,0,0],5)
    tube([[x,-89,z+2],[x,-98,20],[x+5,-104,17-i*i],[x+6,-108,7-i*i]],2.7,rawhide,'leather',5)
  }
  leather(model,[
    [0,-126,-18,55,29,4],[0,-119,-18,65,35,5],[0,-99,-18,69,34,4],[0,-96,-17,64,31,4]
  ],binding)
  tube([[-58,-109,-27],[0,-109,-54],[58,-109,-27]],8,0xaa5e2c,'leather',9,6)
  tube([[-105,72,1],[-107,28,-11],[-90,-16,-19],[-65,-59,-32],[-41,-90,-44]],3.5,cord,'leather',9)
  tube([[-111,63,-1],[-106,10,-15],[-75,-38,-22],[-57,-68,-36]],1.8,rawhide,'leather',8)
  tube([[-55,-81,-39],[0,-82,-62],[62,-77,-35]],6,binding,'leather',10)
  ell([0,-93,-58],[33,16,4],0x28334b,'cloth',[0,0,0],12)
  tube([[-19,-93,-62],[0,-100,-62],[19,-93,-62],[0,-86,-62],[-19,-93,-62]],2.1,rawhide,'leather',4)
  ell([0,-114,16],[22,10,3],0x23334a,'cloth')
  tube([[-12,-114,20],[0,-109,20],[12,-114,20],[0,-119,20],[-12,-114,20]],1.6,rawhide,'leather',4)
  return model.assemble('Rawhide glove')
}

const navy=0x102440, royal=0x165197, tape=0x0a192d
// Padded shells follow the body's elliptical sections. Each section gives
// y, lateral radius, thickness at the front and depth at the outside edge.
function pad(model,rows,color,offset=0,finish='cloth',count=13) {
  model.grid(count,rows.length,(i,j)=>{
    const u=i/(count-1)*2-1
    const [y,w,d,z]=rows[j]
    return [w*u,y,z+(d-z)*Math.sqrt(1-u*u)+offset]
  },color,finish)
}

export function chestGuard() {
  const model=kit()
  const {tube,grid}=model
  // Front lamination over a flexible torso. Straps wrap over each shoulder.
  const rows=[
    [-345,101,98,43],[-329,117,99,30],[-272,120,98,25],
    [-183,137,108,35],[-150,141,110,32],[-106,121,114,65],
    [-61,109,112,78],[-25,120,101,61],[-5,129,79,35],
  ]
  pad(model,rows,navy)
  for (const side of [-1,1]) {
    tube(rows.map(([y,w,,z])=>[side*w,y,z]),4,tape,'cloth',13)
    grid(6,9,(i,j)=>{
      const [y,z]=[[-61,105],[-19,88],[25,64],[44,31],[47,0],[34,-41],[8,-67],[-47,-90],[-111,-94]][j]
      return [side*(47+i*15+9*sin(PI*j/8)),y-4*i,z]
    },royal)
    tube([[side*78,-112,-94],[side*50,-124,-100],[0,-133,-102],
      [-side*75,-186,-82],[-side*125,-205,-38],[-side*140,-209,37]],13,tape,'cloth',10,6)
    tube([[side*47,-7,80],[side*47,28,60],[side*49,47,4],[side*48,25,-57]],4,navy,'cloth',9)
    tube([[side*53,13,71],[side*87,1,73],[side*125,-15,63]],3.4,0xd6deea)
  }
  // Separate overlapping ribs allow the wearer to bend at the waist.
  for(let i=0;i<7;i++) {
    const y=-338+i*36
    const w=[110,114,116,122,127,130,122][i]
    const depth=100+2.1*i
    pad(model,[[y,w-8,depth,47],[y+6,w,depth+10,43],[y+26,w,depth+11,43],
      [y+34,w-6,depth+2,48]],i%2?0x123767:0x123468,0,'leather',11)
  }
  pad(model,[[-88,106,113,76],[-71,105,126,83],[-46,110,124,72],[-19,95,103,77]],royal)
  tube([[-70,-30,111],[0,-51,129],[70,-30,111]],3.5,0xdbe3ef,'cloth',9)
  tube([[-21,-64,127],[0,-70,129],[21,-64,127]],4,navy,'cloth',4)
  return model.assemble('Catcher chest protector')
}

export function shinGuard() {
  const model=kit()
  const {tube,ell}=model
  // Wrap straps around the calf. The knee and lower shell move together.
  for(const [y,w,d] of [[-78,63,68],[-259,53,54]]) {
    model.grid(12,3,(i,j)=>[w*sin(i*tau/12),y-11+j*11,d*cos(i*tau/12)],tape,'cloth',true)
  }
  const rows=[[-337,44,55,8],[-304,47,64,9],[-217,52,70,8],
    [-106,61,76,9],[-64,63,73,9],[-20,66,72,12]]
  pad(model,rows,navy)
  for(const side of [-1,1]){
    tube(rows.map(([y,w,,z])=>[side*w,y,z]),4,tape,'cloth',8)
    tube([[-29*side,-302,56],[-38*side,-177,57],[-41*side,-76,63]],2.4,0xd6deea)
  }
  pad(model,[[-322,16,61,55],[-293,23,74,63],[-122,32,89,65],[-69,35,84,62]],royal,0,'shell',7)
  ell([0,-7,29],[67,78,57],navy,'cloth',[0,0,0],12)
  ell([0,0,55],[60,64,42],royal,'shell',[0,0,0],12)
  tube([[-43,0,84],[0,-16,97],[43,0,84]],3.7,0x9dacbd,'cloth',6)
  return model.assemble('Catcher shin protector')
}
