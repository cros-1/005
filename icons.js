// icons.js — Premium glossy SVG awards (larger, more dynamic)
export function awardSVG(kind='crown'){
  const size = 100;
  const c = `width="${size}" height="${size}" viewBox="0 0 64 64"`;
  const glow = `<filter id="g"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  const grad = (id,a,b)=>`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  if(kind==='crown') return `<svg ${c}><defs>${glow}${grad('gc','#ffd700','#ff9f1c')}</defs><path filter="url(#g)" fill="url(#gc)" d="M8 24l10 8 14-18 14 18 10-8-4 22H12z"/><circle cx="32" cy="16" r="10" fill="#fff4"/></svg>`;
  if(kind==='shield')return `<svg ${c}><defs>${glow}${grad('gs','#a7c5ff','#5b8cff')}</defs><path filter="url(#g)" fill="url(#gs)" d="M32 6l18 9v14c0 12-8 21-18 24-10-3-18-12-18-24V15l18-9z"/></svg>`;
  if(kind==='medal') return `<svg ${c}><defs>${glow}${grad('gm','#ffd166','#ffb300')}</defs><circle filter="url(#g)" cx="32" cy="34" r="16" fill="url(#gm)"/><circle cx="32" cy="34" r="7" fill="#fff8"/></svg>`;
  if(kind==='star')  return `<svg ${c}><defs>${glow}${grad('gt','#ffe29f','#ffa751')}</defs><path filter="url(#g)" fill="url(#gt)" d="M32 6l6.6 13.6 15 2.1-10.8 10.5 2.6 15.1L32 41l-12.4 6.3 2.6-15.1L11.4 21.7l15-2.1z"/></svg>`;
  if(kind==='diamond')return `<svg ${c}><defs>${glow}${grad('gd','#bde0ff','#7aa9ff')}</defs><path filter="url(#g)" fill="url(#gd)" d="M10 24l12-14h20l12 14-22 30z"/></svg>`;
  if(kind==='cup') return `<svg ${c}><defs>${glow}${grad('gu','#ffe29f','#ffa751')}</defs><path filter="url(#g)" fill="url(#gu)" d="M20 10h24v4c0 11-8 18-12 18s-12-7-12-18v-4z"/><path d="M16 10h4v7h-3c-3 0-5-3-5-7h4zm28 0h4c0 4-4 7-6 7h-2v-7h4z" fill="#fff3"/></svg>`;
  if(kind==='laurel')return `<svg ${c}><defs>${glow}${grad('gl','#ffd36e','#ffb347')}</defs><path filter="url(#g)" fill="url(#gl)" d="M16 28c6-10 14-12 16-12s10 2 16 12c-6 10-14 12-16 12s-10-2-16-12z"/></svg>`;
  if(kind==='wings')return `<svg ${c}><defs>${glow}${grad('gw','#d7e6ff','#7aa8ff')}</defs><path filter="url(#g)" fill="url(#gw)" d="M10 30l14-10-4 10 4 10-14-10zm44 0L40 20l4 10-4 10 14-10z"/><circle cx="32" cy="32" r="8" fill="#fff8"/></svg>`;
  if(kind==='bolt')return `<svg ${c}><defs>${glow}${grad('gb','#ffd16a','#ffa51c')}</defs><path filter="url(#g)" fill="url(#gb)" d="M28 6l16 12h-9l5 10-16-12h9z"/></svg>`;
  return `<svg ${c}><defs>${glow}${grad('gt','#ffe29f','#ffa751')}</defs><rect filter="url(#g)" x="12" y="10" width="40" height="30" rx="6" fill="url(#gt)"/></svg>`;
}
