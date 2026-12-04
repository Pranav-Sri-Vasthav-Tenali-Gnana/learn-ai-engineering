// Module 07 (Lang 1) · Ecosystem & LCEL. These four lessons live here; m07.js keeps the rest of the track.
// Code reflects LangChain / LangGraph 1.x (Python, late 2025 onward).
export default {
'lc-architecture': {
  min: 12,
  learn: ['Map the packages: langchain-core, integrations, langchain', 'Know what moved to langchain-classic in 1.0', 'Place LangGraph, LangSmith and LangMem in the picture', 'Trace one request through a real stack', 'Decide how much of the family you actually need'],
  met: ['Layer', 'Use for', 'Install', 'Open source'],
  nodes: {
    names: { k: 'chips', x: 500, y: 250, w: 440, l: 'ALL CALLED "LANGCHAIN"', c: ['LangChain', 'LangGraph', 'LangSmith', 'LangMem', 'langchain-classic', 'langchain-community', 'Studio', 'Deployment'] },
    core: { x: 500, y: 440, l: 'langchain-core', i: 'layers', sub: 'Runnables · messages · interfaces', w: 300 },
    classic: { x: 800, y: 440, l: 'langchain-classic', i: 'folder', sub: 'legacy chains, retrievers', w: 230 },
    integ: { x: 220, y: 320, l: 'Integrations', i: 'grid', sub: 'langchain-openai, -anthropic, -chroma…', w: 300 },
    lc: { x: 780, y: 320, l: 'langchain', i: 'code', sub: 'create_agent · middleware', w: 260 },
    lg: { x: 500, y: 200, l: 'LangGraph', i: 'route', sub: 'stateful agent graphs', w: 260 },
    lm: { x: 180, y: 90, l: 'LangMem', i: 'brain', sub: 'long-term memory', w: 220 },
    plat: { x: 500, y: 70, l: 'Deployment', i: 'server', sub: 'run agents as a service', w: 260 },
    ls: { x: 840, y: 90, l: 'LangSmith', i: 'chart', sub: 'tracing · evals · prompts', w: 230 },
  },
  steps: [
    { tag: 'SETUP', n: 'Many names', h: 'LangChain is a family, not one library',
      p: ['People say "LangChain" for eight different things: several open-source Python packages and a few commercial services. Knowing the layers tells you what to install, what to learn and what to skip.', 'We’ll build the picture bottom-up.'],
      c: ['key', 'Open-source libraries (core, integrations, langchain, LangGraph, LangMem) + a commercial platform (LangSmith: tracing, evals, deployment).'],
      show: ['names'], m: ['—', '—', '—', '—'] },
    { tag: 'CONCEPT', n: 'Core', h: 'langchain-core: the shared interfaces',
      p: ['Defines the base abstractions everyone builds on: chat models, messages, prompts, tools, retrievers, output parsers, and the **Runnable** interface (`invoke`, `stream`, `batch`).', 'It is small, stable and light on dependencies. Every other package depends on it.'],
      c: ['key', 'Anything that implements Runnable can be piped, streamed, batched and traced the same way.'],
      show: ['core'], m: ['core', 'Interfaces', 'langchain-core', 'yes'] },
    { tag: 'CONCEPT', n: 'Integrations', h: 'Integration packages: the connectors',
      p: ['Each provider has its own package: `langchain-openai`, `langchain-anthropic`, `langchain-google-genai`, `langchain-chroma`, `langchain-postgres`, plus `langchain-community` for the long tail.', 'Swap providers by swapping one class, or one string in `init_chat_model("anthropic:…")`.'],
      c: ['tip', 'Install only the integrations you use. It keeps dependencies lean and upgrades painless.'],
      add: ['integ'], f: [['integ', 'core', 'good', 'implements']], m: ['integrations', 'Models, vector stores', 'langchain-<provider>', 'yes'] },
    { tag: 'CONCEPT', n: 'langchain 1.x', h: 'langchain: agents and middleware',
      p: ['Since version 1.0 (October 2025) the `langchain` package is deliberately small: `create_agent` (a production agent loop built on LangGraph), **middleware** to customise it (summarise history, ask a human, redact PII), `init_chat_model`, and standard message content blocks.', 'It is the quickest way to get a reliable tool-calling agent without writing a graph by hand.'],
      c: ['key', 'langchain 1.x = agents with sensible defaults. You drop to LangGraph when you need custom control flow.'],
      add: ['lc'], f: [['integ', 'core', 'good'], ['lc', 'core', 'good', 'built on']], m: ['langchain', 'Agents, middleware', 'langchain', 'yes'] },
    { tag: 'CONCEPT', n: 'Classic', h: 'Where the old pieces went',
      p: ['Older tutorials use `LLMChain`, `RetrievalQA`, `MultiQueryRetriever`, `EnsembleRetriever`, `create_history_aware_retriever` and `hub.pull`. In 1.x these live in **`langchain-classic`**, kept for compatibility.', 'Text splitters have their own package, `langchain-text-splitters`, and LCEL itself (the `|` pipe) is in `langchain-core`, so it never moved.'],
      c: ['warn', 'An `ImportError` on an old tutorial usually means "install langchain-classic and change the import", not "this feature is gone".'],
      add: ['classic'], f: [['integ', 'core', 'good'], ['lc', 'core', 'good'], ['classic', 'core', 'good', 'built on']], m: ['classic', 'Legacy chains', 'langchain-classic', 'yes'] },
    { tag: 'CONCEPT', n: 'LangGraph', h: 'LangGraph: agents as stateful graphs',
      p: ['For loops, branches, multi-agent systems, persistence and human-in-the-loop, LangGraph models your app as a **graph** of nodes sharing typed **state**. It reached 1.0 alongside langchain.', '`create_agent` is itself a LangGraph graph. LangGraph works with or without other LangChain components.'],
      c: ['key', 'Chains are pipelines; LangGraph is a state machine. Agents and long-running workflows need the state machine.'],
      add: ['lg'], f: [['integ', 'core', 'good'], ['lc', 'lg', 'good', 'runs on'], ['lg', 'core', 'good', 'uses']], m: ['LangGraph', 'Agents, workflows', 'langgraph', 'yes'] },
    { tag: 'CONCEPT', n: 'LangMem', h: 'LangMem: long-term memory for agents',
      p: ['A library on top of LangGraph’s store that extracts, updates and searches memories (semantic, episodic, procedural), with tools an agent can call and background managers.', 'It adds "remembers you next week" to a LangGraph agent.'],
      c: ['tip', 'Module 06 explained memory types; LangMem is one concrete implementation (Lang 6).'],
      add: ['lm'], f: [['lg', 'core', 'good'], ['lm', 'lg', 'good', 'store']], m: ['LangMem', 'Long-term memory', 'langmem', 'yes'] },
    { tag: 'CONCEPT', n: 'LangSmith', h: 'LangSmith: see and test everything',
      p: ['A hosted (or self-hosted) platform: **traces** of every model and tool call, **datasets** and **evaluations**, prompt management and monitoring dashboards.', 'It works with LangChain and LangGraph automatically, and with any code through its SDK.'],
      c: ['key', 'You can’t improve what you can’t see. LangSmith is the observability and evaluation layer (Lang 7).'],
      add: ['ls'], f: [['lg', 'core', 'good'], ['lm', 'lg', 'good'], ['lg', 'ls', 'acc2', 'traces'], ['lc', 'ls', 'acc2', 'traces']], m: ['LangSmith', 'Tracing, evals', 'langsmith (SDK)', 'SDK yes · platform paid'] },
    { tag: 'CONCEPT', n: 'Deployment', h: 'Deployment: run agents as a service',
      p: ['Infrastructure for running LangGraph apps in production: an API server with persistence, task queues, streaming, cron jobs, and **Studio** for visual debugging. It was called LangGraph Platform and is now offered as part of LangSmith.', 'It is optional: you can serve a compiled graph yourself behind FastAPI with a Postgres checkpointer (Lang 8).'],
      c: ['tip', 'Start self-hosted; consider the managed option when you need long-running, stateful agents at scale.'],
      add: ['plat'], f: [['integ', 'core', 'good'], ['lc', 'lg', 'good'], ['lg', 'core', 'good'], ['lm', 'lg', 'good'], ['plat', 'lg', 'good', 'deploys'], ['lg', 'ls', 'acc2']], m: ['Deployment', 'Serving agents', 'managed / self-host', 'partly'] },
    { tag: 'CASE', n: 'One request', h: 'One support request through a real stack',
      p: ['A support bot answers "Can I return opened headphones?". The request enters a `create_agent` agent (langchain on LangGraph), which calls Claude through `langchain-anthropic` and searches policies in Chroma through `langchain-chroma`.', 'LangSmith records one trace with 5 runs inside it: two model calls, one tool call, one retrieval, one final formatting step. About 2.4 seconds and 3,100 tokens end to end.'],
      c: ['tip', 'Being able to say which package does which job in a request is exactly what interviewers probe for.'],
      table: [['Step', 'Package', 'Time'], ['Agent loop starts', 'langchain (create_agent) on langgraph', '—'], ['Model decides to search', 'langchain-anthropic', '0.9 s'], ['Vector search, top 4', 'langchain-chroma', '0.06 s'], ['Model writes answer', 'langchain-anthropic', '1.4 s'], ['Trace recorded', 'langsmith', 'async']],
      show: ['core', 'integ', 'lc', 'lg', 'ls'], o: { lc: { s: 'acc2', sub: 'support agent' }, integ: { s: 'acc2', sub: 'anthropic + chroma' } },
      f: [['lc', 'lg', 'good', '1 agent loop'], ['lg', 'integ', 'acc2', '2 model calls + 1 search'], ['lg', 'ls', 'acc2', '1 trace, 5 runs']], m: ['5 packages', 'One request', '2.4 s', '3,100 tok'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'How much of the family do you need?',
      p: ['A single model call with a fixed prompt doesn’t need any of this: the provider’s SDK is shorter. The family pays off when you swap providers, compose many steps, build agents with persistence and human review, or want tracing and evals with no extra work.', 'The cost is abstraction and churn: the API changed noticeably between 0.1, 0.2, 0.3 and 1.0. Pin versions, and keep business logic in plain functions so it survives upgrades.'],
      c: ['tip', 'Interview angle: say which layers you would use and which you would skip, and why. "All of LangChain" is never the answer.'],
      table: [['Need', 'Smallest useful piece'], ['One prompt, one provider', 'Provider SDK'], ['Swap providers, structured output', 'langchain-core + integrations'], ['Tool-calling agent, sensible defaults', 'langchain create_agent'], ['Custom loops, HITL, persistence', 'LangGraph'], ['See and test it all', 'LangSmith (or another tracer)']],
      show: ['core', 'integ', 'lg', 'ls'], o: { lc: { s: '', sub: 'create_agent · middleware' }, integ: { s: 'good', sub: 'just the providers you use' }, lg: { s: 'good' } },
      f: [['integ', 'core', 'good'], ['lg', 'core', 'good'], ['lg', 'ls', 'acc2']], m: ['pick', 'Only what you need', 'pinned versions', 'yes'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the ecosystem',
      table: [['Package', 'Role', 'Reach for it when'], ['langchain-core', 'Interfaces, LCEL', 'Always (implicitly)'], ['integrations', 'Providers, stores', 'Calling models / DBs'], ['langchain', 'create_agent, middleware', 'Standard agents'], ['langchain-classic', 'Legacy chains, retrievers', 'Old code, some retrievers'], ['LangGraph', 'Stateful graphs', 'Custom agents, loops, HITL'], ['LangMem', 'Memory', 'Cross-session recall'], ['LangSmith', 'Observe, eval, deploy', 'From day one']],
      c: ['tip', 'Typical stack: integrations + LangGraph (or create_agent) + LangSmith, with core’s LCEL for small pipelines.'],
      show: ['core', 'classic', 'integ', 'lc', 'lg', 'lm', 'plat', 'ls'], o: { integ: { s: '', sub: 'langchain-openai, -anthropic, -chroma…' }, lg: { s: '' } },
      f: [['integ', 'core', 'good'], ['lc', 'lg', 'good'], ['lg', 'core', 'good'], ['classic', 'core', 'dim'], ['lm', 'lg', 'good'], ['plat', 'lg', 'good'], ['lg', 'ls', 'acc2']], m: ['all', 'See table', 'pip', 'mostly'] },
  ],
  code: { title: 'INSTALL (LangChain 1.x, Python 3.10+)', src: `pip install langchain langchain-anthropic langchain-openai langchain-chroma \\
            langchain-text-splitters langgraph langsmith
pip install langchain-classic       # only if you need legacy chains / retrievers
pip install langmem                 # only if you need long-term memory

# tracing: set once, every LangChain / LangGraph call is traced
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY=...` },
  quiz: [
    ['Which package should you use to build a looping, stateful agent with custom control flow?', ['langchain-community', 'LangGraph', 'LangSmith'], 1, 'LangGraph models agents as stateful graphs.'],
    ['An old tutorial’s `from langchain.chains import RetrievalQA` fails on 1.x. Most likely fix?', ['Downgrade Python', 'Install langchain-classic and import from it', 'The feature was deleted'], 1, 'Legacy chains moved to langchain-classic in 1.0.'],
    ['What is LangSmith for?', ['Embeddings', 'Tracing, datasets, evals and deployment', 'Vector storage'], 1, 'It is the observability, evaluation and deployment platform.'],
  ],
},

'lc-basics': {
  min: 11,
  learn: ['Call chat models through one interface', 'Read messages, content blocks and usage', 'Build prompts with templates and parse output', 'Compose steps with LCEL and debug a chain', 'Stream, batch, and know when LCEL is the wrong tool'],
  met: ['Components', 'Lines of glue', 'Streaming', 'Swap provider'],
  nodes: {
    inp: { k: 'text', x: 130, y: 130, w: 200, l: 'INPUT', t: '{"topic": "vector DBs"}' },
    prompt: { x: 360, y: 130, l: 'Prompt', i: 'doc', sub: 'ChatPromptTemplate', w: 180 },
    model: { x: 590, y: 130, l: 'Chat model', i: 'llm', sub: 'ChatAnthropic', w: 180 },
    parser: { x: 820, y: 130, l: 'Parser', i: 'code', sub: 'StrOutputParser', w: 170 },
    out: { k: 'text', x: 820, y: 330, w: 260, l: 'OUTPUT', t: '"Vector databases store embeddings…"' },
    code: { k: 'text', x: 360, y: 360, w: 420, l: 'LCEL', t: 'chain = prompt | model | parser\nchain.invoke({"topic": "vector DBs"})' },
  },
  steps: [
    { tag: 'SETUP', n: 'Glue code', h: 'Without a framework: lots of glue',
      p: ['Format a prompt string, call a provider SDK, pull text out of its response shape, parse it, handle streaming, retry on errors. Each provider does all of this differently.', 'Switching from one provider to another means rewriting it all.'],
      c: ['key', 'LangChain’s core value: **one interface** for every model and component, and a pipe to connect them.'],
      show: ['inp', 'model'], f: [['inp', 'model', 'dim', 'custom glue']], m: ['1', '!~80', 'manual', '!rewrite'] },
    { tag: 'SOLUTION', n: 'Chat model', h: 'Chat models: one interface',
      p: ['`ChatAnthropic`, `ChatOpenAI`, `ChatGoogleGenerativeAI` and the rest all accept a list of messages and return an `AIMessage`.', '`init_chat_model("anthropic:claude-sonnet-5-5")` picks one by string, so the provider can come from config.'],
      c: ['tip', 'Because every model is a Runnable, it gets `.invoke`, `.stream`, `.batch` and async versions for free.'],
      o: { model: { s: 'good' } }, f: [['inp', 'model', 'good', 'messages']], m: ['1', '10', 'built-in', '+1 line'] },
    { tag: 'CONCEPT', n: 'Messages', h: 'Messages, content blocks and usage',
      p: ['Conversations are lists of `SystemMessage`, `HumanMessage`, `AIMessage` and `ToolMessage`. An `AIMessage` carries `.content`, `.tool_calls` and `.usage_metadata` (input and output token counts).', 'In 1.x, `.content_blocks` gives the same typed view for every provider: text, reasoning, tool calls, images. You no longer parse each vendor’s format.'],
      c: ['tip', 'Log `usage_metadata` from day one. It is your cost data.'],
      add: ['out'], o: { out: { l: 'AIMessage', t: 'content_blocks: [{type: "text", …}]\nusage: 41 in · 96 out tokens' } },
      f: [['inp', 'model', 'good'], ['model', 'out', 'good', 'AIMessage']], m: ['1', '10', 'built-in', '1 line'] },
    { tag: 'SOLUTION', n: 'Prompt', h: 'Prompt templates',
      p: ['`ChatPromptTemplate.from_messages([("system", …), ("user", "Explain {topic}")])` fills variables and produces messages.', 'Templates are reusable, testable and versionable (LangSmith can store them).'],
      c: ['tip', 'Use `MessagesPlaceholder("history")` to slot chat history into a template.'],
      add: ['prompt'], f: [['inp', 'prompt', 'good'], ['prompt', 'model', 'good', 'messages'], ['model', 'out', 'good']], m: ['2', '8', 'built-in', '1 line'] },
    { tag: 'SOLUTION', n: 'Parser', h: 'Output parsers',
      p: ['`StrOutputParser` returns plain text; `JsonOutputParser` returns a dict; `model.with_structured_output(MyModel)` returns a validated Pydantic object.', 'Parsing is just another step in the chain.'],
      c: ['tip', 'Prefer `with_structured_output(Schema)` for typed results; it uses the provider’s native structured output where available.'],
      add: ['parser'], o: { out: { l: 'OUTPUT', t: '"Vector databases store embeddings…"' } }, f: [['inp', 'prompt', 'good'], ['prompt', 'model', 'good'], ['model', 'parser', 'good', 'AIMessage'], ['parser', 'out', 'good', 'str']], m: ['3', '6', 'built-in', '1 line'] },
    { tag: 'SOLUTION', n: 'LCEL pipe', h: 'LCEL: compose with |',
      p: ['**LangChain Expression Language** joins Runnables with `|`: `chain = prompt | model | parser`. The output of each step feeds the next.', 'The chain itself is a Runnable: invoke, stream, batch, trace.'],
      c: ['key', 'Write the pipeline as data flow, then run it any way you like.'],
      add: ['code'], m: ['3', '+3', 'built-in', '+1 line'] },
    { tag: 'SOLUTION', n: 'Stream & batch', h: 'Stream, batch, parallel',
      p: ['`chain.stream(...)` yields tokens as they arrive, and streams through the parser too. `chain.batch([...], config={"max_concurrency": 10})` runs many inputs concurrently.', '`RunnableParallel` runs branches side by side; `RunnableLambda` slots in plain functions (next lesson).'],
      c: ['tip', 'Streaming changes perceived speed far more than it changes real speed.'],
      o: { code: { t: 'for tok in chain.stream({"topic": "HNSW"}):\n    print(tok, end="")\nchain.batch(inputs, config={"max_concurrency": 10})' } }, f: [['inp', 'prompt', 'good'], ['prompt', 'model', 'good'], ['model', 'parser', 'good', 'tokens'], ['parser', 'out', 'good', 'stream']] },
    { tag: 'CASE', n: 'Batch, priced', h: '200 descriptions: sequential vs batched',
      p: ['A shop needs 200 product descriptions, each ~1.8 seconds of generation. A `for` loop of `invoke` calls takes 6 minutes. `batch` with `max_concurrency=10` finishes in about 40 seconds for the same token bill.', 'For a single chat reply, streaming shows the first words after ~0.4 s instead of making the user wait the full 3 s.'],
      c: ['warn', 'Concurrency is limited by your provider’s rate limits. Set `max_concurrency` below them, or you trade speed for 429 errors.'],
      table: [['Mode', 'Wall time', 'Tokens', 'User sees first words'], ['Loop of invoke()', '~6 min', 'same', '—'], ['batch, concurrency 10', '~40 s', 'same', '—'], ['invoke (one reply)', '3 s', 'same', 'at 3 s'], ['stream (one reply)', '3 s', 'same', 'at ~0.4 s']],
      o: { out: { t: '200 descriptions in ~40 s (10 at a time)' }, code: { t: 'chain.batch(products, config={"max_concurrency": 10})' } }, m: ['3', '3', '+batched', '1 line'] },
    { tag: 'PROBLEM', n: 'Debugging', h: 'When a chain breaks in the middle',
      p: ['A long pipe fails with "expected str, got dict": one step returned a shape the next didn’t expect. With five steps glued by `|`, it is not obvious which.', 'Print the graph with `chain.get_graph().print_ascii()`, invoke steps one at a time with a sample input, and turn on tracing to see every intermediate value.'],
      c: ['tip', 'With `LANGSMITH_TRACING=true`, each step’s input and output is recorded. That is the fastest way to debug LCEL.'],
      o: { parser: { s: 'bad', badge: 'TypeError' }, out: { s: 'bad', l: 'ERROR', t: 'expected str, got dict at step 3 (parser)' } },
      f: [['inp', 'prompt', 'good'], ['prompt', 'model', 'good'], ['model', 'parser', 'bad', 'wrong shape'], ['parser', 'out', 'bad']], d: ['- Shape mismatch mid-chain'], m: ['3', '3', 'built-in', '1 line'] },
    { tag: 'TRADE-OFF', n: 'When not to', h: 'LCEL is for pipelines, not loops',
      p: ['LCEL is great for pipelines: prompt → model → parser, retrieval chains, fan-out and merge. It gets awkward for loops, branching on model decisions, waiting for a human, or long-running state.', 'For agents use `create_agent`; for custom control flow use LangGraph. For one call with one provider, the provider SDK is fine too.'],
      c: ['warn', 'If you are fighting LCEL to build a loop, switch to LangGraph.'],
      o: { parser: { s: '', badge: null }, out: { s: '', l: 'OUTPUT', t: '"Vector databases store embeddings…"' }, code: { s: 'acc2', l: 'CHOOSE', t: 'pipeline → LCEL · agent → create_agent\nloops, state, humans → LangGraph' } },
      f: [['inp', 'prompt', 'good'], ['prompt', 'model', 'good'], ['model', 'parser', 'good'], ['parser', 'out', 'good'], ['out', 'model', 'dim', 'loop? use LangGraph']], m: ['3', '3', 'built-in', '1 line'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LangChain basics',
      table: [['Piece', 'Class', 'Gives you'], ['Model', 'init_chat_model / ChatAnthropic…', 'Unified calls'], ['Messages', 'AIMessage.content_blocks', 'One format for all providers'], ['Prompt', 'ChatPromptTemplate', 'Variables, roles'], ['Parser', 'StrOutputParser / structured', 'Clean output'], ['Pipe', '|', 'Composition'], ['Runnable API', 'invoke / stream / batch', 'Same everywhere']],
      c: ['tip', 'Learn Runnables once; everything in the ecosystem speaks it.'],
      o: { code: { s: '', l: 'LCEL', t: 'chain = prompt | model | parser\nchain.invoke({"topic": "vector DBs"})' }, out: { s: 'good' } },
      f: [['inp', 'prompt', 'good'], ['prompt', 'model', 'good'], ['model', 'parser', 'good'], ['parser', 'out', 'good']] },
  ],
  code: { title: 'LCEL (langchain-core 1.x)', src: `from langchain.chat_models import init_chat_model
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnableParallel

model = init_chat_model("anthropic:claude-sonnet-5-5", temperature=0.3)
explain = ChatPromptTemplate.from_messages([
    ("system", "You explain AI concepts to engineers in 3 sentences."),
    ("user", "Explain {topic}")]) | model | StrOutputParser()
quiz = ChatPromptTemplate.from_template("One quiz question about {topic}") | model | StrOutputParser()

both = RunnableParallel(explanation=explain, question=quiz)
print(both.invoke({"topic": "HNSW indexes"}))
for chunk in explain.stream({"topic": "re-ranking"}):
    print(chunk, end="")
explain.batch([{"topic": t} for t in topics], config={"max_concurrency": 10})` },
  quiz: [
    ['What does `prompt | model | parser` create?', ['A string', 'A Runnable chain', 'A LangGraph'], 1, 'LCEL composes Runnables into a new Runnable.'],
    ['200 independent generations take 6 minutes in a loop. Quickest fix?', ['A bigger model', 'chain.batch with a max_concurrency', 'Lower temperature'], 1, 'Batching runs inputs concurrently for the same token cost.'],
    ['Need loops and branching on model decisions?', ['A longer LCEL chain', 'LangGraph (or create_agent for a standard agent)', 'A bigger model'], 1, 'Graphs handle loops and state.'],
  ],
},

'lc-runnables': {
  min: 11,
  learn: ['Run branches side by side with RunnableParallel', 'Pass inputs through with RunnablePassthrough and .assign()', 'Route between chains with a function', 'Add retries and fallbacks', 'Pass config, switch models per call and stream events'],
  met: ['Steps', 'Parallel', 'Resilience', 'Latency'],
  nodes: {
    inp: { k: 'text', x: 130, y: 240, w: 200, l: 'INPUT', t: '{"question": "refund window?"}' },
    par: { x: 380, y: 240, l: 'RunnableParallel', i: 'layers', w: 200 },
    ret: { x: 640, y: 110, l: 'retriever', i: 'search', w: 170 },
    pass: { x: 640, y: 240, l: 'passthrough', i: 'route', sub: 'question as-is', w: 170 },
    fn: { x: 640, y: 370, l: 'RunnableLambda', i: 'code', sub: 'detect_language()', w: 190 },
    out: { k: 'text', x: 880, y: 240, w: 200, l: 'OUTPUT DICT', t: '{context, question, lang}' },
  },
  steps: [
    { tag: 'SETUP', n: 'Beyond pipes', h: 'Real chains aren’t a straight line',
      p: ['A RAG chain needs the retrieved context **and** the original question at the same time, maybe also the user’s language. A plain `a | b | c` passes only one value along.', 'Runnables have helpers for exactly these shapes.'],
      c: ['key', 'Every helper is itself a Runnable, so they nest and pipe like anything else.'],
      show: ['inp', 'par'], f: [['inp', 'par', 'good']], m: ['1', 'no', 'none', '—'] },
    { tag: 'SOLUTION', n: 'Parallel', h: 'RunnableParallel: fan out, collect a dict',
      p: ['`RunnableParallel(context=retriever, question=RunnablePassthrough())` sends the input to each branch **concurrently** and returns `{"context": …, "question": …}`.', 'Inside an LCEL pipe, a plain dict literal is shorthand for RunnableParallel.'],
      c: ['tip', 'Branches run concurrently, so total latency ≈ the slowest branch, not the sum.'],
      add: ['ret', 'pass', 'out'], f: [['inp', 'par', 'good'], ['par', 'ret', 'acc2'], ['par', 'pass', 'acc2'], ['ret', 'out', 'good'], ['pass', 'out', 'good']], d: ['+ 2 branches in parallel'], m: ['3', '+yes', 'none', '0.35 s'] },
    { tag: 'SOLUTION', n: 'Lambda & assign', h: 'RunnableLambda and .assign()',
      p: ['Wrap any function: `RunnableLambda(detect_language)`. Use `RunnablePassthrough.assign(lang=detect)` to **add** a key to the incoming dict without losing the others.', 'Plain functions in a chain are wrapped as lambdas automatically.'],
      c: ['tip', '`.assign()` is the cleanest way to enrich a dict step by step in LCEL.'],
      add: ['fn'], f: [['par', 'ret', 'acc2'], ['par', 'pass', 'acc2'], ['par', 'fn', 'acc2'], ['ret', 'out', 'good'], ['pass', 'out', 'good'], ['fn', 'out', 'good']], m: ['4', 'yes', 'none', '0.35 s'] },
    { tag: 'CASE', n: 'Latency, priced', h: 'Sequential vs parallel, with numbers',
      p: ['Three lookups feed the prompt: retrieval (350 ms), the user’s plan from a database (220 ms) and language detection (40 ms). Run one after another, the user waits 610 ms before the model even starts.', 'In a RunnableParallel the wait is the slowest branch: 350 ms. On a 1.8-second answer that is a 13% faster response for one line of code.'],
      c: ['key', 'Look for independent steps in every chain. They are free latency wins.'],
      table: [['Branch', 'Time'], ['retriever', '350 ms'], ['user plan (DB)', '220 ms'], ['detect_language', '40 ms'], ['Sequential total', '610 ms'], ['Parallel total', '350 ms (slowest)']],
      o: { ret: { sub: '350 ms', s: 'acc2' }, pass: { l: 'user plan', i: 'db', sub: '220 ms' }, fn: { sub: '40 ms' }, out: { t: 'ready after 350 ms, not 610 ms' } },
      m: ['4', 'yes', 'none', '+0.35 s'] },
    { tag: 'SOLUTION', n: 'Routing', h: 'Route to different chains',
      p: ['Billing questions should use the billing prompt; technical ones the tech prompt. Write a function that inspects the input and **returns a Runnable**, and wrap it in `RunnableLambda`: LangChain runs whatever it returns.', 'For decisions the model must make, classify first with structured output, then route on the label (next lesson).'],
      c: ['tip', 'A routing function is easier to read and test than nested `RunnableBranch` conditions.'],
      o: { ret: { l: 'billing chain', i: 'dollar', sub: 'refunds, invoices', s: '' }, pass: { l: 'tech chain', i: 'code', sub: 'errors, setup' }, fn: { l: 'route()', sub: 'returns a chain' }, out: { t: 'refund window? → billing chain' } },
      f: [['inp', 'par', 'good'], ['par', 'fn', 'acc2', 'which?'], ['fn', 'ret', 'good', 'billing'], ['ret', 'out', 'good']], m: ['3', 'no', 'none', '0.1 s'] },
    { tag: 'PROBLEM', n: 'Provider down', h: 'The model provider has an outage',
      p: ['Your primary model returns 529 "overloaded" errors for ten minutes. Every user request fails.', 'Transient errors and rate limits are normal at scale.'],
      c: ['warn', 'Plan for provider errors: they will happen during your busiest hour.'],
      o: { ret: { l: 'primary model', i: 'llm', sub: 'provider A', s: 'bad', badge: '529' }, pass: { l: 'passthrough', i: 'route', sub: 'question as-is' }, fn: { l: 'RunnableLambda', sub: 'detect_language()' }, out: { s: 'bad', t: 'every request fails' } },
      f: [['inp', 'par', 'good'], ['par', 'ret', 'bad'], ['ret', 'out', 'bad']], m: ['4', 'yes', '!none', '!errors'] },
    { tag: 'SOLUTION', n: 'Retry & fallback', h: 'with_retry() and with_fallbacks()',
      p: ['`model.with_retry(stop_after_attempt=3)` retries transient failures with exponential backoff. `primary.with_fallbacks([backup])` switches to another model or provider when the primary still fails.', 'Both work on any Runnable, including whole chains.'],
      c: ['tip', 'Fallback prompts may need tweaks per model. Test the fallback path, not just the happy path.'],
      o: { ret: { s: 'bad', badge: '529' }, pass: { l: 'backup model', i: 'llm', sub: 'provider B', s: 'good' }, out: { s: 'good', t: '3 retries failed → backup answered' } },
      f: [['par', 'ret', 'bad', 'retry ×3'], ['par', 'pass', 'good', 'fallback'], ['pass', 'out', 'good']], d: ['+ 3 retries with backoff', '+ Fallback to a second provider'], m: ['4', 'yes', '+retry + fallback', '0.4 s'] },
    { tag: 'SOLUTION', n: 'Config', h: 'Config: tags, metadata, limits',
      p: ['Pass `config={"tags": ["prod"], "metadata": {"user_id": 7}, "max_concurrency": 5}` to invoke or batch. Tags and metadata flow into traces, so you can filter by user, feature or prompt version.', 'Config propagates through every nested Runnable automatically.'],
      c: ['tip', 'Tag every production call with user, feature and prompt version.'],
      o: { ret: { l: 'retriever', i: 'search', sub: 'tags: prod', s: '', badge: null }, pass: { l: 'passthrough', i: 'route', sub: 'tags: prod', s: '' }, fn: { l: 'RunnableLambda', sub: 'tags: prod' }, out: { s: '', l: 'TRACE', t: 'tags: prod · user_id: 7 · v12' } },
      f: [['inp', 'par', 'good', 'config'], ['par', 'ret', 'acc2'], ['par', 'pass', 'acc2'], ['par', 'fn', 'acc2'], ['ret', 'out', 'dim'], ['pass', 'out', 'dim'], ['fn', 'out', 'dim']], m: ['4', 'yes', 'retry + fallback', '0.35 s'] },
    { tag: 'SOLUTION', n: 'Configurable', h: 'Switch models per call, stream events',
      p: ['`model.configurable_alternatives(...)` lets each call choose a model by name: `chain.with_config(configurable={"llm": "fast"})`. Useful for A/B tests and cheap vs premium tiers without building two chains.', '`chain.astream_events(...)` emits events from every inner step (retriever started, tokens, parser finished), which is what UIs use to show progress.'],
      c: ['tip', 'Events from inner steps are how you show "Searching documents…" while the chain runs.'],
      o: { ret: { sub: 'event: retriever start/end' }, pass: { l: 'model', i: 'llm', sub: 'configurable: fast | best' }, out: { t: 'events: on_retriever_end\non_chat_model_stream …' } },
      f: [['par', 'ret', 'acc2'], ['par', 'pass', 'acc2', 'llm=fast'], ['ret', 'out', 'good', 'events'], ['pass', 'out', 'good', 'tokens']], m: ['4', 'yes', 'retry + fallback', '0.35 s'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'Where Runnables stop helping',
      p: ['Runnables describe a **directed acyclic** flow: fan out, merge, route, retry. They are not for loops, waiting on humans, or state that lives across requests; use LangGraph for that.', 'Also avoid wrapping everything in anonymous lambdas: traces show "RunnableLambda" everywhere. Name functions, or give steps a `run_name`, so traces stay readable.'],
      c: ['key', 'Interview angle: "When do you use LCEL vs LangGraph?" DAG with no state → LCEL. Cycles, persistence, humans → LangGraph.'],
      table: [['Need', 'Tool'], ['Fan out and merge', 'RunnableParallel'], ['Enrich a dict', '.assign()'], ['Pick a chain', 'Routing function'], ['Survive outages', 'with_retry / with_fallbacks'], ['Loops, HITL, persistence', 'LangGraph']],
      o: { pass: { l: 'passthrough', i: 'route', sub: 'question as-is' }, out: { s: 'acc2', l: 'CHOOSE', t: 'DAG → Runnables · cycle → LangGraph' } },
      f: [['inp', 'par', 'good'], ['par', 'ret', 'acc2'], ['par', 'pass', 'acc2'], ['par', 'fn', 'acc2'], ['out', 'inp', 'dim', 'loop? not here']], m: ['4', 'yes', 'retry + fallback', '0.35 s'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the Runnables toolbox',
      table: [['Helper', 'Does'], ['RunnableParallel / dict', 'Run branches, return a dict'], ['RunnablePassthrough', 'Forward input unchanged'], ['.assign(k=fn)', 'Add a key'], ['RunnableLambda', 'Wrap a function (or route)'], ['.with_retry()', 'Retry transient errors'], ['.with_fallbacks()', 'Switch on failure'], ['config / configurable', 'Tags, limits, per-call model']],
      c: ['tip', 'Compose small Runnables; resilience and tracing come along for free.'],
      o: { ret: { sub: 'top-4 chunks', s: 'good' }, pass: { s: 'good' }, fn: { s: 'good' }, out: { s: 'good', l: 'OUTPUT DICT', t: '{context, question, lang}' } },
      f: [['inp', 'par', 'good'], ['par', 'ret', 'acc2'], ['par', 'pass', 'acc2'], ['par', 'fn', 'acc2'], ['ret', 'out', 'good'], ['pass', 'out', 'good'], ['fn', 'out', 'good']], m: ['4', 'yes', 'retry + fallback', '0.35 s'] },
  ],
  code: { title: 'LCEL (langchain-core 1.x)', src: `from langchain_core.runnables import RunnablePassthrough, RunnableLambda

def route(x):                                   # returns a Runnable; LCEL runs it
    return billing_chain if x["dept"] == "billing" else tech_chain

model = primary.with_retry(stop_after_attempt=3).with_fallbacks([backup])

chain = (
    RunnablePassthrough.assign(
        context=lambda x: fmt(retriever.invoke(x["question"])),
        lang=RunnableLambda(lambda x: detect_language(x["question"])),
    )                                           # dict branches run in parallel
    | prompt | model | StrOutputParser()
)
chain.invoke({"question": "refund window?"},
             config={"tags": ["prod"], "metadata": {"user_id": 7}, "run_name": "rag"})` },
  quiz: [
    ['Total latency of RunnableParallel with branches of 0.2 s and 0.5 s?', ['0.7 s', '~0.5 s', '0.2 s'], 1, 'Branches run concurrently, so the slowest one sets the time.'],
    ['Add a key to the input dict without losing others?', ['RunnableLambda', 'RunnablePassthrough.assign', 'with_fallbacks'], 1, '.assign merges a new key into the dict.'],
    ['Primary provider returns 529s for ten minutes. Which helper keeps you up?', ['RunnableParallel', 'with_fallbacks to another provider', 'configurable_fields'], 1, 'Fallbacks switch to a backup Runnable when the primary fails.'],
  ],
},

'lc-tools-structured': {
  min: 11,
  learn: ['Create tools with @tool, type hints and Pydantic schemas', 'Bind tools, run calls and return ToolMessages', 'Hide arguments the model must not control', 'Get typed objects with with_structured_output, and know how it works', 'Choose between tools, structured output and plain text'],
  met: ['Tools', 'Typed output', 'Validation', 'Calls'],
  nodes: {
    fn: { k: 'text', x: 200, y: 110, w: 340, l: 'PYTHON', t: '@tool\ndef get_order(order_id: str) -> dict:\n    """Look up an order by ID."""' },
    model: { x: 560, y: 110, l: 'Chat model', i: 'llm', sub: '.bind_tools([...])', w: 200 },
    msg: { k: 'text', x: 860, y: 110, w: 250, l: 'AIMessage', t: 'tool_calls: [{name: get_order, args: {order_id: "4411"}}]' },
    tm: { k: 'text', x: 560, y: 330, w: 320, l: 'ToolMessage', t: '{"status": "delivered", "date": "2026-11-15"}' },
    so: { k: 'text', x: 200, y: 360, w: 300, l: 'STRUCTURED', t: 'Ticket(category="refund", urgency="high")' },
  },
  steps: [
    { tag: 'SETUP', n: '@tool', h: 'Turn a function into a tool',
      p: ['Decorate a typed Python function with `@tool`. LangChain builds the JSON schema from the type hints and uses the docstring as the description.', 'The tool is a Runnable too: you can invoke it directly in a test.'],
      c: ['key', 'The docstring is what the model reads to decide when to call the tool. Write it carefully.'],
      show: ['fn'], m: ['1', '—', 'types', '0'] },
    { tag: 'SOLUTION', n: 'Rich schemas', h: 'Richer schemas with Pydantic',
      p: ['For real tools, give an `args_schema`: a Pydantic model with field descriptions, enums (`Literal["standard", "express"]`), patterns and ranges. The model sees all of it.', 'Validation runs before your function does, so a call with `quantity=-3` never reaches your code.'],
      c: ['tip', 'Every constraint you put in the schema is a mistake the model can’t make.'],
      o: { fn: { t: 'class RefundArgs(BaseModel):\n  order_id: str = Field(pattern=r"^\\d{4,8}$")\n  reason: Literal["damaged", "late", "other"]' } }, m: ['1', '—', '+schema', '0'] },
    { tag: 'SOLUTION', n: 'bind_tools', h: 'Bind tools to the model',
      p: ['`llm.bind_tools([get_order, search_policy])` returns a model whose replies may contain `tool_calls`: a list of `{name, args, id}`.', 'Use `tool_choice` to force a specific tool, or any tool, when the step must call one.'],
      c: ['tip', 'The same code works across providers. LangChain normalises each provider’s tool-call format.'],
      add: ['model', 'msg'], o: { fn: { t: '@tool\ndef get_order(order_id: str) -> dict:\n    """Look up an order by ID."""' } }, f: [['fn', 'model', 'acc2', 'schema'], ['model', 'msg', 'good']], m: ['2', '—', 'types', '1'] },
    { tag: 'SOLUTION', n: 'ToolMessage', h: 'Execute and reply with a ToolMessage',
      p: ['Invoking a tool with the whole tool call (`get_order.invoke(call)`) returns a `ToolMessage` linked by `tool_call_id`. Append it to the messages and call the model again.', 'LangGraph’s `ToolNode`, and `create_agent`, automate this loop.'],
      c: ['warn', 'Validate arguments and permissions inside the tool. The model can be wrong or manipulated.'],
      add: ['tm'], f: [['fn', 'model', 'acc2'], ['model', 'msg', 'good'], ['msg', 'tm', 'good', 'execute'], ['tm', 'model', 'good', 'append']], m: ['2', '—', 'types + checks', '2'] },
    { tag: 'PROBLEM', n: 'Hidden args', h: 'Some arguments must not come from the model',
      p: ['`get_order(order_id, user_id)` lets the model pass **any** user id, and a prompt-injected model will. The user id must come from your session, never from the model.', 'Mark such parameters as injected (`InjectedToolArg` in langchain-core, or read them from the runtime context in a 1.x agent): they are hidden from the schema the model sees and filled in by your code.'],
      c: ['warn', 'Anything that decides **whose** data is touched (user, tenant, account) comes from your auth layer, not from model output.'],
      o: { msg: { s: 'bad', t: 'tool_calls: [{get_order, args: {order_id: "4411", user_id: "admin"}}]' }, tm: { s: 'bad', t: 'returned another customer’s order' } },
      f: [['model', 'msg', 'bad', 'chose user_id'], ['msg', 'tm', 'bad']], d: ['- Model controls whose data'], m: ['2', '—', '!leak', '2'] },
    { tag: 'SOLUTION', n: 'Tool errors', h: 'Errors go back to the model',
      p: ['With the user id injected, the model can only choose the order id. If the order isn’t found, raise `ToolException("Order 4411 not found for this account")` and set the tool’s error handling so the message becomes the `ToolMessage` instead of crashing the chain.', 'The model reads it, asks the user to check the number, and carries on.'],
      c: ['tip', 'Error messages are prompts too: say what went wrong and what would work.'],
      o: { msg: { s: '', t: 'tool_calls: [{name: get_order, args: {order_id: "4411"}}]' }, tm: { s: 'acc2', t: 'error: order 4411 not found for this account' } },
      f: [['model', 'msg', 'good'], ['msg', 'tm', 'acc2', 'execute'], ['tm', 'model', 'acc2', 'error as result']], d: ['+ user_id injected by code', '+ Errors returned, not raised'], m: ['2', '—', '+scoped', '2'] },
    { tag: 'SOLUTION', n: 'Structured output', h: 'with_structured_output for typed results',
      p: ['When you want **data**, not actions: `llm.with_structured_output(Ticket)` returns a validated Pydantic `Ticket`.', 'Under the hood it uses the provider’s native JSON-schema mode where available, or a forced tool call otherwise (`method=` lets you pick). `include_raw=True` also returns the raw message and any parsing error.'],
      c: ['key', 'Tools = the model asks you to *do* something. Structured output = the model *returns* data in a schema.'],
      add: ['so'], o: { tm: { s: '', t: '{"status": "delivered", "date": "2026-11-15"}' } }, f: [['model', 'so', 'good', 'Ticket object']], d: ['+ Typed Pydantic result'], m: ['2', '+Pydantic', 'schema', '1'] },
    { tag: 'CASE', n: 'Router, priced', h: 'Structured output as a router, with numbers',
      p: ['A support inbox gets 10,000 messages a day. A small model classifies each into `Literal["billing", "tech", "sales"]` with a confidence, then the message goes to the matching chain or agent.', 'Each call is ~180 input and ~15 output tokens, well under a dollar a day on a small model. On 300 hand-labelled messages it agrees with people 94% of the time; low-confidence ones go to a human queue.'],
      c: ['tip', 'Use a small, fast model for classification-style structured output, and measure it on labelled examples.'],
      table: [['Measure', 'Value'], ['Messages / day', '10,000'], ['Tokens / call', '~180 in, ~15 out'], ['Latency', '~0.3 s'], ['Agreement with humans', '94% (300 labelled)'], ['Sent to human (conf < 0.7)', '~4%']],
      o: { so: { s: 'good', t: 'Route(dept="billing", confidence=0.93)' } }, f: [['model', 'so', 'good', '10k / day']], m: ['0', 'Route', '94%', '1'] },
    { tag: 'CONCEPT', n: 'In agents', h: 'Structured output from an agent',
      p: ['An agent can use tools **and** end with typed data. In langchain 1.x, `create_agent(..., response_format=Ticket)` runs the tool loop and then returns `result["structured_response"]` as a `Ticket`.', 'It uses the provider’s native structured output when supported, or an extra "respond" tool otherwise.'],
      c: ['tip', 'This replaces the old pattern of parsing the agent’s final text with a separate chain.'],
      o: { so: { t: 'result["structured_response"]\n→ Ticket(category="refund", order="4411")' }, tm: { s: '', t: '{"status": "delivered", "date": "2026-11-15"}' } },
      f: [['fn', 'model', 'acc2'], ['model', 'msg', 'good'], ['msg', 'tm', 'good'], ['tm', 'model', 'good'], ['model', 'so', 'good', 'final typed answer']], m: ['1', 'Ticket', 'schema', '3'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'Tools, structured output or plain text?',
      p: ['Use **tools** when the model must decide to act or fetch. Use **structured output** when you need fields for code to consume. Use **plain text** when a person reads the answer.', 'Don’t fake extraction with a dummy tool, don’t force a schema onto free-form prose, and keep schemas small: a 40-field schema invites empty or invented fields.'],
      c: ['key', 'Interview angle: "Would you use a tool or structured output here?" Ask who consumes the result: your code, an action, or a person.'],
      table: [['Consumer of the result', 'Use'], ['An action in the world', '@tool + bind_tools'], ['Your code (fields)', 'with_structured_output'], ['A person reading', 'Plain text'], ['Agent that acts, then returns data', 'create_agent(response_format=…)']],
      o: { so: { s: 'acc2', l: 'ASK', t: 'Who consumes this: code, action or person?' } },
      f: [['model', 'msg', 'dim', 'act'], ['model', 'so', 'dim', 'data']], m: ['?', '?', '?', '?'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: tools & structured output',
      table: [['Need', 'Use'], ['Model triggers actions', '@tool + bind_tools'], ['Strong argument rules', 'Pydantic args_schema'], ['Run the calls', 'tool.invoke(call) / ToolNode / create_agent'], ['Hide user / tenant ids', 'Injected args from your session'], ['Typed data back', 'with_structured_output(Model)'], ['Route requests', 'Structured output → branch']],
      c: ['tip', 'Write tool docstrings and schema field descriptions as carefully as prompts. They are prompts.'],
      o: { so: { s: 'good', l: 'STRUCTURED', t: 'Ticket(category="refund", urgency="high")' }, tm: { s: 'good' } },
      f: [['fn', 'model', 'acc2'], ['model', 'msg', 'good'], ['msg', 'tm', 'good'], ['tm', 'model', 'good'], ['model', 'so', 'good']], m: ['2', 'Pydantic', 'schema + checks', '2'] },
  ],
  code: { title: 'LANGCHAIN 1.x', src: `from typing import Annotated, Literal
from pydantic import BaseModel
from langchain_core.tools import tool, InjectedToolArg, ToolException

@tool
def get_order(order_id: str, user_id: Annotated[str, InjectedToolArg]) -> dict:
    """Look up delivery status and date for one of the user's orders, e.g. '4411'."""
    order = db.orders.get(order_id, owner=user_id)
    if not order:
        raise ToolException(f"Order {order_id} not found for this account")
    return order
get_order.handle_tool_error = True                     # error text becomes the ToolMessage

ai = llm.bind_tools([get_order]).invoke("Where is order 4411?")
results = [get_order.invoke({**c, "args": {**c["args"], "user_id": session.user_id}})
           for c in ai.tool_calls]                     # ToolMessages, user_id from YOUR session

class Route(BaseModel):
    dept: Literal["billing", "tech", "sales"]
    confidence: float
route = small_llm.with_structured_output(Route).invoke("I was double charged")` },
  quiz: [
    ['What does LangChain use as a tool’s description?', ['The function name only', 'The docstring (or the schema’s descriptions)', 'Nothing'], 1, 'The docstring becomes the description the model reads.'],
    ['Where should a tool’s user_id come from?', ['The model’s arguments', 'Your session or auth layer, injected by code', 'The prompt'], 1, 'Identity must never be chosen by the model.'],
    ['You want a typed category, not an action. Use…', ['bind_tools', 'with_structured_output', 'RunnableParallel'], 1, 'Structured output returns data in a schema.'],
  ],
},
};
