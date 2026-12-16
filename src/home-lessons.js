const help = 'https://www.littleleague.org/help-center/'
const plate = {
  topic: 'Off home plate', occupied: [], outs: 1,
  choices: ['Fair', 'Foul'], question: 'How do you rule on the ball?',
  hint: 'Follow the ball after the bounce. Does anyone touch it? Where does it stop?',
  rule: 'Rule 2.00',
  source: 'https://www.littleleague.org/university/articles/10-commonly-misinterpreted-little-league-rules/',
}
const tag = {
  topic: 'Tags at home', occupied: [3], outs: 1,
  choices: ['Safe', 'Out'], question: 'What’s your call at home?',
  hint: 'There’s no force at home. Look for the ball, the tag and the runner’s first touch of the plate.',
  rule: 'Rule 7.08(c)',
  source: help + 'rule-2-00-definition-of-terms-the-runner-faqs/',
}
const box = {
  topic: 'Batter’s box', occupied: [], outs: 1,
  choices: ['Legal', 'Batter out'], question: 'Is the batter’s footwork legal?',
  hint: 'Freeze the instant the bat hits the ball. Is either foot on the ground entirely beyond the chalk?',
  rule: 'Rule 6.06(a)',
  source: help + 'rule-6-00-the-batter-faqs/',
}
const appeal = {
  topic: 'Appeals at home', occupied: [3], outs: 1,
  choices: ['Safe', 'Out'], question: 'How do you rule on the appeal?',
  hint: 'Watch the runner’s cleats. If the runner misses home, look for a clear appeal by the defense.',
  rule: 'Rule 7.10',
  source: help + 'rule-2-00-definition-of-terms-judgment-faqs/',
}

export const homeLessons = [
  {
    ...plate, id: 'plate-1', title: 'A chopper off the plate',
    prompt: 'The batter chops the ball straight down onto home plate. The catcher waits for it to stop.',
    setup: 'The batted ball hits home plate, rolls toward the mound and stops untouched between the foul lines.',
    answer: 0, cue: 'Settles in fair ground',
    explanation: 'Home plate is in fair territory. The ball bounces off it and stops untouched between the lines. Keep the ball live.',
  },
  {
    ...plate, id: 'plate-2', title: 'Spinning down the line',
    prompt: 'A batted ball strikes home plate and spins toward the first-base line. Nobody touches it.',
    setup: 'After hitting home plate the ball rolls completely outside the first-base line and stops well short of first.',
    answer: 1, cue: 'Settles beyond the line',
    explanation: 'The bounce off home plate keeps the play alive. Before reaching first, the untouched ball stops entirely on the foul side of the line. Now call foul.',
  },
  {
    ...plate, id: 'plate-3', title: 'A ball with backspin',
    prompt: 'A soft hit glances off home plate and spins back. The fielders let it come to rest.',
    setup: 'After bouncing off home plate the untouched ball changes direction and stops on top of the plate.',
    answer: 0, cue: 'Plate is fair territory',
    explanation: 'The ball comes to rest on home plate. The plate is part of fair territory, so the defense still has a play on the batter-runner.',
  },
  {
    ...tag, id: 'home-1', title: 'A slide to the plate',
    prompt: 'A runner tries to score from third on a hit. The throw arrives as the runner slides feet first.',
    setup: 'The catcher touches the sliding runner with the mitt holding the ball before the cleat reaches home and keeps control.',
    answer: 1, cue: 'Tag before the plate',
    explanation: 'The catcher tags the runner with the ball secure in the mitt. The lead foot is still short of home, and the catcher holds on through the tag.',
  },
  {
    ...tag, id: 'home-2', title: 'Contact on the slide',
    prompt: 'The runner slides legally from third. The catcher sweeps a tag across the runner’s lead leg.',
    setup: 'The ball spills from the mitt on contact during a legal slide. The runner touches home before the catcher recovers the ball.',
    answer: 0, cue: 'Ball loose on contact',
    explanation: 'The catcher loses the ball during the tag. A legal slide can dislodge it. Without continuous control, the tag fails and the runner touches home safely.',
  },
  {
    ...tag, id: 'home-3', title: 'A swipe across the leg',
    prompt: 'The catcher reaches down to tag the runner coming home from third. Watch both hands.',
    setup: 'The catcher touches the runner with an empty mitt while holding the ball in the other hand. The runner slides across home.',
    answer: 0, cue: 'Ball in the other hand',
    explanation: 'With no force, the catcher must touch the runner with the ball or the hand or glove holding it. The empty mitt touches the leg, then the runner reaches home.',
    rule: 'Rule 2.00',
  },
  {
    ...box, id: 'box-1', title: 'A toe on the plate',
    prompt: 'The batter steps across to reach an outside pitch and hits it. Check the lead foot.',
    setup: 'At contact, the toe touches home plate and the heel still touches the batter’s box line. The other foot is inside.',
    answer: 0, cue: 'Heel on the chalk',
    explanation: 'The chalk belongs to the box. The heel is on the line at contact, so touching home plate with the toe does not make this an illegal hit.',
  },
  {
    ...box, id: 'box-2', title: 'The extra stride',
    prompt: 'The batter takes a long step toward the pitcher. Watch the front edge of the box at contact.',
    setup: 'When the bat meets the ball the lead foot is planted on the ground completely beyond the front line of the box.',
    answer: 1, cue: 'Outside at contact',
    explanation: 'The entire lead foot is on the ground outside the box when the batter hits the ball. Call time and rule the batter out, whether the hit goes fair or foul.',
  },
  {
    ...box, id: 'box-3', title: 'Stepping through',
    prompt: 'The batter steps forward on the swing. Compare when the bat hits the ball with when the lead foot lands.',
    setup: 'The lead foot is in the air beyond the box at contact. The back foot stays inside. The front foot lands outside after the hit.',
    answer: 0, cue: 'Foot still airborne',
    explanation: 'At contact the lead foot is still off the ground and the back foot is in the box. Landing outside after the hit does not retire the batter.',
  },
  {
    ...appeal, id: 'appeal-1', title: 'Through the plate area',
    prompt: 'The runner from third heads to the dugout. There’s no tag attempt and the defense has made no appeal.',
    setup: 'The runner goes past home without touching it, then leaves for the dugout. No fielder makes a play or an appeal.',
    question: 'What should you do now?', choices: ['Wait', 'Out'],
    answer: 0, cue: 'No appeal yet',
    explanation: 'The runner missed home. Make no signal and give no hint. The defense must appeal the miss before you can rule the runner out.',
  },
  {
    ...appeal, id: 'appeal-2', title: 'The catcher appeals',
    prompt: 'The runner leaves for the dugout. Before the next pitch or play, the catcher touches home with the live ball and appeals a missed plate.',
    setup: 'The runner misses home and leaves without returning. The catcher clearly appeals the miss while touching home with the live ball before the next play.',
    answer: 1, cue: 'Missed plate, valid appeal',
    explanation: 'The runner passed home without touching it and made no effort to return. The catcher’s timely appeal at the plate retires the runner. The run does not count.',
  },
  {
    ...appeal, id: 'appeal-3', title: 'Across the corner',
    prompt: 'The catcher says the runner missed home and touches the plate with the live ball before the next pitch or play.',
    setup: 'The edge of the runner’s cleat touches the corner of home plate. The catcher then makes a timely live-ball appeal at home.',
    answer: 0, cue: 'Cleat touched home',
    explanation: 'Even a brush of the corner counts as a touch. The catcher appealed in time, but the runner touched home and the run counts.',
  },
]
