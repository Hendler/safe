import {test} from 'node:test'
import assert from 'node:assert/strict'
import {answer, byId, drills, initial, lineup, restore, storageKey, topics} from '../src/game.js'
import {begin, examKey, grade, questions, readRecord, ready, record} from '../src/academy/exams.js'
import {innings} from '../src/academy/match.js'

const topic = id => byId.get(id).topic
const saveAndReload = data => readRecord(JSON.stringify(data))
const correct = (mode, run, index) => questions(mode, run, index).map(q => q.answer)

function finish(mode, run, misses = []) {
  for (let i = run.answers.length; i < run.ids.length; i++) {
    const values = correct(mode, run, i)
    if (misses.includes(run.ids[i])) values[0] = 1 - values[0]
    assert.equal(record(mode, run, values), true)
  }
  return run
}

test('assessment distributes 25 topics across all rounds, final covers every topic and critical area', () => {
  const before = [...lineup]
  const safetyTopics = new Set(lineup.filter(id => byId.get(id).safety).map(topic))
  assert.ok(safetyTopics.size > 0)
  for (const draw of [0, .4, .999]) {
    const assessment = begin('assessment', () => draw)
    assert.equal(assessment.ids.length, 25)
    assert.equal(new Set(assessment.ids.map(topic)).size, 25)
    const counts = drills.map(round => assessment.ids.filter(id => round.ids.includes(id)).length)
    assert.deepEqual(counts.sort(), [2,2,2,2,2,3,3,3,3,3])
    const final = begin('final', () => draw)
    assert.equal(final.ids.length, 60)
    assert.deepEqual(new Set(final.ids.map(topic)), new Set(topics))
    const critical = final.ids.filter(id => byId.get(id).safety)
    assert.deepEqual(new Set(critical.map(topic)), safetyTopics)
    assert.deepEqual(saveAndReload({assessment, final}), {assessment, final})
  }
  assert.notDeepEqual(begin('final', () => 0).ids, begin('final', () => .999).ids)
  assert.deepEqual(lineup, before)
  assert.throws(() => begin('unknown'))
})

test('practice progress, assessment replay limits and final answers survive in separate records', () => {
  assert.notEqual(examKey, storageKey)
  const practice = initial()
  answer(practice, 1)
  const saved = JSON.stringify(practice)
  const assessment = begin('assessment'), final = begin('final')
  assessment.replayed = true
  const choice = [1]
  assert.ok(record('final', final, choice))
  choice[0] = 0
  const state = saveAndReload({assessment, final})
  assert.deepEqual(state.final.answers, [[1]])
  assert.equal(state.assessment.replayed, true)
  assert.ok(record('assessment', state.assessment, [0]))
  assert.equal(state.assessment.replayed, false)
  assert.equal(grade('assessment', state.assessment), null)
  state.assessment = begin('assessment')
  assert.deepEqual(state.assessment.answers, [])
  assert.deepEqual(state.final, final)
  assert.deepEqual(restore(saved), practice)
  assert.deepEqual(readRecord(saved), {})
  assert.deepEqual(restore(JSON.stringify(state)), initial())
})

test('invalid or incomplete choices cannot advance a half-inning or change its replay flag', () => {
  const game = begin('game')
  game.replayed = true
  for (const invalid of [null, true, [], [0], [1,0,1], ['1',0], [2,0], [1,false]]) {
    assert.equal(record('game', game, invalid), false)
    assert.equal(game.answers.length, 0)
    assert.equal(game.replayed, true)
  }
  finish('game', game)
  assert.equal(record('game', game, [0,1]), false)
  assert.equal(game.answers.length, 12)
})

test('restore drops broken runs without losing other modes or accepting fake grades', () => {
  for (const value of [null, '{', '"passed"', 'null']) assert.deepEqual(readRecord(value), {})
  const assessment = begin('assessment')
  const final = begin('final')
  const game = begin('game')
  for (const corrupt of [
    run => { run.ids[0] = 'missing' },
    run => { run.ids.pop() },
    run => { run.ids[1] = run.ids[0] },
    run => { run.ids[1] = lineup.find(id => id !== run.ids[0] && topic(id) === topic(run.ids[0])) },
    run => { run.answers = [[2]] },
    run => { run.answers = [[1,0]] },
    run => { run.answers = Array(61).fill([0]) },
    run => {
      const index = run.ids.findIndex(id => id.startsWith('pregame-'))
      assert.ok(byId.get(run.ids[index]).safety)
      run.ids[index] = 'pregame-1'
    },
  ]) {
    const damaged = structuredClone(final)
    corrupt(damaged)
    assert.deepEqual(saveAndReload({assessment, final:damaged, game}), {assessment, game})
  }
  // Still 25 different topics, but five rounds have no representation.
  const biased = {...assessment, ids:topics.slice(0, 25).map(t => lineup.find(id => topic(id) === t))}
  assert.deepEqual(saveAndReload({assessment:biased, game}), {game})
  game.ids.reverse()
  assert.deepEqual(saveAndReload({game, field:'true', passed:true, ready:true}), {})
  assert.equal(ready(saveAndReload({field:true, final:{passed:true}, game})), false)
})

test('assessment accepts 20 of 25, rejects 19 and keeps unfinished scores hidden', () => {
  const run = begin('assessment')
  assert.equal(grade('assessment', run), null)
  for (const misses of [5,6]) {
    const attempt = finish('assessment', structuredClone(run), run.ids.slice(0, misses))
    const result = grade('assessment', attempt)
    assert.equal(result.correct, 25 - misses)
    assert.equal(result.passed, misses === 5)
  }
})

test('final checks overall score, each round and critical decisions independently', () => {
  const final = begin('final')
  const noncritical = drills.map(d => final.ids.filter(id => d.ids.includes(id) && !byId.get(id).safety))
  const distributed = noncritical.map(ids => ids[0]).filter(Boolean)
  const mark = misses => grade('final', finish('final', structuredClone(final), misses))
  const minimum = mark(distributed.slice(0, 6))
  assert.equal(minimum.correct, 54)
  assert.equal(minimum.passed, true)
  assert.equal(minimum.rounds.length, 10)
  assert.ok(minimum.rounds.every(r => r.total === 6 && r.correct >= 5))
  const below = mark(distributed.slice(0, 7))
  assert.equal(below.correct, 53)
  assert.equal(below.passed, false)
  const weakRound = mark(noncritical[0].slice(0, 2))
  assert.equal(weakRound.correct, 58)
  assert.equal(weakRound.rounds[0].correct, 4)
  assert.equal(weakRound.passed, false)
  const safety = mark([final.ids.find(id => byId.get(id).safety)])
  assert.equal(safety.correct, 59)
  assert.equal(safety.critical, 1)
  assert.equal(safety.passed, false)
})

test('a six-inning game carries its score and grades the last play as five linked decisions', () => {
  const game = begin('game')
  assert.equal(innings.length, 12)
  assert.deepEqual(game.ids, innings.map(p => p.id))
  let score = [0,0]
  for (const [i, play] of innings.entries()) {
    assert.equal(play.half, (i % 2 ? 'Bottom ' : 'Top ') + (1 + Math.floor(i / 2)))
    assert.match(play.count, /^[0-3]–[0-2]$/)
    assert.deepEqual(play.before, score)
    assert.equal(play.after[1 - i % 2], score[1 - i % 2])
    assert.ok(play.after[i % 2] >= score[i % 2])
    score = play.after
    assert.ok(play.result && play.setup)
    const values = correct('game', game, i)
    assert.ok(values.length >= 2)
    if (i === 11) {
      assert.equal(play.outs, 2)
      assert.deepEqual(play.occupied, [1,2,3])
      assert.deepEqual(play.questions.map(q => q.choices[q.answer]),
        ['Yes, may run', 'Live', 'Yes', 'No', 'Still tied'])
      assert.equal(record('game', game, values.slice(0, 4)), false)
      assert.equal(grade('game', game), null)
      values[4] = 1 - values[4]
    }
    assert.ok(record('game', game, values))
  }
  assert.deepEqual(score, [1,1])
  const result = grade('game', saveAndReload({game}).game)
  assert.equal(result.correct, 11)
  assert.equal(result.marks.at(-1), false)
})

test('readiness requires a passing final, completed game and field evaluation together', () => {
  const final = finish('final', begin('final'))
  const game = finish('game', begin('game'))
  const complete = saveAndReload({field:true, final, game})
  assert.equal(ready(complete), true)
  for (const key of ['field','final','game']) {
    assert.equal(ready({...complete, [key]:undefined}), false)
  }
  const incomplete = structuredClone(complete)
  incomplete.game.answers.pop()
  assert.equal(ready(saveAndReload(incomplete)), false)
  const critical = final.ids.findIndex(id => byId.get(id).safety)
  final.answers[critical][0] = 1 - final.answers[critical][0]
  assert.equal(ready(saveAndReload({field:true, final, game})), false)
})

test('a pending exam keeps its playback position until that call is submitted',()=>{
  const final=begin('final')
  final.position=1
  const restored=saveAndReload({final}).final
  assert.equal(restored.position,1)
  record('final',restored,[0])
  assert.equal(restored.position,undefined)
  for(const position of [-1,'1',Infinity,1.05]) {
    assert.equal(saveAndReload({final:{...final,position}}).final.position,undefined)
  }
})

test('time-play prompts withhold the event that the second call asks about',()=>{
  const grounder=innings.find(play=>play.id==='time-3')
  const steal=innings.find(play=>play.id==='time-2')
  assert.doesNotMatch(grounder.prompt,/force/i)
  assert.doesNotMatch(steal.prompt,/moment later|tagged out/i)
  assert.match(grounder.setup,/forces out/)
  assert.match(steal.setup,/moment later/)
})
