// Validates lesson files: node tools/check.mjs [--strict] [module ids…]
// Depth target (2026-12-04): every lesson has 10–12 steps. Lessons outside that range are listed as
// "shallow"; with --strict they count as problems (use it on modules you have finished deepening).
import { MODULES, files } from '../js/course.js';
const args = process.argv.slice(2), strict = args.includes('--strict'), only = args.filter(a => !a.startsWith('--'));
let bad = 0, total = 0, done = 0; const shallow = [];
for (const m of MODULES) {
  if (only.length && !only.includes(m.id)) continue;
  let mod = {};
  for (const f of files(m)) { try { Object.assign(mod, (await import(`../js/lessons/${f}.js`)).default); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') { console.log(f, 'LOAD ERROR', e.message); bad++; } } }
  for (const [id] of m.ls) {
    total++;
    const L = mod[id]; if (!L) continue; done++;
    if (L.steps.length < 10 || L.steps.length > 12) { shallow.push(`${m.id}/${id} (${L.steps.length})`); if (strict) bad++; }
    const ids = new Set(Object.keys(L.nodes || {}));
    L.steps.forEach((s, i) => {
      for (const k of [...(s.show || []), ...(s.add || []), ...Object.keys(s.o || {})]) if (!ids.has(k)) { console.log(id, 'step', i + 1, 'unknown node', k); bad++; }
      for (const f of s.f || []) for (const k of f.slice(0, 2)) if (!ids.has(k)) { console.log(id, 'step', i + 1, 'unknown flow node', k); bad++; }
      if (!s.n || !s.h || !s.tag) { console.log(id, 'step', i + 1, 'missing n/h/tag'); bad++; }
    });
    for (const q of L.quiz || []) if (q[2] >= q[1].length) { console.log(id, 'bad quiz answer'); bad++; }
  }
}
if (shallow.length) console.log(`${shallow.length} lessons outside 10–12 steps:`, shallow.join(', '));
console.log(`${done}/${total} lessons written, ${bad} problems`);
for (const m of MODULES) { if (only.length && !only.includes(m.id)) continue; let mod={}; for (const f of files(m)) { try { Object.assign(mod,(await import(`../js/lessons/${f}.js`)).default);} catch{} } const miss=m.ls.filter(([id])=>!mod[id]).map(([id])=>id); if (miss.length) console.log('  missing', m.id, miss.join(', ')); }
process.exit(bad ? 1 : 0);
