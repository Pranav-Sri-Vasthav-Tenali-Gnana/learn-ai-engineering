# Grounded: learn AI engineering, one step at a time

An interactive course on AI engineering: LLM foundations, how LLMs are built (pretraining, SFT, RLHF/DPO), APIs and context engineering, inference and self-hosting (VRAM, KV cache, vLLM, quantization), prompting, vector search and vector databases, RAG, agents, agents in depth (planning, sandboxes, computer use, agent evals, A2A), the full LangChain ecosystem (LangChain, LangGraph, LangMem, LangSmith, deployment) and the other frameworks (LlamaIndex, DSPy, agent SDKs, Pydantic AI, CrewAI), evaluation, data and feedback loops, production and LLMOps, security, responsible AI and governance, model customisation, multimodal and voice, and capstone system designs.

**Live site:** https://pranav-sri-vasthav-tenali-gnana.github.io/learn-ai-engineering/

## What's inside
- **149 lessons in 31 modules**, grouped into tracks: Foundations · Retrieval & RAG · Agents · LangChain Ecosystem (8 sub-modules) · Other Frameworks · Quality & Production · Models · Capstone.
- Every lesson is a 10–12 step story (setup → problems → solution → a worked case with real numbers → trade-offs and when not to → recap) with an animated diagram, live metrics, a "what changed" list, a recap table, a quiz, and often a "Build it" code tab.
- **Guided projects** (Projects tab): 8 hands-on builds of 46–54 steps each: RAG from scratch, production RAG, a tool-using agent from scratch, a multi-agent research workflow, an LLM gateway, an evaluation & observability pipeline, a fine-tuning pipeline, and a guardrails & security layer. Each starts from a real problem and zero assumed knowledge; at every decision it is your turn first: links to the lessons that teach it (this learning hub first, outside resources otherwise), an automatic check (choices, estimates, ordering, or Python tests run in your browser against a scripted stand-in model) or a self-check, a hint after one try and the answer after the hint. The diagram grows with your system.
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
