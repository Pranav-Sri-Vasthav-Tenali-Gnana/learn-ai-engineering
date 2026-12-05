// Guided projects catalogue. kind = the track a project is listed under (GROUPS order); ready = content is written.
// Each project's steps live in js/projects/<id>.js. Spec and workflow: BUILD_PLAN.md → "Guided projects".
export const GROUPS = [
  ['Retrieval', 'RETRIEVAL · SEARCH AND RAG'],
  ['Agents', 'AGENTS · TOOLS, LOOPS AND TEAMS'],
  ['Platform', 'PLATFORM · SERVING, EVALS AND OPERATIONS'],
  ['Models & Safety', 'MODELS & SAFETY · FINE-TUNING AND GUARDRAILS'],
];
export const PROJECTS = [
  { id: 'rag-from-scratch', kind: 'Retrieval', t: 'RAG from Scratch', lv: 'Beginner → Intermediate', c: '#2dd4bf', ready: false,
    d: 'Build a question-answering system over a company handbook with no framework: chunking, embeddings, cosine search, prompt assembly, citations, and measuring retrieval.',
    covers: 'chunking · embeddings · cosine top-k · prompt building · citations · recall@k / MRR · "I don’t know"' },
  { id: 'production-rag', kind: 'Retrieval', t: 'Production RAG over Company Docs', lv: 'Advanced', c: '#34d399', ready: false,
    d: 'Take RAG to 2 million documents and 5,000 employees: ingestion pipeline, hybrid search, re-ranking, permissions, freshness, caching, evals and cost.',
    covers: 'ingestion · BM25 + vectors + RRF · re-ranking · ACL filters · incremental indexing · semantic cache · evals · cost' },
  { id: 'agent-from-scratch', kind: 'Agents', t: 'A Tool-using Agent from Scratch', lv: 'Intermediate', c: '#fb923c', ready: false,
    d: 'Write the agent loop yourself: tool schemas, parsing and validating model output, running tools, retries, step and cost budgets, memory, and MCP.',
    covers: 'tool calling · agent loop · JSON validation · retries · budgets · memory · MCP · tracing' },
  { id: 'multi-agent-workflow', kind: 'Agents', t: 'A Multi-agent Research Workflow', lv: 'Advanced', c: '#f97316', ready: false,
    d: 'Build a LangGraph-style state graph for a research assistant: state and reducers, routing, parallel workers, checkpoints, human approval and handoffs.',
    covers: 'state graphs · reducers · conditional edges · fan-out/fan-in · checkpoints · human-in-the-loop · supervisor vs swarm' },
  { id: 'llm-gateway', kind: 'Platform', t: 'An LLM Gateway', lv: 'Advanced', c: '#60a5fa', ready: false,
    d: 'One front door for every model call in a company: routing by difficulty, fallbacks, rate limits and token budgets, semantic caching, streaming and cost tracking.',
    covers: 'model routing · fallbacks · circuit breakers · token buckets · semantic cache · streaming · cost attribution' },
  { id: 'eval-pipeline', kind: 'Platform', t: 'An Evaluation & Observability Pipeline', lv: 'Advanced', c: '#a78bfa', ready: false,
    d: 'Prove a change made things better: golden datasets, retrieval and answer metrics, LLM-as-judge with calibration, a CI regression gate, tracing and online monitoring.',
    covers: 'golden sets · recall/MRR/nDCG · faithfulness · LLM-as-judge · CI gates · tracing · drift and online evals' },
  { id: 'fine-tuning-pipeline', kind: 'Models & Safety', t: 'A Fine-tuning Pipeline', lv: 'Advanced', c: '#facc15', ready: false,
    d: 'Decide whether to fine-tune, then do it properly: data collection and cleaning, splits, LoRA settings, distillation, benchmarking against the base model, and safe rollout.',
    covers: 'prompt vs RAG vs fine-tune · data prep · LoRA · distillation · benchmarks · VRAM · canary and rollback' },
  { id: 'guardrails-layer', kind: 'Models & Safety', t: 'A Guardrails & Security Layer', lv: 'Advanced', c: '#e879f9', ready: false,
    d: 'Wrap an assistant in defences: input checks, prompt-injection detection, PII redaction, permission-aware tools, output filtering, and an attack suite that proves it works.',
    covers: 'prompt injection · PII redaction · tool permissions · output filters · jailbreaks · red-team suite · monitoring' },
];
