// Keep the base and receiving glove registered as the runner strides.
// An insert at another camera angle has its own ball and teaching marks.
const pose=(sheet,cell,details)=>({sheet:'mid-run-'+sheet,cell,...details})
const cut=(sheet,cell,caption,details)=>pose(sheet,cell,{
  caption,zoom:[1,1],ball:null,rings:[],...details,
})

// The ball disappears between the hands after the scoop, then becomes
// visible again in the throwing hand. Delay these cuts until glove contact.
const gather=()=>cut('throw',0,'Transfer',{split:.81})
const cock=(split)=>cut('throw',1,'Throwing hand',{
  split, ball:[[0,242,54,12],[1,242,54,12]],
})

function firstOrSecond(id,shot,next) {
  if(shot.sheet==='infield') {
    if(shot.cell===0) return [gather(),next.cell===2
      ? cut('race',1,'Runner from first',{split:.91})
      : cock(.905)]
    if(shot.cell===2) return [cut('race',0,'Runner from first'),cock(.66)]
    return [pose('throw',2,{split:.47}),pose('throw',3,{split:.76})]
  }
  if(shot.sheet==='first' && shot.cell===0) return [pose('first',0),pose('stretch',0)]
  // The same airborne cleat appears at the catch on the out and one
  // pose earlier on the safe play, just before it lands on first.
  if(id==='first-1') return [{sheet:'first',cell:1},pose('stretch',1)]
  if(id==='first-2') return [pose('stretch',1),pose('first',3)]
  if(id==='first-3') return [pose('stretch',2),pose('stretch',3)]
  if(shot.cell===3) return [
    cut('plant',2,'Transfer at first',{split:.62,rings:[[462,431,51]]}),
    // The ball is already visible in the photograph.
    cut('plant',3,'Turn toward second',{split:.82}),
  ]
  return [pose('force',1),pose('force',id==='force-3'?3:2)]
}

function retouch(id,shot,next) {
  if(shot.sheet==='bases') {
    if(next.sheet==='bases' && next.cell===1) return [
      pose('lead',1),
      pose('lead',2,{rings:[[198,400,42]]}),
    ]
    if(next.sheet==='catch') {
      if(shot.cell===0) return [pose('lead',0),pose('lead',1)]
      return [
        cut('race',0,'Break for home'),
        cut('bobble',0,'Tracking the fly'),
      ]
    }
    if(next.sheet==='control') {
      // The runner has already left. Show the descent after the bobble
      // and the second catch immediately before the glove closes.
      return [
        cut('bobble',2,'Tracking the ball',{split:.46,
          ball:[[0,422,11,12],[.5,424,14,12],[1,427,26,12]]}),
        cut('bobble',3,'At the glove',{split:.73,
          ball:[[0,427,26,12],[.4,430,40,12],[.8,434,60,12],[1,436,67,12]],
          rings:[[436,67,37,.8]]}),
      ]
    }
  }
  if(shot.sheet==='catch') {
    if(id==='retouch-2') return [
      // First touch is at .40. The ball pops up and the runner pushes
      // off before the outfielder finally secures it.
      cut('bobble',1,'Bobble',{split:.44,
        ball:[[0,451,54,12],[.4,440,30,12],[.75,431,17,12],[1,425,12,12]],
        rings:[[440,34,29]]}),
      cut('lead',2,'At third',{split:.74,rings:[[198,400,42]]}),
    ]
    return [
      {sheet:'mid-defense-fly',cell:2,split:.49,ball:null,rings:[[394,73,41]]},
      {sheet:'mid-defense-fly',cell:3,split:.74,ball:null,rings:[[380,82,42]]},
    ]
  }
  if(next.cell===0) return [
    cut('return',0,'Reversing course',{split:.46}),
    cut('return',1,'Returning to third',{split:.73}),
  ]
  return [
    cut('return',2,'Covering third',{split:.52}),
    cut('return',3,'Covering third',{split:.76}),
  ]
}

function timing(shot,next) {
  if(shot.sheet==='bases' && shot.cell===1) return [cut('race',0,'Break for home'),cut('race',1,'Break for home')]
  // At second the defense catches the throw at .8. Preserve that event
  // on screen before changing angles to home or starting the tag.
  const receive=shot.sheet==='tag' && shot.cell===0
  const [a,b]=receive?[.805,.90]:[.45,.72]
  if(next.sheet==='bases') return [
    cut('race',2,'Approaching home',{split:a}),
    cut('race',3,'Approaching home',{split:b}),
  ]
  if(next.sheet==='tag') return [
    {sheet:'mid-defense-slide',cell:0,caption:'At second',split:a,zoom:[1,1],ball:null,rings:[[387,234,46]]},
    {sheet:'mid-defense-slide',cell:1,caption:'At second',split:b,zoom:[1,1],ball:null,rings:[[369,292,46]]},
  ]
  return [cut('force',1,'At second',{split:a}),cut('force',2,'At second',{split:b})]
}

export function midRuns(id,index,shot,next) {
  switch(id.split('-')[0]) {
    case 'first':
    case 'force': return firstOrSecond(id,shot,next)
    case 'retouch': return retouch(id,shot,next)
    case 'time': return timing(shot,next)
  }
}
