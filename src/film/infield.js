// All positions refer to a single 768 × 512 photograph. Repeat a ball
// position to freeze the instant under review while the camera moves in.
function shot(sheet,cell,at,caption,details={}) {
  return {sheet,cell,at,caption,...details}
}

const scoop=()=>shot('infield',0,0,'Ground ball',{
  ball:[[0,738,355,19],[.3,666,425,18],[.55,605,395,16],[.8,526,406,14],[1,526,406,14]],
  zoom:[1,1.14,520,404],
})
const throwing=at=>shot('infield',1,at,'The throw',{
  ball:[[0,591,100,14],[.45,687,76,15],[1,815,57,16]],zoom:[1.08,1,580,100],
})
function first(n) {
  const high=n===3
  // Keep one zoom center through the approach and the freeze. Changing
  // the pivot at the cut displaced the ball even at identical scale.
  const focus=high?[367,0]:[370,399]
  const scale=high?1.06:1.08
  // Position and apparent radius at the two cuts, sampled from the same
  // throw as the final contact. The shorter throw freezes outside the mitt.
  const [middle,close]=[
    [[204.15,156.88,14.22],[328.87,191.40,12.23]],
    [[194.25,158.23,13.92],[307.65,194.34,11.79]],
    [[228.55,43.84,14.20],[374.64,45.09,12.19]],
  ][n-1]
  const wide=shot('first',0,.35,'At first',{
    ball:[high?[0,24,54,17]:[0,30,120,17],[1,...middle]],
    zoom:[1,scale,...focus],
  })
  const approach=shot(high?'first':'mid-run-plant',high?1:0,.52,'Ball in flight',{
    ball:[[0,...middle],[1,...close]],
    zoom:[scale,scale,...focus],
  })
  const decisive=[
    shot('mid-run-first',3,.69,'At the glove',{
      ball:[[0,...close],[.44,406,218,11],[1,406,218,11]],
      rings:[[404,219,42,.44],[394,422,36,.44],[324,390,34,.56]],
      zoom:[scale,1.48,...focus],
    }),
    shot('first',2,.69,'At the bag',{
      ball:[[0,...close],[.26,350,211,11],[1,350,211,11]],
      rings:[[350,211,28,.26],[338,429,39,.26]],zoom:[scale,1.48,...focus],
    }),
    shot('first',3,.69,'High throw',{
      ball:[[0,...close],[.42,461,51,11],[1,461,51,11]],
      rings:[[464,51,42,.42],[533,387,48,.42],[340,430,41,.5]],zoom:[scale,scale,...focus],
    }),
  ]
  return [scoop(),throwing(.2),wide,approach,decisive[n-1]]
}

function swing(pop) {
  const contact=pop?[163,146]:[163,182]
  return [
    shot('swing',0,0,'The pitch',{ball:[[0,2,136,15],[1,68,145,14]]}),
    shot('swing',1,.12,'Stride',{ball:[[0,68,145,14],[1,116,155,13]],zoom:[1.06,1.09]}),
    shot('swing',2,.22,'Bat contact',{
      ball:[[0,116,155,13],[.28,...contact,12],[.54,...contact,12],[1,91,pop?68:293,12]],
      zoom:[1.09,1.13,280,256],
    }),
  ]
}

function fly(n) {
  return [
    ...swing(true),
    shot('swing',3,.38,'Pop-up',{ball:[[0,91,68,12],[.48,31,-32,11],[1,31,-32,11]],zoom:[1.13,1]}),
    shot('infield',3,.55,['Runners on first and second','Runner on first','Bases loaded'][n-1],{
      ball:[[0,562,-70,12],[.33,527,-27,12],[.66,497,20,12],[1,489,37,12]],
      rings:[[487,48,42,.62]],zoom:[1,1.48,439,0],
    }),
  ]
}

function fair(n) {
  if(n===3) return [...swing(false),
    shot('chalk',2,.4,'Approaching first',{
      ball:[[0,345,355,38],[.19,367,398,33],[.38,391,255,26],[.57,414,166,22],
        [.72,434,140,19],[.87,461,148,16],[1,488,168,14]],rings:[[437,213,79,.6]],
      zoom:[1,1.29,465,206],
    }),
    shot('chalk',2,.8,'Beyond the bag',{
      ball:[[0,488,168,14],[.2,527,184,12],[.39,577,177,11],[.63,622,185,10],[1,657,185,9]],
      rings:[[436,213,79],[622,185,53,.47]],zoom:[1.29,1.37,465,206],
    }),
  ]
  const line=n===1
  return [...swing(false),shot('chalk',1,.4,'First-base line',{
    ball:line?[[0,219,486,39],[.24,304,411,38],[.51,366,326,37],[.76,410,245,36],[.92,422,223,35],[1,423,221,35]]:
      [[0,77,383,39],[.25,205,336,38],[.52,371,284,37],[.78,523,255,36],[.92,571,249,35],[1,580,248,35]],
    zoom:[1,1.23,445,247],ground:true,
  }),shot('chalk',1,.8,'At rest',{
    ball:line?[[0,423,221,35],[1,423,221,35]]:[[0,580,248,35],[1,580,248,35]],
    rings:[line?[423,221,62]:[580,248,62]],ground:true,zoom:[1.23,1.51,445,247],
  })]
}

function plate(n) {
  const end=[[383,64],[685,187],[395,355]][n-1]
  const path=[
    [[.36,381,192,10.5],[.65,379,102,10.5],[.85,383,64,10.5]],
    [[.34,525,261,10.5],[.56,611,216,10.5],[.84,685,187,10.5]],
    [[.27,418,337,10.5],[.46,430,322,10.5],[.83,395,355,10.5]],
  ][n-1]
  return [...swing(false),shot('chalk',3,.38,'Off home plate',{
    ball:[[0,275,40,43],[.27,322,120,42],[.54,373,264,41],[.75,373,264,41],[1,399,191,38]],
    rings:[[373,264,63,.54]],zoom:[1,1.16,375,201],
  }),shot('chalk',0,.63,'Where it stops',{
    ball:[[0,382,352,10.5],...path,[1,...end,path.at(-1)[3]]],ground:true,
    rings:[[...end,38,.83]],zoom:[1,1.24,...end],
  })]
}

function box(n) {
  const [batX,batY]=n===1?[286,260]:[306,295]
  const foot=[[365,344,37],[511,372,53],[510,350,57]][n-1]
  return [
    shot('box',0,0,'The pitch',{
      ball:[[0,634,419,16],[.52,482,356,13],[1,389,311,11]],zoom:[1,1.1,385,316],
    }),
    shot('box',n,.38,'At contact',{
      ball:[[0,389,311,11],[.23,batX,batY,10],[1,batX,batY,10]],
      rings:[[batX,batY,29,.23],[...foot,.28]],zoom:[1.1,1.83,foot[0]-65,foot[1]],
    }),
  ]
}

const waitAtThird=at=>shot('bases',0,at,'On third',{rings:[[198,400,40]],zoom:[1,1.21,202,416]})
const leaves=at=>shot('bases',1,at,'Break for home',{rings:[[145,391,78]],zoom:[1.08,1,115,400]})
const touch=at=>shot('catch',1,at,'First touch',{
  ball:[[0,488,6,13],[.4,451,54,12],[1,451,54,12]],rings:[[451,54,34,.4]],zoom:[1,1.36,435,0],
})
const secure=at=>shot('control',2,at,'Catch secured',{rings:[[381,82,45]],zoom:[1,1.36,391,0]})
function retouch(n) {
  const appeal=shot('bases',3,.78,'Appeal at third',{
    ball:[[0,16,63,16],[.42,171,93,13],[1,171,93,13]],rings:[[182,95,43,.42],[251,406,43,.42]],
    zoom:[1,1.17,200,259],
  })
  if(n===2) return [waitAtThird(0),touch(.18),leaves(.38),secure(.58),appeal]
  const start=[waitAtThird(0),leaves(.13),touch(.32),secure(.48)]
  if(n===3) start.push({...waitAtThird(.61),caption:'Back at third'})
  return [...start,appeal]
}

const atSecond=at=>shot('force',0,at,'Approaching second',{zoom:[1.05,1,540,311]})
function forceOut(at) {
  return shot('force',1,at,'At second',{
    ball:[[0,793,99,13],[.29,749,119,12],[.47,721,133,11],[1,721,133,11]],
    rings:[[718,133,41,.47],[391,413,44,.47],[282,371,50,.54]],zoom:[1,1.17,736,310],
  })
}

function force(n) {
  if(n===3) return [scoop(),shot('infield',2,.2,'Runner from first'),throwing(.39),atSecond(.52),
    shot('force',2,.7,'At second',{
      ball:[[0,817,52,14],[.44,751,85,12],[1,751,85,12]],rings:[[346,416,52],[741,100,23,.43]],
      zoom:[1,1.17,754,310],
    })]
  const start=n===1?scoop():shot('force',3,0,'Batter out at first',{
    ball:[[0,762,78,15],[.56,621,112,12],[1,621,112,12]],
    rings:[[466,432,56,.56],[621,112,44,.56]],zoom:[1,1.09,542,300],
  })
  return [start,throwing(.28),atSecond(.46),forceOut(.65)]
}

function time(n) {
  const home=at=>shot('bases',2,at,'Home plate',{
    rings:[[393,450,48]],zoom:[1,1.58,388,505],
  })
  const tag=at=>shot('tag',1,at,'Tag at second',{
    rings:[[342,361,43],[439,394,34]],zoom:[1.07,1.5,391,426],
  })
  const approach=shot('tag',0,.22,'At second',{
    ball:[[0,55,86,19],[.45,241,151,16],[.8,352,229,12],[1,352,229,12]],
  })
  if(n===3) return [leaves(0),atSecond(.22),home(.43),forceOut(.69)]
  return [leaves(0),approach,...(n===1?[home(.43),tag(.7)]:[tag(.43),home(.7)])]
}

const sequences={first,fly,fair,plate,box,retouch,force,time}
export function infield(id) {
  const match=/^([a-z]+)-([123])$/.exec(id)
  if(match && Object.hasOwn(sequences,match[1])) return sequences[match[1]](Number(match[2]))
}
