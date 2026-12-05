// Final Bean (D, 2026-12-04): body #5B4BC4, glow from inside (mint #7FF0C4), leaf-ear wings #C9C0FF
let _k=0;
function Bean(m='happy',s=100,o={}){const id='k'+(_k++),body=o.body||'#5B4BC4',glow=o.glow||'#7FF0C4',wing=o.wing||'#C9C0FF';
const E={happy:`<path d="M34 54q6-8 12 0M54 54q6-8 12 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
cheer:`<ellipse cx="40" cy="52" rx="6.5" ry="8.5" fill="#fff"/><ellipse cx="60" cy="52" rx="6.5" ry="8.5" fill="#fff"/><circle cx="42" cy="49" r="2.2" fill="${body}"/><circle cx="62" cy="49" r="2.2" fill="${body}"/>`,
think:`<ellipse cx="40" cy="54" rx="6" ry="6" fill="#fff"/><ellipse cx="60" cy="51" rx="6" ry="8" fill="#fff"/>`,
sleepy:`<path d="M34 54h12M54 54h12" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`}[m];
const stop=m=='sleepy'?.62:m=='cheer'?.3:.45;
const t=m=='think'?'rotate(-8 50 60)':m=='cheer'?'translate(0 -5)':'';
const extra=m=='cheer'?`<g fill="${glow}"><path d="M12 24l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="M88 40l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/></g>`:m=='sleepy'?`<text x="78" y="26" font-family="Inter" font-weight="800" font-size="12" fill="${body}" opacity=".45">z</text>`:m=='think'?`<text x="80" y="28" font-family="Inter" font-weight="800" font-size="16" fill="${body}" opacity=".5">?</text>`:'';
return `<svg viewBox="0 0 100 100" width="${s}" height="${s}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="${stop}" stop-color="${body}"/><stop offset="1" stop-color="${glow}"/></linearGradient></defs>${extra}<g transform="${t}">
<path d="M38 26q-14-16-22-6q4 12 22 10z" fill="${wing}"/><path d="M62 26q14-16 22-6q-4 12-22 10z" fill="${wing}"/>
<path d="M18 54a32 32 0 0 1 64 0v12a32 20 0 0 1-64 0z" fill="url(#${id})"/>${E}</g></svg>`;}
