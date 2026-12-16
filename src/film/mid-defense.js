// The throw reaches the mitt halfway through the original approach shot.
// Subsequent photos either enclose the ball or already show it in the hand.
// Leave the incoming flight visible through the catch, then hide its sprite.
function still(sheet, cell, split, rings, extra) {
  return { sheet: 'mid-defense-' + sheet, cell, split, rings, ...extra }
}

function second(n, index) {
  if (index === 0) {
    const start = n === 1 ? 0 : 2
    return [
      still('slide', start, .56, [[390, 234, 45]], {ball: null}),
      still('slide', start + 1, .78, n === 1 ? [[369, 293, 44]] : [[384, 236, 44]], {ball: null}),
    ]
  }
  if (n === 2) return [
    still('sweep', 0, .37, [[470, 388, 42]]),
    still('sweep', 1, .72, [[470, 388, 42], [360, 336, 44]], {caption: 'Sweep tag'}),
  ]
  return [
    still('sweep', 2, .37, [[444, 386, 42]], {caption: 'Follow the foot'}),
    still('sweep', 3, .7, [[445, 348, 49]], {caption: 'Follow the foot'}),
  ]
}

function home(n, index) {
  if (index === 0) {
    if (n === 3) return [
      still('bare', 0, .56, [[475, 158, 32]], {ball: null, caption: 'Transfer'}),
      still('bare', 1, .77, [[628, 129, 31]], {ball: null, caption: 'Watch both hands'}),
    ]
    if (n === 1) return [
      // The pocket still faces the camera in this frame.
      still('swipe', 0, .39, [[478, 178, 41, .28]]),
      still('swipe', 1, .71, [[387, 256, 46]], {ball: null}),
    ]
    return [
      still('swipe', 2, .56, [[423, 245, 44]], {ball: null}),
      still('swipe', 3, .77, [[378, 327, 43]], {ball: [[0, 378, 327, 14], [1, 356, 337, 14]]}),
    ]
  }
  if (n === 3) return [
    still('bare', 2, .35, [[608, 98, 32], [360, 353, 42]]),
    still('bare', 3, .68, [[628, 91, 32], [372, 355, 42]]),
  ]
  // Keep the ball's release arc continuous as the runner reaches home.
  return [
    still('release', 0, .39, [[373, 341, 43]]),
    still('release', 1, .71, [[383, 326, 43]]),
  ]
}

function outfield(n, index) {
  if (n === 2) {
    const start = index * 2
    return [still('low', start, 1/3), still('low', start + 1, 2/3)]
  }
  if (index === 0) return [still('fly', 0, 1/3), still('fly', 1, 2/3)]
  // On a fly the ball meets the glove at .67 of the second shot.
  if (index === 1) return [
    still('fly', 2, .72, [[394, 73, 41]], {ball: null}),
    still('fly', 3, .86, [[380, 82, 42]], {ball: null}),
  ]
  if (index === 2) return [
    still('throw', 0, .4, [[361, 111, 39]]),
    still('throw', 1, .7, [[334, 167, 41]]),
  ]
  return [
    still('throw', 2, .32, [[288, 166, 34]]),
    still('throw', 3, .64, [[148, 128, 35]]),
  ]
}

function appeal(n, index) {
  if (index === 0) {
    const start = n === 3 ? 2 : 0
    return [still('step', start, 1/3), still('step', start + 1, 2/3)]
  }
  // Ease back from the cleat close-up before the runner leaves the frame.
  if (n === 3) return [
    still('release', 2, .45, [], {caption: 'Runner leaves', zoom: [1.42, 1.13, 350, 277]}),
    still('release', 3, .72, [], {caption: 'Runner leaves', zoom: [1.13, 1.08, 350, 447]}),
  ]
  if (n === 1) return [
    still('appeal', 0, .45, [], {caption: 'Runner leaves', zoom: [1.29, 1.11, 350, 277]}),
    still('appeal', 1, .72, [], {caption: 'Runner leaves', zoom: [1.11, 1.05, 220, 352]}),
  ]
  return [
    still('appeal', 2, .45, [], {caption: 'At home', zoom: [1.29, 1.24, 350, 277]}),
    still('appeal', 3, .72, [[425, 266, 38]], {caption: 'Appeal', zoom: [1.24, 1.19, 350, 277]}),
  ]
}

const sequences = {tag: second, home, catch: outfield, appeal}

export function midDefense(id, index) {
  const match = /^(tag|home|catch|appeal)-([123])$/.exec(id)
  if (match) return sequences[match[1]](Number(match[2]), index)
}
