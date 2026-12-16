// The starting situation drives the score display in both practice and the
// standalone teaching assets. Times for these plays live in art/diamond.js.
const help = 'https://www.littleleague.org/help-center/rule-2-00-definition-of-terms-'
const tagging = {
  topic: 'Tagging up', occupied: [3], outs: 1,
  question: 'Your call on the appeal at third?',
  choices: ['Safe', 'Out'],
  hint: 'Compare the runner’s last touch of third with the fielder’s first touch of the fly ball.',
  rule: 'Rule 7.10(a)',
  source: help + 'the-batter-faqs/',
}
const force = {
  topic: 'Force or tag', occupied: [1], outs: 0,
  question: 'Your call on the runner at second?',
  choices: ['Out', 'Safe'],
  hint: 'At the moment the defense touches second, does the batter still have a claim to first?',
  rule: 'Rule 7.08(e)',
  // The official Spanish edition includes a worked example under Force Play.
  source: 'https://www.littleleague.org/downloads/2022-spanish-baseball-rulebook/#page=97',
}
const scoring = {
  topic: 'Scoring runs', occupied: [1, 3], outs: 2,
  question: 'Does the run count?',
  choices: ['Run counts', 'No run'],
  hint: 'Identify the type of third out before comparing it with the touch of home.',
  rule: 'Rule 4.09(a)',
  source: help + 'the-runner-faqs/',
}

export const diamondLessons = [
  {
    ...tagging, id: 'retouch-1', title: 'Breaking for home',
    prompt: 'One out. A fly goes to left with a runner on third. The defense catches it and appeals at third with the ball live.',
    setup: 'The runner leaves third before the left fielder touches the fly and never returns. The defense catches it and makes a live-ball appeal at third.',
    answer: 1, cue: 'Left before first touch',
    explanation: 'The runner left too soon and never retouched third. The defense completed its appeal by touching third with the ball before the runner returned.',
  },
  {
    ...tagging, id: 'retouch-2', title: 'A bobbled fly',
    prompt: 'One out. The left fielder bobbles a fly before catching it. The defense appeals at third with the ball live.',
    setup: 'The runner leaves third after the fly first hits the glove but before the fielder secures the catch. The defense appeals at third.',
    answer: 0, cue: 'First touch starts the play',
    explanation: 'A runner may leave as soon as a fielder first touches the fly. The bobble delays the catch but does not keep the runner at third. Deny the appeal.',
  },
  {
    ...tagging, id: 'retouch-3', title: 'Back to third',
    prompt: 'One out. The runner takes off on a fly to left, then turns back. The defense catches it and appeals at third.',
    setup: 'The runner leaves before the catch, reverses course and retouches third after the catch but before the appeal throw arrives.',
    answer: 0, cue: 'Back before the appeal',
    explanation: 'Leaving early can be corrected. The runner returned to third after the catch and beat the defense to the base, so the appeal fails.',
  },
  {
    ...force, id: 'force-1', title: 'Going for the lead runner',
    prompt: 'Nobody out. With a runner on first, the first baseman fields a grounder and throws directly to second. There’s no tag.',
    setup: 'The first baseman throws straight to second. The covering fielder holds the ball on second before the runner from first gets there.',
    answer: 0, cue: 'Force still on',
    explanation: 'The batter became a runner and forced the runner on first to advance. The defense controlled the ball on second in time, so no tag was needed.',
  },
  {
    ...force, id: 'force-2', title: 'The return throw',
    prompt: 'Nobody out. A grounder goes to first. Watch which base the defense touches first. At second the fielder touches only the bag.',
    setup: 'The first baseman retires the batter at first, then throws to second ahead of the runner. The fielder touches the base without tagging the runner.',
    answer: 1, cue: 'Force removed at first',
    explanation: 'Retiring the batter at first removes the force on the runner. Even though the throw wins the race to second, the defense needs a tag to get another out.',
  },
  {
    ...force, id: 'force-3', title: 'A slow exchange',
    prompt: 'Nobody out. With a runner on first, the first baseman has trouble getting a grounder out of the glove before throwing to second.',
    setup: 'The runner from first reaches second and stays on the bag before the delayed throw arrives.',
    answer: 1, cue: 'Runner beats the force',
    explanation: 'The runner was forced to advance but reached second before the defense controlled the ball there. Holding the bag protects the runner.',
  },
  {
    ...scoring, id: 'time-1', title: 'A double steal',
    prompt: 'Two outs, runners at the corners. Both break as the pitch reaches the batter. The catcher throws to second for a tag.',
    setup: 'With two outs and a double steal underway, the runner from third touches home before the runner from first is tagged out short of second.',
    answer: 0, cue: 'Home before the tag',
    explanation: 'There’s no force on a steal. The runner touched home before the tag made the third out, so the run counts.',
  },
  {
    ...scoring, id: 'time-2', title: 'The delayed break',
    prompt: 'Two outs, runners on first and third. As the catcher throws on a steal of second, the runner on third breaks for home.',
    setup: 'The runner is tagged out trying to steal second for the third out. The runner from third reaches home a moment later.',
    answer: 1, cue: 'Tag before home',
    explanation: 'On this steal, the third out comes on a tag. That tag ends the inning before the runner touches home, so no run scores.',
  },
  {
    ...scoring, id: 'time-3', title: 'A play on the ground',
    prompt: 'Two outs, runners on first and third. The batter hits a grounder. The defense throws to second as the lead runner heads for home.',
    setup: 'The runner from third touches home first. The defense then forces out the runner from first at second for the third out.',
    answer: 1, cue: 'Third out on a force',
    explanation: 'The ground ball forced the runner on first to advance. A force out ends the inning here, so no run scores even though home was touched first.',
    source: 'https://www.littleleague.org/downloads/2022-spanish-baseball-rulebook/#page=113',
  },
]
