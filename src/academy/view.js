import {byId} from '../game.js'
import {mountReplay} from '../replay.js'
import {icon} from '../icons.js'
import {rulesUrl} from '../terms.js'
import {poster} from '../film/view.js'
import {downloadCertificate} from './certificate.js'
import {begin,grade,ready,readRecord,record,questions,examKey,modes} from './exams.js'
import {innings} from './match.js'
import './exams.css'

const descriptions={
  assessment:['25 calls','Try two or three topics from each round. One replay per play, immediate feedback. Pass with 20 correct.'],
  final:['60 calls','One variation per topic. No hints or replay until you finish. Score at least 54 overall, 5 of 6 per round and every safety call.'],
  game:['6 innings','Call a game from both sides of the plate. Resolve a play in each half inning. Other plays are scored automatically.'],
}
const labels={assessment:'assessment',final:'final exam',game:'game'}
const previews={assessment:'check-1',final:'angle-2',game:'first-1'}
const button=(action,text,style='primary',attrs='')=>
  '<button class="'+style+'" data-exam="'+action+'" '+attrs+'>'+text+'</button>'
const link=(url,label)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+icon('external',14)+'</a>'
const progress=run=>Math.round(run.answers.length/run.ids.length*100)
const heading=title=>'<div class="heading"><h1 tabindex="-1">'+title+'<i aria-hidden="true"></i></h1>'+
  button('home','All exams','secondary')+'</div>'

let data,volatile=false
function read() {
  if(!volatile) {
    try { data=readRecord(localStorage.getItem(examKey)) }
    catch { volatile=true }
  }
  data??={}
}

export function mountExams(main,settings) {
  read()
  let mode,run,stopReplay,index,selected=[],review=false,feedback=false
  const events=new AbortController()
  const q=s=>main.querySelector(s)
  const listen=(el,name,fn)=>el.addEventListener(name,fn,{signal:events.signal})
  function warn() {
    if(volatile && !q('.exam-alert')) main.insertAdjacentHTML('afterbegin',
      '<p class="exam-alert" role="status">Storage unavailable. This exam is saved only for this visit.</p>')
  }
  function save() {
    try {localStorage.setItem(examKey,JSON.stringify(data));volatile=false}
    catch {volatile=true;warn()}
  }
  function render(html) {
    stopReplay?.()
    stopReplay=undefined
    main.innerHTML=html
    warn()
    q('h1')?.focus({preventScroll:true})
    window.scrollTo(0,0)
  }
  function tile(key) {
    const saved=data[key], result=grade(key,saved)
    const {src,size,left,top}=poster(previews[key])
    const name=modes[key].name
    const start=saved?'Resume ':'Start '
    const status=result?(key==='game'?'Completed':result.passed?'Passed':'Try again')+' · '+result.correct+'/'+saved.ids.length:
      saved?saved.answers.length+' of '+saved.ids.length+' submitted':descriptions[key][0]
    return `<article class="exam-tile">
      <div class="photo-tile"><img alt="" src="${src}" style="width:${size}%;height:${size}%;left:-${left}%;top:-${top}%"></div>
      <div class="exam-detail"><div class="exam-status">${status}</div>
      <h2>${name}</h2><p>${descriptions[key][1]}</p>
      ${saved?'<progress aria-label="'+name+' progress" max="100" value="'+progress(saved)+'"></progress>':''}
      ${button(result?'results':'start',result?'View '+labels[key]+' results':start+labels[key],'primary','data-mode="'+key+'"')}
      </div></article>`
  }
  function home() {
    mode=null
    const final=grade('final',data.final)?.passed,game=!!grade('game',data.game)
    render(`<div class="heading"><h1 tabindex="-1">Umpire readiness<i aria-hidden="true"></i></h1></div>
      <p class="exam-intro">Little League Baseball Majors · Regular season</p>
      <div class="catalog exam-options">${Object.keys(modes).map(tile).join('')}</div>
      <section class="history readiness"><h2>Readiness record</h2>
        <p>Pass the final exam and finish the game. Then work with a local mentor on plate positioning, signals and live calls.</p>
        <div class="milestones"><span>${final?'✓':'○'} Final exam</span><span>${game?'✓':'○'} Six innings</span></div>
        <label class="field-check"><input type="checkbox" ${data.field?'checked':''} ${final&&game?'':'disabled'}>On-field practice completed with a mentor</label>
        ${ready(data)?`<form class="cert-form"><label>Name for certificate<input required maxlength="80" name="learner" autocomplete="off"></label><button class="primary">Download certificate</button></form>
        <p>Your name is used only in this download.</p>`:''}
        <p>SAFE is an independent training aid. This personal record uses self-reported field practice and does not certify or appoint an umpire. Scores stay in this browser.</p>
        <div class="exam-links">${link(rulesUrl,'Current rulebooks')}${link('https://www.littleleague.org/help-center/what-is-the-criteria-for-becoming-a-certified-little-league-umpire/','Umpire training')}${link('https://www.littleleague.org/volunteer/','Volunteer steps')}</div>
      </section>`)
  }
  function gameLine(play,after=false) {
    const [away,home]=after?play.after:play.before
    return `<div class="game-line"><b>${play.half}</b><span>Visitors <b>${away}</b></span><span>Home <b>${home}</b></span><span>${after?'After play':'Count '+play.count}</span></div>`
  }
  function show() {
    const game=mode==='game', play=game?innings[index]:byId.get(run.ids[index])
    const list=questions(mode,run,index)
    selected=[]
    const marked=review||feedback
    const right=marked&&list.every((q,i)=>q.answer===run.answers[index][i])
    const title=modes[mode].name
    const position=(index+1)+' of '+run.ids.length
    const source=play.source.includes('spanish-baseball')&&!play.rule.includes('ES')?' · Spanish':''
    const result=()=>`<div class="exam-feedback"><div class="ruling ${right?'correct':'missed'}">${right?'Correct call':'Review this call'}</div>
      ${list.map((item,i)=>`<p class="exam-pick">${list.length>1?item.question+'<br>':''}
        <strong>${item.choices[item.answer]}</strong>${run.answers[index][i]!==item.answer?' · You chose '+item.choices[run.answers[index][i]]:''}</p>`).join('')}
      <p class="reason">${play.explanation}</p>${game?'<p>'+play.result+'</p>'+gameLine(play,true):''}
      <div class="exam-links">${link(play.source,play.rule+source)}${index===11&&game?link(byId.get('time-3').source,'Rule 4.09(a) · Spanish'):''}</div></div>`
    const form=()=>`<p class="setup">${play.prompt??play.setup}</p>
      ${list.map((item,n)=>`<fieldset data-part="${n}"><legend>${item.question}</legend><div class="choices">
        ${item.choices.map((choice,i)=>`<button data-choice="${i}" aria-pressed="false">${choice}</button>`).join('')}
        </div></fieldset>`).join('')}
      ${button('submit','Submit call','primary','disabled')}`
    const next=review?`<div class="exam-nav">${button('back','Previous','secondary',index?'':'disabled')}
      ${button('summary','Results','secondary')}${button('next','Next','primary',index===run.ids.length-1?'disabled':'')}</div>`:button('next','Continue')
    render(heading(title)+(game?gameLine(play):'')+`<div class="workspace exam-work">
      <section class="replay" aria-label="Animated play"></section>
      <section class="call-card"><div class="meta"><span>${review?'Review':'Play'} ${position}</span></div>
      <h2>${play.title}</h2>${marked?(review?'<p class="setup">'+play.setup+'</p>':'')+result()+next:form()}</section></div>`)
    // Bind callbacks to this exact unanswered question. Tearing down an
    // old view after submit, retake or a storage event must not rewind it.
    const active=run, key=mode, step=index
    const limit=marked||game ? null : {
      remaining:mode==='final'||run.replayed?0:1,
      position:run.position??0,
      onReplay(){
        active.replayed=true
        delete active.position
        save()
      },
      remember(position) {
        if(data[key]!==active || active.answers.length!==step ||
           (active.position??0)===position) return
        active.position=position
        save()
      },
    }
    stopReplay=mountReplay(q('.replay'),play,{...settings,speed:1,autoplay:true},marked,()=>{},limit)
  }
  function summary() {
    const result=grade(mode,run)
    const {correct,passed,rounds,marks,critical}=result
    const game=mode==='game'
    render(heading(modes[mode].name)+`<section class="summary exam-results">
      <div class="exam-status">${game?'Six innings complete':passed?'Passed':'More practice needed'}</div>
      <h2>${correct} of ${marks.length} ${game?'plays fully correct':'correct'}</h2>
      ${game?gameLine(innings.at(-1),true):''}
      ${mode==='final'?'<p>At least 54 overall and 5 of 6 per round required. Safety calls missed <strong>'+critical+'</strong> (must be zero).</p>':''}
      <div class="actions">${button('review','Review calls')}${button('again','Retake '+labels[mode],'secondary')}</div>
      <div class="exam-rounds">${game?'':rounds.map(r=>'<p>'+r.name+'<b>'+r.correct+' / '+r.total+'</b></p>').join('')}</div>
      <div class="track">${marks.map((ok,i)=>button('detail',i+1,ok?'correct':'missed','data-index="'+i+'" aria-label="Review play '+(i+1)+', '+(ok?'correct':'missed')+'"')).join('')}</div>
      <p class="note">Select a play to see your answer and the ruling.</p></section>`)
  }
  listen(main,'click',event=>{
    const target=event.target.closest('button')
    if(!target || target.disabled) return
    const {exam,choice}=target.dataset
    if(choice!=null) {
      const part=target.closest('fieldset')
      selected[Number(part.dataset.part)]=Number(choice)
      for(const el of part.querySelectorAll('button')) el.setAttribute('aria-pressed',el===target)
      q('[data-exam=submit]').disabled=!questions(mode,run,index).every((_,i)=>selected[i]!=null)
      return
    }
    if(exam==='home') return home()
    if(exam==='start'||exam==='results') {
      mode=target.dataset.mode
      run=data[mode]??=begin(mode)
      if(exam==='results') return summary()
      index=run.answers.length
      review=feedback=false
      save()
      return show()
    }
    if(exam==='again') {
      if(!window.confirm('Replace this result with a new attempt?')) return
      run=data[mode]=begin(mode)
      review=feedback=false
      index=0
      save()
      return show()
    }
    if(exam==='submit') {
      if(!record(mode,run,selected)) return
      save()
      feedback=mode!=='final'
      if(!feedback) index++
    } else if(exam==='review'||exam==='detail') {
      review=true
      index=Number(target.dataset.index??0)
    } else if(exam==='next'||exam==='back') {
      feedback=false
      index+=exam==='next'?1:-1
    } else if(exam==='summary') return summary()
    else return
    if(index===run.ids.length) summary()
    else show()
  })
  listen(main,'change',event=>{
    if(!event.target.matches('.field-check input')) return
    data.field=event.target.checked
    save()
    const y=scrollY
    home()
    window.scrollTo(0,y)
    q('.field-check input').focus({preventScroll:true})
  })
  listen(main,'submit',event=>{
    event.preventDefault()
    const input=q('[name=learner]')
    if(!downloadCertificate(input.value,data)) {
      input.setCustomValidity('Enter your name.')
      input.reportValidity()
      input.oninput=()=>input.setCustomValidity('')
    }
  })
  listen(window,'storage',event=>{
    if(!volatile&&(event.key===examKey||event.key===null)) {read();home()}
  })
  home()
  return ()=>{stopReplay?.();events.abort()}
}
