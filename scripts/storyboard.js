import {credit} from '../src/film/credit.js'

// Plain links also work when this gallery is opened directly from disk.
const text = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function frame(path, label, time) {
  return `<a href="${path}"><img src="${path}" width="768" height="512" alt="" loading="lazy">
    <span>${label} · ${time.toFixed(2)}s</span></a>`
}

export function gallery(plays) {
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Safe · Replay frames</title>
<style>
  *{box-sizing:border-box}body{background:#0b1627;color:#fafafa;max-width:1140px;margin:auto;padding:24px;font:16px/1.45 system-ui}
  h1,h2,p{margin:0 0 .5em}h2{font-size:1.3rem}a{color:inherit}p{max-width:70ch;color:#becde2}
  .credit{font-size:.9rem;overflow-wrap:anywhere}
  nav{display:flex;flex-wrap:wrap;gap:6px;margin:20px 0}nav a{background:#22344e;padding:8px 12px;border-radius:6px;text-decoration:none}
  section{padding:24px 0;border-top:1px solid #34455c}section>a{float:right}section p{font-size:.95rem}
  .strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:16px}
  figure{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:6px}figcaption{grid-column:1/-1;margin-top:10px;font-weight:600}
  img{display:block;width:100%;height:auto;border-radius:6px}figure a{color:#bfd5f2;font-size:.86rem;text-decoration:none}
  span{display:block;padding:4px 0;font-variant-numeric:tabular-nums}a:hover,a:focus{color:#ffd352}
</style>
<header id="top"><h1>Safe · Replay frames</h1>
<p>${plays.length} plays · Six seconds each · 768 × 512 PNG</p>
<p>Open either side of a shot to view the full image.</p>
<p class="credit">${text(credit).replace(/https:\/\/\S+/g, url => `<a href="${url}">${url}</a>`)}</p>
<a href="manifest.json">Shot timings and filenames</a></header>
<nav>${plays.map(p=>`<a href="#${p.id}">${p.id}</a>`).join('')}</nav>
${plays.map(({id,title,setup,shots})=>`<section id="${id}">
  <a href="#top">All plays ↑</a><h2>${id} · ${text(title)}</h2><p>${text(setup)}</p>
  <div class="strip">${shots.map(({label,startSeconds,endSeconds,startFrame,endFrame},i)=>`<figure>
    <figcaption>${i+1} · ${text(label)}</figcaption>
    ${frame(startFrame,'Start',startSeconds)}${frame(endFrame,'End',endSeconds)}
  </figure>`).join('')}</div></section>`).join('')}
</html>\n`
}
