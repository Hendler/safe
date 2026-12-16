// Two additional poses per cut. The original shot clock carries the ball
// through the new photographs so a nearer pose can't accelerate the pitch.
function still(sheet, cell, details = {}) {
  const grid = ['zone', 'finish', 'receive', 'reach', 'transfer'].includes(sheet) ? 2 : 3
  return {sheet: 'mid-pitch-' + sheet, grid, cell, ...details}
}

function pair(sheet, a, b, details = {}) {
  return [still(sheet, a, details), still(sheet, b, details)]
}

function drop(n, index) {
  if (index === 0) return pair('receive', 0, 1)
  if (n === 3) return pair('receive', 2, 3)
  if (index === 1) return pair('transfer', 0, 1, {rings: [[408, 275, 46]]})
  // The ball emerges in the throwing hand before falling from it.
  return [
    still('transfer', 2, {rings: [[380, 264, 34]], ball: [[0, 383, 267, 11], [1, 374, 256, 11]]}),
    still('transfer', 3, {rings: [[369, 249, 32]], ball: [[0, 374, 256, 11], [1, 364, 249, 11]]}),
  ]
}

function tip(n, index) {
  if (n === 3) return [still('third', 6, {split: .42}), still('third', 7, {split: .86, crop: [25, 35, 708, 472]})]
  if (index === 0) return [still('tip', 0, {split: .4}), still('tip', 1, {split: .86})]
  if (index === 1) return [still('tip', 2, {crop: [0, 0, 768, 512]}), still('tip', 3, {crop: [45, 0, 696, 464]})]
  // Hold the bat against the ball for the entire contact dwell. The bat
  // sweeps away only when the ball is heading for the catcher's mitt.
  if (index === 2) return [
    still('tip', 4, {split: .735, rings: []}),
    still('tip', 5, {split: .87, rings: []}),
  ]
  return pair('finish', 2, 3, {crop: [12, 0, 708, 472]})
}

function third(index) {
  if (index === 0) return [still('third', 0, {split: .4}), still('third', 1, {split: .79, crop: [28, 40, 708, 472]})]
  if (index === 1) return pair('third', 2, 3)
  return [
    still('tip', 6, {split: .48}),
    still('tip', 7, {split: .74}),
  ]
}

function interference(index) {
  if (index === 0) return pair('inter', 0, 1)
  if (index === 1) return [
    still('reach', 2, {split: .5, rings: []}),
    still('reach', 3, {split: .76, rings: [], crop: [35, 54, 681, 454]}),
  ]
  return [
    still('inter', 6, {split: .68, rings: []}),
    still('inter', 7, {split: .84, rings: []}),
  ]
}

export function midPitches(id, index) {
  const [topic, variant] = id.split('-')
  const n = Number(variant)
  switch (topic) {
    case 'zone': return n === 3 ? pair('zone', 2, 3) : pair('zone', 0, 1)
    case 'hit': return [pair('hit', 0, 1), pair('hit', 3, 4), pair('hit', 6, 7)][n - 1]
    case 'drop': return drop(n, index)
    case 'tip': return tip(n, index)
    case 'third': return third(index)
    case 'interference': return interference(index)
  }
}
