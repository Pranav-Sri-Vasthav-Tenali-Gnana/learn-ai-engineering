// Browser-side walker for lessons (dev only). Open http://localhost:5179/dev.html, then in the console:
//   JSON.stringify(await (await import('/tools/walklessons.js?' + Date.now())).walk(['why-rag', 'kv-cache']))
// or walk a whole module: walkModule('m26'). Visits every step and reports missing headings, empty diagrams,
// steps where the diagram did not change for 3+ steps in a row, overlapping visible nodes, nodes outside the
// 1000×520 canvas, and JS errors.
const wait = ms => new Promise(r => setTimeout(r, ms));
export async function walk(ids) {
  const errs = [], onErr = e => errs.push(e.message); window.addEventListener('error', onErr);
  const out = {};
  for (const id of [].concat(ids)) {
    const P = [];
    location.hash = '#/'; await wait(300);
    location.hash = `#/${id}/1`; await wait(900);
    const n = document.querySelectorAll('#tl button').length || 1;
    let last = '', same = 0;
    for (let i = 0; i < n; i++) {
      location.hash = `#/${id}/${i + 1}`; await wait(260);
      const h = document.querySelector('#stepPanel h2')?.textContent, gs = [...document.querySelectorAll('svg .n-g:not(.hid)')];
      if (!h) P.push(`step ${i + 1}: no heading`);
      if (!gs.length) P.push(`step ${i + 1}: empty diagram`);
      const sig = gs.map(g => g.getAttribute('class') + g.textContent).join('|') + [...document.querySelectorAll('svg path.edge')].map(p => p.getAttribute('class') + p.getAttribute('d')).join('|');
      same = sig === last ? same + 1 : 0; last = sig;
      if (same >= 3) P.push(`step ${i + 1}: diagram unchanged for ${same + 1} steps`);
      const rs = gs.map(g => { const b = g.getBBox(), m = (g.style.transform || g.getAttribute('transform') || '').match(/translate\(([-\d.]+)(?:px)?,\s*([-\d.]+)/); return m ? { x: +m[1] + b.x, y: +m[2] + b.y, w: b.width, h: b.height, t: g.textContent.slice(0, 18) } : null; }).filter(Boolean);
      for (let a = 0; a < rs.length; a++) for (let b = a + 1; b < rs.length; b++) { const A = rs[a], B = rs[b]; if (A.x < B.x + B.w - 4 && B.x < A.x + A.w - 4 && A.y < B.y + B.h - 4 && B.y < A.y + A.h - 4) P.push(`step ${i + 1}: overlap “${A.t}” / “${B.t}”`); }
      for (const r of rs) if (r.x < -2 || r.y < -2 || r.x + r.w > 1002 || r.y + r.h > 522) P.push(`step ${i + 1}: “${r.t}” outside the canvas`);
    }
    out[id] = { steps: n, problems: [...new Set(P)] };
  }
  window.removeEventListener('error', onErr);
  return { lessons: out, errors: errs };
}
export async function walkModule(mid) {
  const { MODULES } = await import('/js/course.js');
  return walk(MODULES.find(m => m.id === mid).ls.map(l => l[0]));
}
