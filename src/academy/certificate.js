import {grade, ready, readRecord} from './exams.js'

const xmlEscapes = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;'}
const escape = text => text.replace(/[&<>"']/g, char => xmlEscapes[char])

// Keep names in a single text node. XML 1.0 excludes control characters
// and lone UTF-16 surrogates, even when encoded as numeric entities.
function recipient(name) {
  if (typeof name !== 'string') return ''
  const clean = name.replace(/[^\t\n\r\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, '')
    .trim().replace(/\s+/gu, ' ')
  return clean.length <= 80 && /[\p{L}\p{N}]/u.test(clean) ? clean : ''
}

function nameLine(name) {
  // Keep common names in natural type. Let SVG fit unusually long names or
  // wide scripts to a single line without truncating the learner's name.
  const units = Array.from(name).reduce((n, ch) => {
    if (/[MWmw@]/.test(ch)) return n + 1.15
    if (/[A-Z]|[^\x00-\xff]/u.test(ch)) return n + 1
    return n + .64
  }, 0)
  const size = Math.max(30, Math.min(72, Math.floor(940 / units)))
  const fit = units * size > 955 ? ' textLength="950" lengthAdjust="spacingAndGlyphs"' : ''
  return `<text x="600" y="396" font-size="${size}" font-style="italic"${fit}>${escape(name)}</text>`
}

function milestone(x, label, value) {
  return `<g transform="translate(${x} 513)">
    <path d="M-9 -17 L-2 -10 L12 -25" stroke="#087450" stroke-width="5" fill="none"
      stroke-linejoin="round" stroke-linecap="round"/>
    <text y="18" font-size="15" font-weight="700" letter-spacing="2.1">${label}</text>
    <text y="57" font-size="29" font-weight="700" fill="#087450">${value}</text>
  </g>`
}

export function certificate(name, record) {
  const learner = recipient(name)
  // Re-validate stored IDs and answers before issuing a file. Never rely on
  // a saved score, a passed flag or a shortened list of exam questions.
  const checked = readRecord(JSON.stringify(record))
  if (!learner || !ready(checked)) return null
  const {correct, marks} = grade('final', checked.final)
  const percent = Math.round(100 * correct / marks.length)
  const issued = new Date().toLocaleDateString('en-US', {month:'long', day:'numeric', year:'numeric'})

  return `<svg xmlns="http://www.w3.org/2000/svg" width="10in" height="7in" viewBox="0 0 1200 840"
    font-family="Arial, Helvetica, sans-serif" fill="#101e35" role="img" aria-labelledby="title description">
    <title id="title">SAFE umpire readiness certificate of completion</title>
    <desc id="description">${escape(learner)} passed the final exam with ${correct} of ${marks.length} correct, completed a six-inning game simulation and self-reported field practice. Issued ${issued}. Independent practice record only.</desc>
    <style>@page { size: landscape; margin: 10mm }</style>
    <rect width="1200" height="840" fill="#fffdf8"/>
    <rect x="25" y="25" width="1150" height="790" fill="none" stroke="#101e35" stroke-width="4"/>
    <path d="M25 25 H220 M980 815 H1175" stroke="#e63531" stroke-width="8"/>
    <g transform="translate(77 81)">
      <path d="M-14 -7 H17 M-6 4 H21 M1 15 H24" stroke="#e63531" stroke-width="5" stroke-linecap="round"/>
      <circle cx="33" r="22" fill="#fff" stroke="#101e35" stroke-width="2.5"/>
      <path d="M20 -17 Q37 -1 20 17 M46 -17 Q29 -1 46 17" fill="none" stroke="#e63531" stroke-width="3" stroke-dasharray="4 2" transform="rotate(-25 33 0)"/>
      <text x="65" y="15" font-size="42" font-weight="900" font-style="italic" letter-spacing="-1.5">SAFE</text>
    </g>
    <g text-anchor="end">
      <text x="1134" y="74" font-size="14" font-weight="700" letter-spacing="2.8">ISSUED</text>
      <text x="1134" y="102" font-size="22">${issued}</text>
    </g>
    <path d="M65 128 H547 M653 128 H1135" stroke="#cdd3d0" stroke-width="2"/>
    <g transform="translate(600 128)">
      <path d="M0 29 L-29 0 L0 -29 L29 0 Z" fill="none" stroke="#087450" stroke-width="2.5"/>
      <path d="M-37 0 l8 -8 8 8 -8 8 Z M-8 -29 l8 -8 8 8 -8 8 Z M21 0 l8 -8 8 8 -8 8 Z" fill="#087450"/>
      <path d="M-8 21 H8 V30 L0 36 L-8 30 Z" fill="#e63531"/>
    </g>
    <g text-anchor="middle">
      <text x="600" y="208" font-size="18" font-weight="700" letter-spacing="4" fill="#087450">CERTIFICATE OF COMPLETION</text>
      <g font-family="Georgia, 'Times New Roman', serif">
        <text x="600" y="284" font-size="75" font-weight="bold">Umpire readiness</text>
        ${nameLine(learner)}
      </g>
      <path d="M275 418 H925" stroke="#e63531" stroke-width="2.5"/>
      <text x="600" y="456" font-size="23">Completed SAFE’s independent youth baseball umpire training</text>
      <path d="M430 492 V583 M770 492 V583" stroke="#cdd3d0" stroke-width="2"/>
      ${milestone(260, 'FINAL EXAM', correct + ' / ' + marks.length + ' · ' + percent + '%')}
      ${milestone(600, 'SIX-INNING GAME', 'Completed')}
      ${milestone(940, 'FIELD PRACTICE', 'Self-reported')}
      <rect x="65" y="621" width="1070" height="89" rx="8" fill="#edf4ef"/>
      <text x="600" y="657" font-size="21" font-weight="bold">This independent training record is not an official certification or appointment.</text>
      <text x="600" y="687" font-size="19">SAFE is not affiliated with or endorsed by Little League International.</text>
      <text x="600" y="752" font-size="17">SAFE by the SAFE contributors · https://github.com/Hendler/safe</text>
      <text x="600" y="780" font-size="17">CC BY-NC-ND 4.0 · https://creativecommons.org/licenses/by-nc-nd/4.0/</text>
    </g>
  </svg>`
}

export function downloadCertificate(name, record) {
  const svg = certificate(name, record)
  if (!svg) return false
  const link = document.createElement('a')
  const url = URL.createObjectURL(new Blob([svg], {type:'image/svg+xml;charset=utf-8'}))
  link.href = url
  link.download = 'safe-readiness.svg'
  document.body.append(link)
  try {
    link.click()
    return true
  } finally {
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 60000)
  }
}
