// Each row shows the setting for a call. The tactical view that follows
// reconstructs the specific variation, independent of the camera angle.
const rows={
  contact:['struck','blocking','bathinder'],
  rightofway:['lane','umpthrow','obstruct'],
  bases:['early','headfirst','illegal'],
  dugout:['pitchcount','mandatory','gear'],
  dead:['overthrow','wild','umpball'],
  boundary:['detached','fan','timeout'],
  bat:['check','bunt','height'],
  hops:['double','batball','oddcatch'],
  traffic:['shared','passing','abandon'],
  chase:['path','missed','rundown'],
  book:['order','count','dispute'],
  meeting:['conduct','weather','pregame'],
  view:['stance','position','angle'],
  crew:['signals','partner','timing'],
}
const rowsByTopic=new Map(Object.entries(rows).flatMap(([sheet,names])=>
  names.map((name,i)=>[name,{sheet:'ac-'+sheet,cell:i*3,grid:3}])))

const context={
  'timeout-1':'rundown','umpball-1':'umpthrow','headfirst-3':'blocking',
  'weather-3':'gear','weather-2':'position','conduct-2':'fan','position-1':'stance',
  'pregame-3':'gear','angle-2':'obstruct','timing-2':'oddcatch','timing-3':'oddcatch',
  'signals-1':'stance','partner-1':'check','partner-2':'fan','dispute-1':'shared','dispute-2':'overthrow',
}
// A release, swing or umpire signal visible in a photo is evidence. Keep
// the frames that establish the setting, then branch before that action.
const still=(sheet,cell,grid=3)=>({sheet,cell,grid})
const close=(sheet,cell)=>still('ac-'+sheet,cell,2)
const sequences={
  'check-2':[
    close('check',0),close('hold',0),close('check',1),
    close('check',2),close('hold',1),close('check',3),
  ],
  'illegal-2':[
    close('reset',0),close('reset',1),close('reset',2),
    close('hold',2),close('reset',3),close('hold',3),
  ],
  'lane-2':[3,0,1].map(cell=>still('ac-rightofway',cell)),
  'bathinder-1':[still('ac-contact',6),still('ac-contact',7),still('ac-rightofway',4)],
  'signals-2':[1,2,4].map(cell=>still('pitch-tip',cell)),
  'signals-3':[still('pitch-inter',1,2),still('pitch-inter',2,2),still('mid-run-race',2,2)],
}

function photo(play,index) {
  const sequence=sequences[play.id]
  const row=rowsByTopic.get(context[play.id]??play.id.split('-')[0])
  const frame=sequence?.[index]??{...row,cell:row.cell+index}
  const beat=sequence?.length===6?Math.floor(index/2):index
  return {...frame,caption:play.beats[beat]}
}

// Camera and ball tracks belong to each group of three photos. Inserts
// inherit their slice of the track, avoiding a zoom reset at every cut.
export function academyFrames(play) {
  const opening=photo(play,0)
  const start={...opening,at:0,zoom:[1,1.045]}
  const board={...opening,at:.48,caption:play.topic,board:play.id,zoom:[1,1],beats:play.beats}
  if(play.id==='check-2'){
    start.zoom=[1,1.02]
    start.ball=[[0,807,315,13],[1,553,370,13]]
    return [start,{...photo(play,3),at:.24,zoom:[1.02,1.04],
      ball:[[0,553,370,13],[.8,350,425,13],[1,350,425,13]],
      rings:[[420,173,55],[350,425,41,.8]]},board]
  }
  if(play.id==='illegal-2'){
    start.zoom=[1,1]
    return [start,{...photo(play,3),at:.24,zoom:[1,1],
      rings:[[350,211,54,.7],[386,462,64,.7]]},board]
  }
  if(play.id==='signals-2'){
    start.ball=[[0,362,211,15],[.48,397,246,11],[.56,397,246,11],
      [.88,478,285,11],[1,478,285,11]]
  }
  return [start,board]
}
export function academyPair(play,index){
  return [photo(play,index*3+1),photo(play,index*3+2)]
}
