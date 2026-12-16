// Software rasterizer for inspecting the exact posed meshes without a canvas,
// WebGL or a DOM. The orthographic view keeps bone proportions measurable.
import * as T from 'three'
import {mkdirSync, writeFileSync} from 'node:fs'
import {dirname} from 'node:path'
import {crc32, deflateSync} from 'node:zlib'
import {world} from '../src/three/world.js'

function png(rgb,w,h) {
  const u32=n=>{const b=Buffer.alloc(4); b.writeUInt32BE(n); return b}
  function chunk(type,data){
    const body=Buffer.concat([Buffer.from(type),data])
    return Buffer.concat([u32(data.length),body,u32(crc32(body))])
  }
  const header=Buffer.concat([u32(w),u32(h),Buffer.from([8,2,0,0,0])])
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),
    chunk('IHDR',header),chunk('IDAT',deflateSync(rgb)),chunk('IEND',Buffer.alloc(0))])
}

// Transform each triangle to camera coordinates and shade only its nearest
// surface. Sample four subpixels per output pixel to preserve seams and fingers.
function draw(objects,center,size,yaw,pitch,width,put) {
  const w=2*width, scale=w/size
  const depth=new Float32Array(w*w).fill(-Infinity)
  const pixels=new Float32Array(w*w*3)
  const light=new T.Vector3(-.42,.72,.65).normalize()
  const half=light.clone().add(new T.Vector3(0,0,1)).normalize()
  const view=new T.Matrix4().makeRotationX(pitch)
    .multiply(new T.Matrix4().makeRotationY(yaw))
    .multiply(new T.Matrix4().makeTranslation(...center.clone().negate().toArray()))
  const p=new T.Vector3(), n=new T.Vector3(), color=new T.Color()
  function meshPart(mesh,transform) {
    const geom=mesh.geometry, material=mesh.material
    const matrix=view.clone().multiply(transform)
    const normal=new T.Matrix3().getNormalMatrix(matrix)
    const {position,normal:normals,color:tint}=geom.attributes
    const vertices=Array.from({length:position.count},(_,i)=>{
      p.fromBufferAttribute(position,i).applyMatrix4(matrix)
      n.fromBufferAttribute(normals,i).applyMatrix3(normal).normalize()
      if(tint)color.fromBufferAttribute(tint,i).multiply(material.color)
      else color.copy(material.color)
      const gloss=(1-material.roughness)**2*Math.max(0,n.dot(half))**38
      const lum=.36+.18*n.y+.86*Math.max(0,n.dot(light))+.26*Math.max(0,n.x)
      return [w/2+scale*p.x,w/2-scale*p.y,p.z,
        color.r*lum+gloss,color.g*lum+gloss,color.b*lum+gloss]
    })
    const index=geom.index?.array
    for(let i=0;i<(index?.length??vertices.length);i+=3) {
      const a=vertices[index?.[i]??i], b=vertices[index?.[i+1]??i+1], c=vertices[index?.[i+2]??i+2]
      const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex
      if(Math.abs(det)<1e-10 || (material.side===T.FrontSide&&det>0))continue
      const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.floor(Math.max(a[0],b[0],c[0])))
      const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),y1=Math.min(w-1,Math.floor(Math.max(a[1],b[1],c[1])))
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++) {
        const u=((x-a[0])*ey-(y-a[1])*ex)/det,v=(dx*(y-a[1])-dy*(x-a[0]))/det,r=1-u-v
        if(u<0||v<0||r<0)continue
        const idx=y*w+x, z=a[2]*r+b[2]*u+c[2]*v
        if(z<=depth[idx])continue
        depth[idx]=z
        for(let k=0;k<3;k++)pixels[3*idx+k]=a[3+k]*r+b[3+k]*u+c[3+k]*v
      }
    }
  }
  for(const obj of objects)obj?.traverseVisible(mesh=>{
    if(!mesh.isMesh || mesh.material.transparent)return
    if(!mesh.isInstancedMesh)return meshPart(mesh,mesh.matrixWorld)
    const matrix=new T.Matrix4()
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix)
      meshPart(mesh,matrix.premultiply(mesh.matrixWorld))
    }
  })
  for(let y=0;y<w;y+=2)for(let x=0;x<w;x+=2){
    const rgb=[0,0,0]
    for(const i of [0,1,w,w+1]){
      const j=y*w+x+i
      for(let k=0;k<3;k++)rgb[k]+=depth[j]===-Infinity?.57+.036*k-.2*y/w:pixels[3*j+k]
    }
    put(x/2,y/2,rgb.map(c=>Math.round(255*Math.min(1,(c/4)**(1/2.2)))))
  }
}

function panel(spec,width,put) {
  const [id,who,time,yaw=0,focus='body',tilt=5]=spec.split(':')
  if(!['body','bat','right','left','mitt'].includes(focus)||!(time>=0&&time<=1))throw Error('Invalid view '+spec)
  const scene=world(id)
  scene.frame(Number(time),false)
  const parts=scene.root.children
  const actor=parts.find(m=>m.name.split(' ')[0]===who)
  if(!actor)throw Error('Unknown player in '+spec)
  const bat=parts.find(m=>m.children[0]?.geometry?.type==='LatheGeometry')
  const ball=parts.find(m=>m.children[0]?.geometry?.type==='SphereGeometry')
  const objects=[actor,ball,who==='batter'?bat:null]
  const bounds=new T.Box3()
  actor.traverseVisible(mesh=>{
    if(mesh.isMesh && !mesh.material.transparent)bounds.expandByObject(mesh,true)
  })
  const center=bounds.getCenter(new T.Vector3()), dim=bounds.getSize(new T.Vector3())
  let size=Math.max(Math.hypot(dim.x,dim.z)*.9,dim.y)*1.14
  if(focus==='bat'){
    center.set(0,.104,0).applyMatrix4(bat.matrixWorld)
    size=.345
  }else if(focus!=='body'){
    const point=focus==='mitt'?actor.getObjectByName('Rawhide glove'):
      actor.children.filter(m=>m.name.startsWith('Forearm'))[focus==='right'?0:1]
    center.set(0,focus==='mitt'?0:-.264,0).applyMatrix4(point.matrixWorld)
    size=focus==='mitt'?.56:.365
  }
  draw(objects,center,size,Number(yaw)*Math.PI/180,Number(tilt)*Math.PI/180,width,put)
  scene.dispose()
}

const defaults=[
  'first-1:runner:.69:0','tag-1:fielder:.82:0','zone-1:catcher:.52:-30',
  'tip-1:batter:.53:0','tip-1:batter:.53:0:bat','plate-1:batter:.19:170:bat',
  'tag-2:runner:.74:0','drop-2:catcher:.823:0:right','catch-2:fielder:.78:-22',
]
const [file='test-results/rig.png',...views]=process.argv.slice(2)
const specs=views.length?views:defaults
const width=Number(process.env.SIZE??480),cols=Number(process.env.COLS??Math.min(3,specs.length))
if(!Number.isInteger(width)||width<32||width>4096||!Number.isInteger(cols)||cols<1)throw Error('Invalid image dimensions')
const w=cols*width,h=Math.ceil(specs.length/cols)*width,stride=3*w+1
const pixels=Buffer.alloc(stride*h)
specs.forEach((spec,i)=>{
  panel(spec,width,(x,y,rgb)=>{
    const start=stride*(Math.floor(i/cols)*width+y)+1+3*(i%cols*width+x)
    pixels.set(rgb,start)
  })
})
mkdirSync(dirname(file),{recursive:true})
writeFileSync(file,png(pixels,w,h))
console.log(file+' ('+w+' × '+h+')')
