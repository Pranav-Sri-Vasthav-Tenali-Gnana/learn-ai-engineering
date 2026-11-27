// Module 07 · LangChain Ecosystem
export default {
'lc-architecture': {
  min: 10,
  learn: ['Map the packages: langchain-core, integrations, langchain', 'Place LangGraph, LangSmith and LangMem in the picture', 'Know what each layer is for', 'Choose the right layer for a task', 'Understand the deployment options'],
  met: ['Layer', 'Use for', 'Install', 'Open source'],
  nodes: {
    core: { x: 500, y: 440, l: 'langchain-core', i: 'layers', sub: 'Runnables · messages · interfaces', w: 300 },
    integ: { x: 220, y: 320, l: 'Integrations', i: 'grid', sub: 'langchain-openai, -anthropic, -chroma…', w: 300 },
    lc: { x: 780, y: 320, l: 'langchain', i: 'code', sub: 'chains · retrievers · agents', w: 260 },
    lg: { x: 500, y: 200, l: 'LangGraph', i: 'route', sub: 'stateful agent graphs', w: 260 },
    lm: { x: 180, y: 90, l: 'LangMem', i: 'brain', sub: 'long-term memory', w: 220 },
    plat: { x: 500, y: 70, l: 'LangGraph Platform', i: 'server', sub: 'deploy & scale agents', w: 260 },
    ls: { x: 840, y: 90, l: 'LangSmith', i: 'chart', sub: 'tracing · evals · prompts', w: 230 },
  },
  steps: [
    { tag: 'SETUP', n: 'Many names', h: 'LangChain is a family, not one library',
      p: ['People say "LangChain" for six different things. Knowing the layers tells you what to install, what to learn and what to skip.', 'We’ll build the picture bottom-up.'],
      c: ['key', 'Open-source libraries (core, integrations, langchain, LangGraph, LangMem) + commercial services (LangSmith, LangGraph Platform).'],
      show: [], m: ['—', '—', '—', '—'] },
    { tag: 'CONCEPT', n: 'Core', h: 'langchain-core: the shared interfaces',
      p: ['Defines the base abstractions everyone builds on: chat models, messages, prompts, tools, retrievers, output parsers, and the **Runnable** interface (`invoke`, `stream`, `batch`).', 'Small, stable and dependency-light.'],
      c: ['key', 'Anything that implements Runnable can be piped, streamed, batched and traced the same way.'],
      show: ['core'], m: ['core', 'Interfaces', 'langchain-core', 'yes'] },
    { tag: 'CONCEPT', n: 'Integrations', h: 'Integration packages: the connectors',
      p: ['Each provider has its own package: `langchain-openai`, `langchain-anthropic`, `langchain-google-genai`, `langchain-chroma`, `langchain-postgres`… plus `langchain-community` for the long tail.', 'Swap providers by swapping one class.'],
      c: ['tip', 'Install only the integrations you use. Keeps dependencies lean.'],
      add: ['integ'], f: [['integ', 'core', 'good', 'implements']], m: ['integrations', 'Models, vector stores', 'langchain-<provider>', 'yes'] },
    { tag: 'CONCEPT', n: 'langchain', h: 'langchain: ready-made building blocks',
      p: ['Higher-level pieces: text splitters, retrievers (multi-query, ensemble, parent-document), chains for common patterns, and simple agent constructors.', 'Good for assembling RAG pipelines quickly.'],
      c: ['tip', 'For simple, linear flows, LCEL chains from these blocks are enough.'],
      add: ['lc'], f: [['integ', 'core', 'good'], ['lc', 'core', 'good', 'built on']], m: ['langchain', 'RAG, chains', 'langchain', 'yes'] },
    { tag: 'CONCEPT', n: 'LangGraph', h: 'LangGraph: agents as stateful graphs',
      p: ['For loops, branches, multi-agent systems, persistence and human-in-the-loop, LangGraph models your app as a **graph** of nodes sharing typed **state**.', 'It’s the recommended way to build agents in the ecosystem, and works with or without LangChain components.'],
      c: ['key', 'Chains are pipelines; LangGraph is a state machine. Agents need the state machine.'],
      add: ['lg'], f: [['integ', 'core', 'good'], ['lc', 'core', 'good'], ['lg', 'core', 'good', 'uses']], m: ['LangGraph', 'Agents, workflows', 'langgraph', 'yes'] },
    { tag: 'CONCEPT', n: 'LangMem', h: 'LangMem: long-term memory for agents',
      p: ['A library on top of LangGraph’s store that extracts, updates and searches memories (semantic, episodic, procedural), with tools agents can call and background managers.', 'Adds "remembers you next week" to a LangGraph agent.'],
      c: ['tip', 'Module 06 explained memory types; LangMem is one concrete implementation.'],
      add: ['lm'], f: [['lg', 'core', 'good'], ['lm', 'lg', 'good', 'store']], m: ['LangMem', 'Long-term memory', 'langmem', 'yes'] },
    { tag: 'CONCEPT', n: 'LangSmith', h: 'LangSmith: see and test everything',
      p: ['A hosted (or self-hosted) platform: **traces** of every LLM and tool call, **datasets** and **evaluations**, prompt management, monitoring dashboards.', 'Works with LangChain/LangGraph automatically, and with any code via the SDK.'],
      c: ['key', 'You can’t improve what you can’t see. LangSmith is the observability + eval layer.'],
      add: ['ls'], f: [['lg', 'core', 'good'], ['lm', 'lg', 'good'], ['lg', 'ls', 'acc2', 'traces'], ['lc', 'ls', 'acc2', 'traces']], m: ['LangSmith', 'Tracing, evals', 'langsmith (SDK)', 'SDK yes · platform paid'] },
    { tag: 'CONCEPT', n: 'Platform', h: 'LangGraph Platform: run agents in production',
      p: ['Deployment infrastructure for LangGraph apps: an API server with persistence, task queues, streaming, cron jobs, and **LangGraph Studio** for visual debugging.', 'Optional: you can also serve LangGraph yourself with FastAPI.'],
      c: ['tip', 'Start self-hosted; consider the platform when you need long-running, stateful agents at scale.'],
      add: ['plat'], f: [['integ', 'core', 'good'], ['lc', 'core', 'good'], ['lg', 'core', 'good'], ['lm', 'lg', 'good'], ['plat', 'lg', 'good', 'deploys'], ['lg', 'ls', 'acc2']], m: ['Platform', 'Deployment', 'managed / self-host', 'partly'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the ecosystem',
      table: [['Package', 'Role', 'Reach for it when'], ['langchain-core', 'Interfaces', 'Always (implicitly)'], ['integrations', 'Providers', 'Calling models / DBs'], ['langchain', 'Blocks & chains', 'Linear RAG flows'], ['LangGraph', 'Stateful graphs', 'Agents, loops, HITL'], ['LangMem', 'Memory', 'Cross-session recall'], ['LangSmith', 'Observe & eval', 'From day one'], ['Platform', 'Deploy', 'Agents at scale']],
      c: ['tip', 'Typical stack: integrations + LangGraph + LangSmith, with langchain blocks for retrieval.'] },
  ],
  code: { title: 'INSTALL', src: `pip install langchain-core langchain langchain-anthropic langchain-openai \\
            langchain-chroma langgraph langmem langsmith

# tracing: set once, everything is traced
export LANGSMITH_TRACING=true
export LANGSMITH_API_KEY=...` },
  quiz: [
    ['Which package should you use to build a looping, stateful agent?', ['langchain-community', 'LangGraph', 'LangSmith'], 1, 'LangGraph models agents as stateful graphs.'],
    ['What is LangSmith for?', ['Embeddings', 'Tracing, datasets and evals', 'Vector storage'], 1, 'It’s the observability and evaluation platform.'],
  ],
},

'lc-basics': {
  min: 10,
  learn: ['Call chat models through one interface', 'Build prompts with templates', 'Parse output into Python objects', 'Compose steps with LCEL pipes', 'Stream, batch and run in parallel'],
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
      p: ['Format a prompt string, call a provider SDK, pull text from its response shape, parse it, handle streaming, retry on errors. Each provider differs.', 'Switching from one provider to another means rewriting it all.'],
      c: ['key', 'LangChain’s core value: **one interface** for every model and component, and a pipe to connect them.'],
      show: ['inp', 'model'], f: [['inp', 'model', 'dim', 'custom glue']], m: ['1', '!~80', 'manual', '!rewrite'] },
    { tag: 'SOLUTION', n: 'Chat model', h: 'Chat models: one interface',
      p: ['`ChatAnthropic`, `ChatOpenAI`, `ChatGoogleGenerativeAI`… all accept messages and return an `AIMessage` with `.content`, `.tool_calls` and usage info.', '`init_chat_model("anthropic:claude-sonnet-5-5")` picks one by string.'],
      c: ['tip', 'Because every model is a Runnable, it gets `.invoke`, `.stream`, `.batch` and async versions for free.'],
      o: { model: { s: 'good' } }, m: ['1', '10', 'built-in', '+1 line'] },
    { tag: 'SOLUTION', n: 'Prompt', h: 'Prompt templates',
      p: ['`ChatPromptTemplate.from_messages([("system", …), ("user", "Explain {topic}")])` fills variables and produces messages.', 'Templates are reusable, testable and versionable (Prompt Hub).'],
      c: ['tip', 'Use `MessagesPlaceholder("history")` to slot in chat history.'],
      add: ['prompt'], f: [['inp', 'prompt', 'good'], ['prompt', 'model', 'good', 'messages']], m: ['2', '8', 'built-in', '1 line'] },
    { tag: 'SOLUTION', n: 'Parser', h: 'Output parsers',
      p: ['`StrOutputParser` returns plain text; `JsonOutputParser` or `with_structured_output(PydanticModel)` return Python objects.', 'Parsing is just another step in the chain.'],
      c: ['tip', 'Prefer `model.with_structured_output(Schema)` for typed results; it uses native structured output where available.'],
      add: ['parser', 'out'], f: [['inp', 'prompt', 'good'], ['prompt', 'model', 'good'], ['model', 'parser', 'good', 'AIMessage'], ['parser', 'out', 'good', 'str']], m: ['3', '6', 'built-in', '1 line'] },
    { tag: 'SOLUTION', n: 'LCEL pipe', h: 'LCEL: compose with |',
      p: ['**LangChain Expression Language** joins Runnables with `|`: `chain = prompt | model | parser`. The output of each step feeds the next.', 'The chain itself is a Runnable: invoke, stream, batch, trace.'],
      c: ['key', 'Write the pipeline as data flow, then run it any way you like.'],
      add: ['code'], m: ['3', '+3', 'built-in', '+1 line'] },
    { tag: 'SOLUTION', n: 'Stream & batch', h: 'Stream, batch, parallel',
      p: ['`chain.stream(...)` yields tokens as they arrive. `chain.batch([...])` runs many inputs concurrently. `RunnableParallel({"a": c1, "b": c2})` runs branches side by side and returns a dict.', '`RunnablePassthrough` and `RunnableLambda` slot in plain functions.'],
      c: ['tip', 'Streaming is one method call, and it streams through parsers too.'],
      o: { code: { t: 'for tok in chain.stream({"topic": "HNSW"}):\n    print(tok, end="")\nchain.batch([{"topic": t} for t in topics])' } } },
    { tag: 'TRADE-OFF', n: 'When not', h: 'Chains are linear',
      p: ['LCEL is great for pipelines: prompt → model → parser, RAG retrieval chains. It gets awkward for loops, branching on model decisions, or long-running state.', 'That’s LangGraph’s job.'],
      c: ['warn', 'If you’re fighting LCEL to build a loop, switch to LangGraph.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LangChain basics',
      table: [['Piece', 'Class', 'Gives you'], ['Model', 'ChatAnthropic…', 'Unified calls'], ['Prompt', 'ChatPromptTemplate', 'Variables, roles'], ['Parser', 'StrOutputParser / structured', 'Clean output'], ['Pipe', '|', 'Composition'], ['Runnable API', 'invoke/stream/batch', 'Same everywhere']],
      c: ['tip', 'Learn Runnables once; everything in the ecosystem speaks it.'] },
  ],
  code: { title: 'LCEL', src: `from langchain.chat_models import init_chat_model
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
for chunk in explain.stream({"topic": "re-ranking"}): print(chunk, end="")` },
  quiz: [
    ['What does `prompt | model | parser` create?', ['A string', 'A Runnable chain', 'A LangGraph'], 1, 'LCEL composes Runnables into a new Runnable.'],
    ['Need loops and branching on model decisions?', ['Longer LCEL chain', 'LangGraph', 'A bigger model'], 1, 'Graphs handle loops and state.'],
  ],
},

'lc-rag': {
  min: 10,
  learn: ['Load documents with loaders', 'Split with text splitters', 'Embed and store in a vector store', 'Turn the store into a retriever', 'Assemble a RAG chain with LCEL'],
  met: ['Docs', 'Chunks', 'Retriever k', 'Grounded'],
  nodes: {
    load: { x: 120, y: 110, l: 'Loader', i: 'doc', sub: 'PyPDFLoader', w: 160 },
    split: { x: 340, y: 110, l: 'Splitter', i: 'cut', sub: 'Recursive…', w: 160 },
    emb: { x: 560, y: 110, l: 'Embeddings', i: 'grid', sub: 'OpenAIEmbeddings', w: 180 },
    vs: { k: 'db', x: 800, y: 110, l: 'Vector store', i: 'db', sub: 'Chroma', w: 170, h: 70 },
    ret: { x: 800, y: 290, l: 'Retriever', i: 'search', sub: 'as_retriever(k=4)', w: 180 },
    chain: { x: 500, y: 290, l: 'RAG chain', i: 'layers', sub: 'prompt | model | parser', w: 210 },
    q: { k: 'text', x: 180, y: 290, w: 250, l: 'QUESTION', t: 'What is our refund window?' },
    ans: { k: 'text', x: 500, y: 450, w: 420, l: 'ANSWER', t: '30 days with a receipt. [policy.pdf p.3]' },
  },
  steps: [
    { tag: 'SETUP', n: 'Plan', h: 'The RAG pipeline, in LangChain pieces',
      p: ['Every box from the RAG lesson has a LangChain class: loaders, splitters, embeddings, vector stores, retrievers and a chain to tie them together.', 'We’ll wire them up one at a time.'],
      c: ['key', 'Offline: Loader → Splitter → Embeddings → VectorStore. Online: Retriever → Prompt → Model → Parser.'],
      show: [], m: ['—', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Load', h: 'Document loaders',
      p: ['Loaders read sources into `Document(page_content, metadata)` objects: `PyPDFLoader`, `WebBaseLoader`, `DirectoryLoader`, Notion, Confluence, GitHub… hundreds exist.', 'Metadata (source, page) rides along for citations.'],
      c: ['tip', 'Use `lazy_load()` for big corpora to stream documents instead of loading all into memory.'],
      show: ['load'], m: ['120 PDFs', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Split', h: 'Text splitters',
      p: ['`RecursiveCharacterTextSplitter(chunk_size=1600, chunk_overlap=200)` splits on paragraphs, then sentences. `MarkdownHeaderTextSplitter` keeps headings as metadata.', '`split_documents()` preserves each chunk’s metadata.'],
      c: ['tip', 'Chunk sizes are in characters by default; use `from_tiktoken_encoder` to size by tokens.'],
      add: ['split'], f: [['load', 'split', 'good', 'Documents']], m: ['120 PDFs', '4,800', '—', '—'] },
    { tag: 'SOLUTION', n: 'Embed & store', h: 'Embeddings + vector store',
      p: ['`Chroma.from_documents(chunks, OpenAIEmbeddings())` embeds every chunk and stores vectors, text and metadata. Swap Chroma for PGVector, Qdrant or Pinecone with one line.', 'Use `add_documents` / `delete(ids=...)` to keep it in sync.'],
      c: ['tip', 'Pass stable `ids` (e.g. hash of source + chunk index) so re-ingestion updates instead of duplicating.'],
      add: ['emb', 'vs'], f: [['load', 'split', 'good'], ['split', 'emb', 'good', 'chunks'], ['emb', 'vs', 'good', 'vectors']], m: ['120 PDFs', '4,800', '—', '—'] },
    { tag: 'SOLUTION', n: 'Retriever', h: 'From store to retriever',
      p: ['`vs.as_retriever(search_type="mmr", search_kwargs={"k": 4, "filter": {...}})` returns a Runnable: question in, documents out.', 'MMR (maximal marginal relevance) diversifies results so you don’t get four near-identical chunks.'],
      c: ['key', 'Retrievers are Runnables, so they compose in LCEL and can be wrapped by re-rankers or multi-query retrievers.'],
      add: ['ret', 'q'], f: [['emb', 'vs', 'dim'], ['q', 'ret', 'acc2'], ['vs', 'ret', 'good', 'top-4']], m: ['120 PDFs', '4,800', '4 (MMR)', '—'] },
    { tag: 'SOLUTION', n: 'Chain', h: 'Assemble the RAG chain',
      p: ['`{"context": retriever | format_docs, "question": RunnablePassthrough()} | prompt | model | StrOutputParser()`. The dict runs retrieval and passes the question through in parallel.', 'One `.invoke(question)` runs the whole online pipeline.'],
      c: ['tip', 'Return sources too: use `RunnableParallel` to output both the answer and the documents.'],
      add: ['chain', 'ans'], f: [['q', 'ret', 'acc2'], ['vs', 'ret', 'good'], ['ret', 'chain', 'good', 'context'], ['q', 'chain', 'acc2'], ['chain', 'ans', 'good']], o: { ans: { s: 'good' } }, m: ['120 PDFs', '4,800', '4', '+yes'] },
    { tag: 'TRADE-OFF', n: 'Upgrade path', h: 'Upgrades are drop-in',
      p: ['Hybrid search: `EnsembleRetriever([bm25, dense])`. Re-ranking: `ContextualCompressionRetriever` with a reranker. Query rewriting: `create_history_aware_retriever`. Agentic RAG: wrap the retriever as a tool in LangGraph.', 'Each swaps the retriever box without touching the rest.'],
      c: ['warn', 'Abstractions hide defaults. Check chunk sizes, k and prompts explicitly; don’t trust defaults in production.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: RAG in LangChain',
      table: [['Step', 'Class'], ['Load', 'PyPDFLoader, WebBaseLoader…'], ['Split', 'RecursiveCharacterTextSplitter'], ['Embed', 'OpenAIEmbeddings, …'], ['Store', 'Chroma, PGVector, Qdrant…'], ['Retrieve', 'vs.as_retriever()'], ['Generate', 'prompt | model | parser']],
      c: ['tip', 'Build the baseline in an hour, then spend your time on evals and retrieval quality.'] },
  ],
  code: { title: 'LANGCHAIN RAG CHAIN', src: `from langchain_community.document_loaders import PyPDFDirectoryLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings
from langchain_chroma import Chroma
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from langchain.chat_models import init_chat_model

docs = PyPDFDirectoryLoader("policies/").load()
chunks = RecursiveCharacterTextSplitter(chunk_size=1600, chunk_overlap=200).split_documents(docs)
vs = Chroma.from_documents(chunks, OpenAIEmbeddings(model="text-embedding-3-small"))
retriever = vs.as_retriever(search_type="mmr", search_kwargs={"k": 4})

fmt = lambda ds: "\\n\\n".join(f"[{d.metadata['source']} p.{d.metadata.get('page')}] {d.page_content}" for d in ds)
prompt = ChatPromptTemplate.from_template(
    "Answer only from the context and cite sources.\\n\\n{context}\\n\\nQuestion: {question}")
rag = {"context": retriever | fmt, "question": RunnablePassthrough()} | prompt \\
      | init_chat_model("anthropic:claude-sonnet-5-5") | StrOutputParser()
print(rag.invoke("What is our refund window?"))` },
  quiz: [
    ['What does `vs.as_retriever()` return?', ['A list of vectors', 'A Runnable that maps a question to documents', 'A prompt'], 1, 'Retrievers are Runnables.'],
    ['Why pass stable ids when adding documents?', ['Speed', 'Re-ingestion updates instead of duplicating', 'Required by Chroma'], 1, 'Stable IDs enable upserts.'],
  ],
},

'lg-state-graphs': {
  min: 12,
  learn: ['Define typed state for a graph', 'Write nodes as functions that update state', 'Connect nodes with normal and conditional edges', 'Build a tool-calling agent loop as a graph', 'Compile and run a graph'],
  met: ['Nodes', 'Edges', 'Loops', 'State keys'],
  nodes: {
    start: { x: 110, y: 250, l: 'START', i: 'play', w: 120, h: 50 },
    agent: { x: 380, y: 250, l: 'agent', i: 'brain', sub: 'call model', w: 160 },
    tools: { x: 660, y: 120, l: 'tools', i: 'tool', sub: 'run tool calls', w: 160 },
    end: { x: 660, y: 390, l: 'END', i: 'flag', w: 120, h: 50 },
    state: { k: 'text', x: 880, y: 300, w: 220, l: 'STATE', t: 'messages: [\n  user: "Weather in Pune?"\n]' },
  },
  steps: [
    { tag: 'SETUP', n: 'Why graphs', h: 'Agents loop. Chains don’t.',
      p: ['An agent calls the model, maybe runs tools, then calls the model again, as many times as needed. That’s a **cycle**, which a linear chain can’t express.', 'LangGraph models the app as a graph: nodes do work, edges decide what runs next, state carries data between them.'],
      c: ['key', 'A LangGraph app = **State** + **Nodes** + **Edges**, compiled into a runnable.'],
      show: ['start', 'agent', 'end'], f: [['start', 'agent', 'good'], ['agent', 'end', 'good']], m: ['1', '2', 'no', '1'] },
    { tag: 'SOLUTION', n: 'State', h: 'State: the shared notebook',
      p: ['Define state as a `TypedDict` (or Pydantic model). Every node reads it and returns **updates**.', 'For chat agents, `MessagesState` gives a `messages` list with a reducer that **appends** new messages instead of overwriting.'],
      c: ['key', 'Reducers decide how updates merge: `add_messages` appends, default keys overwrite.'],
      add: ['state'], m: ['1', '2', 'no', '+messages'] },
    { tag: 'SOLUTION', n: 'Nodes', h: 'Nodes: plain functions',
      p: ['A node is a function `state → partial update`. The `agent` node calls the model with `state["messages"]` and returns `{"messages": [response]}`.', 'A `tools` node (prebuilt `ToolNode`) executes any tool calls in the last message.'],
      c: ['tip', 'Nodes are just Python. Test them individually with a hand-made state dict.'],
      add: ['tools'], o: { state: { t: 'messages: [\n  user: "Weather in Pune?",\n  ai: tool_call get_weather(Pune)\n]' } }, f: [['start', 'agent', 'good']], m: ['2', '1', 'no', 'messages'] },
    { tag: 'SOLUTION', n: 'Conditional edge', h: 'Conditional edges: route on state',
      p: ['After `agent`, a router function looks at the last message: if it has tool calls → go to `tools`; otherwise → `END`.', 'The prebuilt `tools_condition` does exactly this.'],
      c: ['key', 'Conditional edges are where decisions live: `add_conditional_edges("agent", router)`.'],
      f: [['start', 'agent', 'good'], ['agent', 'tools', 'acc2', 'has tool calls'], ['agent', 'end', 'dim', 'no tool calls']], m: ['2', '3', 'no', 'messages'] },
    { tag: 'SOLUTION', n: 'Loop back', h: 'Close the loop',
      p: ['Add a normal edge `tools → agent`. After tools run, the model sees results and decides again. That cycle *is* the agent loop.', 'When the model answers without tool calls, the router sends it to END.'],
      c: ['tip', 'Set `recursion_limit` when invoking to cap the number of steps.'],
      o: { state: { t: 'messages: [\n  user, ai(tool_call),\n  tool: "31°C sunny",\n  ai: "It’s 31°C in Pune"\n]' }, end: { s: 'good' } },
      f: [['start', 'agent', 'good'], ['agent', 'tools', 'acc2', 'tool calls'], ['tools', 'agent', 'good', 'results'], ['agent', 'end', 'good', 'final answer']], d: ['+ Cycle: agent ⇄ tools'], m: ['2', '4', '+yes', 'messages'] },
    { tag: 'SOLUTION', n: 'Compile & run', h: 'Compile, then invoke or stream',
      p: ['`graph = builder.compile()` produces a Runnable: `graph.invoke({"messages": [...]})`, or `graph.stream(..., stream_mode="updates")` to watch each node fire.', 'You can draw it: `graph.get_graph().draw_mermaid()`.'],
      c: ['tip', '`create_react_agent` builds exactly this graph in one line; write it by hand once to understand it.'] },
    { tag: 'CASE', n: 'Beyond agents', h: 'Graphs for workflows too',
      p: ['Not every graph is an agent. A RAG workflow might be: `retrieve → grade → (rewrite → retrieve) | generate → check_grounding`, with conditional edges for each decision.', 'Deterministic steps plus model decisions only where needed.'],
      c: ['key', 'Use model-driven routing sparingly; make the rest explicit edges. Predictable graphs are debuggable graphs.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LangGraph state graphs',
      table: [['Concept', 'API'], ['State', 'TypedDict / MessagesState'], ['Reducer', 'Annotated[list, add_messages]'], ['Node', 'builder.add_node(name, fn)'], ['Edge', 'builder.add_edge(a, b)'], ['Router', 'add_conditional_edges(a, fn)'], ['Run', 'compile() → invoke / stream']],
      c: ['tip', 'Draw the graph on paper first: boxes for steps, diamonds for decisions. Then code it 1:1.'] },
  ],
  code: { title: 'LANGGRAPH', src: `from langgraph.graph import StateGraph, MessagesState, START, END
from langgraph.prebuilt import ToolNode, tools_condition
from langchain.chat_models import init_chat_model

tools = [get_weather]
model = init_chat_model("anthropic:claude-sonnet-5-5").bind_tools(tools)

def agent(state: MessagesState):
    return {"messages": [model.invoke(state["messages"])]}

builder = StateGraph(MessagesState)
builder.add_node("agent", agent)
builder.add_node("tools", ToolNode(tools))
builder.add_edge(START, "agent")
builder.add_conditional_edges("agent", tools_condition)   # -> "tools" or END
builder.add_edge("tools", "agent")                        # the loop
graph = builder.compile()

for step in graph.stream({"messages": [("user", "Weather in Pune?")]}, stream_mode="updates"):
    print(step)` },
  quiz: [
    ['What does the `add_messages` reducer do?', ['Overwrites messages', 'Appends new messages to the list', 'Deletes old messages'], 1, 'It merges updates by appending.'],
    ['Which edge creates the agent loop?', ['START → agent', 'tools → agent', 'agent → END'], 1, 'Tools feed results back to the agent node.'],
  ],
},

'lg-control': {
  min: 10,
  learn: ['Persist state with checkpointers and thread IDs', 'Pause for human approval with interrupts', 'Resume with Command', 'Stream tokens and node updates', 'Inspect and rewind history (time travel)'],
  met: ['Persistence', 'Human approval', 'Streaming', 'Recoverable'],
  nodes: {
    agent: { x: 200, y: 160, l: 'agent', i: 'brain', w: 150 },
    approve: { x: 480, y: 160, l: 'approve', i: 'user', sub: 'interrupt()', w: 170 },
    act: { x: 760, y: 160, l: 'send_refund', i: 'dollar', w: 170 },
    ckpt: { k: 'db', x: 480, y: 380, l: 'Checkpointer', i: 'db', sub: 'Postgres / SQLite', w: 200, h: 76 },
    ui: { k: 'text', x: 820, y: 380, w: 260, l: 'UI', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Fragile runs', h: 'Real agents need control',
      p: ['A refund agent decides to refund ₹48,200. Should it just do it? And if the server restarts mid-run, does the conversation vanish?', 'Production agents need persistence, approvals and visibility.'],
      c: ['key', 'LangGraph’s control features all rest on one idea: **checkpoint state after every step**.'],
      show: ['agent', 'act'], f: [['agent', 'act', 'bad', 'refund ₹48,200']], o: { act: { s: 'bad' } }, m: ['!none', '!none', 'none', '!no'] },
    { tag: 'SOLUTION', n: 'Checkpointer', h: 'Checkpointers + thread_id',
      p: ['Compile with a checkpointer (`InMemorySaver`, `SqliteSaver`, `PostgresSaver`). Every step’s state is saved under a `thread_id`.', 'Invoke again with the same thread_id and the conversation continues: that’s short-term memory and crash recovery in one.'],
      c: ['tip', 'Use one thread_id per conversation; use Postgres in production.'],
      add: ['ckpt'], o: { act: { s: '' } }, f: [['agent', 'ckpt', 'dim', 'save'], ['act', 'ckpt', 'dim', 'save']], d: ['+ State saved each step'], m: ['+per step', 'none', 'none', '+yes'] },
    { tag: 'SOLUTION', n: 'Interrupt', h: 'Human-in-the-loop with interrupt()',
      p: ['Inside a node, call `interrupt({"amount": 48200, "order": "4411"})`. The graph **pauses**, saves state, and returns the payload to your app.', 'Your UI shows "Approve refund of ₹48,200?" The run can wait minutes or days.'],
      c: ['key', 'Because state is checkpointed, a paused graph costs nothing while it waits.'],
      add: ['approve', 'ui'], o: { approve: { s: 'hot', badge: 'PAUSED' }, ui: { t: 'Approve refund ₹48,200 for #4411?  [Approve] [Edit] [Reject]' } },
      f: [['agent', 'approve', 'acc2', 'proposed refund'], ['approve', 'ui', 'acc2', 'interrupt payload'], ['approve', 'ckpt', 'dim']], d: ['+ Paused for approval'], m: ['per step', '+required', 'none', 'yes'] },
    { tag: 'SOLUTION', n: 'Resume', h: 'Resume with Command',
      p: ['When the human decides, call `graph.invoke(Command(resume={"approved": True, "amount": 40000}), config)`. The node continues from `interrupt()` with that value.', 'Humans can approve, edit the arguments, or reject.'],
      c: ['tip', 'Pattern: interrupt before any irreversible tool, such as payments, emails or deletes.'],
      o: { approve: { s: 'good', badge: 'APPROVED' }, act: { s: 'good', sub: '₹40,000 (edited)' }, ui: { t: 'Approved with edit: ₹40,000' } },
      f: [['ui', 'approve', 'good', 'Command(resume)'], ['approve', 'act', 'good', '₹40,000'], ['act', 'ckpt', 'dim']], d: ['~ Amount edited by human'], m: ['per step', 'yes', 'none', 'yes'] },
    { tag: 'SOLUTION', n: 'Streaming', h: 'Stream what’s happening',
      p: ['`stream_mode="messages"` streams LLM tokens; `"updates"` streams each node’s state change; `"custom"` lets nodes emit progress events.', 'Users see "Searching orders… Checking policy… Drafting reply…" instead of a spinner.'],
      c: ['tip', 'Stream both tokens and step names. Perceived latency drops dramatically.'],
      o: { ui: { t: '▸ agent: checking order 4411…\n▸ approve: waiting for you\n▸ tokens: "Your refund of…"' } }, m: ['per step', 'yes', '+tokens + steps', 'yes'] },
    { tag: 'SOLUTION', n: 'Time travel', h: 'Time travel: inspect and fork history',
      p: ['`graph.get_state_history(config)` lists every checkpoint. You can replay from an earlier step, or update state there and fork a new path.', 'Great for debugging: "what if the agent had chosen differently at step 3?"'],
      c: ['tip', 'LangGraph Studio gives a visual timeline of checkpoints for this.'],
      o: { ckpt: { sub: 'step 1 · 2 · 3 ← fork here' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LangGraph control',
      table: [['Feature', 'API'], ['Persistence', 'compile(checkpointer=…) + thread_id'], ['Pause', 'interrupt(payload)'], ['Resume', 'Command(resume=value)'], ['Stream', 'stream_mode= messages / updates / custom'], ['History', 'get_state_history, update_state']],
      c: ['tip', 'Checkpointing is the foundation: memory, approvals, recovery and time travel all come from it.'] },
  ],
  code: { title: 'LANGGRAPH', src: `from langgraph.types import interrupt, Command
from langgraph.checkpoint.postgres import PostgresSaver

def approve(state):
    decision = interrupt({"order": state["order"], "amount": state["amount"]})   # pauses here
    return {"amount": decision.get("amount", state["amount"]), "approved": decision["approved"]}

graph = builder.compile(checkpointer=PostgresSaver.from_conn_string(DB_URL))
cfg = {"configurable": {"thread_id": "ticket-4411"}}
graph.invoke({"order": "4411", "amount": 48200}, cfg)            # stops at interrupt
# ...later, from the UI:
graph.invoke(Command(resume={"approved": True, "amount": 40000}), cfg)` },
  quiz: [
    ['What lets a paused graph resume days later?', ['Long timeouts', 'A checkpointer storing state by thread_id', 'Higher recursion_limit'], 1, 'State is persisted at every step.'],
    ['How do you continue after interrupt()?', ['Restart the graph', 'invoke(Command(resume=...))', 'Edit the code'], 1, 'Command(resume) passes the human’s value back.'],
  ],
},

'lg-multi-agent': {
  min: 10,
  learn: ['Build a supervisor that routes to agent nodes', 'Use Command for handoffs', 'Compose graphs with subgraphs', 'Compare supervisor and swarm', 'Share and scope state'],
  met: ['Agents', 'Handoffs', 'Traceable', 'Tokens'],
  nodes: {
    user: { k: 'user', x: 80, y: 250, l: 'User' },
    sup: { x: 320, y: 250, l: 'supervisor', i: 'route', sub: 'picks next agent', w: 180 },
    res: { x: 640, y: 100, l: 'research_agent', i: 'search', sub: 'subgraph', w: 200 },
    math: { x: 640, y: 250, l: 'analyst_agent', i: 'chart', sub: 'subgraph', w: 200 },
    wr: { x: 640, y: 400, l: 'writer_agent', i: 'doc', sub: 'subgraph', w: 200 },
    st: { k: 'text', x: 890, y: 250, w: 200, l: 'SHARED STATE', t: 'messages\nfindings\nnext' },
  },
  steps: [
    { tag: 'SETUP', n: 'Agents as nodes', h: 'Each agent is a node (or a subgraph)',
      p: ['In LangGraph, an "agent" is just a node, or a whole compiled graph used as a node (**subgraph**). A research agent can have its own internal agent ⇄ tools loop.', 'The parent graph wires agents together.'],
      c: ['key', 'Subgraphs let you build and test each agent alone, then compose them.'],
      show: ['user', 'sup', 'res', 'math', 'wr'], f: [['user', 'sup', 'good']], m: ['3 + 1', '0', 'yes', '—'] },
    { tag: 'SOLUTION', n: 'Supervisor', h: 'Supervisor routes with structured output',
      p: ['The supervisor node asks the model: "Who should act next: research, analyst, writer or FINISH?" using structured output, and returns `Command(goto=choice)`.', 'Each agent reports back to the supervisor when done.'],
      c: ['tip', 'The `langgraph-supervisor` package provides `create_supervisor` for this pattern.'],
      add: ['st'], f: [['user', 'sup', 'good'], ['sup', 'res', 'acc2', 'goto'], ['res', 'sup', 'good', 'report']], d: ['+ Supervisor routes to research'], m: ['3 + 1', '1', 'yes', 'medium'] },
    { tag: 'SOLUTION', n: 'Handoffs', h: 'Handoffs with Command',
      p: ['A node can return `Command(goto="analyst_agent", update={"findings": [...]})`: move control **and** update state in one step.', 'Handoff tools ("transfer_to_analyst") let an agent’s model trigger this itself.'],
      c: ['key', '`Command` = routing + state update together. It’s the building block for both supervisor and swarm.'],
      o: { st: { t: 'messages\nfindings: 3 sources\nnext: analyst' } }, f: [['sup', 'res', 'acc2'], ['res', 'sup', 'good', 'findings'], ['sup', 'math', 'acc2', 'goto'], ['math', 'sup', 'good'], ['sup', 'wr', 'acc2', 'goto']], m: ['3 + 1', '3', 'yes', 'medium'] },
    { tag: 'CONCEPT', n: 'Swarm', h: 'Swarm: agents hand off directly',
      p: ['In a **swarm**, agents transfer control to each other without a central supervisor; the system remembers which agent is active for the next user message.', 'More natural for conversations (sales → support), harder to reason about globally.'],
      c: ['tip', '`langgraph-swarm` provides `create_swarm` and handoff tools.'],
      hide: ['sup'], f: [['user', 'res', 'good'], ['res', 'math', 'acc2', 'handoff'], ['math', 'wr', 'acc2', 'handoff']], m: ['3', '2', 'harder', 'lower'] },
    { tag: 'TRADE-OFF', n: 'State scope', h: 'Share what’s needed, hide the rest',
      p: ['If every agent sees every message, contexts bloat and agents get confused by others’ tool chatter. Subgraphs can have **private state** and expose only outputs.', 'Pass curated summaries in handoffs, not entire transcripts.'],
      c: ['warn', 'Multi-agent token usage climbs fast. Scope state per agent and measure tokens per task.'],
      add: ['sup'], f: [['user', 'sup', 'good'], ['sup', 'res', 'acc2'], ['sup', 'math', 'acc2'], ['sup', 'wr', 'acc2']], o: { st: { t: 'shared: task, findings, draft\nprivate: each agent’s tool messages' } }, m: ['3 + 1', '3', 'yes', '+lower'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: multi-agent in LangGraph',
      table: [['Tool', 'Use'], ['Subgraph', 'An agent as a node'], ['Command(goto, update)', 'Route + update state'], ['create_supervisor', 'Central routing'], ['create_swarm', 'Peer handoffs'], ['Private state', 'Keep contexts small']],
      c: ['tip', 'Build each agent as a tested subgraph first, then compose with the simplest routing that works.'] },
  ],
  code: { title: 'LANGGRAPH SUPERVISOR', src: `from langgraph.prebuilt import create_react_agent
from langgraph_supervisor import create_supervisor

research = create_react_agent(llm, [web_search], name="research_agent",
                              prompt="Find sources. Return findings with URLs.")
analyst  = create_react_agent(llm, [run_python], name="analyst_agent",
                              prompt="Analyse data from findings. Return numbers + caveats.")
writer   = create_react_agent(llm, [], name="writer_agent", prompt="Write the final report.")

app = create_supervisor([research, analyst, writer], model=llm,
        prompt="Route work: research first, analysis second, writing last.").compile()
app.invoke({"messages": [("user", "Report on EV adoption in India 2024-2026")]})` },
  quiz: [
    ['What does `Command(goto=..., update=...)` do?', ['Calls an API', 'Routes to a node and updates state together', 'Ends the graph'], 1, 'It combines control flow and state change.'],
    ['Why give subgraphs private state?', ['Security only', 'Keep each agent’s context small and focused', 'Required by LangGraph'], 1, 'Less noise, fewer tokens.'],
  ],
},

'langmem': {
  min: 9,
  learn: ['Place LangMem on top of LangGraph’s store', 'Give agents memory tools (manage / search)', 'Run a background memory manager', 'Namespace memories per user', 'Use procedural memory to improve prompts'],
  met: ['Memories', 'Recall', 'Hot-path latency', 'Prompt updates'],
  nodes: {
    user: { k: 'user', x: 90, y: 140, l: 'User', sub: 'Priya' },
    agent: { x: 360, y: 140, l: 'Agent', i: 'brain', sub: 'LangGraph', w: 160 },
    tools: { x: 360, y: 330, l: 'Memory tools', i: 'tool', sub: 'manage · search', w: 190 },
    store: { k: 'db', x: 680, y: 330, l: 'BaseStore', i: 'db', sub: 'namespace (memories, priya)', w: 230, h: 80 },
    bg: { x: 680, y: 140, l: 'Memory manager', i: 'gear', sub: 'background', w: 200 },
    mem: { k: 'text', x: 900, y: 450, w: 200, l: 'MEMORIES', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Store', h: 'LangGraph has a long-term store',
      p: ['Checkpointers hold **thread** state. For facts that span threads, LangGraph provides a **store** (`InMemoryStore`, `PostgresStore`) with namespaces and optional vector search.', 'LangMem builds memory logic on top of it.'],
      c: ['key', 'Checkpointer = this conversation. Store = what we know across all conversations.'],
      show: ['user', 'agent', 'store'], f: [['user', 'agent', 'good']], m: ['0', '—', '—', '0'] },
    { tag: 'SOLUTION', n: 'Memory tools', h: 'Hot path: let the agent manage memory',
      p: ['`create_manage_memory_tool` and `create_search_memory_tool` give the agent tools to save ("Priya is vegetarian") and search memories during the conversation.', 'The model decides what’s worth remembering.'],
      c: ['tip', 'Namespace by user, e.g. `("memories", "{user_id}")`, so users never see each other’s memories.'],
      add: ['tools', 'mem'], o: { mem: { t: '• vegetarian\n• prefers Python' } }, f: [['user', 'agent', 'good'], ['agent', 'tools', 'acc2', 'manage_memory'], ['tools', 'store', 'good', 'put']], d: ['+ 2 memories saved'], m: ['2', 'on demand', '!+1 call', '0'] },
    { tag: 'SOLUTION', n: 'Recall', h: 'Searching memories later',
      p: ['Next week, Priya asks for dinner ideas. The agent calls `search_memory("food preferences")` and gets "vegetarian".', 'With vector search enabled in the store, recall works by meaning, not exact keys.'],
      c: ['tip', 'You can also inject top memories into the system prompt automatically at the start of each turn.'],
      f: [['user', 'agent', 'good'], ['agent', 'tools', 'acc2', 'search_memory'], ['store', 'tools', 'good', 'vegetarian'], ['tools', 'agent', 'good']], m: ['2', '+yes', '+1 call', '0'] },
    { tag: 'SOLUTION', n: 'Background', h: 'Background: extract after the conversation',
      p: ['Saving memories mid-chat adds latency. A **memory manager** (`create_memory_store_manager`) can run after the conversation, or debounced, to extract, merge and update memories.', 'The user’s chat stays fast; memory quality improves offline.'],
      c: ['key', 'Hot path = immediate but slower replies. Background = fast replies, memories appear a bit later.'],
      add: ['bg'], o: { mem: { t: '• vegetarian\n• prefers Python\n• moved to Berlin (updated)' } }, f: [['agent', 'bg', 'dim', 'transcript'], ['bg', 'store', 'good', 'extract + update']], d: ['~ City updated, duplicates merged'], m: ['3', 'yes', '+0', '0'] },
    { tag: 'SOLUTION', n: 'Procedural', h: 'Procedural memory: improve the prompt',
      p: ['LangMem’s prompt optimizer can take conversations plus feedback ("too long", "great") and propose updated instructions, e.g. "Keep answers under 5 lines for Priya."', 'The agent’s behaviour improves over time without code changes.'],
      c: ['warn', 'Review prompt updates before applying them broadly. They change behaviour for everyone in that scope.'],
      o: { mem: { t: '• vegetarian · Python · Berlin\n• rule: answers ≤ 5 lines' } }, m: ['4', 'yes', '0', '+1 reviewed'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LangMem',
      table: [['Feature', 'API'], ['Storage', 'LangGraph BaseStore (namespaced)'], ['Agent saves', 'create_manage_memory_tool'], ['Agent recalls', 'create_search_memory_tool'], ['Background', 'create_memory_store_manager'], ['Prompt learning', 'create_prompt_optimizer']],
      c: ['tip', 'Start with background extraction plus automatic recall at turn start: fast and simple.'] },
  ],
  code: { title: 'LANGMEM', src: `from langgraph.prebuilt import create_react_agent
from langgraph.store.memory import InMemoryStore
from langmem import create_manage_memory_tool, create_search_memory_tool

store = InMemoryStore(index={"dims": 1536, "embed": "openai:text-embedding-3-small"})
ns = ("memories", "{user_id}")                     # filled from config at runtime
agent = create_react_agent("anthropic:claude-sonnet-5-5",
    tools=[create_manage_memory_tool(namespace=ns), create_search_memory_tool(namespace=ns)],
    store=store)
cfg = {"configurable": {"user_id": "priya"}}
agent.invoke({"messages": [("user", "I'm vegetarian and I code in Python")]}, cfg)
agent.invoke({"messages": [("user", "Suggest a dinner")]}, cfg)   # recalls: vegetarian` },
  quiz: [
    ['LangGraph checkpointer vs store?', ['Same thing', 'Checkpointer = thread state; store = cross-thread memory', 'Store = thread state'], 1, 'Store persists across conversations.'],
    ['Why run memory extraction in the background?', ['More accurate always', 'Keeps replies fast', 'Required by LangMem'], 1, 'It avoids extra calls on the hot path.'],
  ],
},

'langsmith': {
  min: 10,
  learn: ['Turn on tracing with two env vars', 'Read a trace: runs, inputs, outputs, tokens, latency', 'Build datasets from real traces', 'Run evaluations with evaluators', 'Monitor production and collect feedback'],
  met: ['Visibility', 'Dataset', 'Eval score', 'Feedback'],
  nodes: {
    app: { x: 140, y: 140, l: 'Your app', i: 'code', sub: 'LangChain / LangGraph / any', w: 200 },
    ls: { x: 480, y: 140, l: 'LangSmith', i: 'chart', w: 170 },
    trace: { k: 'text', x: 820, y: 140, w: 290, l: 'TRACE', t: 'rag_chain 1.8 s · 2,930 tok\n├ retriever 0.2 s (4 docs)\n├ prompt\n└ ChatAnthropic 1.5 s' },
    ds: { k: 'db', x: 480, y: 360, l: 'Dataset', i: 'db', sub: 'inputs + reference answers', w: 220, h: 76 },
    ev: { x: 820, y: 360, l: 'Experiment', i: 'check', sub: 'evaluators score runs', w: 210 },
  },
  steps: [
    { tag: 'SETUP', n: 'Black box', h: 'Debugging an LLM app blind',
      p: ['A user says the bot gave a wrong refund answer. Which chunks were retrieved? What prompt was sent? How long did each step take? What did it cost?', 'Print statements don’t scale.'],
      c: ['key', 'LangSmith records every step of every run as a **trace** you can inspect.'],
      show: ['app'], m: ['!none', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Tracing', h: 'Two env vars, full traces',
      p: ['Set `LANGSMITH_TRACING=true` and `LANGSMITH_API_KEY`. Every LangChain/LangGraph run is traced automatically; for other code, use the `@traceable` decorator or SDK wrappers.', 'Each trace is a tree of runs: chain → retriever → model, with inputs, outputs, tokens, cost and latency.'],
      c: ['tip', 'Add metadata and tags (user_id, prompt version, environment) so you can filter traces later.'],
      add: ['ls', 'trace'], f: [['app', 'ls', 'acc2', 'traces'], ['ls', 'trace', 'good']], d: ['+ Every run traced'], m: ['+full', '—', '—', '—'] },
    { tag: 'CASE', n: 'Debug', h: 'Case: find the bad answer in 30 seconds',
      p: ['Filter traces by the user and time, open the run, expand the retriever: the 4 chunks are about shipping, not refunds. It’s a retrieval failure.', 'Open the playground from the trace, tweak the prompt, re-run with the same inputs.'],
      c: ['tip', 'Traces turn "the bot is wrong sometimes" into "retriever returned X for input Y".'],
      o: { trace: { t: 'rag_chain ✗ wrong answer\n├ retriever: shipping §1, careers… ✗\n└ model: faithful to bad context', s: 'bad' } }, m: ['full', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Datasets', h: 'Turn traces into datasets',
      p: ['Add interesting runs, such as failures, edge cases and typical questions, to a **dataset** with reference answers. Or upload a CSV of curated examples.', 'This becomes your regression suite.'],
      c: ['key', 'The best eval datasets come from real traffic, especially real failures.'],
      add: ['ds'], o: { trace: { s: '' } }, f: [['app', 'ls', 'acc2'], ['ls', 'trace', 'good'], ['trace', 'ds', 'good', 'add to dataset']], d: ['+ 120 examples from traces'], m: ['full', '+120', '—', '—'] },
    { tag: 'SOLUTION', n: 'Evaluate', h: 'Run experiments with evaluators',
      p: ['`evaluate(target, data="refund-qa", evaluators=[correctness, faithfulness])` runs your app on every example and scores each output, using code checks or LLM-as-judge.', 'Compare experiments side by side: prompt v3 vs v4, chunk size 400 vs 800.'],
      c: ['tip', 'Run evals in CI on every change to prompts, models or retrieval settings.'],
      add: ['ev'], f: [['ds', 'ev', 'good', 'examples'], ['app', 'ev', 'acc2', 'target'], ['ev', 'ls', 'good', 'scores']], d: ['+ v4 vs v3: +6% correctness'], m: ['full', '120', '+0.86', '—'] },
    { tag: 'SOLUTION', n: 'Monitor', h: 'Monitor production, collect feedback',
      p: ['Dashboards track latency, cost, error rates and feedback over time. Attach user thumbs-up/down to traces with `create_feedback`.', '**Online evaluators** can score a sample of live traffic automatically.'],
      c: ['tip', 'Alert on spikes in latency, cost or negative feedback. They often signal a broken retriever or a provider issue.'],
      o: { trace: { t: 'p50 1.6 s · p95 4.2 s\ncost/day $18.40\n👍 91% · 👎 9%' } }, m: ['full', '120', '0.86', '+91% 👍'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LangSmith',
      table: [['Feature', 'Use'], ['Tracing', 'See every step, token, ms'], ['Playground', 'Re-run with edits'], ['Datasets', 'Curated test cases'], ['Experiments', 'Compare versions with evaluators'], ['Monitoring', 'Dashboards, alerts, feedback'], ['Prompt Hub', 'Versioned prompts']],
      c: ['tip', 'Turn tracing on from day one: it’s free insight and the raw material for your evals.'] },
  ],
  code: { title: 'LANGSMITH', src: `import os
os.environ["LANGSMITH_TRACING"] = "true"          # + LANGSMITH_API_KEY
from langsmith import Client, traceable

client = Client()

@traceable(name="answer_question")
def answer(question: str) -> str:
    return rag.invoke(question)

def correctness(outputs, reference_outputs) -> bool:      # simple code evaluator
    return reference_outputs["answer"].lower() in outputs["output"].lower()

client.evaluate(lambda x: {"output": answer(x["question"])},
                data="refund-qa", evaluators=[correctness], experiment_prefix="prompt-v4")` },
  quiz: [
    ['Fastest way to get traces from a LangGraph app?', ['Write a logger', 'Set LANGSMITH_TRACING and API key', 'Use print()'], 1, 'Tracing is automatic once enabled.'],
    ['Best source of eval examples?', ['Synthetic only', 'Real traces, especially failures', 'Random text'], 1, 'Real traffic reflects real users.'],
  ],
},
};
