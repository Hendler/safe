import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {baseHeight, baseWidth, baseline, radius} from './physics.js'

export const diagonal=baseline/Math.SQRT2
// First and third sit entirely in fair territory. The outside of the bag
// meets the outside of the chalk, and its far edge is 60 ft from home.
export const inset=baseWidth/2-.085/2
const side=(baseline-baseWidth/2-inset)/Math.SQRT2
const depth=-(baseline-baseWidth/2+inset)/Math.SQRT2
export const bases=[[0,0,0],[side,0,depth],[0,0,-2*diagonal],[-side,0,depth]]

function solid(root,geo,color,x=0,y=0,z=0,roughness=.83) {
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness}))
  mesh.position.set(x,y,z)
  mesh.castShadow=mesh.receiveShadow=true
  root.add(mesh)
  return mesh
}

export function baseball(){
  const root=new T.Group()
  solid(root,new T.SphereGeometry(radius,28,18),0xfffcf2,0,0,0,.54)
  // Continuous figure-eight seam on a sphere, with opposing laces.
  const curve=t=>new T.Vector3(Math.cos(t),.95*Math.sin(2*t),Math.sin(t)).normalize()
  const thread=new T.CatmullRomCurve3(Array.from({length:84},(_,i)=>curve(i*Math.PI/42).multiplyScalar(radius)),true)
  solid(root,new T.TubeGeometry(thread,112,.00085,4,true),0x9e2818)
  const stitches=new T.InstancedMesh(new T.BoxGeometry(.0012,.00085,.0045),
    new T.MeshStandardMaterial({color:0xb3181d}),108)
  const stitch=new T.Object3D()
  for(let i=0;i<108;i++){
    const f=i/108
    stitch.position.copy(thread.getPointAt(f)).multiplyScalar(1.006)
    stitch.up.copy(stitch.position).normalize()
    stitch.lookAt(thread.getPointAt((f+.002)%1))
    stitch.rotateY(1.15)
    stitch.updateMatrix()
    stitches.setMatrixAt(i,stitch.matrix)
  }
  root.add(stitches)
  return root
}

export function baseballBat(){
  const root=new T.Group()
  const profile=[[0,0],[.018,0],[.022,.002],[.023,.005],[.023,.012],[.020,.016],[.013,.019],[.012,.24],[.015,.33],[.031,.53],[.033,.745],[.032,.756],[.025,.76],[0,.76]]
  const barrel=solid(root,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),24),0xc4945e,0,0,0,.4)
  barrel.material.metalness=.14
  for(const [y,r,h,color] of [[.122,.014,.205,0x17191d],[.232,.016,.018,0xba2026],[.572,.033,.016,0x26212b],[.597,.034,.009,0xd6a555],[.75,.033,.014,0x24242c]]) {
    solid(root,new T.CylinderGeometry(r,r,h,18),color,0,y)
  }
  return root
}

function bag(root,x=0,z=0,angle=0) {
  const base=solid(root,new RoundedBoxGeometry(baseWidth,baseHeight,baseWidth,3,.021),0xfff7e0,x,baseHeight/2,z)
  base.rotation.y=angle
  solid(base,new RoundedBoxGeometry(.10,.026,.003,1,.001),0x3b5569,0,-.004,.191)
}

function plate(root,x=0,z=0,angle=0) {
  const shape=new T.Shape()
  shape.moveTo(-.216,-.216)
  shape.lineTo(.216,-.216)
  shape.lineTo(.216,0)
  shape.lineTo(0,.216)
  shape.lineTo(-.216,0)
  shape.closePath()
  const mount=new T.Group()
  mount.position.set(x,0,z)
  mount.rotation.y=angle
  root.add(mount)
  for(const [size,y,color] of [[1.055,.004,0x302728],[1,.007,0xfff5e2]]){
    const face=solid(mount,new T.ShapeGeometry(shape),color,0,y)
    face.scale.setScalar(size)
    face.rotation.x=-Math.PI/2
  }
}

function chalk(root,x,z,u,v,width=.052) {
  const len=Math.hypot(u-x,v-z)
  const m=solid(root,new T.PlaneGeometry(width,len),0xfffae9,(x+u)/2,.002,(z+v)/2)
  m.rotation.order='YXZ'
  m.rotation.set(-Math.PI/2,Math.atan2(u-x,v-z),0)
  m.castShadow=false
  m.material.opacity=.86
  m.material.transparent=true
}

function diamond(root,turf) {
  const d=diagonal
  for (const [x,,z] of bases.slice(1)) bag(root,x,z,Math.PI/4)
  plate(root,0,-.216,Math.PI)
  for(const side of [-1,1]) {
    chalk(root,0,0,side*29,-29,.085)
    const x=.305*side, u=1.219*side
    chalk(root,x,-1.238,x,.59,.04)
    chalk(root,u,-1.238,u,.59,.04)
    chalk(root,x,-1.238,u,-1.238,.04)
    chalk(root,x,.59,u,.59,.04)
  }
  // The running lane covers the final half of the line to first.
  const lane=.9144/Math.SQRT2
  chalk(root,d/2+lane,-d/2+lane,d+lane,-d+lane,.05)
  chalk(root,d/2+lane,-d/2+lane,d/2,-d/2,.05)
  solid(root,new T.BoxGeometry(.47,.01,.12),0xfdf4db,0,.01,-14.02)
  // Full-size turf surrounding the cutouts. The infield island is separate
  // so all four paths and the mound retain their dirt surface.
  const lawn=new T.Shape()
  lawn.moveTo(-45,-17)
  lawn.lineTo(45,-17)
  lawn.lineTo(45,58)
  lawn.lineTo(-45,58)
  lawn.closePath()
  const cut=new T.Path()
  cut.absarc(0,d,16,0,2*Math.PI,true)
  lawn.holes.push(cut)
  const island=new T.Shape()
  island.moveTo(0,d-9.5)
  for(const [x,y] of [[9.5,d],[0,d+9.5],[-9.5,d],[0,d-9.5]]) island.lineTo(x,y)
  const mound=new T.Path()
  mound.absarc(0,14.02,2.4,0,Math.PI*2,true)
  island.holes.push(mound)
  for (const shape of [lawn,island]) {
    const grass=solid(root,new T.ShapeGeometry(shape,64),0x709448,0,.001)
    if(turf) {
      // ShapeGeometry stores planar UVs in metres, whereas the close-up
      // turf already repeats across its 22-metre plane.
      const uv=grass.geometry.getAttribute('uv')
      for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)/22,uv.getY(i)/22)
      grass.material.map=turf
    }
    grass.material.polygonOffset=true
    grass.material.polygonOffsetUnits=1
    grass.castShadow=false
    grass.rotation.x=-Math.PI/2
  }
}

// Coordinates for field-wide shots look from home to center (-Z). Pitches
// reverse the axis and use the middle of the plate as the local origin.
export function park(root,id,textures={}) {
  const family=id.split('-')[0]
  const wide=['fly','time','retouch','force','fair'].includes(family)
  const behind=['zone','hit','tip','third','drop','interference'].includes(family)
  const grass=family==='catch'
  const size=wide?92:22, distance=wide?-13:0
  const floor=solid(root,new T.PlaneGeometry(size,size,1,wide?1:64),grass?0x88ae4c:0xe5d6c3,0,0,distance)
  floor.rotation.x=-Math.PI/2
  floor.castShadow=false
  // Keep the ground below separately drawn chalk and grass at stadium scale.
  floor.material.polygonOffset=true
  floor.material.polygonOffsetFactor=1
  floor.material.polygonOffsetUnits=3
  if(textures.clay) {
    floor.material.map=grass?textures.turf:wide?textures.infield:textures.clay
    if (!wide) {
      floor.material.bumpMap=floor.material.map
      floor.material.bumpScale=.008
    }
  }
  if(!wide && !['plate','box','appeal'].includes(family)) {
    // Fade only the far strip of terrain into the matching outfield plate.
    const geometry=floor.geometry
    const colors=[]
    for(let i=0;i<geometry.attributes.position.count;i++) {
      const z=geometry.attributes.position.getY(i)
      colors.push(1,1,1,1-T.MathUtils.smoothstep(z,behind?1.25:1.65,behind?3.6:3.2))
    }
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,4))
    floor.material.vertexColors=true
    floor.material.transparent=true
    floor.renderOrder=-5
  }
  if (wide) diamond(root,textures.turf)
  else if (['first','tag'].includes(family)) {
    bag(root)
    if(family==='first') chalk(root,-5,.165,4,.165)
  } else if (!grass) {
    plate(root,0,0,family==='home'?Math.PI/4:0)
    if(family==='home') chalk(root,-4,.145,-.16,.145)
    else for (const s of [-1,1]) {
      const x=s*.3048,u=x+s*.9144
      chalk(root,x,-.914,x,.914,.04)
      chalk(root,u,-.914,u,.914,.04)
      chalk(root,x,-.914,u,-.914,.04)
      chalk(root,x,.914,u,.914,.04)
      if(family==='plate') chalk(root,s*.216,0,s*2.5,2.284,.042)
    }
  }
  return {wide,behind}
}
