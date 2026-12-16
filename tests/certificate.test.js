import assert from 'node:assert/strict'
import {resolveObjectURL} from 'node:buffer'
import {test} from 'node:test'
import {loadImage} from '@napi-rs/canvas'
import {byId} from '../src/game.js'
import {begin, questions, record} from '../src/academy/exams.js'
import {certificate, downloadCertificate} from '../src/academy/certificate.js'

function completed() {
  const state = {field:true}
  for (const mode of ['game', 'final']) {
    const run = begin(mode, () => .5)
    for (const i of run.ids.keys()) {
      const values = questions(mode, run, i).map(q => q.answer)
      assert.ok(record(mode, run, values))
    }
    state[mode] = run
  }
  return state
}

test('certificate requires a valid final, all game decisions and a field practice report', () => {
  const state = completed()
  const wrong = structuredClone(state)
  const missed = wrong.final.ids.findIndex(id => byId.get(id).safety)
  wrong.final.answers[missed][0] = 1 - wrong.final.answers[missed][0]
  wrong.final.passed = true
  const unfinished = structuredClone(state)
  unfinished.game.answers.pop()
  const shortened = structuredClone(state)
  shortened.final.ids.pop()
  shortened.final.answers.pop()
  for (const invalid of [null, {}, {...state, field:false}, {...state, field:'yes'}, wrong, unfinished, shortened]) {
    assert.equal(certificate('Sam', invalid), null)
    assert.equal(downloadCertificate('Sam', invalid), false)
  }
  for (const name of [null, '  \n ', 'S'.repeat(81), '\u200b', '\u0000']) {
    assert.equal(certificate(name, state), null)
  }
})

test('printable completion record reflects actual score, date, limits and usage terms', t => {
  t.mock.timers.enable({apis:['Date'], now:new Date(2026, 5, 15, 12)})
  const state = completed()
  const missed = state.final.ids.findIndex(id => !byId.get(id).safety)
  state.final.answers[missed][0] = 1 - state.final.answers[missed][0]
  const svg = certificate('Avery Chen', state)
  assert.match(svg, /59 \/ 60 · 98%/)
  assert.match(svg, /June 15, 2026/)
  assert.match(svg, /completed a six-inning game simulation/)
  assert.match(svg, /self-reported field practice/)
  assert.match(svg, /not an official certification or appointment/)
  assert.match(svg, /not affiliated with or endorsed by Little League/)
  assert.match(svg, /SAFE by the SAFE contributors/)
  assert.ok(svg.includes('https://github.com/Hendler/safe'))
  assert.ok(svg.includes('CC BY-NC-ND 4.0'))
  assert.ok(svg.includes('https://creativecommons.org/licenses/by-nc-nd/4.0/'))
  assert.doesNotMatch(svg, /<image|<script|<foreignObject|href=|@import|url\(/i)
})

test('XML preserves names as text, strips invalid characters and fits long names', async () => {
  const state = completed()
  const svg = certificate('  Fā\u0001ye\t李\udfff & <script>"Kit"</script> O’Neil\'  ', state)
  const escaped = 'Fāye 李 &amp; &lt;script&gt;&quot;Kit&quot;&lt;/script&gt; O’Neil&apos;'
  assert.ok(svg.includes('>' + escaped + '</text>'))
  assert.doesNotMatch(svg, /<script>|\u0001|\udfff/u)
  assert.ok(certificate('W'.repeat(80), state).includes('W'.repeat(80) + '</text>'))
  const image = await loadImage(Buffer.from(svg))
  assert.ok(image.height > 0)
  assert.equal(image.width * 7, image.height * 10)
})

test('the download creates a local SVG without putting the learner name in the file name', async t => {
  t.mock.timers.enable({apis:['setTimeout']})
  const link = {
    click() { this.clicked = true },
    remove() { this.removed = true },
  }
  globalThis.document = {
    createElement(tag) { assert.equal(tag, 'a'); return link },
    body:{append(node) { assert.equal(node, link) }},
  }
  t.after(() => { delete globalThis.document })
  assert.ok(downloadCertificate('Taylor Rivera', completed()))
  assert.ok(link.clicked && link.removed)
  assert.equal(link.download, 'safe-readiness.svg')
  const blob = resolveObjectURL(link.href)
  assert.match(blob.type, /^image\/svg\+xml/)
  assert.ok((await blob.text()).includes('Taylor Rivera'))
  t.mock.timers.tick(60000)
  assert.equal(resolveObjectURL(link.href), undefined)
})
