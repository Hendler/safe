import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {byId, lineup, storageKey} from '../src/game.js'
import {originals, story} from '../src/film/story.js'
import {photoVersions} from '../src/film/photo-versions.js'
import {reviewKey, restoreReviews, getReview, updateReview, reviewSummary, reviewReport} from '../src/film/reviews.js'

test('reviews are per shot, separate from practice and survive storage round trips', () => {
  assert.notEqual(reviewKey, storageKey)
  const reviews = restoreReviews(null)
  const id = 'first-1'
  updateReview(reviews, id, 0, {status: 'revise', note: 'Check foot'})
  updateReview(reviews, id, 0, {status: 'ready'})
  updateReview(reviews, id, 1, {status: 'revise'})
  updateReview(reviews, id, 1, {note: 'a'.repeat(2100)})
  const loaded = restoreReviews(JSON.stringify(reviews))
  assert.deepEqual(getReview(loaded, id, 0), {status:'ready', note:'Check foot'})
  assert.equal(getReview(loaded, id, 1).note.length, 2000)
  const total = story(id).length
  assert.deepEqual(reviewSummary(loaded, id), {total, ready:1, revise:1, pending:total-2})
  assert.deepEqual(getReview(loaded, 'first-2', 0), {status:'pending', note:''})
})

test('original review notes follow the key frames and never appear on inserts', () => {
  const legacy = {}
  for (const id of lineup.filter(id => !byId.get(id).beats)) {
    const sequence = originals(id)
    sequence.forEach((shot, index) => {
      const key = `${id}:${index}`
      legacy[key] = {
        status:'ready', note:key,
        signature:JSON.stringify([id, index, photoVersions[shot.sheet], shot, sequence[index+1]?.at ?? 1]),
      }
    })
  }
  assert.equal(Object.keys(legacy).length, 200)
  const reviews = restoreReviews(JSON.stringify(legacy))
  const {plays, summary} = reviewReport(reviews)
  assert.equal(summary.total, 1002)
  for (const {id, shots} of plays) {
    if (byId.get(id).beats) {
      const total = story(id).length
      assert.deepEqual(reviewSummary(reviews, id), {total, ready:0, revise:0, pending:total})
      assert.ok(shots.every(shot => !shot.note), id)
      continue
    }
    const ending = originals(id).at(-1)
    for (const [index, {note, status}] of shots.entries()) {
      if (index % 3) {
        assert.equal(note, '')
        assert.equal(status, 'pending')
      } else {
        assert.equal(note, `${id}:${index/3}`)
        const unchanged = index === shots.length - 1 && !ending.ball
        assert.equal(status, unchanged ? 'ready' : 'pending', note)
      }
    }
  }

  // Updating the two inserts must leave the old second shot untouched.
  updateReview(reviews, 'first-1', 1, {status:'ready', note:'Transfer'})
  updateReview(reviews, 'first-1', 2, {status:'revise', note:'Hand'})
  const loaded = restoreReviews(JSON.stringify(reviews))
  assert.deepEqual(getReview(loaded, 'first-1', 1), {status:'ready', note:'Transfer'})
  assert.deepEqual(getReview(loaded, 'first-1', 2), {status:'revise', note:'Hand'})
  assert.deepEqual(getReview(loaded, 'first-1', 3), {status:'pending', note:'first-1:1'})
})

test('existing reviews survive all 510 academy shots being marked and saved', () => {
  const reviews = {}
  for (const id of lineup) {
    story(id).forEach((_, i) => updateReview(reviews, id, i, {
      status:byId.get(id).beats ? 'revise' : 'ready', note:id + '/' + i,
    }))
  }
  const saved = restoreReviews(JSON.stringify(reviews))
  assert.deepEqual(reviewSummary(saved), {total:1002, ready:492, revise:510, pending:0})
  for (const id of lineup) {
    story(id).forEach((_, i) => assert.equal(getReview(saved, id, i).note, id + '/' + i))
  }
})

test('editing only the outgoing cut or ball track reopens the affected shot', () => {
  for (const edit of [
    signature => { signature[4] -= .01 },
    signature => { signature[3].ball[0][1] += 6 },
  ]) {
    const reviews = {}
    updateReview(reviews, 'first-1', 0, {status:'ready', note:'Watch the bounce'})
    updateReview(reviews, 'first-1', 1, {status:'ready'})
    const signature = JSON.parse(reviews['first-1:0'].signature)
    edit(signature)
    reviews['first-1:0'].signature = JSON.stringify(signature)
    const loaded = restoreReviews(JSON.stringify(reviews))
    assert.deepEqual(getReview(loaded, 'first-1', 0), {status:'pending', note:'Watch the bounce'})
    assert.equal(getReview(loaded, 'first-1', 1).status, 'ready')
  }
})

test('invalid storage, unknown shots and stale approvals cannot mark an edit ready', () => {
  for (const raw of ['not JSON', 'null', '[]', '{"__proto__":true}', '{"first-1:0":{"status":"ready"}}']) {
    assert.deepEqual(restoreReviews(raw), {})
  }
  const reviews = {}
  updateReview(reviews, 'unknown', 0, {status:'ready'})
  updateReview(reviews, 'first-1', -1, {status:'ready'})
  assert.deepEqual(reviews, {})
  updateReview(reviews, 'first-1', 0, {status:'ready', note:'Check ball'})
  updateReview(reviews, 'first-1', 1, {status:'ready'})
  const photo = photoVersions[story('first-1')[0].sheet]
  const saved = JSON.stringify(reviews)
  assert.ok(saved.includes(photo))
  const edited = restoreReviews(saved.replace(photo, 'older-photo'))
  assert.deepEqual(getReview(edited, 'first-1', 0), {status:'pending', note:'Check ball'})
  assert.equal(getReview(edited, 'first-1', 1).status, 'ready')
})

test('review report follows export order with contiguous six-second cuts and clean frame paths', () => {
  const reviews = {}
  updateReview(reviews, 'first-1', 1, {status:'revise', note:'Glove'})
  const {plays, summary} = JSON.parse(JSON.stringify(reviewReport(reviews)))
  assert.equal(plays.length, 180)
  assert.deepEqual(plays.map(play => play.id), lineup)
  const total = plays.reduce((n, play) => n + play.shots.length, 0)
  assert.deepEqual(summary, {total, pending:total-1, ready:0, revise:1})
  assert.equal(plays[0].shots[1].note, 'Glove')
  assert.equal(plays[0].shots[1].status, 'revise')
  for (const {id, shots, firstFrame, lastFrame} of plays) {
    assert.equal(shots.length, story(id).length)
    assert.equal(firstFrame, shots[0].startFrame)
    assert.equal(lastFrame, shots.at(-1).endFrame)
    let time = 0
    for (const [i, shot] of shots.entries()) {
      assert.equal(shot.startSeconds, time)
      assert.ok(shot.endSeconds > time)
      time = shot.endSeconds
      const prefix = `${id}/${id}-${String(i + 1).padStart(2, '0')}`
      assert.equal(shot.startFrame, prefix + '-a-start.png')
      assert.equal(shot.endFrame, prefix + '-b-end.png')
    }
    assert.equal(time, 6)
  }
})

test('review signatures track the current photographs', () => {
  const script = fileURLToPath(new URL('../scripts/photo-versions.js', import.meta.url))
  execFileSync(process.execPath, [script, '--check'])
  for (const id of lineup) for (const {sheet} of story(id)) assert.ok(photoVersions[sheet], sheet)
})

test('the decision diagram review depends on the route and event sequence',()=>{
  const reviews={}
  updateReview(reviews,'struck-1',3,{status:'ready',note:'Verify runner'})
  const current=reviews['struck-1:1']
  const signature=JSON.parse(current.signature)
  const [, , tracks,,beats]=signature[2]
  assert.equal(tracks[0][0],'ball')
  assert.deepEqual(beats,byId.get('struck-1').beats)
  tracks[0].at(-1)[0]++
  current.signature=JSON.stringify(signature)
  assert.deepEqual(getReview(restoreReviews(JSON.stringify(reviews)),'struck-1',3),
    {status:'pending',note:'Verify runner'})
})

test('new poses preserve notes on the original three cues and diagram', () => {
  for (const id of ['check-2','illegal-2']) {
    const old = Object.fromEntries(['0','0:1','0:2','1'].map((key,i)=>
      [id+':'+key, {note:'beat '+i, status:'ready', signature:'old'}]))
    const restored = restoreReviews(JSON.stringify(old))
    const notes = story(id).map((_,i)=>getReview(restored,id,i).note)
    assert.deepEqual(notes,['beat 0','','beat 1','','beat 2','','beat 3'])
    assert.equal(reviewSummary(restored,id).pending,7)
  }
})

test('a changed photo sheet cannot invalidate the same approved diagram', () => {
  const id='check-2', index=story(id).length-1
  const reviews={}
  updateReview(reviews,id,index,{status:'ready',note:'Keep this angle'})
  const stored=reviews[id+':1']
  const signature=JSON.parse(stored.signature)
  signature[3]={
    sheet:'ac-bat',cell:0,grid:3,caption:byId.get(id).topic,zoom:[1,1],
    at:.48,board:id,beats:byId.get(id).beats,
  }
  stored.signature=JSON.stringify(signature)
  const restore=()=>getReview(restoreReviews(JSON.stringify(reviews)),id,index)
  assert.deepEqual(restore(),{status:'ready',note:'Keep this angle'})
  signature[3].at=.50
  stored.signature=JSON.stringify(signature)
  assert.deepEqual(restore(),{status:'pending',note:'Keep this angle'})
})
