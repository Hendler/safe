// Use the same swing up to impact. The exit direction selects the next
// view. Don't show the bat moving past the ball until the impact hold ends.
const frame=(sheet,cell,split)=>({sheet:'mid-'+sheet,cell,split})
export function midBatting(id,index) {
  const [topic,variant]=id.split('-')
  if(topic==='box') return [
    frame('load',1,.26),
    variant==='1'?frame('load',2,.62):frame('box',variant==='2'?3:2,.62),
  ]
  if(!['fair','plate','fly'].includes(topic)) return
  if(index===0) return [frame('stride',0),frame('stride',1)]
  if(index===1) return [frame('stride',2),frame('stride',3)]
  if(index===2) return [frame('bat',0,.56),frame('bat',topic==='fly'?1:2,.78)]
  if(topic==='fly') return [frame('pop',0,.48),frame('pop',2,.74)]
  if(topic==='plate') return [frame('clay',3,.54),frame('dust',3,.75)]
  const bag=variant==='3'
  return [frame('clay',bag?2:1,bag?.19:.32),frame('dust',bag?2:1,bag?.49:.68)]
}
