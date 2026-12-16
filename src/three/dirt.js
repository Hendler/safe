import * as T from 'three'
import {G,clamp} from './physics.js'

// The sun supplies the cast shadow. The small patch of occlusion underneath
// shoes and under a sliding hip otherwise disappears on a sunlit field.
export function grounding(actor){
  const geometry=new T.CircleGeometry(1,18)
  const colors=new Float32Array(geometry.attributes.position.count*4)
  colors.set([.035,.017,.01,1])
  geometry.setAttribute('color',new T.BufferAttribute(colors,4))
  const shoes=actor.root.children.filter(m=>m.name==='Cleated shoe')
  const patches=[...shoes,actor.root.children[1]].map((joint,i)=>{
    const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({
      transparent:true,vertexColors:true,depthWrite:false,toneMapped:false,
    }))
    mesh.rotation.order='YXZ'
    mesh.rotation.x=-Math.PI/2
    mesh.renderOrder=1
    actor.root.add(mesh)
    return p=>{
      const hip=i===2
      const h=joint.position.y
      const weight=hip?clamp(1-h/.63):clamp(1.24-h/.385)
      mesh.visible=weight>0
      if(!mesh.visible)return
      const a=hip?p.yaw??0:p.footYaw?.[i]??p.yaw??0
      mesh.rotation.y=a
      const off=hip?0:.054
      mesh.position.set(joint.position.x+off*Math.sin(a),.003,joint.position.z+off*Math.cos(a))
      mesh.scale.set(hip?.34:.09+.13*h,hip?.56:.196+.11*h,1)
      mesh.material.opacity=weight*(hip?.68:.61)
    }
  })
  const pose=actor.pose
  actor.pose=p=>{
    pose(p)
    for(const update of patches)update(p)
  }
}

// Each particle has a fixed launch point/time. Scrubbing backwards and
// replaying the same slide gives exactly the same grains in the air.
export function dirtSpray(ctx,sampleHip){
  const count=94
  const material=new T.MeshBasicMaterial({color:0xdfa060,transparent:true,opacity:.67,depthWrite:false})
  const grains=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),material,count)
  grains.frustumCulled=false
  grains.renderOrder=3
  ctx.root.add(grains)
  let seed=897
  function next(){seed=seed*16807%2147483647; return seed/2147483647}
  const launches=Array.from({length:count},(_,i)=>{
    const start=.08+.746*next()
    const point=sampleHip(start)
    return {start,x:point[0]+.16*next(),z:.02+.21*next(),vx:-.07-.58*next(),
      vy:.46+1.17*next(),vz:(next()-.35)*1.07,r:.0015+next()**3*.007}
  })
  const xf=new T.Matrix4()
  return t=>{
    let index=0
    for(const q of launches){
      const elapsed=(t-q.start)*.676
      if(elapsed<0) continue
      const y=.024+elapsed*(q.vy-.5*G*elapsed)
      if(y<=.002) continue
      const r=q.r*clamp(y*60)
      xf.makeScale(r,r*.83,r*.71)
      xf.setPosition(q.x+elapsed*q.vx,y,q.z+elapsed*q.vz)
      grains.setMatrixAt(index++,xf)
    }
    grains.count=index
    grains.instanceMatrix.needsUpdate=true
  }
}
