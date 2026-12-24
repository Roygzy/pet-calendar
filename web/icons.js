'use strict';
const shapes={
 paw:'<g fill="currentColor" stroke="none"><ellipse cx="5" cy="10" rx="2.3" ry="3.2" transform="rotate(-28 5 10)"/><ellipse cx="9" cy="5.6" rx="2.4" ry="3.5" transform="rotate(-10 9 5.6)"/><ellipse cx="15.5" cy="5.8" rx="2.4" ry="3.5" transform="rotate(14 15.5 5.8)"/><ellipse cx="19.8" cy="11" rx="2.3" ry="3.2" transform="rotate(28 20 11)"/><path d="M6 15Q12 6 18 15C22 21 17 22 14 21Q12 20 9 21C5 22 2 19 6 15Z"/></g>',
 book:'<path d="M12 6Q8 3 2 4.5v14Q8 17 12 20q5-3 10-1.5v-14Q16 3 12 6v14"/>',
 down:'<path d="m6 9 6 6 6-6"/>',prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',
 tune:'<path d="M2 7h4m5 0h11M2 17h11m5 0h4"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
 share:'<path d="M12 15V2m-4 4 4-4 4 4M6 10H4v11h16V10h-2"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18m-13 4h1m3 0h1m3 0h1m-9 3.5h1m3 0h1"/>',
 pen:'<path d="M14 6l4 4M3 21l5-1L21 7q2-2-2-4-1-1-3 1L4 16zM4 16l4 4"/>',
 grid:[3,14].flatMap(x=>[3,14].map(y=>'<rect x="'+x+'" y="'+y+'" rx="2" width="7" height="7"/>')).join(''),
 undo:'<path d="M3 10h10q9 0 8 9M8 5l-5 5 5 5"/>',redo:'<path d="M21 10H11q-9 0-8 9M16 5l5 5-5 5"/>',
 music:'<path d="M8 17V5l12-2v12M8 9l12-2"/><ellipse cx="5" cy="17.5" rx="3" ry="2.5"/><ellipse cx="17" cy="15.5" rx="3" ry="2.5"/>',
 volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v4m-3 0h6"/>',
 photo:'<rect x="2" y="4" width="20" height="16" rx="3"/><circle cx="8" cy="9" r="2"/><path d="m4 19 5-5 3 2 5-6 5 5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 install:'<path d="M3 16v5h18v-5M12 3v12m-5-5 5 5 5-5"/>'
}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[k]+'</svg>'
document.querySelectorAll('[data-i]').forEach(x=>x.innerHTML=icon(x.dataset.i))
