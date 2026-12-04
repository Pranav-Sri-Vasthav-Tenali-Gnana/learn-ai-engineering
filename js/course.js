// Syllabus: tracks (g), modules and lesson outlines. Lesson content lives in js/lessons/<file>.js;
// a module reads the files listed in `f` (default: its own id).
export const MODULES = [
  { g: 'Foundations', id: 'm01', t: 'LLM Foundations', c: '#fbbf24', lv: 'Beginner', d: 'What an LLM actually does with your text: tokens, vectors, attention and sampling.', ls: [
    ['tokens', 'Tokens & Tokenization', 'Models never see words. They see token IDs, and that drives cost and limits.'],
    ['embeddings', 'Embeddings & Vector Space', 'Meaning as coordinates: why similar ideas land close together.'],
    ['attention', 'Attention & Transformers', 'How every token decides which other tokens matter to it.'],
    ['sampling', 'Sampling: Temperature & Top-p', 'The model outputs probabilities. You choose how to pick from them.'],
    ['context-window', 'Context Windows & Cost', 'Everything the model can see at once, and what it costs you.'] ] },
  { g: 'Foundations', id: 'm02', t: 'Prompting', c: '#f472b6', lv: 'Beginner', d: 'Turning a vague request into reliable, structured, testable output.', ls: [
    ['prompt-anatomy', 'Prompt Anatomy', 'System, user and assistant: who says what, and why it matters.'],
    ['few-shot', 'Few-shot Examples', 'Show, don’t tell: teaching format and judgment with examples.'],
    ['structured-output', 'Structured Output', 'From chatty prose to JSON your code can trust.'],
    ['reasoning-models', 'Reasoning Models', 'Thinking before answering: when it helps and what it costs.'],
    ['prompt-versioning', 'Prompt Versioning', 'Prompts are code. Version them, test them, roll them back.'] ] },

  { g: 'Foundations', id: 'm25', t: 'How LLMs Are Built', c: '#f59e0b', lv: 'Intermediate', d: 'Where the model’s abilities come from: pretraining, instruction tuning, preference learning and scale.', ls: [
    ['pretraining', 'Pretraining: Next-Token Prediction at Scale', 'Trillions of tokens, one objective, and where a model’s knowledge comes from.'],
    ['instruction-tuning', 'Instruction Tuning (SFT)', 'Turning a text predictor into an assistant that follows requests.'],
    ['rlhf-dpo', 'RLHF & DPO: Learning from Preferences', 'Reward models, PPO and the simpler DPO: how models learn what people prefer.'],
    ['scaling-laws', 'Scaling Laws & Compute', 'Parameters, data and compute: why bigger worked, and what compute-optimal training changed.'],
    ['hallucinations', 'Why Models Hallucinate', 'Fluent guesses: the causes, the kinds and the mitigations.'] ] },
  { g: 'Foundations', id: 'm27', t: 'APIs & Context Engineering', c: '#fb7185', lv: 'Intermediate', d: 'Calling models well: provider APIs, what goes into the context window, long sessions, caching and failure handling.', ls: [
    ['llm-apis', 'LLM APIs in Practice', 'Messages, roles, streaming, stop reasons and token usage across providers.'],
    ['context-engineering', 'Context Engineering', 'Deciding exactly what the model sees: instructions, tools, data and history.'],
    ['context-compaction', 'Long Sessions & Compaction', 'Summarise, trim and offload so long conversations stay sharp and affordable.'],
    ['provider-caching-batch', 'Prompt Caching & Batch APIs', 'Provider discounts for repeated prefixes and for work that can wait.'],
    ['rate-limits-retries', 'Rate Limits, Retries & Fallbacks', 'Backoff, timeouts, idempotency and a second provider when the first fails.'] ] },

  { g: 'Retrieval & RAG', id: 'm03', t: 'Vector Search', c: '#60a5fa', lv: 'Beginner', d: 'Finding the right text by meaning, fast, across millions of vectors.', ls: [
    ['similarity', 'Similarity Metrics', 'Cosine, dot product and distance: how "close" is measured.'],
    ['vector-db', 'Vector Databases', 'Where embeddings live, and how to choose one.'],
    ['ann-indexes', 'ANN Indexes: HNSW, IVF, PQ', 'Trading a little recall for a lot of speed.'],
    ['hybrid-search', 'Hybrid Search', 'Keywords and meaning together beat either alone.'],
    ['metadata-filtering', 'Metadata Filtering', 'Narrow by date, source or tenant before you rank.'] ] },
  { g: 'Retrieval & RAG', id: 'm13', t: 'Vector Databases in Practice', c: '#38bdf8', lv: 'Intermediate', d: 'Hands-on with the real engines: choosing embeddings, pgvector, Chroma, FAISS, Qdrant, Pinecone, and running them in production.', ls: [
    ['choosing-embeddings', 'Choosing an Embedding Model', 'Quality, dimensions, languages, cost, and how to benchmark on your data.'],
    ['pgvector', 'pgvector: Vectors in Postgres', 'Tables, HNSW indexes, filters and SQL joins in the database you already run.'],
    ['chroma-faiss', 'Chroma & FAISS Locally', 'Prototype on a laptop: an embedded DB and a raw index library.'],
    ['qdrant-pinecone', 'Qdrant & Pinecone in Production', 'Collections, payload filters, namespaces, hybrid and managed scaling.'],
    ['vector-db-ops', 'Operating a Vector DB', 'Sharding, replication, re-indexing, backups, multi-tenancy and cost.'] ] },
  { g: 'Retrieval & RAG', id: 'm04', t: 'RAG Core', c: '#2dd4bf', lv: 'Intermediate', d: 'Retrieval-Augmented Generation: grounding answers in your own data.', ls: [
    ['why-rag', 'Why RAG', 'Hallucinations, stale knowledge and private data: three problems, one fix.'],
    ['rag-pipeline', 'The RAG Pipeline End-to-End', 'Ingest, chunk, embed, store, retrieve, generate, all in one picture.'],
    ['ingestion', 'Ingestion & Parsing', 'Garbage in, garbage retrieved: PDFs, tables and cleaning.'],
    ['chunking', 'Chunking Strategies', 'How you cut documents decides what can ever be found.'],
    ['grounded-answers', 'Grounded Answers & Citations', 'Make the model use the context, cite it, and admit when it can’t.'] ] },
  { g: 'Retrieval & RAG', id: 'm05', t: 'Advanced RAG', c: '#34d399', lv: 'Advanced', d: 'Techniques that move a demo RAG to a reliable one.', ls: [
    ['query-transformation', 'Query Transformation', 'Rewrite, expand and decompose the question before searching.'],
    ['reranking', 'Re-ranking', 'Retrieve wide, then let a sharper model pick the best few.'],
    ['smarter-chunks', 'Smarter Chunks', 'Parent-child, sentence windows and contextual retrieval.'],
    ['graphrag', 'GraphRAG', 'When answers live in the relationships between things.'],
    ['agentic-rag', 'Agentic RAG', 'Let the model decide when, where and how often to retrieve.'],
    ['long-context-vs-rag', 'Long Context vs RAG', 'Million-token windows: does RAG still matter?'] ] },

  { g: 'Agents', id: 'm06', t: 'Agents & Tools', c: '#fb923c', lv: 'Advanced', d: 'From answering questions to taking actions.', ls: [
    ['tool-calling', 'Tool Calling', 'How a model asks your code to do things.'],
    ['agent-loop', 'The Agent Loop', 'Think, act, observe, repeat, and know when to stop.'],
    ['mcp', 'Model Context Protocol (MCP)', 'One standard plug between models and tools.'],
    ['agent-memory', 'Agent Memory', 'Short-term, long-term, and what is worth remembering.'],
    ['multi-agent', 'Multi-agent Orchestration', 'Supervisors, specialists and handoffs, and when one agent is enough.'] ] },

  { g: 'Agents', id: 'm28', t: 'Agents in Depth', c: '#f97316', lv: 'Advanced', d: 'Making agents plan, check their work, run code, use computers, and prove they work.', ls: [
    ['planning-patterns', 'Planning Patterns', 'ReAct, plan-and-execute and ReWOO: when an agent should think ahead.'],
    ['reflection', 'Reflection & Self-correction', 'Critique, retry and verify before answering.'],
    ['code-sandboxes', 'Code Execution & Sandboxes', 'Letting agents run code without letting them run your machine.'],
    ['computer-use', 'Computer-use & Browser Agents', 'Agents that click, type and read screens, and how to keep them safe.'],
    ['agent-evals', 'Evaluating Agents', 'Task success, trajectories, tool accuracy and cost per task.'],
    ['a2a', 'Agent-to-Agent (A2A) Protocols', 'Agents from different teams and vendors discovering and calling each other.'] ] },

  { g: 'LangChain Ecosystem', id: 'm07', f: ['m07', 'm07b'], t: 'Lang 1 · Ecosystem & LCEL', c: '#a78bfa', lv: 'Intermediate', d: 'The map of the ecosystem, the Runnable interface, and composing chains with LCEL.', ls: [
    ['lc-architecture', 'Ecosystem Architecture', 'How core, integrations, LangChain, LangGraph, LangSmith and LangMem fit together.'],
    ['lc-basics', 'LangChain Basics & LCEL', 'Models, prompts, parsers and the pipe that joins them.'],
    ['lc-runnables', 'Runnables in Depth', 'Parallel, passthrough, lambdas, fallbacks, retries and config.'],
    ['lc-tools-structured', 'Tools & Structured Output in LangChain', '@tool, bind_tools, with_structured_output and tool messages.'] ] },
  { g: 'LangChain Ecosystem', id: 'm14', f: ['m07', 'm14'], t: 'Lang 2 · Retrieval with LangChain', c: '#a78bfa', lv: 'Intermediate', d: 'Loaders, splitters, vector stores and retrievers, and conversational RAG.', ls: [
    ['lc-rag', 'RAG in LangChain', 'Loaders, splitters, vector stores and retrievers, wired up.'],
    ['lc-loaders-splitters', 'Loaders & Splitters', 'Getting clean Documents in: PDFs, web, Markdown, code.'],
    ['lc-retrievers', 'Vector Stores & Advanced Retrievers', 'MMR, self-query, ensemble, multi-query and compression retrievers.'],
    ['lc-conversational-rag', 'Conversational RAG', 'History-aware retrieval and chat memory for a RAG bot.'] ] },
  { g: 'LangChain Ecosystem', id: 'm15', f: ['m07', 'm15'], t: 'Lang 3 · LangGraph Fundamentals', c: '#a78bfa', lv: 'Advanced', d: 'State, nodes, edges, reducers and workflow patterns.', ls: [
    ['lg-state-graphs', 'LangGraph: State Graphs', 'State, nodes, edges and routing: agents as graphs.'],
    ['lg-reducers', 'State Design & Reducers', 'Typed state, reducers and private vs shared keys.'],
    ['lg-workflows', 'Workflow Patterns', 'Chaining, routing, parallel fan-out and map-reduce with Send.'],
    ['lg-prebuilt', 'Prebuilt Agents', 'create_react_agent, ToolNode and when to go custom.'] ] },
  { g: 'LangChain Ecosystem', id: 'm16', f: ['m07', 'm16'], t: 'Lang 4 · LangGraph Control & Persistence', c: '#a78bfa', lv: 'Advanced', d: 'Checkpoints, threads, human-in-the-loop and streaming.', ls: [
    ['lg-control', 'LangGraph: Control', 'Checkpoints, human-in-the-loop, streaming and time travel.'],
    ['lg-persistence', 'Persistence: Threads & Store', 'Checkpointers for threads, the store for everything else.'],
    ['lg-hitl', 'Human-in-the-loop Patterns', 'Approve, edit, review and validate tool calls.'],
    ['lg-streaming', 'Streaming Agents to a UI', 'Tokens, node updates and custom progress events.'] ] },
  { g: 'LangChain Ecosystem', id: 'm17', f: ['m07', 'm17'], t: 'Lang 5 · LangGraph Multi-agent', c: '#a78bfa', lv: 'Advanced', d: 'Supervisors, swarms and subgraphs.', ls: [
    ['lg-multi-agent', 'LangGraph: Multi-agent', 'Supervisor and swarm patterns with subgraphs and handoffs.'],
    ['lg-subgraphs', 'Subgraphs', 'Compose graphs from graphs, with shared or private state.'],
    ['lg-swarm', 'Swarm & Handoff Tools', 'Peer-to-peer agents that pass control directly.'] ] },
  { g: 'LangChain Ecosystem', id: 'm18', f: ['m07', 'm18'], t: 'Lang 6 · LangMem', c: '#a78bfa', lv: 'Advanced', d: 'Long-term memory for LangGraph agents.', ls: [
    ['langmem', 'LangMem', 'Long-term memory that agents write, search and improve.'],
    ['langmem-patterns', 'Hot Path vs Background Memory', 'Where and when memory gets written, and the trade-offs.'],
    ['langmem-procedural', 'Procedural Memory & Prompt Optimisation', 'Agents that learn better instructions from feedback.'] ] },
  { g: 'LangChain Ecosystem', id: 'm19', f: ['m07', 'm19'], t: 'Lang 7 · LangSmith', c: '#a78bfa', lv: 'Intermediate', d: 'Tracing, datasets, evaluations, monitoring and prompts.', ls: [
    ['langsmith', 'LangSmith', 'Trace every step, build datasets, run evals.'],
    ['ls-evaluation', 'Evaluations in LangSmith', 'Datasets, evaluators, experiments and pairwise comparison.'],
    ['ls-monitoring', 'Monitoring & Online Evals', 'Dashboards, feedback, automation rules and alerts.'],
    ['ls-prompt-hub', 'Prompt Hub & Playground', 'Version, test and pull prompts by tag.'] ] },
  { g: 'LangChain Ecosystem', id: 'm20', t: 'Lang 8 · Deploying LangGraph', c: '#a78bfa', lv: 'Advanced', d: 'From notebook to production service.', ls: [
    ['lg-platform', 'LangGraph Platform & Studio', 'Server, assistants, threads, runs and visual debugging.'],
    ['lg-self-host', 'Self-hosting with FastAPI', 'Serve a graph yourself: endpoints, streaming and persistence.'],
    ['lg-production', 'Production Checklist', 'Limits, retries, timeouts, secrets, tracing and evals before launch.'] ] },

  { g: 'Other Frameworks', id: 'm29', t: 'Beyond LangChain', c: '#a3e635', lv: 'Intermediate', d: 'The other tools interviewers ask about, and when to use no framework at all.', ls: [
    ['llamaindex', 'LlamaIndex', 'Data-first RAG: indexes, query engines and workflows.'],
    ['dspy', 'DSPy', 'Programming, not prompting: signatures, modules and optimisers.'],
    ['agent-sdks', 'OpenAI Agents SDK & Claude Agent SDK', 'Vendor agent toolkits: agents, handoffs, guardrails and tools.'],
    ['pydantic-ai-instructor', 'Pydantic AI & Instructor', 'Typed outputs and typed agents built on Pydantic.'],
    ['crewai-autogen', 'CrewAI & AutoGen', 'Role-based crews and conversational multi-agent frameworks.'],
    ['choosing-frameworks', 'Choosing a Framework (or None)', 'When a framework pays for itself and when plain code wins.'] ] },

  { g: 'Quality & Production', id: 'm08', t: 'Evaluation', c: '#22d3ee', lv: 'Intermediate', d: 'Proving your system works, and catching it when it stops working.', ls: [
    ['why-evals', 'Why Evals', '"It looked fine when I tried it" doesn’t scale.'],
    ['retrieval-metrics', 'Retrieval Metrics', 'Recall@k, precision, MRR and nDCG.'],
    ['generation-metrics', 'Generation Metrics', 'Faithfulness, answer relevance and context precision.'],
    ['llm-as-judge', 'LLM-as-Judge', 'Using a model to grade a model, without fooling yourself.'],
    ['golden-datasets', 'Golden Datasets & Regression', 'A test suite for answers, run on every change.'] ] },
  { g: 'Quality & Production', id: 'm30', t: 'Data & Feedback Loops', c: '#4ade80', lv: 'Advanced', d: 'Data is the moat: synthetic data, feedback, labeling and batch pipelines.', ls: [
    ['synthetic-data', 'Synthetic Data Generation', 'Using models to create eval sets and training data, without fooling yourself.'],
    ['data-flywheel', 'The Data Flywheel', 'Turning user feedback and logs into better prompts, data and models.'],
    ['llm-labeling', 'LLM-assisted Labeling', 'Labels at scale with models, and human review where it counts.'],
    ['batch-pipelines', 'Batch LLM Pipelines', 'Classifying and extracting from millions of records reliably and cheaply.'] ] },
  { g: 'Quality & Production', id: 'm09', t: 'Production', c: '#f87171', lv: 'Advanced', d: 'Fast, cheap, observable and safe under real traffic.', ls: [
    ['latency-streaming', 'Latency & Streaming', 'Time to first token, and why users feel it most.'],
    ['caching', 'Prompt & Semantic Caching', 'Don’t pay twice for the same work.'],
    ['cost-routing', 'Cost Control & Model Routing', 'Small models for easy work, big models for hard work.'],
    ['observability', 'Observability', 'Traces, dashboards and feedback loops.'],
    ['guardrails', 'Guardrails', 'Validate what goes in and what comes out.'],
    ['prompt-cicd', 'LLMOps: CI/CD for Prompts & Models', 'Evals as gates, staged rollouts and rollback for prompt and model changes.'] ] },
  { g: 'Quality & Production', id: 'm10', t: 'Security', c: '#e879f9', lv: 'Advanced', d: 'Attacks that only exist because a model reads untrusted text.', ls: [
    ['prompt-injection', 'Prompt Injection', 'When the data starts giving orders.'],
    ['permission-aware-retrieval', 'Permission-aware Retrieval', 'Users must only retrieve what they may read.'],
    ['data-leakage', 'Data Leakage & PII', 'Keeping secrets out of prompts, logs and answers.'],
    ['jailbreaks', 'Jailbreaks & Output Filtering', 'Defence in depth when a model is talked out of its rules.'] ] },

  { g: 'Quality & Production', id: 'm31', t: 'Responsible AI & Governance', c: '#c084fc', lv: 'Advanced', d: 'Fairness, red-teaming, regulation, documentation and data rights.', ls: [
    ['bias-fairness', 'Bias & Fairness', 'Where bias enters, how to measure it, and what to do about it.'],
    ['red-teaming', 'Red-teaming Programs', 'Systematic attacks before your users find them.'],
    ['ai-regulation', 'AI Regulation & the EU AI Act', 'Risk tiers, obligations and what engineers must record.'],
    ['transparency', 'Transparency: Model & System Cards', 'Documenting what a system does, how it was tested and its limits.'],
    ['licensing-ip', 'Licensing, Copyright & Data Rights', 'Model licences, training data and who owns the output.'] ] },

  { g: 'Models', id: 'm26', t: 'Inference & Self-hosting', c: '#eab308', lv: 'Advanced', d: 'What happens on the GPU: memory, KV cache, batching, quantization, and running open models yourself.', ls: [
    ['gpu-memory', 'GPU & VRAM Math', 'How much memory a model needs: weights, activations and the KV cache.'],
    ['kv-cache', 'The KV Cache', 'Why the next token is cheap to generate, and what fills your GPU.'],
    ['batching-vllm', 'Continuous Batching & vLLM', 'PagedAttention and batching that keep an expensive GPU busy.'],
    ['quantization', 'Quantization', 'FP16 to INT4: GPTQ, AWQ and GGUF, and how much quality you lose.'],
    ['speculative-decoding', 'Speculative Decoding', 'A small draft model guesses, the big one checks: same output, faster.'],
    ['local-models', 'Running Open Models Locally', 'Ollama, llama.cpp and open-weight model licences.'] ] },
  { g: 'Models', id: 'm11', t: 'Customizing Models', c: '#facc15', lv: 'Advanced', d: 'When and how to change the model itself.', ls: [
    ['prompt-rag-finetune', 'Prompting vs RAG vs Fine-tuning', 'A decision framework you can defend.'],
    ['lora', 'LoRA & PEFT', 'Fine-tune billions of weights by training a few million.'],
    ['distillation', 'Distillation', 'Teach a small, cheap model to act like a big one.'],
    ['choosing-models', 'Choosing & Benchmarking Models', 'Quality, latency, cost and control.'] ] },
  { g: 'Models', id: 'm21', t: 'Multimodal & Voice', c: '#fde047', lv: 'Advanced', d: 'Beyond text: images, documents and speech.', ls: [
    ['vision-models', 'Vision-Language Models', 'How models read images, charts and screenshots.'],
    ['document-ai', 'Multimodal RAG over Documents', 'Retrieving and answering from pages with tables, charts and scans.'],
    ['voice-agents', 'Voice Agents', 'Speech-to-text, LLM, text-to-speech, and the latency budget.'],
    ['diffusion', 'Image Generation & Diffusion', 'From noise to pictures: how diffusion models work and where they are used.'] ] },

  { g: 'Capstone', id: 'm12', t: 'Whole Systems', c: '#94a3b8', lv: 'Capstone', d: 'Everything together: four real systems, designed end to end.', ls: [
    ['support-bot', 'Design a Support Chatbot', 'RAG, escalation and memory for customer support.'],
    ['enterprise-search', 'Design Enterprise Doc Search', 'Hybrid search, permissions, citations and evals at scale.'],
    ['coding-assistant', 'Design a Coding Assistant', 'Code-aware retrieval, tools and an agent loop.'],
    ['research-agent', 'Design a Research Agent', 'LangGraph multi-agent, web tools, LangMem and LangSmith.'] ] },
  { g: 'Capstone', id: 'm22', t: 'Whole Systems II · Knowledge & Search', c: '#94a3b8', lv: 'Capstone', d: 'Seven more designs where retrieval and documents are the core.', ls: [
    ['legal-contract-review', 'Design a Contract Review Assistant', 'Clause extraction, risk flags and playbook comparison with citations.'],
    ['clinical-guidelines-qa', 'Design a Clinical Guidelines Q&A', 'High-stakes RAG: strict grounding, versioned sources, clinician in the loop.'],
    ['product-search', 'Design Semantic Product Search', 'Hybrid search, filters, query understanding and ranking for e-commerce.'],
    ['whatsapp-hr-bot', 'Design a Multilingual WhatsApp HR Bot', 'Hindi/English/Telugu answers on policies for frontline staff.'],
    ['meeting-assistant', 'Design a Meeting Notes Assistant', 'Transcribe, summarise, extract action items and answer questions later.'],
    ['email-triage', 'Design an Email Triage & Reply Assistant', 'Classify, prioritise and draft replies that humans approve.'],
    ['news-digest', 'Design a Personalised News Digest', 'Ingest, deduplicate, cluster, summarise and personalise daily.'] ] },
  { g: 'Capstone', id: 'm23', t: 'Whole Systems III · Agents & Automation', c: '#94a3b8', lv: 'Capstone', d: 'Seven agentic systems that take actions in the real world.', ls: [
    ['text-to-sql-analyst', 'Design a Text-to-SQL Data Analyst', 'Schema retrieval, safe SQL, verification and charts.'],
    ['pr-review-bot', 'Design a Pull-Request Review Bot', 'Diff-aware review comments that developers actually want.'],
    ['it-helpdesk-agent', 'Design an IT Helpdesk Agent', 'Runbooks, ticketing tools and safe automated fixes.'],
    ['incident-copilot', 'Design an On-call Incident Copilot', 'Correlate alerts, logs and deploys; suggest, never auto-roll-back blindly.'],
    ['travel-planner', 'Design a Travel Planning Agent', 'Multi-constraint planning with live search tools and booking approval.'],
    ['sales-research-agent', 'Design a Sales Research & Outreach Agent', 'Account research and draft outreach with human sign-off.'],
    ['document-processing', 'Design an Invoice & KYC Processing Pipeline', 'Vision extraction, validation, exceptions queue and audit trail.'] ] },
  { g: 'Capstone', id: 'm24', t: 'Whole Systems IV · Industry Systems', c: '#94a3b8', lv: 'Capstone', d: 'Six domain systems with real constraints: regulation, fairness, scale and voice.', ls: [
    ['ai-tutor', 'Design an Adaptive AI Tutor', 'Socratic tutoring grounded in a syllabus, with mastery tracking.'],
    ['earnings-call-analyst', 'Design an Earnings-Call Research Assistant', 'Transcripts and filings into sourced, comparable analyst notes.'],
    ['insurance-claims', 'Design an Insurance Claims Assistant', 'Document intake, policy matching and adjuster decision support.'],
    ['recruiting-assistant', 'Design a Fair Recruiting Assistant', 'Resume parsing and job matching with bias controls and human decisions.'],
    ['content-moderation', 'Design a Content Moderation System', 'Layered classifiers, LLM review, appeals and policy updates at scale.'],
    ['voice-call-center', 'Design a Voice Call-Center Agent', 'Real-time voice, tools, handoff and compliance for phone support.'] ] },
];

export const LESSONS = [];
MODULES.forEach((m, mi) => m.ls.forEach(([id, t, sub], li) => LESSONS.push({ id, t, sub, m, mi, li })));
export const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
export const files = m => m.f || [m.id];
