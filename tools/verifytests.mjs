// Runs the Test Yourself answers with local Python (3.11+; Pyodide in the browser is 3.12, so keep to the
// standard library and avoid version-specific output):
//   node tools/verifytests.mjs [bank files, e.g. m04 m25 …]   (default: every bank in js/tests)
// Checks: every 'o' snippet prints exactly its marked option (when it raises, the expected output is what it
// printed, then the last line of the traceback, e.g. "ZeroDivisionError: division by zero"); every 'c' task's
// starter FAILS its hidden tests and its solution PASSES. Each run has a 20 s limit.
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const PY = process.env.PYTHON || 'python';
const want = process.argv.slice(2);
const files = want.length ? want : readdirSync('js/tests').filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
const norm = s => String(s ?? '').replace(/\r/g, '').replace(/[ \t]+$/gm, '').trim();
function py(src) {
  const r = spawnSync(PY, ['-I', '-X', 'utf8', '-'], { input: src, encoding: 'utf8', timeout: 20000 });
  if (r.error) return { ok: false, out: '', err: String(r.error) };
  const errLast = norm(r.stderr).split('\n').filter(Boolean).pop() || '';
  return { ok: r.status === 0, out: r.stdout, err: errLast };
}
let checked = 0; const problems = [];
for (const f of files) {
  const bank = (await import(pathToFileURL(resolve('js/tests', f + '.js')).href)).default;
  for (const [id, qs] of Object.entries(bank)) {
    qs.forEach((q, i) => {
      const where = `${f}/${id} Q${i + 1}`;
      if (q[0] === 'o') {
        const r = py(q[1]); checked++;
        const got = norm(r.ok ? r.out : (norm(r.out) ? norm(r.out) + '\n' : '') + r.err);
        if (got !== norm(q[2][q[3]])) {
          const other = q[2].findIndex(o => norm(o) === got);
          problems.push(`${where}: marked option ${q[3]} ${JSON.stringify(q[2][q[3]])} but it prints ${JSON.stringify(got.slice(0, 200))}${other >= 0 ? ` (= option ${other})` : ''}`);
        }
      } else if (q[0] === 'c') {
        checked++;
        const s = py(q[3] + '\n\n' + q[4]), g = py(q[5] + '\n\n' + q[4]);
        if (s.ok) problems.push(`${where} (${q[1]}): starter PASSES its tests`);
        if (!g.ok) problems.push(`${where} (${q[1]}): solution FAILS: ${g.err}`);
      }
    });
  }
}
for (const p of problems) console.log(p);
console.log(`${files.length} banks, ${checked} runnable questions checked, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
