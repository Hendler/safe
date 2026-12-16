import * as T from 'three'

const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const diff=(a,b)=>v().subVectors(a,b)
// In local hand space +Z points up the handle, toward the thumb. The
// offset from the grip centre to the wrist is fixed by the palm profile.
const relaxedWrist=v(-.023,.058,-.012)
const batWrist=v(-.023,.058,-.032)
const ballWrist=v(-.044,.066,-.009)

export function handWrist(shoulder,guide,side,target,grip,axis) {
  if(!grip) return target
  const offset=diff(target,grip)
  if(!axis) return offset.setLength(ballWrist.length()).add(grip)
  // Estimate where the elbow will settle and rotate the grip around
  // the handle to meet it, keeping both hands at their own stations.
  const reach=diff(target,shoulder)
  const d=Math.max(.001,reach.length())
  const along=T.MathUtils.clamp((d*d+.27**2-.24**2)/(2*d),0,.27)
  const elbow=diff(guide,shoulder).projectOnPlane(reach)
    .setLength(Math.sqrt(Math.max(0,.27**2-along**2)))
    .addScaledVector(reach,along/d).add(shoulder)
  const radial=elbow.sub(grip).addScaledVector(offset,4)
    .addScaledVector(diff(guide,grip),.35).projectOnPlane(axis)
  radial.addScaledVector(radial.clone().cross(axis),.2*side)
  if(radial.lengthSq()<1e-7) radial.copy(offset).projectOnPlane(axis)
  if(radial.lengthSq()<1e-7) radial.set(side,1,0).projectOnPlane(axis)
  return radial.setLength(Math.hypot(batWrist.x,batWrist.y)).addScaledVector(axis,batWrist.z).add(grip)
}

// Bias the elbow pole toward the line from the knuckles to the wrist.
// Maintaining some of the authored pole keeps the elbow on its own side
// as the wrists roll over the handle during the follow-through.
export function handGuide(guide,shoulder,wrist,side,grip,axis) {
  if(!axis||!grip) return guide
  const line=diff(wrist,shoulder)
  const radial=diff(wrist,grip).projectOnPlane(axis).normalize()
  const rear=radial.clone().cross(axis).multiplyScalar(-side*.4)
    .add(radial).normalize().addScaledVector(axis,-.38)
  const requested=diff(guide,shoulder).projectOnPlane(line).normalize()
  return requested.addScaledVector(rear.projectOnPlane(line),.6).add(shoulder)
}

// Build a single indexed surface for each pose. Dimensions below are mm.
// Right and left share a pattern mirrored about the plane of the palm.
function form(team,side,batting,held) {
  const bat=batting&&held, ball=!batting&&held
  const origin=ball?ballWrist:bat?batWrist:relaxedWrist
  const skin=team==='red'?0xc88560:0xa96947
  const main=new T.Color(batting?0xe9e8e2:skin)
  const dark=new T.Color(0x1a263c)
  const accent=new T.Color(team==='red'?0xcd1b26:0x1b509a)
  const mesh=[],colors=[],index=[]
  const ring=(rows,n,point,paint)=>{
    for(let i=0;i<rows.length;i++){
      for(let j=0;j<n;j++) {
        const angle=j*2*Math.PI/n
        const [p,shade=1]=point(rows[i],Math.sin(angle),Math.cos(angle),i)
        const k=mesh.length/3
        // The handle crosses the palm on a diagonal, from the heel of
        // the hand to the first knuckle of the index finger.
        if(bat) p.z-=Math.max(0,p.y+4)*20/62
        if(ball && p.lengthSq()<37**2) p.setLength(37)
        mesh.push(-side*(.001*p.x-origin.x),.001*p.y-origin.y,.001*p.z-origin.z)
        colors.push(paint.r*shade,paint.g*shade,paint.b*shade)
        if(!i) continue
        const next=(j===n-1)?k+1-n:k+1
        if(side===-1) index.push(k-n,next-n,k,next-n,next,k)
        else index.push(k-n,k,next-n,next-n,k,next)
      }
    }
  }
  function palm(rows,paint=main){
    ring(rows,18,([y,x,z,rx,rz,occlusion=1],s,c)=>
      [v(x+rx*s,y,z+rz*c),occlusion*(1-.13*c*c)],paint)
  }

  // Follow the phalanges continuously across the knuckles, narrowing at
  // the creases. Each finger's cross section travels along the bend.
  function digit(knots,paint=main,steps=10) {
    const points=knots.map(([x,y,z])=>v(x,y,z))
    let width=v(0,0,1)
    const segments=knots.map(([, , ,r,shade=1],i)=>{
      const dir=diff(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)]).normalize()
      width=width.clone().projectOnPlane(dir).normalize()
      return {p:points[i],width,depth:dir.cross(width),r,shade}
    })
    ring(segments,steps,({p,width,depth,r,shade},s,c)=>
      [p.clone().addScaledVector(width,c*r).addScaledVector(depth,s*r*.94),shade*(1-.18*c*c)], paint)
  }

  if(ball) {
    palm([[-18,-46,-4,1,15],[-12,-44,-5,9,28],[-6,-45,-7,11,35],
      [5,-49,-7,13,37],[19,-49,-9,13,35],[34,-46,-9,15,33],
      [47,-44,-10,16,30],[62,-44,-9,20,26],[75,-44,-9,20,24],[83,-44,-9,13,20]])
  } else {
    palm([[-24,-24,-1,1,14],[-21,-25,-1,8,25],[-17,-25,-1,12,33],
      [-11,-26,-1,14,36],[2,-28,-2,14,37],[15,-27,-4,14,36],
      [27,-24,-7,16,33],[41,-23,-10,17,29],[52,-23,-11,19,25],
      [64,-23,-12,20,24],[76,-23,-12,16,22]])
  }

  for(let i=0;i<4;i++) {
    const z=26-i*17.5
    const r=[9.1,9.4,9,8][i]
    const inset=[.6,1.2,.5,-.9][i]
    if(bat) {
      digit([[-28,-9,z,10],[-24,-16,z,10.3],[-18,-19,z,r],
        [-7,-22,z,r*.95,.87],[0,-23,z,r],[10,-21,z,r],[16,-16,z,r*.92,.87],
        [20,-10,z,r*.94],[22,-2,z,r*.89],[21,5+inset,z,r*.87,.79],
        [16,12+inset,z,r*.8],[10,17+inset,z,r*.7],[6,18+inset,z,r*.4],[5,18+inset,z,.2]])
    } else if(ball) {
      // Index and middle follow the cover. The ring and pinky curl on
      // the outside, with the thumb bracing the opposite hemisphere.
      const across=[15,-4,-22,-38][i]
      const d=Math.sqrt((37+r)**2-across**2)
      const phi=[1.51,1.68,1.62,1.89][i]
      const path=[[-48,8,z-7,r*1.1],[i===1?-46:-44,-4,z-7,r*1.08]]
      for(let j=0;j<=10;j++){
        const a=.26+(phi-.26)*j/10
        const length=d+[-.5,.2,1,.3][i]
        path.push([-length*Math.cos(a),-length*Math.sin(a),across,
          r*(j===10?.04:j===9?.6:1-j*.022),j===3||j===6?.86:1])
      }
      digit(path)
    } else {
      // A running hand has relaxed flexion. The little finger folds
      // further into the palm, leaving space under the opposing thumb.
      const u=i*2
      digit([[-26,-9,z,10],[-25,-17,z,10.5],[-21,-26,z,r],
        [-14,-35+u,z,r*.92,.85],[-7,-40+u,z,r],[2,-42+u,z,r*.9],
        [12,-40+u,z,r*.83,.83],[17,-35+u,z,r*.86],[19,-29+u,z,r*.78],
        [18,-22+u,z,r*.73],[16,-18+u,z,r*.52],[14,-16+u,z,.3]])
    }
  }
  if(ball) {
    digit([[-46,37,3,14],[-41,31,13,16],[-34,27,22,14],
      [-23,27,34,12],[-12,24,40,11],[0,23,42,10,.87],[10,21,41,10],
      [18,16,41,8],[21,14,41,5],[23,13,41,.3]])
  } else {
    const extend=bat?0:3
    digit([[-24,39,6,12],[-19,32,13,15],[-10,28,21,14],
      [3,25,25,12],[14,23,24,11],[23+extend,18,21,10,.87],
      [28+extend,13,16,10],[31+extend,8,10,9.4],[32+extend,4,5,7.5],
      [32+extend,1,2,5],[32+extend,0,1,.3]])
  }
  if(batting) {
    // Elastic cuff, contrasting pull tab and reinforcement on the back.
    palm([[40,-23,-11,19,27],[44,-23,-11,24,29],[53,-23,-12,27,29],
      [60,-23,-12,28,28],[68,-23,-12,27,27],[76,-23,-12,24,24],
      [82,-23,-12,16,15],[84,-23,-12,1,1]],dark)
    palm([[48,-23,-12,26,30],[51,-23,-12,27,30]],accent)
    for(const z of [-20,-3,14]){
      digit([[-39,-8,z,1.6],[-41,1,z,2.7],[-40,11,z-1,2.3],
        [-39,20,z-3,2.5],[-38,25,z-4,1]],dark,6)
    }
    digit([[-38,22,5,3],[-40,25,2,4],[-40,30,-4,4],
      [-40,30,-16,4],[-39,30,-24,2]],accent,8)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(mesh,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

export function hand(team,side,batting) {
  const object=new T.Group()
  object.name=batting?'Batting glove':'Throwing hand'
  object.userData.side=side
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.67})
  for(const held of [false,true]) {
    const part=new T.Mesh(form(team,side,batting,held),material)
    part.castShadow=part.receiveShadow=true
    part.visible=!held
    object.add(part)
  }
  return object
}

function handleFrame(wrist,grip,axis,side) {
  const radial=diff(wrist,grip).projectOnPlane(axis).normalize()
  const x=radial.clone().cross(axis)
  const angle=Math.atan2(-side*batWrist.x,batWrist.y)
  return new T.Matrix4().makeBasis(x,radial,axis).multiply(new T.Matrix4().makeRotationZ(angle))
}

export function poseHand(object,wrist,elbow,lateral,grip,axis,release) {
  const side=object.userData.side
  object.children[0].visible=!grip
  object.children[1].visible=!!grip
  object.position.copy(wrist)
  if(grip && axis) {
    object.quaternion.setFromRotationMatrix(handleFrame(wrist,grip,axis,side))
    return
  }
  const y=diff(elbow,wrist).normalize()
  const x=lateral.clone().projectOnPlane(y)
  if(x.lengthSq()<1e-6) x.set(0,1,0).projectOnPlane(y)
  x.normalize()
  object.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))
  if(release?.axis&&release.weight>0) {
    const i=side===-1?0:1
    const initial=handleFrame(v(...release.wrists[i]),v(...release.grip[i]),v(...release.axis),side)
    // The grip passes half a turn of pronation as the player opens
    // the hand. Interpolate swing and pronation separately so the roll
    // cannot reverse when a shortest-arc interpolation crosses 180°.
    const q=new T.Quaternion().setFromRotationMatrix(initial)
    q.multiply(new T.Quaternion().setFromAxisAngle(v(1,0,0),-Math.atan(.38)))
    const swing=new T.Quaternion().setFromUnitVectors(v(0,1,0).applyQuaternion(q),y)
    const turn=swing.clone().multiply(q).invert().multiply(object.quaternion)
    const roll=-T.MathUtils.euclideanModulo(-2*Math.atan2(turn.y,turn.w),2*Math.PI)
    const f=1-release.weight
    object.quaternion.identity().slerp(swing,f).multiply(q)
      .multiply(new T.Quaternion().setFromAxisAngle(v(0,1,0),roll*f))
  }
  if(grip||release?.ball) {
    const direction=v(-side*ballWrist.x,ballWrist.y,ballWrist.z).normalize().applyQuaternion(object.quaternion)
    const target=grip?diff(wrist,grip):v(...release.ball)
    const align=new T.Quaternion().setFromUnitVectors(direction,target.normalize())
    object.quaternion.premultiply(grip?align:new T.Quaternion().slerp(align,release.weight))
  }
}
