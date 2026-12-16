import { environment, playTime, scene, camera, situation, svgAttrs } from './scene.js'

// A standalone SVG for lesson pages and slide decks. Cache the scenery and
// uniforms once. Each frame references those same assets, without scripts,
// external fonts, a server, or a copy of the quiz state.
export function teachingClip(play) {
  const {id,title,cue,choices,answer,explanation,rule}=play
  const {runners,outs}=situation(id)
  const samples=96, total=144
  const frames=[]
  for(let i=0;i<=samples;i++){
    const t=playTime(id,i/samples)
    const view=camera(id,t)
    const pose=scene(id,t,true)
    const footer=t<(id.startsWith('first')?.65:id==='tag-3'?.8:.58) ?
      `${outs} out${outs===2?'s':''} · ${['Bases empty','Runner on first','First and second','Bases loaded'][runners]}` :
      `${choices[answer]} · ${cue}`
    frames.push(`<g visibility="${i===samples?'visible':'hidden'}" class="frame ${i===samples?'last':''}" style="animation-delay:${i/24}s">
      <svg width="960" height="640" viewBox="${view}"><use xlink:href="#setting"/>${pose}</svg>
      <text x="926" y="690" fill="#ffe586" text-anchor="end">${footer}</text>
    </g>`)
  }
  return `<svg ${svgAttrs} width="960" height="720" viewBox="0 0 960 720" font-family="sans-serif" font-weight="bold" font-size="25">
    <title>${title}</title><desc>${explanation} ${rule}.</desc>
    <style>
      .frame { visibility:hidden }
      .last { visibility:visible }
      @media (prefers-reduced-motion: no-preference) {
        .frame { visibility:hidden; animation:show 6s step-end infinite }
        .last { animation-name:hold }
        @keyframes show { 0% { visibility:visible } ${100/total}%,100% { visibility:hidden } }
        @keyframes hold { 0% { visibility:visible } ${100*(total-samples)/total}%,100% { visibility:hidden } }
      }
    </style>
    <defs><g id="setting">${environment(id)}</g></defs>
    <rect width="960" height="720" fill="#101e35"/>
    <text fill="white" x="34" y="690">${title}</text>
    ${frames.join('').replace(/(\d+\.\d{3})\d+/g,'$1')}
  </svg>`
}

export function downloadClip(play) {
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([teachingClip(play)],{type:'image/svg+xml'}))
  link.download='safe-'+play.id+'.svg'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
