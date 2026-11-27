# Build plan & resume notes

Static site, no build step, no backend. Hosted on GitHub Pages from `main` (root).
Preview locally: `node tools/serve.mjs 5179` → http://localhost:5179

## Architecture
- `index.html`, `css/style.css`
- `js/course.js`: syllabus (12 modules, 61 lessons: id, title, subtitle)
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

## Status (tick when a module file is complete)
- [x] m01 LLM Foundations (5)
- [x] m02 Prompting (5)
- [x] m03 Vector Search (5)
- [ ] m04 RAG Core (5) (rag-pipeline done)
- [ ] m05 Advanced RAG (6)
- [ ] m06 Agents & Tools (5)
- [ ] m07 LangChain Ecosystem (8)
- [ ] m08 Evaluation (5)
- [ ] m09 Production (5)
- [ ] m10 Security (4)
- [ ] m11 Customizing Models (4)
- [ ] m12 Whole Systems (4)
- [ ] Playground + Pipeline Lab
- [ ] README, GitHub Pages enabled, live URL checked

Commit and push after each module (`git push` uses Git Credential Manager; `gh` login is expired).
