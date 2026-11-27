// Syllabus: modules and lesson outlines. Full lesson content lives in js/lessons/mXX.js.
export const MODULES = [
  { id: 'm01', t: 'LLM Foundations', c: '#fbbf24', lv: 'Beginner', d: 'What an LLM actually does with your text: tokens, vectors, attention and sampling.', ls: [
    ['tokens', 'Tokens & Tokenization', 'Models never see words. They see token IDs, and that drives cost and limits.'],
    ['embeddings', 'Embeddings & Vector Space', 'Meaning as coordinates: why similar ideas land close together.'],
    ['attention', 'Attention & Transformers', 'How every token decides which other tokens matter to it.'],
    ['sampling', 'Sampling: Temperature & Top-p', 'The model outputs probabilities. You choose how to pick from them.'],
    ['context-window', 'Context Windows & Cost', 'Everything the model can see at once, and what it costs you.'] ] },
  { id: 'm02', t: 'Prompting', c: '#f472b6', lv: 'Beginner', d: 'Turning a vague request into reliable, structured, testable output.', ls: [
    ['prompt-anatomy', 'Prompt Anatomy', 'System, user and assistant: who says what, and why it matters.'],
    ['few-shot', 'Few-shot Examples', 'Show, don’t tell: teaching format and judgment with examples.'],
    ['structured-output', 'Structured Output', 'From chatty prose to JSON your code can trust.'],
    ['reasoning-models', 'Reasoning Models', 'Thinking before answering: when it helps and what it costs.'],
    ['prompt-versioning', 'Prompt Versioning', 'Prompts are code. Version them, test them, roll them back.'] ] },
  { id: 'm03', t: 'Vector Search', c: '#60a5fa', lv: 'Beginner', d: 'Finding the right text by meaning, fast, across millions of vectors.', ls: [
    ['similarity', 'Similarity Metrics', 'Cosine, dot product and distance: how "close" is measured.'],
    ['vector-db', 'Vector Databases', 'Where embeddings live, and how to choose one.'],
    ['ann-indexes', 'ANN Indexes: HNSW, IVF, PQ', 'Trading a little recall for a lot of speed.'],
    ['hybrid-search', 'Hybrid Search', 'Keywords and meaning together beat either alone.'],
    ['metadata-filtering', 'Metadata Filtering', 'Narrow by date, source or tenant before you rank.'] ] },
  { id: 'm04', t: 'RAG Core', c: '#2dd4bf', lv: 'Intermediate', d: 'Retrieval-Augmented Generation: grounding answers in your own data.', ls: [
    ['why-rag', 'Why RAG', 'Hallucinations, stale knowledge and private data: three problems, one fix.'],
    ['rag-pipeline', 'The RAG Pipeline End-to-End', 'Ingest, chunk, embed, store, retrieve, generate, all in one picture.'],
    ['ingestion', 'Ingestion & Parsing', 'Garbage in, garbage retrieved: PDFs, tables and cleaning.'],
    ['chunking', 'Chunking Strategies', 'How you cut documents decides what can ever be found.'],
    ['grounded-answers', 'Grounded Answers & Citations', 'Make the model use the context, cite it, and admit when it can’t.'] ] },
  { id: 'm05', t: 'Advanced RAG', c: '#34d399', lv: 'Advanced', d: 'Techniques that move a demo RAG to a reliable one.', ls: [
    ['query-transformation', 'Query Transformation', 'Rewrite, expand and decompose the question before searching.'],
    ['reranking', 'Re-ranking', 'Retrieve wide, then let a sharper model pick the best few.'],
    ['smarter-chunks', 'Smarter Chunks', 'Parent-child, sentence windows and contextual retrieval.'],
    ['graphrag', 'GraphRAG', 'When answers live in the relationships between things.'],
    ['agentic-rag', 'Agentic RAG', 'Let the model decide when, where and how often to retrieve.'],
    ['long-context-vs-rag', 'Long Context vs RAG', 'Million-token windows: does RAG still matter?'] ] },
  { id: 'm06', t: 'Agents & Tools', c: '#fb923c', lv: 'Advanced', d: 'From answering questions to taking actions.', ls: [
    ['tool-calling', 'Tool Calling', 'How a model asks your code to do things.'],
    ['agent-loop', 'The Agent Loop', 'Think, act, observe, repeat, and know when to stop.'],
    ['mcp', 'Model Context Protocol (MCP)', 'One standard plug between models and tools.'],
    ['agent-memory', 'Agent Memory', 'Short-term, long-term, and what is worth remembering.'],
    ['multi-agent', 'Multi-agent Orchestration', 'Supervisors, specialists and handoffs, and when one agent is enough.'] ] },
  { id: 'm07', t: 'LangChain Ecosystem', c: '#a78bfa', lv: 'Advanced', d: 'Building it for real with LangChain, LangGraph, LangMem and LangSmith.', ls: [
    ['lc-architecture', 'Ecosystem Architecture', 'How core, integrations, LangChain, LangGraph, LangSmith and LangMem fit together.'],
    ['lc-basics', 'LangChain Basics & LCEL', 'Models, prompts, parsers and the pipe that joins them.'],
    ['lc-rag', 'RAG in LangChain', 'Loaders, splitters, vector stores and retrievers, wired up.'],
    ['lg-state-graphs', 'LangGraph: State Graphs', 'State, nodes, edges and routing: agents as graphs.'],
    ['lg-control', 'LangGraph: Control', 'Checkpoints, human-in-the-loop, streaming and time travel.'],
    ['lg-multi-agent', 'LangGraph: Multi-agent', 'Supervisor and swarm patterns with subgraphs and handoffs.'],
    ['langmem', 'LangMem', 'Long-term memory that agents write, search and improve.'],
    ['langsmith', 'LangSmith', 'Trace every step, build datasets, run evals.'] ] },
  { id: 'm08', t: 'Evaluation', c: '#22d3ee', lv: 'Intermediate', d: 'Proving your system works, and catching it when it stops working.', ls: [
    ['why-evals', 'Why Evals', '"It looked fine when I tried it" doesn’t scale.'],
    ['retrieval-metrics', 'Retrieval Metrics', 'Recall@k, precision, MRR and nDCG.'],
    ['generation-metrics', 'Generation Metrics', 'Faithfulness, answer relevance and context precision.'],
    ['llm-as-judge', 'LLM-as-Judge', 'Using a model to grade a model, without fooling yourself.'],
    ['golden-datasets', 'Golden Datasets & Regression', 'A test suite for answers, run on every change.'] ] },
  { id: 'm09', t: 'Production', c: '#f87171', lv: 'Advanced', d: 'Fast, cheap, observable and safe under real traffic.', ls: [
    ['latency-streaming', 'Latency & Streaming', 'Time to first token, and why users feel it most.'],
    ['caching', 'Prompt & Semantic Caching', 'Don’t pay twice for the same work.'],
    ['cost-routing', 'Cost Control & Model Routing', 'Small models for easy work, big models for hard work.'],
    ['observability', 'Observability', 'Traces, dashboards and feedback loops.'],
    ['guardrails', 'Guardrails', 'Validate what goes in and what comes out.'] ] },
  { id: 'm10', t: 'Security', c: '#e879f9', lv: 'Advanced', d: 'Attacks that only exist because a model reads untrusted text.', ls: [
    ['prompt-injection', 'Prompt Injection', 'When the data starts giving orders.'],
    ['permission-aware-retrieval', 'Permission-aware Retrieval', 'Users must only retrieve what they may read.'],
    ['data-leakage', 'Data Leakage & PII', 'Keeping secrets out of prompts, logs and answers.'],
    ['jailbreaks', 'Jailbreaks & Output Filtering', 'Defence in depth when a model is talked out of its rules.'] ] },
  { id: 'm11', t: 'Customizing Models', c: '#facc15', lv: 'Advanced', d: 'When and how to change the model itself.', ls: [
    ['prompt-rag-finetune', 'Prompting vs RAG vs Fine-tuning', 'A decision framework you can defend.'],
    ['lora', 'LoRA & PEFT', 'Fine-tune billions of weights by training a few million.'],
    ['distillation', 'Distillation', 'Teach a small, cheap model to act like a big one.'],
    ['choosing-models', 'Choosing & Benchmarking Models', 'Quality, latency, cost and control.'] ] },
  { id: 'm12', t: 'Whole Systems', c: '#94a3b8', lv: 'Capstone', d: 'Everything together: four real systems, designed end to end.', ls: [
    ['support-bot', 'Design a Support Chatbot', 'RAG, escalation and memory for customer support.'],
    ['enterprise-search', 'Design Enterprise Doc Search', 'Hybrid search, permissions, citations and evals at scale.'],
    ['coding-assistant', 'Design a Coding Assistant', 'Code-aware retrieval, tools and an agent loop.'],
    ['research-agent', 'Design a Research Agent', 'LangGraph multi-agent, web tools, LangMem and LangSmith.'] ] },
];

export const LESSONS = [];
MODULES.forEach((m, mi) => m.ls.forEach(([id, t, sub], li) => LESSONS.push({ id, t, sub, m, mi, li })));
export const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
