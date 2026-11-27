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
