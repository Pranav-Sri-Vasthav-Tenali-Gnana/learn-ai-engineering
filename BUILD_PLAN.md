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
- [ ] m01 [ ] m02 [x] m25 [ ] m27 [ ] m03 [x] m13 [x] m04 [ ] m05 [x] m06 [x] m28
- [ ] m07 [ ] m14 [ ] m15 [ ] m16 [ ] m17 [ ] m18 [ ] m19 [ ] m20 [ ] m29
- [ ] m08 [x] m30 [ ] m09 [ ] m10 [x] m31 [ ] m26 [ ] m11 [x] m21
- [ ] m12 [ ] m22 [ ] m23 [ ] m24
