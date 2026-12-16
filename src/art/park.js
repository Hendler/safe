// Side elevation of the ballpark. All coordinates are in the 960 × 640 play space.
// Keep the skyline, wall and playing surface separate for reuse in other camera angles.
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');

function scenery() {
  return `
    <linearGradient id="park-sky" x2="0" y2="1">
      <stop stop-color="#65b7e7"/><stop offset=".54" stop-color="#afe2f0"/>
      <stop offset="1" stop-color="#fff4cc"/>
    </linearGradient>
    <linearGradient id="park-cloud" x2="0" y2="1">
      <stop stop-color="#fffef2"/><stop offset="1" stop-color="#fffbdf"/>
    </linearGradient>
    <linearGradient id="park-hills" x2="0" y2="1">
      <stop stop-color="#71afbf"/><stop offset="1" stop-color="#c0d8b0"/>
    </linearGradient>
    <g id="park-tree">
      <path fill="#457e65" d="M-7 73l3-38 6-3 3 41z"/>
      <path fill="#36816a" d="M-43 40q-7-14 5-20-4-11 8-15-2-13 13-14 0-7 11-8 9-12 21-4 12-1 12 9 13-1 12 14 11 1 10 15 7 3 4 11 8 17-11 17-4 9-15 4-5 9-16 1-6 3-16-3-15 8-23-1-16 4-15-6"/>
      <path fill="#5d9d5b" d="M-43 40q-7-14 5-20-4-11 8-15-2-13 13-14 0-7 11-8 9-12 21-4 12-1 12 9 13-1 12 14 11 1 10 15-4-5-11-3-5-9-17-7 2 4-1 7-11-3-14 7 0-12-11-11-5 0-7 8-11-2-16 6-4-3-9 2z"/>
      <path fill="#8fbb60" d="M-38 20q-4-11 8-15-2-13 13-14 0-7 11-8 9-12 21-4 12-1 12 9-5-3-12-1-2 5-9 6l-7 7q-11-3-15 5-9-4-11 6-7 1-11 9"/>
      <path fill="#5d9d5b" d="M0 35q4-13 12-7 1-9 13-6-5 3-3 8-7-3-10 4-6-2-12 1M-32 37l5-6 2 5zM32 0l4 3-5-1"/>
    </g>
    <g id="park-fir">
      <path fill="#33786a" d="M0-64l10 28-5-4 10 21-6-4 11 23-7-3 13 21-8-3 12 19-10-2 14 17-30-5v21h-8V44l-29 7 12-19-10 3 15-25-7 5 12-23-7 3 12-25-5 4z"/>
      <path fill="#5a9969" d="M0-64l-2 26 3 6-5 11 4-2-7 18 8-5-10 22 6-4-12 14-12 2 13-18-6 2 9-16-7 3 12-25-5 4z"/>
    </g>
    <g id="park-light">
      <path fill="#65889b" d="M-2 10h5l2 192h-10z"/>
      <path fill="#afccce" d="M-3 8h2l-1 194h-4z"/>
      <path fill="none" stroke="#608497" stroke-width="2" d="M-33 10L0 38 33 10M-39 16h78M-38 11h76"/>
      <path fill="#597e95" d="M-37-12h74v22h-74z"/>
      <path fill="#cde1da" d="M-38-14h76v3h-76z"/>
      ${repeat(14, i => `<g transform="translate(${10 * (i % 7 - 3)} ${i < 7 ? -6 : 4})">
        <circle r="4.6" fill="#a4c1c6"/><circle r="3.5" cy="-.7" fill="#fff8d9"/>
      </g>`)}
    </g>
    <g id="park-flag">
      <path stroke="#5f8490" stroke-width="2" d="M0 90V0"/>
      <circle r="2.5" fill="#f7cd6d"/>
      <g class="park-pennant">
        <path fill="currentColor" d="M1 4Q8 1 15 5T37 7Q33 10 20 11T1 18Z"/>
        <path fill="#163b5d" opacity=".22" d="M12 4Q17 12 10 14L24 11 21 7Z"/>
      </g>
    </g>
  `;
}

function place(asset, positions) {
  return positions.map(([x, y, scale]) => `
    <use href="#park-${asset}" xlink:href="#park-${asset}" transform="translate(${x} ${y}) scale(${scale})"/>`).join('');
}

function skyline() {
  return `
    <path fill="url(#park-sky)" d="M0 0h960v305H0z"/>
    <g class="park-clouds">
      <path fill="#fffef6" opacity=".75" d="M-9 21l120 11-120-4M25 37l140 9-96-2M538 80l185-13-88 10M652 81l91-7-70 8M912 11L718 38 844 23M262 133l-54-5 79 3 146 11z"/>
      <path fill="#c7e4ed" d="M-16 110q14-29 43-31 15-18 37-10 33-31 80 6 38-8 55 21 37-4 52 20 38-2 46 12L53 126l-69 7ZM550 171q29-9 62-10 14-23 42-17 14-22 45-15 12-22 46-15 10-31 49-35 59-44 104 6 55-26 78-4v81z"/>
      <path fill="url(#park-cloud)" d="M-16 99Q-4 78 24 78q15-23 41-13 9-22 36-24 36-4 49 27 31-8 49 21 37-4 52 24 38-2 46 15l-45-7-67 1 18-6q-11-12-34-8-16-22-48-14-4-19-31-13-9 12-25 10-18 23-54 24l-27 8ZM560 167q17-8 53-8 15-24 42-18 10-25 44-19 15-24 46-17 10-31 44-31 18-34 54-33 41-2 55 31 40-29 78-11v43q-15-16-42-5-12 25-47 22-18-24-54-15-27-28-54 6-36-3-40 22-35-5-55 13l39 3zM298 100q35 1 49-8 10-7 31-4 29-28 56-5 28-8 43 8l58 4-127 7 42-6ZM467 157q37-24 73-6l47 2z"/>
      <path fill="#fff" opacity=".8" d="M35 168l280 13-122 1M245 170l92 8-48-1M835 143l140-6-110 10M417 112l94-3-46 4"/>
    </g>
    <path fill="url(#park-hills)" d="M0 188l60-27 25 8 22-1 68 35 28-3 55 21 28-3 52 7 121-40 35 6 37-7 43 14 46 1 26 8 98-40 24 5 48-20 58 7 86 32v94H0Z"/>
    <path fill="#a2cad0" d="M210 213l111 23 49-14 89-37-51 35 96-17 64-7 33 4-156 41H203M773 171l43-19 44 6-40 6-99 51z"/>
    <path fill="#a2cad0" d="M57 178l76 17 58 22-93-16 16-4-55-12z"/>
    <path fill="#659f97" d="M0 194l57 16 56-22 13 3 19-7 70 23 47 22 74 13 49-11 35 4 54-15 17-1 53-12 41 13 48 7 44-4 43-23 33-2 57-19 29 6 34-8 87 16v104H0Z"/>
    <path fill="#7cb0a3" d="M172 195l43 12 47 22-32-14-18 1-11-8zM758 196l52-17 30 7-24 1-28 11 1-5zM479 226l65-19 42 13-56-4-28 11 5-6z"/>
    <path fill="#468f82" d="M0 255l97-21 35 8 45-12 20 3 44-11 69 11 58 29 74-13 64-2 35-11 37 7 128-10 76-17 47 9 100-14 31 27v86H0Z"/>
    ${place('light', [[143,102,1],[744,144,.76]])}
    ${place('fir', [[0,239,1.1],[41,252,.85],[161,254,1],[244,251,.72],[269,256,1.1],
       [320,262,.76],[406,279,.66],[569,275,.79],[616,267,.7],[640,249,.94],
       [759,248,.7],[805,254,1.15],[830,230,1],[924,244,1.05]])}
    ${place('tree', [[0,226,1.12],[68,250,.91],[110,271,1.2],[187,256,.99],[220,282,.85],
       [294,272,.9],[360,269,.82],[410,281,.7],[463,273,.83],[512,284,.69],
       [572,270,.96],[625,290,.97],[703,255,1.28],[748,279,.9],[800,260,.8],
       [875,249,1.24],[933,234,1.1]])}
  `;
}

function stands() {
  return `
    <use href="#park-flag" xlink:href="#park-flag" x="782" y="213" color="#f15f47"/>
    <use href="#park-flag" xlink:href="#park-flag" x="848" y="198" color="#fffdf1"/>
    <use href="#park-flag" xlink:href="#park-flag" x="914" y="183" color="#f15f47"/>
    <g transform="matrix(1 -.11 0 1 775 250)">
      <path fill="#2c5a6c" d="M0 0h190v77H0Z"/>
      <path fill="#507686" d="M0 0h190v12L6 6Z"/>
      ${repeat(4, i => `<path fill="#a7bfba" d="M${5+i*46} 5h3v64h-3z"/>`)}
      <path fill="#ffcd7a" d="M-9-3h200v8H-9Z"/>
      <path fill="#c86742" d="M-9 1h200v5H-9Z"/>
      ${repeat(3, row => `<g transform="translate(${-row*7} ${17+row*13})">
        <path fill="#8fadaf" d="M0 7h220v5H0Z"/>
        ${repeat(21, i => {
          const shirt = ['#608b9b','#c87851','#f8dea2','#517b8e','#ecf5e3'][((i+row+2)*(i+3))%5];
          if ((i+row*2)%5 === 0) return '';
          return `<path transform="translate(${i*11} 0)" fill="${shirt}" d="M0 9q-1-5 2-6a2.4 2.4 0 1 1 4 0q3 1 2 6Z"/>`;
        })}
      </g>`)}
    </g>
    <path stroke="#b7cdc7" stroke-width="2" fill="none" d="M754 298v-7l206-14M797 288v13M846 285v17M899 281v19M948 278v24"/>
  `;
}

function wall() {
  return `
    <path fill="url(#park-pad)" d="M0 297h960v55H0z"/>
    <path fill="#12374a" opacity=".46" d="M0 298h960v7H0zM0 345h960v7H0z"/>
    ${repeat(20, i => `<g transform="translate(${i*49+24} 300)">
      <path fill="#173d46" d="M0 0h2v49H0Z"/>
      <path fill="#729d89" opacity=".36" d="M2 0h1v49H2Z"/>
    </g>`)}
    <path fill="#ed9b39" d="M0 293h960v6H0Z"/>
    <path stroke="#ffe88a" stroke-width="3" d="M0 294h960"/>
    <text x="98" y="332" fill="#fff6d5" font-family="Arial,sans-serif" font-weight="900" font-size="20" text-anchor="middle">200</text>
  `;
}

// Seeded flecks stay put when scrubbing, replaying or switching plays.
// Batch each color into one path to avoid hundreds of extra DOM nodes.
function texture() {
  let seed = 19;
  function rand() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  function flecks(count, top, height, width) {
    return repeat(count, () => {
      const x = Math.floor(rand()*960);
      const y = Math.floor(top + rand()*height);
      const w = 1 + Math.floor(rand()**4 * width);
      const h = height > 100 && w < 15 && rand() > .75 ? 2 : 1;
      return `M${x} ${y}l${Math.ceil(w*.3)} -${h}h${w}l-2 ${h}z`;
    });
  }
  return `
    <path fill="#cbde7a" opacity=".44" d="${flecks(148,363,49,57)}"/>
    <path fill="#468552" opacity=".34" d="${flecks(102,367,40,36)}"/>
    <path fill="#ffe199" opacity=".54" d="${flecks(236,425,214,35)}"/>
    <path fill="#a2492d" opacity=".37" d="${flecks(270,423,217,15)}"/>
  `;
}

function field() {
  return `
    <path fill="url(#park-grass)" d="M0 350h960v75H0Z"/>
    <path fill="#43854c" opacity=".4" d="${repeat(7, i => {
      const back = 480 + (i-3.25)*126;
      const front = 480 + (i-3.25)*221;
      return `M${back} 350h63L${front+110} 425H${front}Z`;
    })}"/>
    <path fill="#255e4b" opacity=".6" d="M0 350h960v6L0 359Z"/>
    <path fill="#dee874" opacity=".36" d="M0 370l303-3-63 3zM557 390l403-3v4zM0 404l18 1 443-4-196 5H0ZM0 415l475-5 197 2 288-2v8H0Z"/>
    <path fill="#a96337" d="M0 414l220 3 297 1 192 1 251-5v34H0Z"/>
    <path fill="url(#park-dirt)" d="M0 417l164 2 75 1 231 1 162 1 138-2 190-3v223H0Z"/>
    <path fill="#ffdb93" opacity=".52" d="M0 441l368-9-195 9 102 1-275 6ZM585 431l375-5v8l-91-2-131 6 12-6ZM25 526l139-14-17 6 248-11-264 18 18-5ZM710 460l250-8v12l-71-2-85 4 22-5Z"/>
    <path fill="#b55a30" opacity=".32" d="M0 475l221-13-167 15ZM875 505l85-9v21l-202 6 112-9-6-4 30-5ZM112 591l280-42-138 32-3-7ZM0 555l148-17-85 15 45 2-108 9Z"/>
    ${texture()}
  `;
}

export function park() {
  return `
    <defs>
      ${scenery()}
      <linearGradient id="park-pad" x2="0" y2="1">
        <stop stop-color="#41746d"/><stop offset="1" stop-color="#204d52"/>
      </linearGradient>
      <linearGradient id="park-grass" x2="0" y2="1">
        <stop stop-color="#77ab49"/><stop offset="1" stop-color="#a4c853"/>
      </linearGradient>
      <linearGradient id="park-dirt" x2=".05" y2="1">
        <stop stop-color="#de8a49"/><stop offset=".25" stop-color="#f5ae69"/>
        <stop offset=".64" stop-color="#e98d50"/><stop offset="1" stop-color="#c66d45"/>
      </linearGradient>
    </defs>
    <g xmlns:xlink="http://www.w3.org/1999/xlink" aria-hidden="true">
      ${skyline()}
      ${stands()}
      ${wall()}
      ${field()}
    </g>
  `;
}
