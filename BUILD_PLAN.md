# Build plan & resume notes

Static site, no build step, no backend. Hosted on GitHub Pages from `main` (root).
Preview locally: `node tools/serve.mjs 5179` → http://localhost:5179

## Architecture
- `index.html`, `css/style.css`
- `js/course.js`: syllabus (tracks → modules → lessons; see Status)
- `js/app.js`: router (`#/<lessonId>/<step>`, `#/cheatsheets/<mid>`, `#/playground/<tool>`, `#/lab`), sidebar, lesson player, progress (localStorage), search (Ctrl K), keyboard (← → R Space)
- `js/scene.js`: SVG diagram engine (nodes persist and animate between steps; flows are animated dots)
- `js/lessons/mXX.js`: lesson content, `export default { '<lessonId>': {...} }`. A lesson missing here shows a "being written" stub.
- `js/playground.js` (tokenizer, sampling, chunking + retrieval sim), `js/lab.js` (RAG pipeline builder with simulated scores + LangChain export)
- Cheatsheets are generated from each lesson's callouts (or a `cheat: []` array).

## Lesson schema (see js/lessons/m04.js `rag-pipeline` for the reference example)
```
{ min, learn:[5 items], met:[metric labels],
  nodes:{ id:{ x,y (centre, canvas 1000x520), l label, sub, i icon, k kind(box|db|doc|user|chips|text|plot), w,h, p pill, v meter%, badge, s state(hot|bad|good|acc|acc2|dim) } },
  steps:[ { tag: SETUP|PROBLEM|SOLUTION|TRADE-OFF|CASE|CONCEPT|BRIDGE|RECAP, n short name, h title, p:[paras], c:[key|warn|tip, text],
            d:['+ added','- removed/bad','~ changed'], m:[metric values, '!' bad, '+' good],
            show:[ids] | add:[ids] | hide:[ids], o:{ id:{overrides} }, f:[[from,to,kind(good|bad|acc2|dim),label]],
            table:[[header...],[row...]], notes:[] } ],   // show/o/f/m inherit from previous steps
  code:{title,src}, quiz:[[q,[opts],answerIdx,why]] }
```
Text supports **bold**, `code`, *italic*.

## Status
Syllabus expanded on 27 Nov at the user's request: LangChain is now a track of 8 sub-modules (m07, m14-m20), plus m13 Vector Databases in Practice and m21 Multimodal & Voice. 110 lessons in total (27 Nov: +20 capstones in m22-m24).
Run `node tools/check.mjs` to list missing lessons per module. A module whose `f` lists several files reads lessons from all of them (the original 8 Lang lessons live in m07.js).
- [x] m01 m02 m03 m04 m05 m06
- [x] m07 + m14-m20 LangChain track (29 lessons)
- [x] m13 Vector Databases in Practice
- [x] m08 Evaluation
- [x] m09 Production
- [x] m10 Security
- [x] m11 Customizing Models
- [x] m21 Multimodal & Voice
- [x] m12 Whole Systems
- [x] Playground + Pipeline Lab
- [x] README, live URL checked

Commit and push after each module (`git push` uses Git Credential Manager; `gh` login is expired).

## Expansion 2026-12-04: new topics + 10–12 step lessons (Phase 1 of 3)
The user wants Grounded at the same depth as the other hub courses, in this order: (1) missing topics and deeper lessons, (2) guided projects (8, like Fanout's Projects tab), (3) Test Yourself (45 questions per lesson, like Dunder/Joinery). This section covers Phase 1.

**New syllabus (already in `js/course.js`):** m25 How LLMs Are Built, m27 APIs & Context Engineering, m28 Agents in Depth, m29 Beyond LangChain (track "Other Frameworks"), m30 Data & Feedback Loops, m31 Responsible AI & Governance, m26 Inference & Self-hosting, plus `prompt-cicd` in m09 and `diffusion` in m21. 149 lessons in 31 modules. New module lessons go in `js/lessons/<module id>.js`; unwritten lessons show the "being written" stub.

**Depth rule:** every lesson has **10–12 steps**. Reference: `why-rag` in `js/lessons/m04.js` (grown from 7 to 12 steps), and `rag-pipeline` (11).
- Keep good existing steps; add what is missing, typically: each problem as its own step; the obvious alternative and why it fails; a **CASE** step that traces one concrete example with real numbers (a `table` helps); failure modes; a **when not to** step; the interview angle; a RECAP table.
- The diagram must move: nearly every step changes `show/add/o/f/m`. No more than 3 steps in a row with an identical diagram (the walker flags it). Nodes stay inside 1000×520 and must not overlap.
- `min` ≈ number of steps; `learn` has 5 items; quiz 3 questions `[q, opts, answerIdx, why]` (Test Yourself comes in Phase 3).
- A `code` block where real code helps (most new lessons). Code must be correct for the library's current API; when an API is moving fast, show the stable concept and say which version it reflects.
- Text is original (never copied from docs, papers or books), accurate, and written for someone new to the topic. Use `**bold**`, `` `code` ``, `*italic*` only.

**Verify each module before publishing:**
1. `node tools/check.mjs --strict <module ids>` → 0 problems (fails any lesson outside 10–12 steps).
2. Browser: preview `learn-ai-engineering` (port 5179, config in learn-rest-api/.claude/launch.json), open `http://localhost:5179/dev.html` (git-ignored ungated copy of index.html; reload after editing, lesson modules are cached), then in the console:
   `JSON.stringify(await (await import('/tools/walklessons.js?' + Date.now())).walkModule('m04'))` → no problems, no errors. Look at a few steps' screenshots too.
3. Publish per module: stage only your own lesson files (+ your BUILD_PLAN tick), commit with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, `git push` (on rejection `git pull --rebase`, then push). Never commit `js/gate.json`.

**Status (tick when a module is at 10–12 steps everywhere and published):**
- [x] m01 [x] m02 [x] m25 [x] m27 [x] m03 [x] m13 [x] m04 [x] m05 [x] m06 [x] m28
- [x] m07 [x] m14 [x] m15 [x] m16 [x] m17 [x] m18 [x] m19 [x] m20 [x] m29
- [x] m08 [x] m30 [x] m09 [x] m10 [x] m31 [x] m26 [x] m11 [x] m21
- [x] m12 [x] m22 [x] m23 [x] m24

## Guided projects (Phase 2, started 2026-12-05)
A **Projects** tab (`#/projects[/<id>/<step>]`) with 8 long, hands-on builds, ported from Fanout's guided-project engine (`C:\Users\tgpra\Documents\learn-system-design`, see its BUILD_PLAN "Guided projects"). The user's requirement: 40–60 steps each, start from zero knowledge, explain in text **and** visually (the diagram grows step by step), and at every problem step: lesson links (this learning hub first, outside links only when the hub has nothing), the learner tries, then a hint, then the answer. Checking is "both": auto-checked where possible, self-check otherwise.

**Files:** engine `js/projects.js`; catalogue `js/projects/index.js` (`GROUPS`, `PROJECTS` with `kind`, `ready`); content `js/projects/<id>.js`; Python runner `js/pyrun.js` + `js/pyworker.js` (Pyodide from CDN, no threads, no network); `js/hub.js` (generated by `node tools/hub-index.mjs`: lessons of every other hub course, Fanout included as `sys`).

**Project schema** (same as Fanout's minus board tasks): `{ brief, met:[metric labels], min, ref?, nodes:{…Grounded scene node kinds: box (default) | db | doc | user | chips | text | plot}, steps:[…] }`. Step: `{ ph phase, n short name, h heading, p:[paras], table?, code?:{title,src}, c?:[key|warn|tip, text], learn?:[links], show/add/hide/o/f/fa/m, task? }`. Task: `{ k: mcq|multi|num|order|code|text, q, learn:[links], hint, answer, sol?:{diagram changes drawn once solved}, … }` with per kind `opts/ans/why` (mcq: a `why` for every wrong option), `opts/ans[]` (multi), `calc` or `ans` + `unit` + `tol` (num), `items` in the right order (order, ≥3), `code:{starter, tests, solution}` (code). No `board` kind here (Grounded has no Design Board).
**Links:** `['f', lessonId]` a Grounded lesson · `['h', course, lessonId]` another hub course (`py`, `sql`, `rest`, `fast`, `docker`, `kafka`, `sys`) · `['x', title, https-url, source]` outside. Shown in that order.

**Code tasks:** pure Python that runs in Pyodide (standard library only; `numpy` is not preloaded, so don't use it). Where a model is needed, the starter defines a small scripted **`FakeLLM`** (returns canned outputs keyed on the prompt) and a deterministic toy embedding (e.g. bag-of-words over a fixed vocabulary), so tests are repeatable; say in the step text that a real system calls a real model here. Workflow: write solutions + tests first, generate starters by stubbing bodies, assert starters FAIL and solutions PASS, splice JSON-encoded code into `__CODE_X__` markers (see `guided-projects-gen-example.py` in the shared notes folder `C:\Users\tgpra\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\side-session-notes\local_ceba82f7-e014-4e36-968a-402825022405\`). No backticks or `${` in code.

**Verify:** `node tools/checkprojects.mjs <id> --py <scratch dir>` → 0 problems, then run every exported `.py`; browser (preview `learn-ai-engineering`, `http://localhost:5179/dev.html#/projects/<id>/1`): `JSON.stringify(await (await import('/tools/walkprojects.js?'+Date.now())).walk('<id>'))` → no problems, no errors; try one task of each kind by hand, including running a code task.

**Status:** [x] rag-from-scratch [x] production-rag [x] agent-from-scratch [x] multi-agent-workflow [x] llm-gateway [x] eval-pipeline [x] fine-tuning-pipeline [x] guardrails-layer

## Test Yourself (Phase 3, started 2026-12-05)
Ported from Dunder (learn-python) at the same depth: a **Test yourself** tab (`#/test`, `#/test/<lessonId>`), engine `js/test.js`, banks `js/tests/<module id>.js` (one file per module; `export default { '<lessonId>': [questions…] }`). **45 questions per lesson: 20 `m` + 12 `o` + 10 `t` + 3 `c`** (≈6,700 in total).
- `['m', question, [options], answerIndex, explanation]` multiple choice (4 options, one clearly right, plausible distractors; the explanation says why).
- `['o', code, [options], answerIndex, explanation]` predict the output: a short, real, standard-library Python snippet about the lesson's idea (cosine scores, token counts, chunk boundaries, cost maths, retry timing, a reducer merging state…). The marked option must be exactly what it prints; if it raises, the option is what it printed and then the last traceback line (`ZeroDivisionError: division by zero`). No randomness, no dict/set ordering surprises, no network.
- `['t', question, modelAnswer]` theory, interview style ("explain / compare / when would you…"); model answer ≥ 2–4 sentences (≥ 60 characters, `\n` between paragraphs).
- `['c', title, goal, starterCode, hiddenTests, solution]` a coding task graded in the browser: the starter fails the tests, the solution passes; standard library only; scripted `FakeLLM` or toy embeddings where a model is needed.
- Original, accurate, interview-relevant; cover the whole lesson, not just its first steps; vary difficulty. JS strings: watch apostrophes inside single-quoted strings (use ’ or double quotes) and never `${` in code.

**Verify each module:** `node tools/checktests.mjs <module id>` → 0 problems; `node tools/verifytests.mjs <module id>` → 0 problems (runs every `o` and `c` with local Python); then open `http://localhost:5179/dev.html#/test/<lessonId>` (preview `learn-ai-engineering`), answer a few questions and run one coding task.
**Publish per module:** stage only `js/tests/<module id>.js` (+ your Status tick), commit with the Co-Authored-By line, push (`git pull --rebase` on rejection). Never commit `js/gate.json`.

**Status:** [x] m01 [x] m02 [x] m25 [x] m27 [x] m03 [x] m13 [x] m04 [x] m05 [x] m06 [x] m28 [x] m07 [x] m14 [ ] m15 [x] m16 [x] m17 [x] m18 [x] m19 [x] m20 [ ] m29 [x] m08 [ ] m30 [ ] m09 [x] m10 [ ] m31 [ ] m26 [ ] m11 [x] m21 [x] m12 [x] m22 [x] m23 [ ] m24
