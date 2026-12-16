import {byId} from '../game.js'

// Twelve decisions in a continuous exhibition. The plays between decisions
// are scored automatically. Incorrect answers never rewrite later situations.
const script=[
  ['zone-1','1–2','A groundout starts the game.',
    'How many outs now?', ['One','Two'],1,
    'That edge gives the pitcher strike three. A fly to left ends the half.',0],
  ['force-2','2–1','The home leadoff hitter walks.',
    'What did the defense need at second?', ['A tag','Foot on the bag'],0,
    'The out at first removed the force. A strikeout and a pop-up leave the runner at second.',0],
  ['home-2','0–1','A triple and a pop-up bring up a squeeze bunt.',
    'Does the tag alone retire the runner if possession is lost?', ['Yes','No'],1,
    'The ball comes loose. The run scores and the batter reaches first. A double play ends the half.',1],
  ['time-3','3–2','A single, two strikeouts and a hit to right put runners at the corners.',
    'Which kind of third out did you see?', ['Force','Tag on a steal'],0,
    'The out at second is a force, so the earlier touch of home cannot score.',0],
  ['tag-3','1–0','After one out and a walk, the next pitch is a ball.',
    'How many outs after the play?', ['Two','One'],0,
    'The runner slides past second and is tagged. The batter grounds out on the next pitch.',0],
  ['retouch-2','0–0','A triple follows a strikeout. The runner crosses home on the fly and the defense appeals.',
    'When could the runner leave?', ['First touch','Final control'],0,
    'The runner left after first touch. The run stands. A groundout ends the inning.',1],
  ['hit-2','2–1','One out. The visitor at bat faces a pitch up and in.',
    'Is the ball live after it strikes the hand?', ['Live','Dead'],1,
    'Dead ball. The count goes to 2–2. A strikeout and a groundout follow.',0],
  ['tip-2','1–2','A lineout brings up the home cleanup hitter.',
    'What count do you show next?', ['1–2','2–2'],0,
    'The uncaught foul leaves the count alone. Two fly outs keep it tied.',0],
  ['fly-1','2–0','Two walks and one strikeout. The pop-up lands untouched in fair ground.',
    'Can the defense force the lead runner at third?', ['Yes','No'],1,
    'The batter is out. Both runners hold. The next batter flies out.',0],
  ['box-2','1–1','One out. The next batter steps forward and hits a grounder.',
    'What happens to the ball at contact?', ['Dead ball','Play on'],0,
    'The illegal contact ends the play for out two. A caught liner makes three.',0],
  ['time-2','0–0','Two outs. A triple and a walk have put runners at the corners.',
    'Which happened first?', ['Tag at second','Touch of home'],0,
    'The tag came first. The visitors leave a run on the bases.',0],
  ['third-3','3–2','Two outs. Three walks have loaded the bases. Strike three hits the dirt. The runner from third touches home before the catcher’s throw arrives at first. The first baseman catches it on the bag just before the batter-runner arrives.',
    'Does the run count?', ['Yes','No'],1,
    'With two outs the batter can run despite first being occupied. The ball stays live. Retiring the batter-runner before first cancels the apparent run. The game is tied after six. In this exhibition, extra innings would follow.',0],
]

const score=[0,0]
export const innings=script.map(([id,count,lead,question,choices,answer,result,runs],index)=>{
  const play=byId.get(id), last=index===11
  const before=score.slice()
  score[index%2]+=runs
  const questions=[play,{question,choices,answer}]
  if(last) {
    questions.splice(1,0,
      {question:'After the uncaught strike, is the ball live?',choices:['Dead','Live'],answer:1},
      {question:'Can the catcher instead get a force by touching home with the ball before the runner arrives?',choices:['Yes','No'],answer:0})
    questions.push({question:'Has the home team won?',choices:['Game over','Still tied'],answer:1})
  }
  return {...play,half:(index%2?'Bottom':'Top')+' '+(1+Math.floor(index/2)),count,before,
    after:score.slice(),questions,result,occupied:last?[1,2,3]:play.occupied,
    prompt:last ? lead : lead+' '+(play.prompt??play.setup),
    setup:last ? lead : lead+' '+play.setup}
})
