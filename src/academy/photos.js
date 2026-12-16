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
  'weather-3':'gear','weather-2':'position','conduct-2':'fan','signals-3':'bathinder',
  'pregame-3':'gear','angle-2':'obstruct','timing-2':'oddcatch','timing-3':'oddcatch',
  'partner-1':'check','partner-2':'fan','dispute-1':'shared','dispute-2':'overthrow',
}
function photo(play,column) {
  const row=rowsByTopic.get(context[play.id]??play.id.split('-')[0])
  return {...row,cell:row.cell+column,caption:play.beats[column],zoom:[1,1.06]}
}

export function academyFrames(play) {
  return [
    {...photo(play,0),at:0},
    {sheet:photo(play,0).sheet,grid:3,cell:(photo(play,0).cell+3)%9,at:.48,caption:play.topic,board:play.id,
      zoom:[1,1],beats:play.beats},
  ]
}
export function academyPair(play){
  return [photo(play,1),photo(play,2)]
}
