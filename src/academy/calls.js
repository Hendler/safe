// Original Majors regular-season situations. The links point to Little League's
// own guidance. Page numbers refer to the PDF viewer, including its cover.
const ll = 'https://www.littleleague.org/'
const help = ll + 'help-center/'
const articles = ll + 'university/articles/'
const runner = help + 'rule-7-00-the-runner-faqs/'
const interference = articles + 'defining-interference-and-obstruction/'
const common = articles + '10-commonly-misinterpreted-little-league-rules/'
const book = page => ll + 'downloads/2022-spanish-baseball-rulebook/#page=' + page

function topic(prefix, defaults, variants) {
  return variants.map((play, index) => ({
    occupied: [], outs: 1, ...defaults, ...play, id: prefix + '-' + (index + 1),
  }))
}

const interferencePlays = [
  ...topic('struck', {
    topic: 'Runner hit by the ball', source: runner,
    question: 'Does the contact retire the runner?', choices: ['Runner out', 'Play on'],
    hint: 'Trace the ball from the bat. Did it touch a glove first, or was it thrown?',
  }, [
    {
      title: 'A grounder off the ankle', occupied: [2], rule: 'Rule 7.08(f)',
      setup: 'The runner from second takes two strides toward third. A fair grounder hits the runner’s ankle before touching or passing any infielder.',
      beats: ['Runner leaves second', 'Grounder up the middle', 'Ball clips the runner'],
      answer: 0, cue: 'Untouched fair ball',
      explanation: 'The runner met the fair ball before the defense had a chance to field it. Call time, retire that runner and put the batter-runner on first. Intent does not matter.',
    },
    {
      title: 'Off the webbing', occupied: [1], rule: 'Rule 5.09(f)', source: book(123),
      setup: 'A fair grounder glances off the first baseman’s glove and hits the runner going to second. The runner makes no effort to redirect it. No other infielder has a play.',
      beats: ['Runner heads for second', 'Glove deflects grounder', 'Ball skips off a shoe'],
      answer: 1, cue: 'Glove touched it first',
      explanation: 'The glove deflected the ball before it struck the runner. Keep it live. A fielder can still recover the ball and make a play.',
    },
    {
      title: 'A relay off the shoulder', occupied: [2], rule: 'Rule 7.08(b)',
      setup: 'An outfielder throws to third on a single. The runner from second stays on course and never sees the throw, which strikes the runner’s shoulder.',
      beats: ['Single to center', 'Throw toward third', 'Relay hits a shoulder'],
      answer: 1, cue: 'Accidental contact',
      explanation: 'This was a throw. The runner did nothing deliberate to disrupt it, so the defense must recover the loose ball and play on.',
    },
  ]),
  ...topic('blocking', {
    topic: 'Blocking home plate', source: runner, rule: 'Rule 7.06',
    question: 'Did the catcher obstruct the runner?', choices: ['Obstruction', 'No obstruction'],
    hint: 'When did the catcher gain control? Could the runner get to the plate before then?',
    occupied: [3],
  }, [
    {
      title: 'A shin guard across home',
      setup: 'On a single, the catcher seals the entire path home with a leg. The runner has to stop while the throw is still in flight. The catcher then receives the throw and tags the runner.',
      beats: ['Runner breaks for home', 'Leg closes the lane', 'Throw reaches the mitt'],
      answer: 0, cue: 'Path closed before catch',
      explanation: 'The leg stopped the runner before the catcher had the ball. Call obstruction and award home. The later tag does not erase the block.',
    },
    {
      title: 'The throw arrives early',
      setup: 'The catcher receives a relay well in front of home, secures it, then steps into the runner’s path. A tag lands on the sliding runner before the foot touches home.',
      beats: ['Relay reaches catcher', 'Catcher steps across', 'Tag ahead of the slide'],
      answer: 1, cue: 'Control before the block',
      explanation: 'The catcher already held the ball when moving into the lane. The tag beats the runner to home, so call the runner out.',
    },
    {
      title: 'Room along the edge',
      setup: 'The catcher reaches to the infield side for a high throw. The runner has a clear route throughout and slides across the outside corner of home before the tag.',
      beats: ['High throw coming in', 'Catcher reaches away', 'Foot across the corner'],
      answer: 1, cue: 'Path stayed open',
      explanation: 'Being close to home is legal. The catcher never hindered the runner, who touched the plate ahead of the tag. Signal safe.',
    },
  ]),
  ...topic('bathinder', {
    topic: 'Batter interference', source: common, rule: 'Rule 6.06(c)',
    question: 'What do you call on the batter?', choices: ['Batter out', 'No batter out'],
    hint: 'Watch what the batter does as the catcher tries to throw. Then check the result of the throw.',
  }, [
    {
      title: 'A step into the throw', occupied: [1],
      setup: 'On a called ball the runner steals second. The batter steps out across home and makes the catcher pull the throw down. The runner gets to second without a play.',
      beats: ['Steal of second', 'Batter crosses home', 'Catcher holds the ball'],
      answer: 0, cue: 'Step prevented a throw',
      explanation: 'The step took away the catcher’s play. Call time, declare the batter out for interference and return the runner to first.',
    },
    {
      title: 'A clear throwing window', occupied: [2],
      setup: 'The batter misses a pitch for strike one. The bat finishes well clear of the catcher. With an unobstructed throw to third, the catcher still misses the target and the runner slides in.',
      beats: ['Runner breaks for third', 'Bat clears the catcher', 'Throw goes wide'],
      answer: 1, cue: 'Throwing lane was clear',
      explanation: 'The swing and follow-through had no effect on the catcher’s play. Keep strike one and the stolen base. A poor throw alone is no evidence of interference.',
    },
    {
      title: 'A lean and a late tag', occupied: [1],
      setup: 'The runner goes on the pitch. After taking a ball, the batter leans sharply across the catcher’s throwing arm while keeping both feet in the box. The throw is delayed and the runner beats the tag.',
      beats: ['Runner takes off', 'Batter leans across', 'Late throw to second'],
      answer: 0, cue: 'Lean delayed the throw',
      explanation: 'The batter’s movement hindered the throw even with both feet inside the box. Retire the batter and send the runner back to first.',
    },
  ]),
  ...topic('lane', {
    topic: 'Running lane', rule: 'Rule 6.05(j)', source: help + 'rule-6-00-the-batter-faqs/',
    question: 'Is this running-lane interference?', choices: ['Yes, batter out', 'No interference'],
    hint: 'Check both feet during the last half of the run. Did that route prevent a fielder at first from taking a throw?',
  }, [
    {
      title: 'A bunt and a chalk line',
      setup: 'The catcher fields a bunt. In the last half of the run, the batter-runner’s left foot lands on the foul line and the right stays inside the lane. The throw hits the runner in the back.',
      beats: ['Catcher fields a bunt', 'Left foot on chalk', 'Throw strikes runner'],
      answer: 1, cue: 'Chalk belongs to lane',
      explanation: 'Both feet were in the lane, including its boundary. An accidental hit by the throw does not create a lane violation. Keep the ball live.',
    },
    {
      title: 'The throw stays in hand',
      setup: 'The runner takes the last thirty feet entirely on the grass side of the foul line. The catcher fields a slow bunt, looks up and decides against throwing. Nobody touches the runner.',
      beats: ['Soft bunt in front', 'Runner on fair side', 'No throw to first'],
      answer: 1, cue: 'No throw to receive',
      explanation: 'A runner can be outside the lane without costing the defense a catch at first. Here there was no throw. Let the play continue.',
    },
    {
      title: 'Across the target',
      source: articles + 'hey-blue-the-runner-is-out-of-the-baseline/',
      setup: 'Halfway to first after a bunt, the batter-runner cuts well into fair ground and stays there. An accurate throw hits the runner ten feet short of first, preventing an easy catch at the bag.',
      beats: ['Bunt up the first line', 'Runner cuts inside', 'Throw hits the runner'],
      answer: 0, cue: 'Route prevented a catch',
      explanation: 'The runner left the lane in the final half and blocked a catchable throw to first. Call time and retire the batter-runner.',
    },
  ]),
  ...topic('umpthrow', {
    topic: 'Umpire and catcher', rule: 'Rule 5.09(b)', source: interference,
    question: 'How do you finish the play?', choices: ['Return the runner', 'Keep the result'],
    hint: 'Did the plate umpire affect the throw? Watch the tag before deciding how to enforce the call.',
  }, [
    {
      title: 'An elbow catches the mask', occupied: [1],
      setup: 'On a steal of second, the catcher’s elbow strikes your mask as you move forward. The contact sends the throw into the dirt. The runner reaches second safely.',
      beats: ['Steal of second', 'Elbow catches your mask', 'Throw in the dirt'],
      answer: 0, cue: 'Throw hindered, no out',
      explanation: 'Your contact spoiled the catcher’s attempt to retire the runner. With no out on the throw, call time and restore the runner to first. The pitch still counts.',
    },
    {
      title: 'A throw through contact', occupied: [2],
      setup: 'The runner tries for third. You bump the catcher’s arm during the throw. The third baseman still receives it and tags the sliding runner short of the bag.',
      beats: ['Steal of third', 'Contact at release', 'Tag short of third'],
      answer: 1, cue: 'The throw got the out',
      explanation: 'Wait to see whether the throw retires the runner. It did, so the tag out stands and the defense keeps the out.',
    },
    {
      title: 'Contact after release', occupied: [1],
      setup: 'A runner tries for second. The ball has already left the catcher’s hand when the follow-through brushes your sleeve. It has no effect on the throw. The runner beats the tag.',
      beats: ['Catcher releases ball', 'Sleeve brushed later', 'Runner beats the tag'],
      answer: 1, cue: 'Throw already away',
      explanation: 'The umpire did nothing to hinder the throw. The runner earned second. There is no reason to bring the runner back.',
    },
  ]),
  ...topic('obstruct', {
    topic: 'Fielder obstruction', source: articles + 'understanding-obstruction-rule-7-06b/',
    rule: 'Rule 7.06(b)', hint: 'Look for a change in the runner’s path or speed. Where is the defense making its play?',
  }, [
    {
      title: 'A fake swipe at third', occupied: [2], source: interference,
      setup: 'On a drive to the gap, the third baseman fakes a tag with an empty glove. The runner slides and stops at third. The ball is still in the outfield. You judge the runner would easily have scored.',
      beats: ['Drive to the gap', 'Empty glove sweeps low', 'Runner stops at third'],
      question: 'After the action ends, where do you place the runner?', choices: ['Third base', 'Home'],
      answer: 1, cue: 'Fake tag cost a run',
      explanation: 'Signal obstruction and let the play unfold. Then call time and award home, the base the runner would have reached without the fake tag.',
    },
    {
      title: 'A detour before first', rule: 'Rule 7.06(a)', source: book(138),
      setup: 'A grounder goes to short. The pitcher, empty-handed and away from the ball, steps into the batter-runner’s path twenty feet before first and forces the runner to stop.',
      beats: ['Ground ball to short', 'Pitcher steps in front', 'Runner forced to stop'],
      question: 'When should you stop play for obstruction?', choices: ['Immediately', 'After the play'],
      answer: 0, cue: 'Before touching first',
      explanation: 'Obstruction of the batter-runner before first kills the play immediately. Call time and award at least first base.',
    },
    {
      title: 'A brush on the turn',
      setup: 'After touching first on a single, the runner lightly brushes the first baseman’s sleeve. There is no change in stride, route or speed. The runner keeps going and is tagged short of second.',
      beats: ['Single to left', 'Sleeves brush at first', 'Tag before second'],
      question: 'What is your ruling on the runner?', choices: ['Award second', 'Keep the tag out'],
      answer: 1, cue: 'Stride never changed',
      explanation: 'The contact caused no hindrance. The runner tried for second at risk and the tag got there first.',
    },
  ]),
]

const counts = ll + 'playing-rules/pitch-count/'
const inspection = articles + 'playing-equipment-inspection-batting-helmets-and-catchers-gear/'
const majorsPlays = [
  ...topic('early', {
    topic: 'Leaving early', rule: 'Rule 7.13(a)', source: book(145),
    hint: 'Compare the first step with the pitch reaching the batter. Wait for the outcome of the steal.',
  }, [
    {
      title: 'A lead during the windup', occupied: [1],
      setup: 'With the pitcher on the rubber holding the ball and the catcher ready in the box, the runner leaves first during the windup. The batter takes strike one. The runner beats the throw to second.',
      beats: ['Windup begins', 'Runner breaks early', 'Slide ahead of tag'],
      question: 'Where does the runner start the next pitch?', choices: ['First base', 'Second base'],
      answer: 0, cue: 'Left during windup',
      explanation: 'Let the steal finish. The runner left too soon and the batter did not hit the pitch. After the action stops, return the runner to first and keep the strike.',
    },
    {
      title: 'A jump on the release', occupied: [2],
      setup: 'The pitcher delivers from the rubber to a ready catcher. The runner leaves second just as the ball leaves the pitcher’s hand. The batter takes a ball. The catcher throws out the runner at third.',
      beats: ['Pitch leaves the hand', 'Runner leaves second', 'Tag short of third'],
      question: 'What happens to the out?', choices: ['Return to second', 'Out stands'],
      answer: 1, cue: 'Defense earned the out',
      explanation: 'The runner left before the pitch reached the batter. The defense still gets the benefit of its successful play. Count the out and the ball.',
    },
    {
      title: 'Between the batter and mitt', occupied: [1],
      setup: 'The runner stays on first until a pitch passes the batter, then breaks just before the catcher receives it. The batter takes strike two. The runner slides safely into second.',
      beats: ['Pitch passes the batter', 'Runner breaks for second', 'Slide beats the throw'],
      question: 'Where do you leave the runner?', choices: ['First base', 'Second base'],
      answer: 1, cue: 'Pitch reached the batter',
      explanation: 'The pitch had reached the batter before the runner took off. The runner can go before the ball enters the mitt. Keep the steal and the strike.',
    },
  ]),
  ...topic('headfirst', {
    topic: 'Direction of a slide', source: runner, rule: 'Rule 7.08(a)(4)', safety: true,
    hint: 'Which base did the runner last touch? Watch which end of the body leads the slide.',
    question: 'Is the runner out for the slide?', choices: ['Out for the slide', 'Legal slide'],
  }, [
    {
      title: 'Hands first into third', occupied: [2],
      setup: 'On a grounder through the infield, the runner from second slides headfirst into third. Both hands reach the bag before a tag.',
      beats: ['Runner leaves second', 'Hands lead the slide', 'Hands reach third'],
      answer: 0, cue: 'Headfirst while advancing',
      explanation: 'In Majors, a runner advancing to a new base is out for sliding headfirst. Beating the tag does not save this runner.',
    },
    {
      title: 'A dive back to first', occupied: [1],
      setup: 'After a pitch gets past the batter, the runner takes a few steps toward second, then dives back headfirst to first. A hand is on the bag when the tag arrives.',
      beats: ['Runner starts for second', 'Turns back to first', 'Hand beats the tag'],
      answer: 1, cue: 'Returning to first',
      explanation: 'A headfirst return to a base already touched is allowed. The tag came after the runner regained contact with first. Signal safe.',
    },
    {
      title: 'A hand reaches for home', occupied: [3],
      setup: 'The runner goes home on a single, slides feet first to one side of the plate and trails a hand across the corner before the catcher can tag.',
      beats: ['Runner heads home', 'Feet lead the slide', 'Trailing hand touches'],
      answer: 1, cue: 'Feet led the slide',
      explanation: 'A hand can touch home on a feet-first slide. Watch the direction of the slide separately from the body part that reaches the plate. The run scores.',
    },
  ]),
  ...topic('illegal', {
    topic: 'Illegal pitches', question: 'Is this an illegal pitch?', choices: ['Illegal pitch', 'Legal delivery'],
    hint: 'Check whether the batter is ready, whether the pitcher starts a delivery and whether the pitch follows.',
  }, [
    {
      title: 'Still finding a stance', rule: 'Rule 8.05(e)', safety: true,
      source: articles + 'you-make-the-call-quick-pitch/',
      setup: 'With nobody on, the batter has just stepped in and is still looking down to set both feet. The pitcher deliberately rushes the pitch past the unprepared batter for an apparent strike.',
      beats: ['Batter steps in', 'Pitcher rushes delivery', 'Batter still looking down'],
      answer: 0, cue: 'Batter was not ready',
      explanation: 'The pitcher tried to catch an unprepared batter with a quick pitch. Call the illegal pitch, add a ball to the count and make sure the batter can get set before resuming.',
    },
    {
      title: 'A pause halfway through', occupied: [1], rule: 'Rule 8.05(a)', source: book(153),
      setup: 'With a runner on first and nobody requesting time, the pitcher starts a clear delivery toward home from the rubber, stops completely and lowers the arms without delivering the ball.',
      beats: ['Runner on first', 'Delivery starts home', 'Pitcher stops and resets'],
      answer: 0, cue: 'Delivery abandoned',
      explanation: 'The pitcher committed to a pitch with a runner aboard and then abandoned it. In Majors, charge a ball and keep the runner at first. There is no balk advance.',
    },
    {
      title: 'A smooth motion from set', occupied: [2], rule: 'Rule 8.01(b)',
      source: articles + 'hey-blue-the-pitcher-did-not-come-to-a-complete-stop/',
      setup: 'The batter is ready and watching. From the set position with a runner on second, the pitcher brings the hands together and continues smoothly into a normal delivery without a complete stop.',
      beats: ['Batter ready', 'Hands come together', 'One continuous delivery'],
      answer: 1, cue: 'Batter ready throughout',
      explanation: 'Majors baseball permits this continuous motion from the set position. The batter had time to prepare. Judge the pitch normally.',
    },
  ]),
  ...topic('pitchcount', {
    topic: 'Pitch limits and rest', source: counts, rule: 'Regulation VI(c)', safety: true,
    hint: 'Check league age, which batter faced the threshold pitch and how many full rest days have passed.',
  }, [
    {
      title: 'A new hitter after 85',
      setup: 'A league-age 12 pitcher retires the leadoff hitter in the fifth on pitch 85 of the day. The manager wants the pitcher to start the next batter.',
      beats: ['League age 12', 'Pitch 85 ends the at-bat', 'New hitter steps in'],
      question: 'May this pitcher face the new hitter?', choices: ['Yes', 'No'],
      answer: 1, cue: '85 ended the at-bat',
      explanation: 'The daily limit at league age 12 is 85. The plate appearance is complete. Alert the manager that a new pitcher is needed now.',
    },
    {
      title: 'Monday to Wednesday', outs: 0, rule: 'Regulation VI(d)',
      setup: 'A league-age 11 pitcher faced the last hitter Monday on pitches 40 through 42 and has rested since. The manager names the same pitcher to start Wednesday.',
      beats: ['Monday ends at 42', 'Tuesday off', 'Wednesday lineup card'],
      question: 'Is Wednesday enough rest?', choices: ['Yes', 'No'],
      answer: 1, cue: 'Only Tuesday was off',
      explanation: 'Pitch 40 started the last hitter, placing this outing in the 36–50 range. Two full calendar days off are required. Tuesday and Wednesday must pass before a Thursday return.',
    },
    {
      title: 'Foul on pitch 75', outs: 0,
      setup: 'A league-age 10 pitcher begins a batter with 73 pitches already thrown. Pitch 75 goes foul for strike two. The batter is still up and the inning continues.',
      beats: ['73 before this batter', 'Pitch 75 goes foul', 'Same batter stays up'],
      question: 'May the pitcher throw again to this batter?', choices: ['Yes', 'No'],
      answer: 0, cue: 'Same batter at the limit',
      explanation: 'At age 10 the daily limit is 75. Reaching it during this plate appearance permits the pitcher to continue against this hitter while the inning lasts. A new batter needs a new pitcher.',
    },
  ]),
  ...topic('mandatory', {
    topic: 'Mandatory play', rule: 'Regulation IV(i)',
    source: articles + 'mandatory-play-what-parents-need-to-know/',
    hint: 'Check completed batting turns, defensive outs while in the game and whether the game went its full length.',
    outs: 0,
  }, [
    {
      title: 'Two quiet innings',
      setup: 'A starter present at game time plays right field for two full three-out innings. No ball comes that way. The player also bats from a fresh count and strikes out.',
      beats: ['Right field for 3 outs', 'Three more on defense', 'Strikeout at the plate'],
      question: 'Has the player met the minimum?', choices: ['Yes', 'No'],
      answer: 0, cue: 'Six outs plus a turn',
      explanation: 'Each out recorded while the player was on defense counts, even without a fielding chance. Six defensive outs and the completed batting turn meet the regular-season minimum.',
    },
    {
      title: 'One out already recorded',
      setup: 'A player present at the start of a full game bats twice. The only defense comes after the first out of the fourth inning through the end of the fifth. Both innings end with three outs.',
      beats: ['Enters with one out', 'Two outs, then three', 'Two completed turns'],
      question: 'Has the player met the minimum?', choices: ['Yes', 'No'],
      answer: 1, cue: 'Only five defensive outs',
      explanation: 'The out before the player entered cannot count. Two outs plus three leave the player one short. Extra batting turns cannot replace that missing defensive out.',
    },
    {
      title: 'A shortened game',
      setup: 'A rostered player present from the start has batted once and played three defensive outs when rain ends a regulation game early. The game is declared complete.',
      beats: ['One turn, three outs', 'Rain ends the game', 'Lineup card reviewed'],
      question: 'May the league waive the manager’s penalty?', choices: ['Yes', 'No'],
      answer: 0, cue: 'Game ended early',
      explanation: 'Report the participation facts. A shortened game allows the local league to decide whether to impose a manager penalty. The three outs still count as three.',
    },
  ]),
  ...topic('gear', {
    topic: 'Equipment checks', safety: true, outs: 0,
    hint: 'Check the required approval mark, the condition of each piece and whether any required protection is missing.',
  }, [
    {
      title: 'An unfamiliar bat stamp', rule: 'Rule 1.10', source: ll + 'playing-rules/bat-information/',
      setup: 'Before anyone enters the box, a manager asks about an alloy bat. The barrel has only a USSSA stamp and has never carried a USA Baseball mark.',
      beats: ['Manager presents bat', 'Alloy barrel', 'Only a USSSA mark'],
      question: 'Can it be used in this Majors game?', choices: ['Allow it', 'Set it aside'],
      answer: 1, cue: 'Missing the USA mark',
      explanation: 'A nonwood bat in Majors needs the USA Baseball certification mark. Have the manager remove this bat from use and provide a legal one before the at-bat.',
    },
    {
      title: 'A hairline split', rule: 'Rule 1.16', source: inspection,
      setup: 'A batter shows you a helmet with its certification mark intact. A narrow crack runs from the ear opening to the rim. A teammate offers to cover it with tape.',
      beats: ['Helmet check', 'Crack by the ear opening', 'Tape offered'],
      question: 'What must happen before the batter hits?', choices: ['Replace the helmet', 'Tape the crack'],
      answer: 0, cue: 'Shell is cracked',
      explanation: 'A certification mark cannot make a damaged shell safe. Keep the cracked helmet out of use and require a sound, properly fitted approved helmet.',
    },
    {
      title: 'Between-inning warmup', rule: 'Rule 1.17', source: inspection,
      setup: 'A player is about to catch warmup pitches. The catcher’s helmet and face mask are in place, but the dangling throat protector is missing. The coach says it can wait for the first batter.',
      beats: ['Warmups about to begin', 'Face mask in place', 'Throat guard missing'],
      question: 'Can warmup pitches begin?', choices: ['Yes', 'No'],
      answer: 1, cue: 'Guard needed for warmups',
      explanation: 'Catching warmup pitches requires throat protection too. Stop the warmup until the player has a catcher’s helmet, face mask and dangling throat guard.',
    },
  ]),
]

const liveBall = help + 'rule-5-00-putting-the-ball-in-play-faqs/'
const boundaryPlays = [
  ...topic('overthrow', {
    topic: 'Overthrows', source: book(137), rule: 'Rule 7.05(g)',
    hint: 'Locate the boundary and the base each runner had reached at the pitch and at the release of the throw.',
  }, [
    {
      title: 'An errant first play',
      setup: 'Bases empty. The shortstop makes the first play on a grounder and throws before the batter-runner reaches first. The throw skips into the dugout just after the runner touches first.',
      beats: ['Grounder to short', 'Throw before first touch', 'Ball enters dugout'],
      question: 'Where do you award the batter-runner?', choices: ['Second base', 'Third base'],
      answer: 0, cue: 'First play by infielder',
      explanation: 'The ball is dead in the dugout. On this first play by an infielder, count two bases from the time of the pitch. The touch of first after release is part of that award.',
    },
    {
      title: 'Through a gap in the fence', occupied: [1],
      setup: 'A runner starts on first and reaches second on a hit. The right fielder then throws toward third. The throw goes through a gap in the side fence and out of play.',
      beats: ['Runner touches second', 'Right fielder releases', 'Throw through the fence'],
      question: 'Where does the lead runner go?', choices: ['Third base', 'Home'],
      answer: 1, cue: 'At second on release',
      explanation: 'This throw came from the outfield. Stop play and count two bases from where the runner was when the fielder released it. From second, that takes the runner home.',
    },
    {
      title: 'Back off the chain link',
      setup: 'An infielder throws past first. The ball bounces off the field side of an intact fence and rolls free in foul ground. The batter-runner turns toward second.',
      beats: ['Throw past first', 'Ball rebounds off fence', 'Runner turns for second'],
      question: 'How do you handle the overthrow?', choices: ['Award second', 'Keep it live'],
      answer: 1, cue: 'Ball stayed on the field',
      explanation: 'The overthrow stayed in playable territory. A loose throw can be live on the foul side of the line. The runner can try for second and the defense can make a tag.',
    },
  ]),
  ...topic('wild', {
    topic: 'Escaping pitches', source: book(138), rule: 'Rule 7.05(h)',
    hint: 'Follow the pitch until it comes free, lodges in equipment or crosses a field boundary.',
  }, [
    {
      title: 'A pitch inside the mask', occupied: [2], rule: 'Rule 5.09(g)', source: book(123),
      setup: 'With a runner at second, the first pitch bounces past the bat without a swing. It wedges inside the plate umpire’s mask and stays there.',
      beats: ['Pitch bounces low', 'Past the catcher', 'Ball stays in the mask'],
      question: 'How do you place the runner?', choices: ['Keep at second', 'Award third'],
      answer: 1, cue: 'Lodged in the mask',
      explanation: 'The pitch is trapped in the umpire’s gear. Call time, count ball one and move the runner one base to third.',
    },
    {
      title: 'A hole below the backstop', occupied: [1],
      setup: 'Runner on first. A low pitch for ball two passes the catcher untouched, goes through a hole in the backstop and ends up outside the field.',
      beats: ['Low pitch skips by', 'Through the backstop', 'Ball outside the field'],
      question: 'Where does the runner go?', choices: ['Second base', 'Third base'],
      answer: 0, cue: 'Pitch left the field',
      explanation: 'A pitch straight out of play earns one base. Stop play, send the runner to second and resume with two balls on the batter.',
    },
    {
      title: 'A quick rebound', occupied: [3],
      setup: 'On ball one, the pitch goes by the catcher, hits the padded backstop and rolls freely toward home. The runner at third takes a few steps down the line.',
      beats: ['Pitch past catcher', 'Ball rebounds off padding', 'Runner edges off third'],
      question: 'What is the status of the ball?', choices: ['Dead, award home', 'Live, no award'],
      answer: 1, cue: 'Free on the ground',
      explanation: 'The pitch bounced back onto the field and is free to play. The runner must decide whether to risk a tag at home. Keep watching the play.',
    },
  ]),
  ...topic('umpball', {
    topic: 'Ball hits the umpire', rule: 'Rule 5.09(f)',
    source: liveBall, question: 'What is the status of the ball?', choices: ['Dead ball', 'Live ball'],
    hint: 'Identify the kind of ball that struck the umpire and check the sequence of earlier touches.',
  }, [
    {
      title: 'A pitch off the shin guard', occupied: [2], rule: 'Rule 5.08', source: book(122),
      setup: 'A taken pitch misses outside, strikes the plate umpire’s shin guard and rolls toward the first-base line. The runner at second breaks for third.',
      beats: ['Outside pitch', 'Off umpire’s shin guard', 'Loose ball, runner goes'],
      answer: 1, cue: 'Pitch bounced free',
      explanation: 'A pitch that strikes an umpire and remains free stays in play. Count the ball and follow the runner. There is no automatic advance.',
    },
    {
      title: 'Straight through the middle', occupied: [1],
      setup: 'The league permits the plate umpire to work behind the pitcher. An untouched fair grounder passes the pitcher and strikes that umpire before passing any other infielder.',
      beats: ['Grounder past pitcher', 'No glove touches it', 'Ball hits the umpire'],
      answer: 0, cue: 'No prior defensive touch',
      explanation: 'Stop play for umpire interference. Award first to the batter-runner and move the runner from first to second on the force. Passing the pitcher alone does not remove this protection.',
    },
    {
      title: 'A fingertip changes the path', occupied: [1], source: book(123),
      setup: 'The umpire is working behind the pitcher under a local option. The pitcher gets fingertips on a fair grounder, deflecting it into the umpire’s shoe. It rolls toward short.',
      beats: ['Grounder up the middle', 'Pitcher tips the ball', 'Off the umpire’s shoe'],
      answer: 1, cue: 'Pitcher touched it first',
      explanation: 'The pitcher’s touch came before contact with the umpire. Let the shortstop make a play. The umpire’s shoe gives the offense no award.',
    },
  ]),
  ...topic('detached', {
    topic: 'Detached equipment', source: book(137),
    hint: 'What kind of ball was in motion? Check that equipment was deliberately used and actually touched it.',
  }, [
    {
      title: 'A glove slides into a roller', rule: 'Rule 7.05(c)',
      setup: 'With the bases empty, a fair ground ball gets past the infield. The center fielder deliberately throws a glove along the grass. It strikes the ball and stops it.',
      beats: ['Fair roller to center', 'Glove thrown along grass', 'Glove stops the ball'],
      question: 'How far is the batter-runner protected?', choices: ['Through third', 'Through second'],
      answer: 0, cue: 'Thrown glove made contact',
      explanation: 'Deliberately throwing a glove that touches a fair batted ball earns three bases. Leave the ball live. Going beyond third to try for home puts the runner at risk.',
    },
    {
      title: 'A cap on the relay', rule: 'Rule 7.05(d)',
      setup: 'The batter-runner is still short of first when the left fielder throws to the infield. The shortstop pulls off a cap and deliberately scoops up the errant throw with it.',
      beats: ['Relay from left', 'Shortstop removes cap', 'Cap scoops the throw'],
      question: 'What award applies to the batter-runner?', choices: ['Three bases', 'Two bases'],
      answer: 1, cue: 'Cap touched a throw',
      explanation: 'The cap touched a thrown ball, so the award is two bases. The batter-runner is protected through second. Let the play finish because the ball remains live.',
    },
    {
      title: 'A glove comes up short', rule: 'Rule 7.05(c)',
      setup: 'The right fielder deliberately tosses a glove at a fair grounder rolling toward the corner. The glove lands a foot short of the ball. The ball stays on the field.',
      beats: ['Roller down the line', 'Glove lands short', 'Ball rolls to the corner'],
      question: 'Does the toss earn a base award?', choices: ['Award three bases', 'No award'],
      answer: 1, cue: 'Glove missed the ball',
      explanation: 'The thrown glove never touched the ball. No base award follows from the attempt alone. Keep the play live.',
    },
  ]),
  ...topic('fan', {
    topic: 'Spectator interference', rule: 'Rule 3.16',
    source: articles + 'you-make-the-call-what-is-fan-interference/',
    hint: 'On which side of the boundary did the contact happen? Reconstruct the likely play without it.',
  }, [
    {
      title: 'A foul pop near the seats',
      setup: 'The catcher settles under a foul pop on the field side of a low fence. A spectator reaches onto the field and pulls the ball away. You are certain the catcher would have caught it.',
      beats: ['Foul pop near seats', 'Catcher settles under it', 'Hand reaches onto field'],
      question: 'What is the call on the batter?', choices: ['Batter out', 'Ordinary foul'],
      answer: 0, cue: 'A catch was prevented',
      explanation: 'A spectator reached into the playing area and clearly prevented a catch. Kill the play and call the batter out to restore the result of that catch.',
    },
    {
      title: 'A souvenir beyond the wall',
      setup: 'A fair drive sails over the outfield wall on the fly. A spectator catches it entirely on the seating side while an outfielder reaches over the fence. The fielder never controls the ball.',
      beats: ['Drive clears the wall', 'Glove reaches beyond', 'Fan catches in the seats'],
      question: 'What do you rule?', choices: ['Batter out', 'Home run'],
      answer: 1, cue: 'Beyond the boundary',
      explanation: 'The spectator stayed outside the field. The outfielder can reach beyond the wall to try for a catch but has no protection against a spectator there. Score the home run.',
    },
    {
      title: 'A hand under the rail', source: book(109),
      setup: 'A fair hit rolls into the left-field corner. A spectator reaches under a rail and pushes the ball back toward a fielder. You judge the batter-runner would have made third but no farther.',
      beats: ['Hit down the left line', 'Hand pushes ball back', 'Runner held at second'],
      question: 'Where do you place the batter-runner?', choices: ['Third base', 'Second base'],
      answer: 0, cue: 'Interference cost third',
      explanation: 'Stop play at the spectator’s touch and reconstruct what would have happened without it. Here that means awarding third. Spectator interference has no fixed two-base award.',
    },
  ]),
  ...topic('timeout', {
    topic: 'Calling time', source: liveBall,
    hint: 'Check who made the request, whether the play is over and whether anyone needs immediate attention.',
  }, [
    {
      title: 'A request in a rundown', occupied: [2], rule: 'Rule 5.10(h)',
      setup: 'A runner caught between second and third raises both hands and asks for time to tie a shoe. There is no injury or emergency. A fielder with the ball is closing in.',
      beats: ['Rundown off second', 'Runner requests time', 'Fielder closes in'],
      question: 'What should you do?', choices: ['Stop the rundown', 'Let it continue'],
      answer: 1, cue: 'Play still in progress',
      explanation: 'A routine request does not stop a live rundown. Follow the play until the action ends, then handle the equipment issue.',
    },
    {
      title: 'A substitution at the rail', rule: 'Rule 5.10(d)', source: book(124),
      setup: 'The defense has finished the play. No runner is moving and the pitcher has yet to start a delivery. The manager asks you for time to report a substitution.',
      beats: ['Play settles', 'Manager signals from rail', 'Substitution requested'],
      question: 'How do you handle this request?', choices: ['Call time now', 'Wait for a pitch'],
      answer: 0, cue: 'Action already over',
      explanation: 'Call time to receive the substitution and communicate the change. Once everyone is ready, the plate umpire puts the ball back in play.',
    },
    {
      title: 'A catcher needs help', rule: 'Rule 5.10(c)', source: book(124), safety: true,
      setup: 'After a play ends, the catcher remains on the ground and cannot get up. The ball is still live. The manager has not yet requested time.',
      beats: ['Play has ended', 'Catcher stays down', 'Unable to get up'],
      question: 'What is your first action?', choices: ['Wait for a request', 'Stop play now'],
      answer: 1, cue: 'Injury needs attention',
      explanation: 'Call time promptly and bring in the responsible adults to follow the league’s emergency plan. The umpire does not need a manager’s request to suspend play for an injury.',
    },
  ]),
]

export const callsRounds = [
  {name: 'Interference and obstruction', plays: interferencePlays},
  {name: 'Majors rules', plays: majorsPlays},
  {name: 'Live ball or dead ball', plays: boundaryPlays},
]
