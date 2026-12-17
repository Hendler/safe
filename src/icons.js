// Shared 24px line icons, inheriting button states.
const shapes = {
  heart:'<path d="M12 21 3.8 12.8C-1.2 7.5 6.1.3 11.3 5.4l.7.8.7-.8c5.2-5.1 12.5 2.1 7.5 7.4Z" fill="currentColor" stroke="none"/>',
  exams:'<path d="M7 5H4v17h16V5h-3M8 3h8v4H8zM8 14l3 3 5-6"/>',
  practice:'<path d="M2 4h20v11l-10 7-10-7z"/><path d="M7 10l3 3 6-6"/>',
  library:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  scenes:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4m10 0h4M3 16h4m10 0h4M7 12h10"/>',
  progress:'<path d="M5 20v-6M12 20V4M19 20V9" stroke-width="3.2"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5"/>',
  settings:'<path d="M9.5 4l.6-2h3.8l.6 2 2 1.2 2.3-.4 2 3.4-1.6 1.9v3.8l1.6 1.9-2 3.4-2.3-.4-2 1.2-.6 2h-3.8l-.6-2-2-1.2-2.3.4-2-3.4 1.6-1.9v-3.8L3.2 8.2l2-3.4 2.3.4z"/><circle cx="12" cy="12" r="3.7"/>',
  down:'<path d="M6 9l6 6 6-6"/>',
  filter:'<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v4h18v-4"/>',
  cap:'<path d="M2 14v-3a8 8 0 0 1 16 0v3Q6 18 2 14ZM6 15v-4q0-6 5-8m7 10 4 3q0 4-13 0"/>',
  bookmark:'<path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.5z"/>',
  play:'<path d="M6 4q0-1 1-.5l13 8q1 .5 0 1l-13 8q-1 .5-1-.5z" fill="currentColor"/>',
  pause:'<path d="M8 5v14M16 5v14" stroke-width="4.5"/>',
  repeat:'<path d="M4 9a8.5 8.5 0 1 1 .1 6M4 3v6h6" stroke-width="2.3"/>',
  fullscreen:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  shrink:'<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  next:'<path d="M6 5l8 7-8 7zM18 5v14"/>',
  hint:'<path d="M9 17c-.2-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4"/>',
  check:'<path d="M4 12l5 5L20 6" stroke-width="2.7"/>',
  close:'<path d="M6 6l12 12M18 6L6 18" stroke-width="2.5"/>',
  score:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18m-12 0v10m6-10v10"/>',
  external:'<path d="M10 5H4v15h15v-6M11 13L21 3m-8 0h8v8"/>',
  book:'<path d="M3 4h5q4 0 4 3 0-3 4-3h5v15h-5q-4 0-4 2 0-2-4-2H3zM12 7v13"/>',
}
export function icon(name,size=21){
  return `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes[name]}</svg>`
}
export const logo=`<svg viewBox="0 0 173 48" aria-hidden="true" width="155" height="43">
  <g fill="#ff5149"><path d="M3 10h26l-7 6H3a3 3 0 1 1 0-6M9 21h15l-2 6H9a3 3 0 0 1 0-6M14 32h10l6 6H14a3 3 0 0 1 0-6"/></g>
  <circle cx="40" cy="24" r="20.5" fill="white" stroke="#101e35" stroke-width="3"/>
  <path d="M23 17q20 5 14 25M43 6q-6 20 14 25" stroke="#f14038" fill="none" stroke-width="2"/>
  <path d="M22 17q20 5 14 25M44 6q-6 20 14 25" stroke="#f14038" fill="none" stroke-width="5.4" stroke-dasharray="1.6 3.4"/>
  <text x="65" y="38" fill="white" font-family="Montserrat,Arial,sans-serif" font-size="39" font-style="italic" font-weight="900" letter-spacing="-1.3">SAFE</text>
</svg>`
