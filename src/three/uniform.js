import * as T from 'three'

// Uniforms are lofted around anatomical cross sections, in meters. A whole
// moving segment, including its piping and stitching, is one indexed mesh.
const { sin, cos, PI } = Math
const vec = (x,y,z) => new T.Vector3(x,y,z)
const tau = PI*2
const snow = '#e2e3df', dark = '#152138', leather = '#27334a'
const palette = {
  red: { cloth:'#c92330', trim:'#fff3da', accent:'#f33936', shade:'#85132a', skin:'#c88560', name:'COMETS' },
  blue:{ cloth:'#eff2ef', trim:'#184587', accent:'#1558a6', shade:'#122744', skin:'#a96947', name:'STARS' },
}
const colors = new Map()
function tint(name) {
  if (!colors.has(name)) colors.set(name,new T.Color(name))
  return colors.get(name)
}

class Form {
  pos=[]
  rgb=[]
  triangles=[]
  point(p,paint,light=1) {
    const c=tint(paint)
    this.pos.push(p.x,p.y,p.z)
    this.rgb.push(c.r*light,c.g*light,c.b*light)
    return this.pos.length/3-1
  }
  // In a ring, angle zero is the forward-most point. Rings progress
  // upwards. Shared normals round the silhouette across each section.
  surface(rows,count,paint,sample) {
    for (let i=0;i<rows.length;i++) {
      for (let j=0;j<count;j++) {
        const [p,light]=sample(rows[i],j*tau/count,i)
        const idx=this.point(p,paint,light)
        if(i) {
          const next=j===count-1?idx-count+1:idx+1
          this.triangles.push(idx-count,next-count,idx,next-count,next,idx)
        }
      }
    }
  }
  // [height, transverse radius, front-back radius, center z, center x, occlusion]
  loft(rows,paint,count=16) {
    this.surface(rows,count,paint,([y,w,d,z=0,x=0,ao=1],a)=>[vec(x+w*sin(a),y,z+d*cos(a)),ao])
  }
  oval(x,y,z,w,h,d,paint,n=9,steps=6,tilt=0) {
    this.surface(Array.from({length:steps+1},(_,i)=>PI*(i/steps-.5)),n,paint,(b,a)=>{
      const u=w*cos(b)*sin(a), v=h*sin(b)
      return [vec(x+u*cos(tilt)-v*sin(tilt),y+v*cos(tilt)+u*sin(tilt),z+d*cos(b)*cos(a)),
        .78+.22*cos(b)]
    })
  }
  cord(points,r,paint,sides=5) {
    let normal
    this.surface(points,sides,paint,(p,a,i)=>{
      const axis=points[Math.min(i+1,points.length-1)].clone()
        .sub(points[Math.max(0,i-1)]).normalize()
      if(!normal) normal= Math.abs(axis.z)<.86?vec(0,0,1):vec(0,1,0)
      const second=axis.clone().cross(normal).normalize()
      normal=second.clone().cross(axis)
      return [p.clone().addScaledVector(normal,r*cos(a)).addScaledVector(second,r*sin(a))]
    })
  }
  mesh(name,roughness=.82) {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
    g.setIndex(this.triangles)
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness}))
    mesh.castShadow=mesh.receiveShadow=true
    mesh.name=name
    return mesh
  }
}

const range=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const gauss=x=>Math.exp(-x*x)
function section(rows,y) {
  const i=rows.findIndex(row=>row[0]>=y)
  if(i<=0) return rows[i===0?0:rows.length-1]
  const a=rows[i-1], b=rows[i], t=(y-a[0])/(b[0]-a[0])
  return a.map((value,k)=>value+t*(b[k]-value))
}

// A small block athletic alphabet. Each string is a chain of (column,row)
// stitch positions; the same panel projection wraps both digits and words.
const glyphs={
  C:['411000061747'], O:['103041463717060110'], M:['0700234047'], E:['40000747','0333'],
  T:['0040','2027'], S:['4110010213334446371706'], A:['070210304247','0444'],
  R:['07003041433303','2347'],
  0:['103041463717060110'],1:['022027','0747'],2:['01103041424313040747'],
  3:['003041423323','3344463707'],4:['3037','300545'],5:['4000033344463707'],
  6:['40100106173746443303'],7:['00404117'],8:['103041423313020110','133344463717040313'],
  9:['43130201103041463707'],
}

function lettering(form,word,size,project,fill,outline) {
  const width=1.05*size
  for (const [border,color,lift] of [[.27*size,outline,.0020],[0,fill,.0038]]) {
    for (const [i,letter] of Array.from(word).entries()) {
      for (const part of glyphs[letter] || []) {
        const anchor=k=>[(i-(word.length-1)/2)*6.2*size+(Number(part[k])-2)*size,
          (3.5-Number(part[k+1]))*size]
        for(let k=0;k<part.length-2;k+=2) {
          const [x,y]=anchor(k), [u,v]=anchor(k+2)
          const dir=Math.atan2(v-y,u-x), r=width/2+border
          const edge=(a,b,m,n)=>form.point(project(a+r*(m*cos(dir)-n*sin(dir)),
            b+r*(m*sin(dir)+n*cos(dir)),lift),color)
          let lo=edge(x,y,-.82,-1), hi=edge(x,y,-.82,1)
          const n=Math.ceil(Math.hypot(v-y,u-x)/.012)
          for(let step=1;step<=n;step++) {
            const a=x+(u-x)*step/n, b=y+(v-y)*step/n
            const extend=step===n?.82:0
            const nextLo=edge(a,b,extend,-1),nextHi=edge(a,b,extend,1)
            form.triangles.push(lo,nextLo,nextHi,lo,nextHi,hi)
            lo=nextLo
            hi=nextHi
          }
        }
      }
    }
  }
}

export function jersey(team,number) {
  const c=palette[team], f=new Form()
  const rows=[
    [.025,.069,.046,0],[.069,.119,.087,0],[.097,.131,.093,-.002],
    [.135,.127,.092,-.002],[.182,.121,.084,0],[.250,.129,.092,.002],
    [.310,.145,.103,.002],[.364,.153,.106,.003],[.411,.166,.094,0],
    [.437,.16,.076,0],[.451,.117,.065,0],[.461,.067,.056,0],[.464,.042,.037,0],
  ]
  function panel(y,a,extra=0) {
    const [,w,d,z]=section(rows,y)
    // Wrinkles gather over the belt and under the moving arms.
    const side=sin(a), waist=gauss((y-.129)/.063)
    const folds=.007*waist*sin(154*y+2*sin(a*2)+sin(4*a))
      +.004*side*side*sin(a*7+.7*sin(39*y))+.0032*side**4*sin(91*y+3*a)
      +.0015*sin(8*a+13*y)
    const q=folds+extra
    return vec((w+q)*side,y,z+(d+q)*cos(a))
  }
  const levels=range(32,t=>.025+.439*t)
  f.surface(levels,32,c.cloth,(y,a)=>{
    const ao=1-.31*gauss((y-.084)/.021)-.25*gauss((y-.365)/.055)*sin(a)**8
    return [panel(y,a),ao*(.97+.03*cos(7*a+19*y))]
  })
  for(const s of [-1,1]){
    f.cord(range(13,t=>panel(.091+.288*t,s*1.60,.0004)),.0022,c.trim)
  }
  f.cord(range(20,t=>panel(.087+t*.326,.055,.0012)),.0018,c.trim)
  for (const y of [.124,.182,.24,.358,.403]) {
    const p=panel(y,0,.002)
    f.oval(...p.toArray(),.005,.005,.0028,snow,7,4)
  }
  const collar=(width,height,color)=>{
    f.surface([0,1],32,color,(k,a)=>{
      const y=.455-.039*Math.max(0,cos(a))**4+height+k*width
      const p=panel(y,a,.0045)
      return [p]
    })
  }
  collar(.012,-.003,c.trim)
  collar(.004,.007,c.shade)
  // Follow the local curvature so the numbers stay sewn to the jersey.
  const front=(x,y,r)=>panel(.307+y-2.8*x*x,Math.asin(x/.145),r)
  const rear=(x,y,r)=>panel(.287+y,Math.PI+Math.asin(x/.134),r)
  lettering(f,c.name,.0057,front,team==='red'?'#fff2d2':c.trim,team==='red'?c.shade:'#b7c9db')
  lettering(f,String(number??7).slice(0,2),.0137,rear,c.trim,team==='red'?c.shade:'#b7c9db')
  f.loft([[.418,.036,.040,.001,0,.48],[.449,.058,.052,-.003,0,.62],[.479,.050,.048,0,0,.86],[.528,.057,.054,.004,0,.88]],c.skin)
  return f.mesh('Jersey '+number)
}

export function waist(team) {
  const f=new Form()
  f.loft([[-.052,.056,.026,-.017,0,.47],[-.039,.095,.060,-.015,0,.62],
    [-.013,.139,.083,-.011],[.031,.143,.098,-.009],[.060,.133,.101,-.005,0,.76],
    [.083,.127,.094],[.097,.085,.06]],snow,24)
  f.loft([[.047,.132,.103,-.004],[.05,.141,.108,-.004],[.081,.135,.102,-.002],
    [.085,.119,.088]],palette[team].shade,28)
  for(const a of [-2.7,-1.45,-.64,.64,1.45,2.7]) {
    f.cord(range(4,t=>vec((.143-.009*t)*sin(a),.042+t*.044,(.112-.008*t)*cos(a)-.004)),.005,snow,6)
  }
  f.cord([[-.021,.054,.108],[-.021,.076,.108],[.021,.076,.108],[.021,.054,.108],[-.022,.054,.108]].map(p=>vec(...p)),.003,'#d6d1bc')
  f.cord([vec(-.02,.065,.111),vec(.007,.065,.111)],.0026,'#c7cbd2')
  return f.mesh('Belt and breeches')
}

export function thigh(team,side) {
  const c=palette[team], f=new Form()
  const shape=[
    [-.459,.012,.013,.002],[-.446,.045,.047,.003],[-.425,.060,.059,.004],
    [-.394,.068,.068,.004],[-.356,.070,.067,.006],[-.325,.067,.065,.007],
    [-.270,.067,.073,.005],[-.207,.076,.082,.003],[-.120,.081,.093,0],
    [-.060,.084,.098,-.006],[-.012,.084,.095,-.009],[.027,.076,.082,-.010],[.053,.041,.048,-.009]
  ]
  const leg=(y,a,lift=0)=>{
    const [,rx,rz,z]=section(shape,y)
    const drape=.0037*sin(8*a+10*y)+.0046*gauss((y+.344)/.051)*cos(141*y+1.9*sin(3*a))
      +.003*gauss((y+.084)/.048)*sin(101*y+2*sin(4*a))
    return vec((rx+drape+lift)*sin(a),y,z+(rz+drape+lift)*cos(a))
  }
  f.surface(range(26,t=>-.459+.512*t),18,snow,(y,a)=>[leg(y,a),
    .97-.22*gauss((y+.03)/.158)*Math.max(0,-side*sin(a))-.2*gauss((y+.364)/.03)*Math.max(0,-cos(a))])
  for(const [angle,radius,color] of [[0,.005,c.accent],[.116,.0017,c.shade],[-.116,.0017,c.shade]]) {
    f.cord(range(24,t=>leg(-.415+.431*t,side*(PI/2+angle),.001)),radius,color)
  }
  f.cord(range(6,t=>leg(-.068+.009*t,side*(2.02+.85*t),.001)),.0027,'#c6c6bd')
  return f.mesh('Trouser leg')
}

export function shin(team,side) {
  const f=new Form(), c=palette[team]
  const shape=[[-.416,.032,.031,.003],[-.372,.034,.036,-.002],[-.314,.033,.039,-.004],
    [-.252,.039,.044,-.007],[-.175,.052,.057,-.011],[-.137,.056,.061,-.012],
    [-.098,.054,.054,-.004],[-.034,.05,.05,.001],[.015,.048,.046,.003]]
  f.surface(shape,16,c.accent,([y,w,d,z],a)=>[vec(w*sin(a),y,z+d*cos(a)),.93-.18*gauss((y+.123)/.024)])
  for(const [y,height,color] of [[-.157,.013,snow],[-.182,.008,snow],[-.198,.005,c.shade]]) {
    f.surface([y,y+height],16,color,(v,a)=>{
      const [,w,d,z]=section(shape,v)
      return [vec((w+.0007)*sin(a),v,z+(d+.0007)*cos(a))]
    })
  }
  f.loft([[-.125,.055,.058,-.008,0,.66],[-.119,.062,.064,-.007],
    [-.11,.065,.067,-.006],[-.095,.062,.061,-.005,0,.69],
    [-.08,.072,.074,-.005],[-.065,.065,.065,-.004,0,.8],
    [-.039,.070,.068,-.002],[-.004,.063,.066],[.028,.053,.055],[.051,.026,.022]],snow,16)
  f.cord([[-.12,.061],[-.108,.067],[-.095,.064],[-.08,.072],[-.065,.066],[-.04,.069],[-.003,.064]].map(([y,w])=>vec(side*w,y,0)),.004,c.accent)
  return f.mesh('Knee cuff and sock')
}

// A foot is lofted from heel to toe, with a flattened toe box and curved
// medial arch. Ten individual molded studs are the contact surface.
export function boot(team,side) {
  const c=palette[team], f=new Form()
  // heel-to-tip, width, upper height, sole height, inward shift
  const rows=[
    [-.068,.002,-.023,-.052,0],[-.064,.026,.016,-.056,0],
    [-.043,.041,.023,-.056,0],[-.012,.042,.009,-.054,0],
    [.019,.040,.012,-.05,.002],[.045,.039,.011,-.051,.003],
    [.065,.043,.001,-.056,.003],[.09,.048,-.012,-.057,.002],
    [.113,.051,-.019,-.058,.001],[.14,.046,-.022,-.057,.005],
    [.158,.036,-.027,-.054,.008],[.17,.023,-.031,-.05,.011],[.175,.002,-.035,-.047,.012]
  ]
  function surface(row,a,layer=0) {
    const [z,w,top,bottom,offset]=row
    const sole=layer===1
    const b=sole?-.069+.006*gauss((z-.036)/.026)+.013*gauss((z-.177)/.026):bottom-.005
    const h=sole?bottom+.005:top
    return vec((w+(sole?.0008:0))*sin(a)-side*offset,b+(h-b)*(.5-.5*cos(a)),z)
  }
  f.surface(rows,20,leather,(row,a)=>[surface(row,a)])
  f.surface(rows,18,snow,(row,a)=>[surface(row,a,1)])
  for(const s of [-1,1]){
    for(const [shift,r,color] of [[0,.0045,c.accent],[.014,.0017,snow]]) {
      f.cord(range(10,t=>{
        const p=surface(section(rows,-.054+t*.17),s*(1.74-.58*t+2.2*t*t-1.38*t*t*t))
        p.x+=s*.001
        p.z+=shift
        return p
      }),r,color)
    }
    f.cord(range(8,t=>surface(section(rows,.016+t*.081),s*2.53)),.004,dark)
  }
  for(let i=0;i<6;i++) {
    const z=.020+i*.013
    f.cord(range(5,t=>surface(section(rows,z+.005*(i%2?t:1-t)),2.57+1.14*t)),.0028,snow)
  }
  f.cord(range(12,t=>surface(section(rows,.104+.024*sin(PI*t)),1.06+t*4.16)),.0018,'#8193ac')
  f.oval(0,.003,-.009,.038,.012,.04,dark)
  for (const z of [-.043,-.009,.077,.116,.143]) {
    for (const s of [-1,1]) {
      const x=s*(z<0?.023:.029)-.002*side
      f.loft([[-.08,.007,.009,z,x],[-.064,.011,.012,z,x],[-.059,.012,.013,z,x]],dark,7)
      f.loft([[-.080,.0001,.0001,z,x],[-.079,.007,.009,z,x]],'#504338',7)
    }
  }
  return f.mesh('Cleated shoe',.55)
}

export function upperArm(team) {
  const c=palette[team], f=new Form()
  f.loft([[-.305,.008,.006],[-.299,.022,.022],[-.282,.032,.034],
    [-.259,.035,.033],[-.234,.036,.034],[-.203,.042,.044,.003],
    [-.149,.045,.045,.001,0,.73],[-.100,.048,.046,0,0,.7]],c.skin,15)
  const sleeve=[[-.167,.051,.051],[-.158,.056,.055],[-.124,.058,.059],
    [-.096,.056,.06],[-.077,.059,.061],[-.049,.067,.066],[-.013,.068,.069],
    [.006,.059,.060],[.016,.046,.046],[.022,.018,.018],[.024,.001,.001]]
  function panel(y,a,lift=0) {
    const [,w,d]=section(sleeve,y)
    const fold=lift+.0028*sin(a*6+y*24)+.0018*cos(81*y+sin(3*a))
    return vec((w+fold)*sin(a),y,(d+fold)*cos(a))
  }
  f.surface(range(13,t=>-.167+t*.191),16,c.cloth,(y,a)=>[panel(y,a)])
  for(const [y,h] of [[-.163,.009],[-.146,.004]]) {
    f.surface([y,y+h],16,c.trim,(v,a)=>[panel(v,a,.0012)])
  }
  f.cord(range(11,t=>panel(-.14+.16*t,PI,.0003)),.0013,c.trim)
  return f.mesh('Jersey sleeve and upper arm')
}

export function forearm(team) {
  const c=palette[team], f=new Form()
  f.loft([[-.26,.019,.018],[-.236,.027,.022],[-.207,.028,.022],
    [-.164,.029,.023,.001],[-.130,.033,.027,.002],[-.082,.04,.034,.004],
    [-.057,.041,.037,.001],[-.034,.038,.036],[-.003,.033,.032],
    [.014,.026,.027],[.029,.009,.01]],c.skin,16)
  f.loft([[-.23,.029,.025],[-.225,.032,.027],[-.186,.032,.028],[-.18,.029,.026]],c.shade)
  f.loft([[-.219,.033,.028],[-.19,.033,.029]],c.accent)
  f.loft([[-.21,.0335,.0285],[-.204,.0335,.029]],snow)
  return f.mesh('Forearm and terry wristband',.68)
}

export function fist(team,side,batting) {
  const c=palette[team], f=new Form()
  const fingers=batting?snow:c.skin
  f.loft([[-.094,.017,.031],[-.08,.026,.038],[-.057,.028,.04],
    [-.034,.025,.033],[-.012,.025,.026],[.016,.022,.021]],fingers,13)
  // Curled phalanges and an opposing thumb leave the grip on the inside.
  for(let i=0;i<4;i++) {
    const z=.027-i*.018
    const y=-.084+.004*Math.max(0,i-1)
    f.oval(side*.002,y,z,.024,.017,.010,fingers,8,5,side*.45)
    f.oval(-side*.017,y+.009,z,.014,.018,.009,fingers,7,5,side*.2)
  }
  f.oval(-side*.021,-.045,.022,.014,.031,.016,fingers,9,6,-side*.5)
  f.oval(-side*.03,-.061,.013,.011,.019,.015,fingers,9,5,side*.25)
  if(batting) {
    f.loft([[-.018,.028,.029],[.004,.028,.027]],dark,12)
    f.oval(side*.022,-.038,0,.006,.017,.024,c.accent)
    f.cord([vec(side*.029,-.03,-.009),vec(side*.03,-.04,0),vec(side*.027,-.045,.016)],.0026,snow)
  }
  return f.mesh(batting?'Batting glove':'Throwing hand',.68)
}
