// Each cue is timed to the instant of contact in the photograph, in the
// renderer’s 768 × 512 frame. Repeated keys hold the decisive instant.
function pitch(sheet, cell, at, ball, zoom, details = {}) {
  return { sheet: 'pitch-' + sheet, grid: sheet === 'tip' ? 3 : 2, cell, at, ball, zoom, ...details };
}

function zonePlay(n) {
  const zone = [345, 147, 126, 174];
  // The ball has an eleven-pixel radius. On the corner its center is five
  // pixels beyond the line, so six pixels overlap the plate.
  const [x, y] = [[476, 252], [513, 249], [408, 365]][n - 1];
  const pivot = [x - 18, y];
  const from = n === 3 ? 404 : x + 40;
  const edge = n === 3 ? [x, 321] : [471, y];
  return [
    pitch('zone', 0, 0, [[0, from + 53, 95, 22], [.45, from + 26, 121, 18], [1, from, 171, 15]],
      [1, 1.08, ...pivot], { zone }),
    pitch('zone', n, .38, [[0, from, 171, 15], [.19, (from + x) / 2, (171 + y) / 2 - 9, 13],
      [.38, x, y, 11], [1, x, y, 11]], [1.08, 1.58, ...pivot],
      { zone, rings: [[...edge, n === 3 ? 67 : n === 2 ? 62 : 33, .38]], caption: 'At the plate' }),
  ];
}

function hitPlay(n) {
  const [x, y, caption] = [
    [286, 329, 'Inside pitch'],
    [292, 223, 'Mid-swing'],
    [383, 214, 'Over the plate'],
  ][n - 1];
  const start = n === 3 ? { zone: [358, 159, 132, 182] } : {};
  const pivot = [x, y];
  // Keep the ball clear of the moving torso until the actual impact.
  const approach = [
    [[0, 40, 118, 22], [.5, 127, 133, 18], [1, 205, 251, 14]],
    [[0, 501, 119, 22], [.5, 445, 154, 18], [1, 389, 194, 14]],
    [[0, 510, 58, 22], [.5, 464, 90, 18], [1, 425, 136, 14]],
  ][n - 1];
  const impact = .26;
  return [
    pitch('hit', 0, 0, approach, [1, 1.09, ...pivot], start),
    pitch('hit', n, .44, [[0, ...approach.at(-1).slice(1)], [impact, x, y, 11], [1, x, y, 11]],
      [1.09, 1.47, ...pivot], { ...start, rings: [[x, y, 32, impact]], caption }),
  ];
}

function dropPlay(n) {
  const first = pitch('drop', 0, 0,
    [[0, 330, 90, 21], [.48, 372, 153, 15], [1, 406, 267, 11]], [1, 1.2, 406, 438]);
  if (n === 1) {
    return [first, pitch('drop', 1, .42, [[0, 406, 267, 11], [.12, 415, 256, 11],
      [.23, 420, 266, 11], [.4, 428, 316, 11], [.6, 436, 428, 11],
      [.72, 439, 405, 11], [.8, 441, 408, 11], [.91, 444, 428, 11], [1, 446, 429, 11]],
    [1.2, 1.34, 406, 438], { rings: [[406, 267, 40], [436, 425, 31, .6]] })];
  }
  const secured = (at) => pitch('drop', 1, at, undefined, [1.2, 1.34, 406, 438],
    { rings: [[408, 269, 42]], caption: 'In the mitt' });
  if (n === 2) {
    return [first, secured(.42),
      pitch('drop', 2, .59, undefined, [1.34, 1.4, 406, 438], { rings: [[393, 254, 35]], caption: 'Transfer' }),
      pitch('drop', 3, .73, [[0, 364, 249, 11], [.17, 368, 255, 11], [.36, 373, 278, 11],
        [.56, 378, 324, 11], [.82, 385, 425, 11], [.93, 388, 417, 11], [1, 390, 423, 11]],
      [1.4, 1.17, 406, 438], { rings: [[365, 249, 32]], caption: 'Throwing hand' })];
  }
  return [first, pitch('drop', 0, .42, [[0, 406, 267, 11], [.14, 421, 221, 11],
    [.3, 436, 189, 11], [.48, 441, 179, 11], [.66, 437, 188, 11], [.85, 426, 221, 11], [1, 411, 267, 11]],
  [1.2, 1.2, 406, 438], { caption: 'Bobble' }), secured(.8)];
}

function tipPlay(n) {
  const height = n === 3 ? 190 : 211;
  const load = pitch('tip', 0, 0, [[0, 380, 102, 22], [.48, 370, 142, 18], [1, 362, height, 15]], [1, 1.06, 402, n === 3 ? 476 : 261]);
  if (n === 3) {
    return [load, pitch('tip', 5, .31,
      [[0, 362, height, 15], [.19, 387, 199, 11], [.31, 405, 244, 11], [.45, 443, 339, 11],
        [.55, 465, 441, 11], [.61, 479, 425, 10], [.69, 494, 438, 10],
        [.8, 505, 435, 10], [.94, 515, 433, 10], [1, 517, 433, 10]],
      [1.06, 1.16, 402, 476], { rings: [[387, 210, 30, .19], [517, 433, 25, .9]], caption: 'Bunt' })];
  }
  const swing = [
    load,
    pitch('tip', 1, .31, [[0, 362, height, 15], [1, 370, 230, 13]], [1.06, 1.1, 402, 261], { crop: [25, 41, 705, 470] }),
    pitch('tip', 2, .43, [[0, 370, 230, 13], [.35, 397, 246, 11], [.73, 397, 246, 11], [1, 443, 268, 11]],
      [1.1, 1.28, 402, 261], { rings: [[397, 253, 29, .35]], caption: 'Bat contact' }),
    pitch('tip', 3, .62, [[0, 443, 268, 11], [1, 474, 284, 11]], [1.28, 1.3, 402, 261]),
  ];
  const finish = n === 1 ? [[0, 474, 284, 11], [1, 478, 285, 11]] :
    [[0, 474, 284, 11], [.18, 481, 293, 11], [.39, 489, 321, 11], [.6, 496, 366, 11],
      [.79, 502, 432, 11], [.9, 506, 419, 11], [1, 510, 432, 11]];
  return [...swing, pitch('tip', 4, .7, finish, [1.3, n === 1 ? 1.48 : 1.04, 402, 261],
    { rings: n === 1 ? [[478, 285, 39]] : [[502, 425, 31, .76]], caption: 'At the mitt' })];
}

function thirdPlay(n) {
  const [x, situation] = [[365, 'First open · 1 out'], [391, 'First occupied · 1 out'], [414, 'First occupied · 2 outs']][n - 1];
  const pivot = [419, 498];
  return [
    pitch('tip', 0, 0, [[0, 396, 105, 22], [.54, 364, 173, 17], [1, 340, 252, 14]],
      [1, 1.06, ...pivot], { caption: situation }),
    pitch('tip', 6, .34, [[0, 340, 252, 14], [.48, (340 + x) / 2, 334, 12], [1, x, 449, 11]],
      [1.06, 1.08, ...pivot]),
    pitch('tip', 7, .54, [[0, x, 449, 11], [.47, x, 449, 11], [.74, (x + 438) / 2, 422, 11], [1, 438, 411, 10]],
      [1.08, 1.16, ...pivot], { rings: [[x, 449, 31]], ground: true, caption: 'First touch' }),
    pitch('tip', 8, .78, [[0, 438, 411, 10], [1, 457, 407, 10]],
      [1.16, 1.24, ...pivot], { rings: [[457, 407, 38]], caption: situation }),
  ];
}

function interferencePlay(n) {
  const pivot = [407, 213];
  const missed = n === 1;
  const approach = missed
    ? [[0, 438, 42, 22], [.5, 436, 78, 18], [1, 427, 122, 15]]
    : [[0, 526, 165, 22], [.5, 445, 176, 18], [1, 372, 216, 15]];
  const through = missed ? [417, 153, 13] : [361, 220, 13];
  const flight = [
    [[0, 458, 222, 11], [.33, 483, 240, 10], [1, 483, 240, 10]],
    [[0, 334, 223, 13], [.28, 212, 171, 17], [.67, -25, 142, 24], [1, -25, 142, 24]],
    [[0, 377, 209, 13], [.25, 409, 107, 17], [.58, 475, -25, 24], [1, 475, -25, 24]],
  ][n - 1];
  return [
    pitch('inter', 0, 0, approach, [1, 1.12, ...pivot]),
    pitch('inter', 1, .32, [[0, ...approach.at(-1).slice(1)], [1, ...through]], [1.12, 1.31, ...pivot],
      { rings: [[432, 195, 32]], caption: 'Bat and mitt' }),
    pitch('inter', 2, .54, [[0, ...through], [.66, missed ? 433 : 359, missed ? 190 : 237, 11], [1, ...flight[0].slice(1)]],
      [1.31, 1.23, ...pivot], { rings: missed ? [] : [[359, 240, 30, .66]] }),
    pitch('inter', 3, .7, flight, [1.23, 1, ...pivot],
      { caption: ['No play follows', 'Double · Runner to third', 'Fly out · Runner tags and scores'][n - 1] }),
  ];
}

const sequences = { zone: zonePlay, hit: hitPlay, drop: dropPlay, tip: tipPlay, third: thirdPlay, interference: interferencePlay };

export function pitches(id) {
  const match = /^([a-z]+)-([123])$/.exec(id);
  if (match && Object.hasOwn(sequences, match[1])) return sequences[match[1]](Number(match[2]));
}
