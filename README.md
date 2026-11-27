# Grounded: learn AI engineering, one step at a time

An interactive course on AI engineering: LLM foundations, prompting, vector search and vector databases, RAG, agents, the full LangChain ecosystem (LangChain, LangGraph, LangMem, LangSmith, deployment), evaluation, production, security, model customisation, multimodal and voice, and capstone system designs.

**Live site:** https://pranav-sri-vasthav-tenali-gnana.github.io/learn-ai-engineering/

## What's inside
- **110 lessons in 25 modules**, grouped into tracks: Foundations · Retrieval & RAG · Agents · LangChain Ecosystem (8 sub-modules) · Quality & Production · Models · Capstone.
- Every lesson is a step-by-step story (setup → problem → solution → trade-off → recap) with an animated diagram, live metrics, a "what changed" list, a recap table, a quiz, and often a "Build it" code tab.
- **Playground:** tokenizer, temperature/top-p sampler, chunking & retrieval simulator.
- **Pipeline Lab:** assemble a RAG pipeline, see simulated quality/latency/cost and export LangChain code.
- **Cheatsheets:** one page per module, generated from the lessons' key ideas.
- Progress is saved in your browser. No account, no backend.

## Run locally
```
node tools/serve.mjs 5179     # then open http://localhost:5179
node tools/check.mjs          # validate lesson data
```
Plain HTML/CSS/JS modules, no build step. Lesson content lives in `js/lessons/*.js`; the syllabus is in `js/course.js`. See `BUILD_PLAN.md` for the lesson data format.
