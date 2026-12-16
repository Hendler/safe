// Preserve every original cut. Inherited tracks keep the original shot's
// clock across both added photographs. An angle change may instead provide
// its own track in the new photo's coordinates and local time.
export function expand(id,originals,between) {
  return originals.flatMap((shot,index)=>{
    const next=originals[index+1]
    if(!next) return [{...shot,source:index,step:0}]
    const pair=between(id,index,shot,next)
    if(pair?.length!==2) throw Error('Expected two photographs for '+id+' at '+index)
    const cuts=[0,pair[0].split??1/3,pair[1].split??2/3,1]
    return [{},...pair].map((frame,step)=>{
      const start=cuts[step], end=cuts[step+1]
      if(!(end>start)) throw Error('Invalid cuts for '+id+' at '+index)
      const span=[start,end]
      return {
        ...shot,...frame,
        source:index,step,
        grid:step?frame.grid??2:shot.grid??2,
        at:shot.at+(next.at-shot.at)*start,
        motion:'ball' in frame?undefined:shot.motion,
        ballSpan:'ball' in frame?undefined:span,
        ringSpan:'rings' in frame?undefined:span,
        zoomSpan:'zoom' in frame?undefined:span,
      }
    })
  })
}

export const trackTime=(span,t)=>span?span[0]+(span[1]-span[0])*t:t
