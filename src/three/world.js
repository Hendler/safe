import * as T from 'three'
import { park, baseball, baseballBat } from './park.js'
import { grounding } from './dirt.js'
import { athlete } from './athlete.js'
import { sidelines } from './sidelines.js'
import { pitches } from './pitches.js'
import { diamond } from './diamond.js'
import { overhead } from './overhead.js'

// A single scene is retained between the question and its replay. Geometry
// stays resident while the playhead moves. Annotations draw over the action.
export function world(id,textures={}) {
  const root=new T.Scene(), camera=new T.PerspectiveCamera(22,1.5,.05,130)
  const {wide,behind}=park(root,id,textures)
  // Avoid spending the depth buffer on the empty space in front of
  // elevated cameras. The closest field detail is metres away.
  if (wide) camera.near=.55
  const sky=behind?textures.backstop:textures.field
  root.background=sky??new T.Color(0xc5dcef)
  const sun=new T.DirectionalLight(0xffedd5,3.05)
  sun.position.set(-4,6,-2)
  sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  const size=wide?23:2.8
  if(wide){
    sun.target.position.z=-13
    sun.position.set(-16,29,-25)
    root.add(sun.target)
  }
  Object.assign(sun.shadow.camera,{left:-size,right:size,bottom:-size,top:size,near:.1,far:wide?67:16})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=wide?.025:.004
  sun.shadow.bias=-.00024
  sun.shadow.radius=2
  const bounce=new T.DirectionalLight(0xffefe3,1.3)
  bounce.position.set(2,3,5)
  root.add(sun,bounce,new T.HemisphereLight(0xf4f7ff,0xc6a180,1.67))
  const ball=baseball(),bat=baseballBat()
  root.add(ball,bat)
  const rings=[],lines=[]
  let nRings,nLines
  function view(eye,target,fov) {
    camera.position.fromArray(eye)
    camera.lookAt(...target)
    camera.fov=fov
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    if (sky && !wide){
      // Crop the photographic horizon with the lens instead of stretching it.
      const zoom=Math.min(.85, .61+fov/120)
      const horizon=T.MathUtils.clamp(.52-(eye[1]-target[1])/eye[2]/(2*Math.tan(fov*Math.PI/360)),.35,.62)
      sky.repeat.set(zoom,zoom)
      sky.offset.set((1-zoom)*.5,Math.max(0,.36-(1-horizon-.08)*zoom))
    }
  }
  function player(...args) {
    const actor=athlete(...args)
    actor.root.traverse(m=>{if(m.isMesh) m.castShadow=m.receiveShadow=true})
    if (!wide) grounding(actor)
    root.add(actor.root)
    return actor
  }
  function mark(geo,color) {
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({
      color,depthTest:false,depthWrite:false,transparent:true,opacity:.95,side:T.DoubleSide,
    }))
    root.add(mesh)
    mesh.renderOrder=20
    return mesh
  }
  function ring(point,r) {
    let group=rings[nRings++]
    if(!group){
      group=new T.Group()
      const edge=mark(new T.RingGeometry(.79,1.06,56),0x442817)
      const inner=mark(new T.RingGeometry(.85,1,56),0xffed63)
      inner.renderOrder=21
      group.add(edge,inner)
      rings.push(group)
      root.add(group)
    }
    group.visible=true
    group.position.fromArray(point)
    group.scale.setScalar(r)
  }
  const axis=new T.Vector3(0,1,0), direction=new T.Vector3()
  function line(points,color=0xffda55,width=.008){
    for(let i=1;i<points.length;i++) {
      const p=points[i-1],q=points[i]
      const m=lines[nLines]??=mark(new T.CylinderGeometry(1,1,1,6),color)
      nLines++
      direction.set(q[0]-p[0],q[1]-p[1],q[2]-p[2])
      m.position.fromArray(p).addScaledVector(direction,.5)
      m.scale.set(width/2,direction.length(),width/2)
      m.quaternion.setFromUnitVectors(axis,direction.normalize())
      m.material.color.set(color)
      m.visible=true
    }
  }
  let caption=''
  const ctx={root,player,ball,bat,view,ring,line,caption:text=>{caption=text}}
  const update=(behind?pitches:wide?diamond:/^(plate|box|appeal)-/.test(id)?overhead:sidelines)(ctx,id)
  function frame(t,explained) {
    for (const items of [rings,lines]) for(const m of items) m.visible=false
    nRings=nLines=0
    bat.visible=false
    ball.visible=true
    ball.rotation.set(t*22,t*11,t*4)
    caption=''
    update(t,explained)
    if (t>.76 && id==='interference-2') caption='Double · Runner reaches third'
    if (t>.76 && id==='interference-3') caption='Fly out · Runner scores'
    for (const r of rings) r.quaternion.copy(camera.quaternion)
    root.updateMatrixWorld()
    return caption
  }
  function dispose(){
    const resources=new Set()
    root.traverse(node=>{
      if(node.isInstancedMesh) resources.add(node)
      if(node.geometry) resources.add(node.geometry)
      if(node.material) {
        for(const m of [node.material].flat()){
          resources.add(m)
          if(m.map && !Object.values(textures).includes(m.map)) resources.add(m.map)
        }
      }
      if(node.shadow) resources.add(node.shadow)
    })
    for(const res of resources) res.dispose()
    root.clear()
  }
  return {id,root,camera,frame,dispose}
}
