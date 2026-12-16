// Side elevation of the ballpark in 960 × 640 field coordinates.
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');

// Keep every blade, leaf and divot in place across plays and replay scrubs.
function seeded(seed) {
  return () => {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  };
}

// Share one irregular tree crown across a row of varied sizes. Grouping all
// leaves in a handful of paths limits both DOM size and compositing cost.
function oak() {
  const rand = seeded(128);
  function leaves(count, x, y, w, h, size) {
    return repeat(count, () => {
      const t=rand()*Math.PI*2, r=Math.sqrt(rand());
      const a=Math.round(x+w*r*Math.cos(t)), b=Math.round(y+h*r*Math.sin(t));
      const s=1+Math.floor(size*rand());
      return `M${a} ${b}q${s} -${s} ${s+2} 0l-${s} ${s}Z`;
    });
  }
  return `
    <g id="park-tree">
      <path fill="#474631" d="M-7 73l3-38 6-3 3 41z"/>
      <path fill="url(#park-leaves)" d="M-43 40q-7-14 5-20-4-11 8-15-2-13 13-14 0-7 11-8 9-12 21-4 12-1 12 9 13-1 12 14 11 1 10 15 7 3 4 11 8 17-11 17-4 9-15 4-5 9-16 1-6 3-16-3-15 8-23-1-16 4-15-6"/>
      <path fill="#285b44" opacity=".8" d="${leaves(79,8,27,45,29,12)}"/>
      <path fill="#577b38" d="${leaves(70,-4,5,44,32,10)}"/>
      <path fill="#739c38" d="${leaves(58,-14,-1,34,26,9)}"/>
      <path fill="#acbf48" d="${leaves(66,-18,-5,27,20,6)}"/>
      <path fill="#ffec81" opacity=".62" d="${leaves(51,-26,-9,24,13,3)}"/>
      <path fill="#bdd958" opacity=".66" d="${leaves(27,18,20,22,19,3)}"/>
    </g>`;
}

function scenery() {
  return `
    <linearGradient id="park-sky" x1=".65" y1="0" x2=".53" y2=".77">
      <stop stop-color="#559dcc"/><stop offset=".49" stop-color="#adcedc"/>
      <stop offset=".8" stop-color="#ffdcb3"/><stop offset="1" stop-color="#ffcb88"/>
    </linearGradient>
    <radialGradient id="park-sun" gradientUnits="userSpaceOnUse" cx="32" cy="52" r="532">
      <stop stop-color="#ffffda"/><stop offset=".12" stop-color="#ffefbc" stop-opacity=".87"/>
      <stop offset=".38" stop-color="#ffdb9d" stop-opacity=".43"/>
      <stop offset="1" stop-color="#ffc37e" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="park-cloud" x2=".05" y2="1">
      <stop stop-color="#fffae6"/><stop offset=".54" stop-color="#ffddb3"/>
      <stop offset="1" stop-color="#d9a49c" stop-opacity=".36"/>
    </linearGradient>
    <linearGradient id="park-hills" x2="0" y2="1">
      <stop stop-color="#7092ad"/><stop offset=".56" stop-color="#a2a6a3"/>
      <stop offset="1" stop-color="#f6c8a3"/>
    </linearGradient>
    <linearGradient id="park-leaves" x2=".4" y2="1">
      <stop stop-color="#b3bf4a"/><stop offset=".55" stop-color="#47733d"/>
      <stop offset="1" stop-color="#1d4842"/>
    </linearGradient>
    <filter id="park-distant" x="-3%" y="-5%" width="106%" height="110%" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="1.15"/>
    </filter>
    ${oak()}
    <g id="park-fir">
      <path fill="#285748" d="M0-64l10 28-5-4 10 21-6-4 11 23-7-3 13 21-8-3 12 19-10-2 14 17-30-5v21h-8V44l-29 7 12-19-10 3 15-25-7 5 12-23-7 3 12-25-5 4z"/>
      <path fill="#668049" d="M0-64l-2 26 3 6-5 11 4-2-7 18 8-5-10 22 6-4-12 14-12 2 13-18-6 2 9-16-7 3 12-25-5 4z"/>
    </g>
    <g id="park-light">
      <path fill="#405a67" d="M-2 10h5l2 192h-10z"/>
      <path fill="#ffecbe" d="M-3 8h2l-1 194h-4z"/>
      <path fill="none" stroke="#608497" stroke-width="2" d="M-33 10L0 38 33 10M-39 16h78M-38 11h76"/>
      <path fill="#32516a" d="M-37-12h74v22h-74z"/>
      <path fill="#cde1da" d="M-38-14h76v3h-76z"/>
      ${repeat(14, i => `<g transform="translate(${10 * (i % 7 - 3)} ${i < 7 ? -6 : 4})">
        <circle r="4.6" fill="#9fabb3"/><circle r="3.5" cy="-.7" fill="#fff8d9"/>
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
  const rand=seeded(25);
  function ridge(y, height) {
    return 'M-18 300'+repeat(164, i => {
      const x=i*6-8;
      const crest=Math.cos(i*.041)+.42*Math.sin(i*.16)+.26*Math.cos(i*.33)+rand()*.22;
      return `L${x} ${Math.round(y-height*crest)}`;
    })+'V308H-18Z';
  }
  return `
    <g class="park-clouds" transform="matrix(1.05 0 -.18 .79 10 29)" opacity=".67">
      <path fill="#fffce4" opacity=".75" d="M-9 21l120 11-120-4M25 37l140 9-96-2M538 80l185-13-88 10M652 81l91-7-70 8M912 11L718 38 844 23M262 133l-54-5 79 3 146 11z"/>
      <path fill="url(#park-cloud)" d="M-50 115Q15 77 49 81q20-19 42-13 33-32 78 2 36-6 50 21 39-4 52 22 53-2 73 18L53 141l-103 8ZM547 145q49-11 82-12 9-15 43-12 27-18 42-13 31-28 46-15 13-17 40-18 23-27 62-15 26-9 59 7 30-6 50-4v62zM270 75q90-5 98-16 32-33 85-11 30-8 48 7 43-6 56 15ZM75 172q137-23 231-5 45-15 240-6L-12 190Z"/>
      <path fill="#fff5d5" opacity=".75" d="M314 70q55-9 75-28l-20 3 11 9zM323 74l95-11-44 12 54 2-142 2ZM641 129l227-22-103 19 23-2-12 5 151-3-120 10ZM835 143l140-6-110 10M417 112l94-3-46 4"/>
      <path fill="#ffc793" opacity=".46" d="M0 117L315 138L119 129L302 151L0 139ZM470 166l469-9 57-8-67 12-86 2 68 7z"/>
    </g>
    <path fill="url(#park-hills)" d="${ridge(189,30)}"/>
    <path fill="#587b82" opacity=".78" d="${ridge(217,23)}"/>
    <path fill="#345f55" opacity=".86" d="${ridge(240,20)}"/>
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
    <path fill="#12374a" opacity=".53" d="M0 298h960v7H0zM0 345h960v7H0z"/>
    <path stroke="#102e30" stroke-width="2" d="${repeat(20,i=>`M${24+49*i} 300v49`)}"/>
    <path stroke="#95c19f" opacity=".25" d="${repeat(20,i=>`M${25+49*i} 300v49`)}"/>
    <path fill="#ed9b39" d="M0 293h960v6H0Z"/>
    <path stroke="#ffe88a" stroke-width="3" d="M0 294h960"/>
    <text x="98" y="332" fill="#fff6d5" font-family="Arial,sans-serif" font-weight="900" font-size="20" text-anchor="middle">200</text>
  `;
}

function field(outfield) {
  const rand = seeded(19);
  function specks(count, grass, width) {
    return repeat(count, () => {
      const x=Math.floor(rand()*147), y=Math.floor(rand()*71);
      const w=1+Math.floor(rand()**3*width);
      const h=1+Math.floor(rand()*(grass?4:2));
      return grass ? `M${x} ${y}l${w} -${h} -1 ${h}z`: `M${x} ${y}l1 -${h}h${w}l-2 ${h}z`;
    });
  }
  return `
    <defs>
      <pattern id="park-lawn" patternUnits="userSpaceOnUse" width="147" height="71">
        <path fill="#fff48d" opacity=".25" d="${specks(109,true,2)}"/>
        <path fill="#2e551d" opacity=".21" d="${specks(95,true,2)}"/>
      </pattern>
      <pattern id="park-infield" patternUnits="userSpaceOnUse" width="147" height="71">
        <path fill="#77391d" opacity=".27" d="${specks(102,false,5)}"/>
        <path fill="#ffe5a6" opacity=".33" d="${specks(121,false,7)}"/>
      </pattern>
    </defs>
    <path fill="url(#park-grass)" d="M0 350h960v290H0Z"/>
    <path fill="#336740" opacity=".35" d="${repeat(11, i => {
      const back=480+(i-5.25)*98;
      const front=480+(i-5.25)*504;
      return `M${back} 350h49L${front+252} 640H${front}Z`;
    })}"/>
    <path fill="url(#park-lawn)" d="M0 350h960v290H0Z"/>
    <path fill="#153a30" opacity=".64" d="M0 350h960v6L0 364Z"/>
    <path fill="#dee874" opacity=".21" d="M0 370l303-3-63 3zM557 390l403-3v4zM0 404l18 1 443-4-196 5H0ZM0 415l475-5 197 2 288-2v8H0Z"/>
    ${outfield ? '' : `
      <path fill="#8f592e" d="M0 414l220 3 297 1 192 1 251-5v34H0Z"/>
      <path fill="url(#park-dirt)" d="M0 418Q452 427 960 418v222H0Z"/>
      <path fill="url(#park-infield)" d="M0 420h960v220H0Z"/>
      <path fill="#ffdb93" opacity=".19" d="M0 441l368-9-195 9 102 1-275 6ZM585 431l375-5v8l-91-2-131 6 12-6ZM25 526l139-14-17 6 248-11-264 18 18-5ZM710 460l250-8v12l-71-2-85 4 22-5Z"/>
      <path fill="#773421" opacity=".14" d="M0 475l221-13-167 15ZM875 505l85-9v21l-202 6 112-9-6-4 30-5ZM112 591l280-42-138 32-3-7ZM0 555l148-17-85 15 45 2-108 9Z"/>`}
    <path fill="url(#park-lowlight)" d="M0 350h960v290H0Z"/>
  `;
}

export function park(outfield=false) {
  return `
    <defs>
      ${scenery()}
      <linearGradient id="park-pad" x2="0" y2="1">
        <stop stop-color="#325c57"/><stop offset="1" stop-color="#133a3e"/>
      </linearGradient>
      <linearGradient id="park-grass" x2=".07" y2="1">
        <stop stop-color="#568542"/><stop offset=".25" stop-color="#94b338"/>
        <stop offset=".66" stop-color="#708e2b"/><stop offset="1" stop-color="#437134"/>
      </linearGradient>
      <linearGradient id="park-dirt" x2=".34" y2=".82">
        <stop stop-color="#bb6d38"/><stop offset=".31" stop-color="#eea35c"/>
        <stop offset=".65" stop-color="#d88545"/><stop offset="1" stop-color="#b96337"/>
      </linearGradient>
      <linearGradient id="park-lowlight" x2=".93" y2=".18">
        <stop stop-color="#ffe277" stop-opacity=".46"/>
        <stop offset=".47" stop-color="#ffcc6b" stop-opacity=".05"/>
        <stop offset="1" stop-color="#2e1f35" stop-opacity=".17"/>
      </linearGradient>
    </defs>
    <g xmlns:xlink="http://www.w3.org/1999/xlink" aria-hidden="true">
      <path fill="url(#park-sky)" d="M0 0h960v305H0z"/>
      <g filter="url(#park-distant)">
        ${skyline()}
        ${stands()}
      </g>
      ${wall()}
      ${field(outfield)}
      <path fill="url(#park-sun)" d="M0 0h960v640H0z"/>
    </g>
  `;
}
