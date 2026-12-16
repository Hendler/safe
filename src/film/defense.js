// Coordinates use the local 768 × 512 frame. Where the ball is enclosed
// by leather, let the photograph carry it through the next cut.
function shot(sheet, cell, at, zoom, details) {
  return { sheet, cell, at, zoom, ...details }
}

function second(n) {
  const slide = shot('tag', 0, 0, [1, 1.09, 410, 415], {
    ball: [[0, 60, 124, 20], [.35, 201, 144, 16], [.65, 298, 188, 14], [.86, 346, 229, 12], [1, 346, 229, 12]],
    rings: [[374, 232, 48, .86]],
  })
  if (n === 1) {
    return [slide, shot('tag', 1, .5, [1.09, 1.67, 410, 452], {
      rings: [[342, 361, 45], [437, 395, 36, .32]], caption: 'Glove and cleat',
    })]
  }
  const touch = shot('control', 0, .35, [1.09, 1.26, 445, 445], {
    rings: [[473, 391, 42]], caption: 'First touch',
  })
  const end = n === 2
    ? shot('control', 1, .67, [1.26, 1.63, 445, 445], {
      rings: [[475, 392, 42], [359, 354, 42, .16]], caption: 'Sweep tag',
    })
    : shot('tag', 3, .67, [1.26, 1.58, 445, 445], {
      rings: [[389, 286, 48], [458, 355, 42, .16]], caption: 'Follow the foot',
    })
  return [slide, touch, end]
}

function home(n) {
  const incoming = shot('home', 0, 0, [1, 1.06, 467, 335], {
    ball: [[0, 51, 124, 21], [.36, 251, 128, 17], [.68, 392, 146, 15], [.9, 478, 178, 14], [1, 478, 178, 14]],
    rings: [[478, 178, 41, .9]],
  })
  if (n === 3) {
    // The photograph already shows the ball in the raised bare hand.
    return [
      incoming,
      shot('defense-steps', 2, .35, [1, 1.08, 644, 100], {
        rings: [[615, 98, 31], [351, 344, 42, .25]], caption: 'Watch both hands',
      }),
      shot('home', 3, .65, [1.08, 1.13, 644, 100], {
        rings: [[614, 89, 30], [421, 412, 33, .24]],
      }),
    ]
  }
  if (n === 1) {
    return [incoming, shot('home', 1, .48, [1.06, 1.67, 415, 461], {
      rings: [[361, 356, 46], [458, 408, 40, .26]], caption: 'At contact',
    })]
  }
  const swipe = shot('defense-steps', 3, .34, [1.06, 1.19, 453, 467], {
    ball: [[0, 356, 337, 14], [.35, 356, 337, 14], [.63, 374, 319, 14], [1, 402, 312, 14]],
    rings: [[351, 345, 42]], caption: 'At contact',
  })
  return [incoming, swipe, shot('home', 2, .54, [1.19, 1.44, 453, 467], {
    ball: [[0, 402, 312, 14], [.13, 435, 315, 14], [.23, 458, 325, 14], [.33, 481, 342, 14],
      [.44, 505, 369, 14], [.58, 533, 416, 14], [.67, 551, 397, 14], [.73, 562, 393, 14],
      [.81, 576, 400, 14], [.89, 591, 419, 14], [.94, 598, 415, 14], [1, 606, 420, 14]],
    rings: [[417, 413, 36], [601, 414, 31, .88]],
  })]
}

function outfield(n) {
  if (n === 2) {
    return [
      shot('catch', 0, 0, [1, 1.03, 495, 505], {
        ball: [[0, 747, 94, 19], [1, 658, 175, 17]],
      }),
      shot('defense-steps', 1, .2, [1.03, 1.22, 495, 505], {
        ball: [[0, 658, 175, 17], [.5, 606, 253, 15], [1, 557, 319, 14]],
      }),
      shot('catch', 2, .48, [1.22, 1.95, 495, 505], {
        // The brief hold separates the first bounce from the scoop.
        ball: [[0, 557, 319, 14], [.18, 513, 383, 13], [.37, 471, 455, 12], [.58, 471, 455, 12],
          [.67, 456, 438, 12], [.74, 444, 434, 12], [.82, 430, 438, 12], [.97, 406, 453, 12], [1, 406, 453, 12]],
        rings: [[471, 455, 24, .37], [406, 451, 32, .94]],
      }),
    ]
  }
  const flight = [
    shot('catch', 0, 0, [1, 1.06, 403, 0], {
      ball: [[0, 635, -22, 18], [.52, 577, -5, 16], [1, 526, 18, 14]],
    }),
    shot('catch', 1, n === 1 ? .32 : .21, [1.06, 1.24, 403, 0], {
      ball: [[0, 526, 18, 14], [.36, 482, 35, 13], [.67, 451, 54, 12], [1, 451, 54, 12]],
      rings: [[451, 54, 37, .67]],
    }),
    shot('control', 2, n === 1 ? .6 : .41, [1.24, n === 1 ? 1.74 : 1.32, 403, 0], {
      rings: [[381, 82, 42]], caption: 'In the glove',
    }),
  ]
  if (n === 1) return flight
  return [
    ...flight,
    shot('control', 3, .59, [1.32, 1.21, 403, 0], {
      rings: [[316, 167, 38]], caption: 'Transfer',
    }),
    shot('catch', 3, .73, [1.02, 1.49, 168, 512], {
      ball: [[0, 135, 130, 12], [.12, 135, 130, 12], [.23, 130, 140, 12], [.35, 125, 172, 12],
        [.47, 120, 223, 12], [.59, 115, 295, 12], [.71, 110, 387, 12], [.8, 106, 458, 12],
        [.89, 103, 438, 12], [1, 99, 459, 12]],
      rings: [[135, 130, 32], [105, 456, 27, .8]],
    }),
  ]
}

function appeal(n) {
  const approach = shot('appeal', 0, 0, [1, 1.08, 350, 277])
  const foot = n === 3
    ? shot('appeal', 2, .29, [1.08, 1.87, 350, 277], { rings: [[375, 289, 31]], caption: 'At the plate' })
    : shot('appeal', 1, .29, [1.08, 1.58, 350, 277], {
      rings: [[257, 288, 81]], caption: 'At the plate',
    })
  if (n === 1) {
    return [approach, foot, shot('defense-steps', 0, .69, [1.36, 1.1, 380, 244], {
      rings: [[530, 228, 42]], caption: 'Runner leaves',
    })]
  }
  return [approach, foot, shot('appeal', 3, .69, [1.19, 1.64, 380, 244], {
    rings: [[385, 239, 37]], caption: 'Live-ball appeal',
  })]
}

const sequences = { tag: second, home, catch: outfield, appeal }

export function defense(id) {
  const match = /^(tag|home|catch|appeal)-([123])$/.exec(id)
  if (match) return sequences[match[1]](Number(match[2]))
}
