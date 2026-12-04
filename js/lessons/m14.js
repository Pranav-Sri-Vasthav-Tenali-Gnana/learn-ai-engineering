// Module 14 (Lang 2) · Retrieval with LangChain. lc-rag lives here (it overrides the older copy in m07.js).
// Code reflects LangChain 1.x: legacy retrievers and chains import from langchain_classic.
export default {
'lc-rag': {
  min: 11,
  learn: ['Load documents and split them into chunks', 'Embed chunks into a vector store and get a retriever', 'Assemble a RAG chain with LCEL and return sources', 'Estimate ingestion cost with real numbers', 'Spot the defaults that bite, and know the upgrade path'],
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
      p: ['Every box from the RAG lessons has a LangChain class: loaders, splitters, embeddings, vector stores, retrievers, and an LCEL chain to tie them together.', 'Offline we build the index once; online we answer each question. We’ll wire them up one at a time.'],
      c: ['key', 'Offline: Loader → Splitter → Embeddings → VectorStore. Online: Retriever → Prompt → Model → Parser.'],
      show: ['load', 'split', 'emb', 'vs'], o: { load: { s: 'dim' }, split: { s: 'dim' }, emb: { s: 'dim' }, vs: { s: 'dim' } }, m: ['—', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Load', h: 'Document loaders',
      p: ['Loaders read sources into `Document(page_content, metadata)` objects: `PyPDFLoader`, `WebBaseLoader`, `DirectoryLoader`, Notion, Confluence, GitHub and hundreds more in `langchain-community` and partner packages.', 'Metadata (source, page) rides along all the way to the citation.'],
      c: ['tip', 'Use `lazy_load()` for big corpora to stream documents instead of loading everything into memory.'],
      show: ['load', 'split', 'emb', 'vs'], o: { load: { s: 'good' } }, m: ['120 PDFs', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Split', h: 'Text splitters',
      p: ['`RecursiveCharacterTextSplitter(chunk_size=1600, chunk_overlap=200)` (from `langchain-text-splitters`) splits on paragraphs, then sentences. `MarkdownHeaderTextSplitter` keeps headings as metadata.', '`split_documents()` copies each document’s metadata onto every chunk.'],
      c: ['tip', 'Chunk sizes are in characters by default; use `from_tiktoken_encoder` to size by tokens.'],
      o: { split: { s: 'good' } }, f: [['load', 'split', 'good', 'Documents']], m: ['120 PDFs', '4,800', '—', '—'] },
    { tag: 'SOLUTION', n: 'Embed & store', h: 'Embeddings + vector store',
      p: ['`Chroma.from_documents(chunks, OpenAIEmbeddings(), ids=ids)` embeds every chunk and stores vectors, text and metadata. Swap Chroma for PGVector, Qdrant or Pinecone with one line.', 'Use `add_documents` and `delete(ids=...)` to keep the index in sync with the source.'],
      c: ['tip', 'Pass stable ids (e.g. a hash of source + chunk index) so re-ingestion updates chunks instead of duplicating them.'],
      o: { emb: { s: 'good' }, vs: { s: 'good' } }, f: [['load', 'split', 'good'], ['split', 'emb', 'good', 'chunks'], ['emb', 'vs', 'good', 'vectors']], m: ['120 PDFs', '4,800', '—', '—'] },
    { tag: 'CASE', n: 'Ingestion, priced', h: 'What indexing 120 PDFs costs',
      p: ['120 policy PDFs, 2,400 pages. Split at ~400 tokens with overlap, they become 4,800 chunks, about 1.9 million tokens to embed.', 'At a small embedding model’s price of roughly $0.02 per million tokens, the whole index costs about **4 cents** and takes a minute or two in batches. Ingestion is cheap; what costs time is getting parsing and chunking right.'],
      c: ['key', 'Re-embedding everything is cheap at this size, so optimise for quality first. At 10 million documents the maths changes.'],
      table: [['Stage', 'Count', 'Time'], ['Load (PyPDF)', '2,400 pages', '~40 s'], ['Split (~400 tok)', '4,800 chunks', '~2 s'], ['Embed (batches of 100)', '~1.9M tokens ≈ $0.04', '~60 s'], ['Write to Chroma', '4,800 vectors × 1,536 dims', '~5 s']],
      o: { vs: { sub: '4,800 vectors' } }, f: [['load', 'split', 'good', '2,400 pages'], ['split', 'emb', 'good', '4,800 chunks'], ['emb', 'vs', 'good', '$0.04']], m: ['120 PDFs', '4,800', '—', '—'] },
    { tag: 'SOLUTION', n: 'Retriever', h: 'From store to retriever',
      p: ['`vs.as_retriever(search_type="mmr", search_kwargs={"k": 4, "filter": {...}})` returns a Runnable: question in, documents out.', 'MMR (maximal marginal relevance) diversifies results so you don’t get four near-identical chunks.'],
      c: ['key', 'Retrievers are Runnables, so they compose in LCEL and can be wrapped by re-rankers or multi-query retrievers (next lessons).'],
      add: ['ret', 'q'], f: [['emb', 'vs', 'dim'], ['q', 'ret', 'acc2'], ['vs', 'ret', 'good', 'top-4']], m: ['120 PDFs', '4,800', '4 (MMR)', '—'] },
    { tag: 'SOLUTION', n: 'Chain', h: 'Assemble the RAG chain',
      p: ['`{"context": retriever | format_docs, "question": RunnablePassthrough()} | prompt | model | StrOutputParser()`. The dict runs retrieval and passes the question through in parallel.', 'One `.invoke(question)` runs the whole online pipeline.'],
      c: ['tip', 'Number the chunks in the context ([1], [2]…) and ask the model to cite those numbers.'],
      add: ['chain', 'ans'], f: [['q', 'ret', 'acc2'], ['vs', 'ret', 'good'], ['ret', 'chain', 'good', 'context'], ['q', 'chain', 'acc2'], ['chain', 'ans', 'good']], o: { ans: { s: 'good' } }, m: ['120 PDFs', '4,800', '4', '+yes'] },
    { tag: 'SOLUTION', n: 'Sources', h: 'Return the sources with the answer',
      p: ['Users and auditors want to click through. Build the chain so it returns both: `RunnableParallel(docs=retriever, question=RunnablePassthrough()).assign(answer=answer_chain)` gives `{"docs", "question", "answer"}`.', 'Your UI shows the answer with links built from each document’s `source` and `page` metadata.'],
      c: ['tip', 'Returning the documents also makes evaluation easy: you can score retrieval and generation separately.'],
      o: { ans: { l: 'OUTPUT', t: 'answer: 30 days with a receipt [1]\ndocs: [policy.pdf p.3, returns.pdf p.1, …]' } },
      f: [['q', 'ret', 'acc2'], ['vs', 'ret', 'good'], ['ret', 'chain', 'good'], ['chain', 'ans', 'good', 'answer + docs']], d: ['+ Sources returned'], m: ['120 PDFs', '4,800', '4', 'yes + cited'] },
    { tag: 'PROBLEM', n: 'Defaults bite', h: 'The defaults that bite in production',
      p: ['`chunk_size=1000` means characters, not tokens. `as_retriever()` returns 4 results by default, whatever your questions need. A prompt without "say you don’t know if the context lacks the answer" invites confident guesses when retrieval misses.', 'None of these raise an error. They just make answers quietly worse.'],
      c: ['warn', 'Abstractions hide defaults. Set chunk size, k and the prompt explicitly, and evaluate them.'],
      o: { ret: { s: 'bad', sub: 'default k=4, wrong chunks' }, ans: { s: 'bad', l: 'GUESSED', t: 'Refunds within 14 days. (no source supports this)' } },
      f: [['q', 'ret', 'acc2'], ['vs', 'ret', 'bad', 'missed'], ['ret', 'chain', 'bad'], ['chain', 'ans', 'bad']], d: ['- Silent quality loss'], m: ['120 PDFs', '4,800', '!4 (default)', '!no'] },
    { tag: 'TRADE-OFF', n: 'Upgrade path', h: 'Upgrades are drop-in, and agents are next',
      p: ['Hybrid search, re-ranking and query rewriting each replace just the retriever box (next two lessons). For questions that need several searches, wrap the retriever as a **tool** and give it to `create_agent`: the model decides when and what to search.', 'For a small, stable corpus (one 30-page handbook), skip RAG: put the document in the prompt and cache it.'],
      c: ['key', 'Interview angle: describe the baseline chain in one breath, then name the first two upgrades you would measure.'],
      o: { ret: { s: 'good', l: 'Retriever', sub: 'hybrid + rerank', badge: null }, chain: { l: 'Agent', i: 'brain', sub: 'retriever as a tool' }, ans: { s: 'good', l: 'ANSWER', t: '30 days with a receipt; opened electronics get store credit. [1][2]' } },
      f: [['q', 'chain', 'acc2'], ['chain', 'ret', 'acc2', 'search tool'], ['vs', 'ret', 'good'], ['ret', 'chain', 'good'], ['chain', 'ans', 'good']], m: ['120 PDFs', '4,800', '4–8', '+yes'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: RAG in LangChain',
      table: [['Step', 'Class', 'Package'], ['Load', 'PyPDFLoader, WebBaseLoader…', 'langchain-community'], ['Split', 'RecursiveCharacterTextSplitter', 'langchain-text-splitters'], ['Embed', 'OpenAIEmbeddings…', 'langchain-openai'], ['Store', 'Chroma, PGVector, Qdrant…', 'langchain-chroma…'], ['Retrieve', 'vs.as_retriever()', '(store package)'], ['Generate', 'prompt | model | parser', 'langchain-core']],
      c: ['tip', 'Build the baseline in an hour, then spend your time on evals and retrieval quality.'],
      o: { chain: { l: 'RAG chain', i: 'layers', sub: 'prompt | model | parser' }, ret: { sub: 'as_retriever(k=4)' }, ans: { t: '30 days with a receipt. [policy.pdf p.3]' } },
      f: [['load', 'split', 'good'], ['split', 'emb', 'good'], ['emb', 'vs', 'good'], ['vs', 'ret', 'good'], ['q', 'ret', 'acc2'], ['ret', 'chain', 'good'], ['chain', 'ans', 'good']], m: ['120 PDFs', '4,800', '4', 'yes'] },
  ],
  code: { title: 'LANGCHAIN 1.x RAG CHAIN', src: `from langchain_community.document_loaders import PyPDFDirectoryLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings
from langchain_chroma import Chroma
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnableParallel, RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser
from langchain.chat_models import init_chat_model

docs = PyPDFDirectoryLoader("policies/").load()
chunks = RecursiveCharacterTextSplitter.from_tiktoken_encoder(
    chunk_size=400, chunk_overlap=60).split_documents(docs)
vs = Chroma.from_documents(chunks, OpenAIEmbeddings(model="text-embedding-3-small"))
retriever = vs.as_retriever(search_type="mmr", search_kwargs={"k": 4})

fmt = lambda ds: "\\n\\n".join(f"[{i+1}] ({d.metadata['source']} p.{d.metadata.get('page')}) "
                              f"{d.page_content}" for i, d in enumerate(ds))
prompt = ChatPromptTemplate.from_template(
    "Answer only from the context and cite [n]. If it is not there, say you don't know."
    "\\n\\n{context}\\n\\nQuestion: {question}")
answer = (lambda x: {"context": fmt(x["docs"]), "question": x["question"]}) | prompt \\
         | init_chat_model("anthropic:claude-sonnet-5-5") | StrOutputParser()
rag = RunnableParallel(docs=retriever, question=RunnablePassthrough()).assign(answer=answer)
out = rag.invoke("What is our refund window?")      # {"docs", "question", "answer"}` },
  quiz: [
    ['What does `vs.as_retriever()` return?', ['A list of vectors', 'A Runnable that maps a question to documents', 'A prompt'], 1, 'Retrievers are Runnables.'],
    ['Why pass stable ids when adding documents?', ['Speed', 'Re-ingestion updates instead of duplicating', 'Required by Chroma'], 1, 'Stable ids make re-ingestion an upsert.'],
    ['`RecursiveCharacterTextSplitter(chunk_size=1000)` measures size in…', ['Tokens', 'Characters', 'Sentences'], 1, 'Characters by default; use from_tiktoken_encoder for tokens.'],
  ],
},

'lc-loaders-splitters': {
  min: 11,
  learn: ['Load PDFs, web pages, Markdown and code into Documents', 'Pick a PDF loader by layout complexity, and strip web noise', 'Pick a splitter per content type', 'Size chunks by tokens, below the embedding limit', 'Keep metadata through splitting, and know when not to split'],
  met: ['Sources', 'Documents', 'Chunks', 'Metadata kept'],
  nodes: {
    srcs: { k: 'chips', x: 180, y: 110, w: 300, l: 'SOURCES', c: ['PyPDFLoader', 'WebBaseLoader', 'DirectoryLoader', 'GitLoader', 'NotionDBLoader'] },
    doc: { k: 'text', x: 560, y: 110, w: 300, l: 'Document', t: 'page_content: "Refunds are…"\nmetadata: {source: policy.pdf, page: 3}' },
    spl: { k: 'chips', x: 560, y: 320, w: 380, l: 'SPLITTERS', c: ['RecursiveCharacter', 'MarkdownHeader', 'Language (code)', 'Semantic', 'Token-based'] },
    out: { k: 'text', x: 880, y: 230, w: 220, l: 'CHUNKS', t: '4,800 chunks, metadata intact' },
    note: { k: 'text', x: 170, y: 330, w: 260, l: 'NOTE', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Document', h: 'Everything becomes a Document',
      p: ['Loaders turn sources into `Document(page_content, metadata)`. The metadata (source, page, URL, title) is what later powers filters and citations.', 'There are loaders for files, the web, databases, SaaS tools and code repositories.'],
      c: ['key', 'Get metadata right at load time; every later step inherits it.'],
      show: ['srcs', 'doc'], f: [['srcs', 'doc', 'good', 'load()']], m: ['5', '1,200', '—', 'yes'] },
    { tag: 'CONCEPT', n: 'PDF loaders', h: 'Not all PDF loaders are equal',
      p: ['`PyPDFLoader` and `PyMuPDFLoader` extract text fast, one Document per page: fine for simple text PDFs. Layout-aware loaders (Unstructured, Docling and similar) detect headings, columns and tables, and can OCR scans, at the cost of speed.', 'Choose per document type, not once for the whole corpus.'],
      c: ['tip', 'Run the fast loader on everything, then route documents with tables or scans to the layout-aware one.'],
      add: ['note'], o: { note: { t: 'simple text → PyPDF (fast)\ntables, columns, scans → layout-aware' } }, f: [['srcs', 'doc', 'good'], ['note', 'srcs', 'dim']], m: ['5', '1,200', '—', 'yes'] },
    { tag: 'SOLUTION', n: 'Lazy load', h: 'Stream big corpora with lazy_load()',
      p: ['`loader.lazy_load()` yields documents one at a time, so you can process 100,000 files without holding them all in memory.', 'Combine it with batched embedding and stable ids, and ingestion becomes a restartable pipeline.'],
      c: ['tip', 'Write a checkpoint (last file processed) every few thousand documents, so a crash doesn’t restart from zero.'],
      o: { note: { t: 'for doc in loader.lazy_load():\n    process(doc)   # one at a time' }, srcs: { hl: [2] } }, f: [['srcs', 'doc', 'good', 'lazy_load()'], ['note', 'doc', 'dim']], m: ['5', '100k', '—', 'yes'] },
    { tag: 'PROBLEM', n: 'Web noise', h: 'Web pages bring their menus along',
      p: ['`WebBaseLoader` on a help-centre article returns the navigation bar, cookie banner, footer links and "related articles" along with the content. A third of the text can be noise, and it gets embedded.', 'Pass a parser filter (e.g. only the `<article>` element), or split HTML by its headings with `HTMLHeaderTextSplitter`.'],
      c: ['warn', 'Noise in a chunk dilutes its embedding: the vector is partly "menu" and matches questions less strongly.'],
      o: { doc: { s: 'bad', t: 'Home | Pricing | Login … Refunds are… © 2026 · Cookies · Careers' }, note: { s: 'bad', t: '~35% of page text is navigation' }, srcs: { hl: [], bad: [1] } }, f: [['srcs', 'doc', 'bad', 'whole page']], d: ['- Boilerplate in content'], m: ['5', '1,200', '—', 'noisy'] },
    { tag: 'SOLUTION', n: 'Pick splitter', h: 'One splitter per content type',
      p: ['Prose → `RecursiveCharacterTextSplitter`. Markdown → `MarkdownHeaderTextSplitter`, then recursive. Code → `RecursiveCharacterTextSplitter.from_language(Language.PYTHON)` splits on classes and functions.', 'Transcripts with no structure → `SemanticChunker` (in `langchain-experimental`), which cuts where the topic shifts.'],
      c: ['key', 'Match the splitter to the structure of the content.'],
      add: ['spl', 'out'], o: { doc: { s: '', t: 'page_content: "Refunds are…"\nmetadata: {source: policy.pdf, page: 3}' }, srcs: { bad: [] }, note: { s: '', t: 'prose · markdown · code · transcripts' } },
      f: [['srcs', 'doc', 'good'], ['doc', 'spl', 'good', 'split_documents()'], ['spl', 'out', 'good']], m: ['5', '1,200', '4,800', 'yes'] },
    { tag: 'SOLUTION', n: 'Headers', h: 'Markdown headings become metadata',
      p: ['`MarkdownHeaderTextSplitter([("#", "h1"), ("##", "h2")])` cuts at headings and records them: a chunk from "Refunds > Electronics" carries `{"h1": "Refunds", "h2": "Electronics"}`.', 'Prepend that path to the chunk text before embedding, so "store credit only" is found by questions about electronics refunds.'],
      c: ['tip', 'A heading path costs a few tokens and often lifts retrieval noticeably for structured docs.'],
      o: { spl: { hl: [1] }, out: { t: '[Refunds > Electronics] Opened items get store credit only.' } }, f: [['doc', 'spl', 'good'], ['spl', 'out', 'good', 'h1/h2 kept']], m: ['5', '1,200', '5,100', '+headings'] },
    { tag: 'SOLUTION', n: 'Code', h: 'Split code on its own boundaries',
      p: ['A function cut in half is useless to retrieve. Language-aware splitting tries class and function boundaries first, then blank lines, so most chunks are whole functions.', 'Keep the file path and symbol name in metadata; questions about code usually name one or the other.'],
      c: ['tip', 'For large codebases, also index a short summary per file. Questions are often about "where is X handled", not about one line.'],
      o: { srcs: { hl: [3] }, spl: { hl: [2] }, out: { t: 'def refund(order): … (whole function)\nmetadata: {path: billing/refunds.py}' } }, f: [['srcs', 'doc', 'good'], ['doc', 'spl', 'good'], ['spl', 'out', 'good', 'per function']], m: ['5', '1,200', '5,100', 'path + symbol'] },
    { tag: 'SOLUTION', n: 'Token sizing', h: 'Size by tokens, not characters',
      p: ['`RecursiveCharacterTextSplitter.from_tiktoken_encoder(chunk_size=400, chunk_overlap=60)` measures chunks in tokens, the unit models and embedding limits use.', 'Characters per token vary a lot: about 4 for English prose, fewer for code and many other languages, so a character-sized chunk can be twice the tokens you expected.'],
      c: ['warn', 'Chunks longer than the embedding model’s input limit can be truncated or rejected. Size safely below it.'],
      o: { spl: { hl: [4] }, out: { t: '400 tokens each (≈1,600 chars of English)' } }, m: ['5', '1,200', '4,800', 'yes'] },
    { tag: 'CASE', n: 'Two settings', h: 'One handbook, two settings, measured',
      p: ['A 300-page mixed handbook (English and Hindi sections, some code samples) is split two ways and tested on 150 real questions.', 'Character sizing produced chunks from 250 to 900 tokens; the Hindi ones were oversized and some code chunks split mid-function. Token sizing plus headings fixed both.'],
      c: ['key', 'Measure recall on your own questions before and after any splitting change.'],
      table: [['Setting', 'Chunks', 'Token range', 'Recall@4'], ['chunk_size=1000 chars', '1,340', '250–900', '71%'], ['400 tokens + overlap 60', '1,520', '340–400', '79%'], ['…+ heading path prepended', '1,520', '350–420', '86%']],
      o: { out: { s: 'good', t: 'recall@4: 71% → 86%' }, note: { s: 'good', t: 'tokens + headings beat characters' } }, m: ['1', '300 pages', '1,520', '+headings'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to split',
      p: ['Some content is already in natural chunks: an FAQ entry, a product record, a support ticket, a short email. Make **one Document per item** and don’t split it at all.', 'Avoid semantic chunking as a default: it embeds every sentence at indexing time. Use it where there is no structure to split on. Interview angle: say what the unit of meaning is in your data, then pick the splitter.'],
      c: ['tip', 'Inspect 20 random chunks with your own eyes before embedding anything.'],
      table: [['Content', 'Unit'], ['FAQ', 'One Q&A per Document'], ['Product catalogue', 'One product per Document'], ['Long policy', 'Section → recursive split'], ['Transcript', 'Semantic or time windows']],
      o: { spl: { hl: [] }, note: { s: '', t: 'FAQ: 1 entry = 1 Document, no splitter' }, out: { s: '', t: '420 FAQ entries → 420 Documents' } }, f: [['srcs', 'doc', 'good', 'one per item'], ['doc', 'out', 'good', 'no split']], m: ['1', '420', '420', 'yes'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: loaders & splitters',
      table: [['Content', 'Loader', 'Splitter'], ['Simple PDF', 'PyPDF / PyMuPDF', 'Recursive (tokens)'], ['Tables, scans', 'Layout-aware loader', 'Recursive + tables kept'], ['Markdown', 'TextLoader', 'MarkdownHeader → Recursive'], ['Web', 'WebBaseLoader (filtered)', 'HTMLHeader / Recursive'], ['Code', 'GitLoader', 'from_language()'], ['FAQ, records', 'Any', 'None: one per item']],
      c: ['tip', 'Good metadata + the right unit of meaning beats any clever chunking trick.'],
      o: { out: { s: 'good', t: '4,800 chunks, metadata intact' }, note: { s: 'good', t: 'tokens · headings · metadata' } },
      f: [['srcs', 'doc', 'good'], ['doc', 'spl', 'good'], ['spl', 'out', 'good']], m: ['5', '1,200', '4,800', 'yes'] },
  ],
  code: { title: 'LANGCHAIN 1.x', src: `from langchain_community.document_loaders import DirectoryLoader, PyPDFLoader
from langchain_text_splitters import (RecursiveCharacterTextSplitter,
                                      MarkdownHeaderTextSplitter, Language)

loader = DirectoryLoader("docs/", glob="**/*.pdf", loader_cls=PyPDFLoader)
prose = RecursiveCharacterTextSplitter.from_tiktoken_encoder(chunk_size=400, chunk_overlap=60)
chunks = [c for doc in loader.lazy_load() for c in prose.split_documents([doc])]

by_heading = MarkdownHeaderTextSplitter([("#", "h1"), ("##", "h2")]).split_text(markdown)
for c in by_heading:                                  # carry the heading path into the text
    c.page_content = f"[{c.metadata.get('h1', '')} > {c.metadata.get('h2', '')}] {c.page_content}"

code = RecursiveCharacterTextSplitter.from_language(Language.PYTHON, chunk_size=1200,
                                                    chunk_overlap=0)` },
  quiz: [
    ['Why lazy_load()?', ['Better chunks', 'Process huge corpora without loading all into memory', 'Adds metadata'], 1, 'It streams documents one at a time.'],
    ['Best splitter for Python source?', ['SemanticChunker', 'Recursive splitter from_language(PYTHON)', 'Fixed 50 characters'], 1, 'It splits on classes and functions first.'],
    ['An FAQ has 420 short Q&A entries. How should you chunk it?', ['500-token recursive chunks', 'One Document per entry, no splitting', 'Semantic chunking'], 1, 'Each entry is already the natural unit of meaning.'],
  ],
},

'lc-retrievers': {
  min: 11,
  learn: ['Use MMR for diverse results and metadata filters for scope', 'Turn natural-language constraints into filters with self-query', 'Fuse BM25 and vectors with EnsembleRetriever', 'Expand queries and re-rank with compression', 'Measure each layer’s gain against its latency'],
  met: ['Retriever', 'Recall@5', 'Diversity', 'Latency'],
  nodes: {
    q: { k: 'text', x: 160, y: 240, w: 240, l: 'QUERY', t: 'refund rules for opened electronics in 2026' },
    r: { x: 470, y: 240, l: 'as_retriever()', i: 'search', sub: 'similarity, k=4', w: 220 },
    res: { k: 'chips', x: 820, y: 240, w: 320, l: 'RESULTS', c: ['refunds §1 (copy A)', 'refunds §1 (copy B)', 'refunds §1 (copy C)', 'refunds §2'] },
    filt: { k: 'text', x: 470, y: 420, w: 320, l: 'FILTER', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Basic', h: 'The basic vector retriever',
      p: ['`vectorstore.as_retriever(search_kwargs={"k": 4})` returns the 4 most similar chunks.', 'Near-duplicate chunks (the same policy saved in three folders) can fill all four slots.'],
      c: ['key', 'Retrievers share one interface: `.invoke(query) → list[Document]`, so they’re easy to swap and stack.'],
      show: ['q', 'r', 'res'], o: { res: { bad: [1, 2] } }, f: [['q', 'r', 'acc2'], ['r', 'res', 'good']], m: ['similarity', '70%', '!low', '30 ms'] },
    { tag: 'CONCEPT', n: 'Where they live', h: 'Where retrievers live in 1.x',
      p: ['Vector-store retrievers come from the store’s package (`langchain-chroma`, `langchain-postgres`…). `BM25Retriever` is in `langchain-community`. The composite ones (`EnsembleRetriever`, `MultiQueryRetriever`, `ContextualCompressionRetriever`, `SelfQueryRetriever`) moved to **`langchain-classic`** in LangChain 1.0.', 'To write your own, subclass `BaseRetriever` and implement one method that returns Documents.'],
      c: ['tip', 'They still work the same way; only the import path changed.'],
      add: ['filt'], o: { filt: { t: 'from langchain_classic.retrievers import\n    EnsembleRetriever, MultiQueryRetriever' } }, f: [['q', 'r', 'acc2'], ['r', 'res', 'good'], ['filt', 'r', 'dim', 'imports']] },
    { tag: 'SOLUTION', n: 'MMR', h: 'MMR: relevant *and* diverse',
      p: ['`search_type="mmr", search_kwargs={"k": 4, "fetch_k": 20, "lambda_mult": 0.5}` fetches 20 candidates, then picks 4 that are relevant but not redundant.', 'You get more distinct evidence per token of context.'],
      c: ['tip', '`lambda_mult` near 1 = pure relevance; near 0 = maximum diversity.'],
      o: { r: { sub: 'mmr, fetch 20 → 4' }, res: { c: ['refunds §1', 'electronics exception', 'returns §3', '2026 changes'], bad: [], hl: [1] }, filt: { t: 'fetch_k=20 · k=4 · lambda_mult=0.5' } }, f: [['q', 'r', 'acc2'], ['r', 'res', 'good', 'diverse']], m: ['MMR', '78%', '+high', '35 ms'] },
    { tag: 'SOLUTION', n: 'Filters', h: 'Metadata filters narrow the search',
      p: ['Pass a filter with the search: `search_kwargs={"k": 4, "filter": {"department": "retail"}}`. The store searches only matching chunks.', 'Filters also enforce **access**: add `tenant_id` or allowed groups from the logged-in session to every query.'],
      c: ['warn', 'Security filters come from your auth layer, set in code. Never from the model or the user’s text.'],
      o: { filt: { s: 'acc2', t: 'filter: {department: "retail",\n         tenant_id: session.tenant}' }, r: { sub: 'mmr + filter' } }, f: [['q', 'r', 'acc2'], ['filt', 'r', 'acc2', 'scope'], ['r', 'res', 'good']], m: ['MMR + filter', '80%', 'high', '35 ms'] },
    { tag: 'SOLUTION', n: 'Self-query', h: 'Self-query: filters from the question',
      p: ['`SelfQueryRetriever` uses a model to split "refund rules for opened electronics in 2026" into a semantic query ("refund rules opened electronics") plus a metadata filter `year == 2026`.', 'You describe the metadata fields; it writes the filter. It costs one extra model call per query.'],
      c: ['warn', 'Let self-query set **topical** filters only. Tenant and permission filters are added separately by your code.'],
      o: { r: { l: 'SelfQueryRetriever', sub: 'query + filter(year=2026)' }, filt: { s: '', t: 'model wrote: year == 2026\ncode added: tenant_id == T-14' } }, f: [['q', 'r', 'acc2', 'LLM parses'], ['filt', 'r', 'acc2'], ['r', 'res', 'good']], m: ['self-query', '84%', 'high', '0.6 s'] },
    { tag: 'SOLUTION', n: 'Ensemble', h: 'EnsembleRetriever: hybrid search',
      p: ['`EnsembleRetriever(retrievers=[bm25, dense], weights=[0.4, 0.6])` merges keyword and vector results with weighted reciprocal rank fusion.', 'BM25 catches exact terms like a SKU or "§4.2"; vectors catch meaning. Together they miss less.'],
      c: ['tip', 'Many vector databases offer native hybrid search; prefer it when available, since it avoids keeping a separate BM25 index in memory.'],
      o: { r: { l: 'EnsembleRetriever', sub: 'BM25 + dense (RRF)' }, filt: { t: 'BM25 top-15 ⊕ dense top-15 → fused' }, res: { c: ['electronics exception', 'refunds §1', 'SKU-EL-204 terms', '2026 changes'], hl: [0, 2] } }, f: [['q', 'r', 'acc2'], ['r', 'res', 'good', 'fused']], m: ['ensemble', '88%', 'high', '45 ms'] },
    { tag: 'SOLUTION', n: 'Multi-query', h: 'MultiQueryRetriever: ask several ways',
      p: ['Users and documents use different words ("give back", "return", "refund"). `MultiQueryRetriever` asks a model for 3–5 paraphrases, runs each, and takes the union.', 'It raises recall on vague questions, at the cost of one model call and several searches.'],
      c: ['tip', 'Use a small model for the paraphrases; they don’t need to be brilliant, just different.'],
      o: { r: { l: 'MultiQueryRetriever', sub: '4 paraphrases → union' }, filt: { t: 'refund opened electronics · return policy\nused gadgets · store credit electronics' } }, f: [['q', 'r', 'acc2', '×4'], ['r', 'res', 'good', 'union']], m: ['multi-query', '90%', 'high', '0.7 s'] },
    { tag: 'SOLUTION', n: 'Re-rank', h: 'Compression and re-ranking',
      p: ['`ContextualCompressionRetriever` wraps any retriever with a compressor: a **cross-encoder re-ranker** (e.g. Cohere Rerank, or a local BGE re-ranker) re-scores the top 30 and keeps the best 4. Extractors can instead trim each chunk to its relevant sentences.', 'Stack them: hybrid → re-rank is the most common production combination.'],
      c: ['key', 'Retrieve wide, then rank precisely. Re-rankers read the query and chunk together, so they judge relevance better than vector similarity.'],
      o: { r: { l: 'Compression(Ensemble)', sub: 'top-30 → rerank → 4' }, res: { c: ['electronics exception', 'refunds §1', 'returns §3', '2026 changes'], hl: [0, 1] }, filt: { t: 'cross-encoder scores: 0.94 · 0.88 · 0.71 · 0.66' } }, f: [['q', 'r', 'acc2'], ['r', 'res', 'good', 'reranked']], m: ['stacked', '+93%', 'high', '220 ms'] },
    { tag: 'CASE', n: 'Measured', h: 'Each layer, measured on 200 questions',
      p: ['A team tested each retriever on 200 real support questions with known answer chunks. Recall climbed with every layer, and so did latency.', 'They shipped hybrid + re-rank (93% in 220 ms) and kept multi-query only for questions the first pass answered with low confidence.'],
      c: ['key', 'Every layer must earn its milliseconds on your eval set. Some don’t.'],
      table: [['Retriever', 'Recall@5', 'p50 latency', 'Extra cost'], ['Similarity', '70%', '30 ms', '—'], ['MMR', '78%', '35 ms', '—'], ['Ensemble (BM25 + dense)', '88%', '45 ms', 'BM25 index'], ['+ re-rank top 30', '93%', '220 ms', 're-ranker call'], ['+ multi-query', '94%', '900 ms', '+1 LLM call']],
      o: { filt: { s: 'good', t: 'shipped: ensemble + rerank\n93% recall in 220 ms' } }, f: [['q', 'r', 'acc2'], ['r', 'res', 'good'], ['filt', 'r', 'good', 'chosen']], m: ['ensemble + rerank', '93%', 'high', '220 ms'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to stack retrievers',
      p: ['Don’t add layers your evals don’t justify: each adds latency, cost and a component to maintain. If your vector database has native hybrid search and filtering, use those instead of client-side ensembles.', 'And never let a model-written filter (self-query) be the only thing standing between a user and another tenant’s data. Interview angle: name the failure you saw in evals, then the layer that fixes it.'],
      c: ['tip', 'Start with hybrid + re-ranking; add others when evals show the need.'],
      table: [['Symptom in evals', 'Layer'], ['Duplicates in top-k', 'MMR / dedupe'], ['Misses exact codes, names', 'Hybrid (BM25)'], ['Right chunk at rank 15', 'Re-ranker'], ['Vague questions miss', 'Multi-query'], ['Constraints like "2026"', 'Filters / self-query']],
      o: { r: { l: 'Retriever', sub: 'only layers that earn it' }, filt: { s: '', t: 'symptom → layer, not layers → hope' } }, f: [['q', 'r', 'acc2'], ['r', 'res', 'good']], m: ['measured', '93%', 'high', '220 ms'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LangChain retrievers',
      table: [['Retriever', 'Fixes', 'Package (1.x)'], ['as_retriever(mmr)', 'Duplicate results', 'store package'], ['filter=…', 'Scope, access', 'store package'], ['SelfQuery', 'Constraints in plain language', 'langchain-classic'], ['Ensemble', 'Exact terms + meaning', 'langchain-classic'], ['MultiQuery', 'Vocabulary mismatch', 'langchain-classic'], ['ContextualCompression', 'Imprecise ranking', 'langchain-classic']],
      c: ['tip', 'Retrieve wide, rank precisely, filter by permission in code.'],
      o: { r: { l: 'Compression(Ensemble)', sub: 'top-30 → rerank → 4', s: 'good' }, filt: { s: 'good', t: 'tenant filter from session · rerank top-30' } }, f: [['q', 'r', 'acc2'], ['filt', 'r', 'good'], ['r', 'res', 'good']], m: ['stacked', '93%', 'high', '220 ms'] },
  ],
  code: { title: 'LANGCHAIN 1.x (langchain-classic retrievers)', src: `from langchain_classic.retrievers import EnsembleRetriever, ContextualCompressionRetriever
from langchain_community.retrievers import BM25Retriever
from langchain_cohere import CohereRerank

dense = vs.as_retriever(search_type="mmr",
                        search_kwargs={"k": 15, "fetch_k": 40,
                                       "filter": {"tenant_id": session.tenant_id}})
bm25 = BM25Retriever.from_documents(tenant_chunks, k=15)     # build per tenant
hybrid = EnsembleRetriever(retrievers=[bm25, dense], weights=[0.4, 0.6])
retriever = ContextualCompressionRetriever(base_retriever=hybrid,
                                           base_compressor=CohereRerank(top_n=4))
docs = retriever.invoke("refund rules for opened electronics")` },
  quiz: [
    ['MMR mainly improves…', ['Speed', 'Diversity of results', 'Embedding quality'], 1, 'It reduces redundant chunks.'],
    ['Which retriever turns "in 2026" into a metadata filter?', ['Ensemble', 'SelfQuery', 'BM25'], 1, 'Self-query writes structured filters with a model.'],
    ['Where must a tenant_id filter come from?', ['Self-query', 'The user’s question', 'Your session / auth code'], 2, 'Access filters are set by code, never by model output.'],
  ],
},

'lc-conversational-rag': {
  min: 11,
  learn: ['See why follow-up questions break naive RAG', 'Rewrite follow-ups into standalone queries', 'Keep and trim chat history per session', 'Measure the gain of rewriting with real numbers', 'Move to an agent with a retriever tool and a checkpointer'],
  met: ['Turn', 'Standalone query', 'Correct', 'History tokens'],
  nodes: {
    hist: { k: 'chips', x: 200, y: 90, w: 340, l: 'CHAT HISTORY', c: ['user: What’s the refund window?', 'ai: 30 days with receipt [1]'] },
    q: { k: 'text', x: 200, y: 260, w: 340, l: 'NEW MESSAGE', t: 'and for electronics?' },
    rw: { x: 520, y: 180, l: 'History-aware retriever', i: 'sparkle', sub: 'rewrite → search', w: 230 },
    ans: { k: 'text', x: 850, y: 180, w: 260, l: 'ANSWER', t: 'Electronics: 30 days, but opened items get store credit [2].' },
    store: { k: 'db', x: 520, y: 400, l: 'Message store', i: 'db', sub: 'per session_id', w: 200, h: 70 },
    rq: { k: 'text', x: 850, y: 400, w: 260, l: 'SEARCH QUERY', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Follow-ups', h: 'Turn 2: "and for electronics?"',
      p: ['Searching for "and for electronics?" alone returns electronics marketing pages, not refund rules. The meaning depends on turn 1.', 'Chat RAG must take the history into account *before* retrieval.'],
      c: ['key', 'Retrieval needs a standalone version of the question.'],
      show: ['hist', 'q', 'rq'], o: { rq: { s: 'bad', t: '"and for electronics?" → TV deals page' } }, f: [['q', 'rq', 'bad', 'searched as-is']], m: ['2', '!no', '!no', '—'] },
    { tag: 'PROBLEM', n: 'Naive fixes', h: 'Two naive fixes that fail',
      p: ['**Search with the whole history** pasted in: the query vector is dominated by earlier topics, so turn 5 keeps retrieving turn 1’s documents. **Give history only to the answer step**: the model understands the question but is handed the wrong documents.', 'Both look fine in a two-turn demo and fall apart in real conversations.'],
      c: ['warn', 'The retriever and the answerer both need the conversation, in different forms: a rewritten query for one, the history for the other.'],
      o: { rq: { s: 'bad', t: 'whole history as query → turn 1 docs again' } }, f: [['hist', 'rq', 'bad', 'all of it'], ['q', 'rq', 'bad']], d: ['- Retrieval stuck on old topics'], m: ['5', '!no', '!no', '1.5k'] },
    { tag: 'SOLUTION', n: 'Rewrite', h: 'Rewrite the follow-up, then search',
      p: ['A small model reads the history and the new message and writes a standalone query: "refund rules for electronics". The retriever runs on that. On the first turn (no history) the question passes straight through.', 'In LangChain this is `create_history_aware_retriever` (in `langchain-classic` since 1.0), or a two-line LCEL chain of your own.'],
      c: ['tip', 'Use a small, fast model for the rewrite step, and log the rewritten query: it is the first thing to check when an answer is wrong.'],
      add: ['rw', 'ans'], o: { ans: { s: 'good' }, rq: { s: 'good', t: 'refund rules for electronics' } }, f: [['hist', 'rw', 'good'], ['q', 'rw', 'acc2'], ['rw', 'rq', 'good', 'standalone'], ['rw', 'ans', 'good']], d: ['+ Rewritten: "refund rules for electronics"'], m: ['2', '+yes', '+yes', '300'] },
    { tag: 'SOLUTION', n: 'Answer chain', h: 'Answer with history and sources',
      p: ['The answer prompt gets the retrieved chunks **and** the chat history, so answers stay consistent with earlier turns ("as I said, keep the receipt").', '`create_retrieval_chain` returns `{"answer", "context"}`: the reply plus the source documents for the UI.'],
      c: ['tip', 'Keep the citations from earlier turns in the history, so the model doesn’t contradict its own sources.'],
      o: { ans: { t: 'Electronics: 30 days, but opened items get store credit only [2]. Keep the receipt, as before [1].' } }, f: [['hist', 'rw', 'good'], ['q', 'rw', 'acc2'], ['rw', 'ans', 'good', 'docs'], ['hist', 'ans', 'dim', 'history']], m: ['2', 'yes', 'yes', '300'] },
    { tag: 'SOLUTION', n: 'Session history', h: 'Persist and trim history per session',
      p: ['Store messages per session (Redis, Postgres, or a LangGraph checkpointer keyed by `thread_id`) and load them each turn.', 'Trim to the last N turns or summarise older ones; the rewrite step rarely needs more than the last 4–6 messages.'],
      c: ['warn', 'Unbounded history grows token cost every turn. Trim or summarise.'],
      add: ['store'], f: [['store', 'hist', 'good', 'load'], ['hist', 'rw', 'good'], ['q', 'rw', 'acc2'], ['rw', 'ans', 'good'], ['ans', 'store', 'dim', 'save']], m: ['8', 'yes', 'yes', '+1.2k (trimmed)'] },
    { tag: 'CASE', n: 'Measured', h: 'Eight turns, with and without rewriting',
      p: ['A team replayed 50 real support conversations (8 turns on average) through two versions of their bot and checked whether each turn retrieved the right policy chunk.', 'Rewriting cost one small-model call per turn (~150 tokens, ~0.3 s) and nearly doubled retrieval hits on follow-up turns. First turns were unaffected.'],
      c: ['key', 'Most of the gain is on short follow-ups: "and electronics?", "what about Pune?", "is that per day?".'],
      table: [['Turn type', 'No rewrite', 'With rewrite'], ['First turn', '88%', '88%'], ['Follow-up turns', '46%', '85%'], ['All turns', '52%', '85%'], ['Added latency / turn', '—', '~0.3 s']],
      o: { rq: { s: 'good', t: 'follow-ups: 46% → 85% right chunk' } }, f: [['hist', 'rw', 'good'], ['q', 'rw', 'acc2'], ['rw', 'rq', 'good', '+0.3 s'], ['rw', 'ans', 'good']], m: ['8', 'yes', '+85%', '1.2k'] },
    { tag: 'PROBLEM', n: 'Topic switch', h: 'When rewriting goes wrong',
      p: ['Turn 6: "OK, different question: how long does shipping take?" A careless rewrite drags the old topic in: "shipping time for refunded electronics". Retrieval now misses the general shipping policy.', 'Tell the rewriter explicitly to keep a new topic as-is, and test topic switches in your evals.'],
      c: ['warn', 'Rewriting fixes follow-ups and can break topic changes. Evaluate both.'],
      o: { q: { t: 'OK, different question: how long does shipping take?' }, rq: { s: 'bad', t: 'shipping time for refunded electronics' }, ans: { s: 'bad', t: 'Refunded electronics ship back within 5 days.' } }, f: [['hist', 'rw', 'bad', 'old topic'], ['q', 'rw', 'acc2'], ['rw', 'rq', 'bad'], ['rw', 'ans', 'bad']], d: ['- Old topic leaked into the query'], m: ['6', '!wrong', '!no', '1.2k'] },
    { tag: 'BRIDGE', n: 'To agents', h: 'The 1.x pattern: an agent with a retriever tool',
      p: ['Wrap the retriever as a tool and give it to `create_agent` with a checkpointer. The model writes its own standalone search queries, decides when a search is needed at all ("thanks!" needs none), can search twice for comparisons, and the checkpointer keeps the thread.', 'This is the common pattern for production chatbots today; the chain version stays useful when you need a fixed, predictable flow.'],
      c: ['key', 'Chains for fixed flows; an agent (or LangGraph) when the bot must decide whether and what to search.'],
      o: { rw: { l: 'Agent', i: 'brain', sub: 'search tool + checkpointer' }, store: { l: 'Checkpointer', sub: 'thread_id: session-42' }, q: { t: 'and for electronics?' }, rq: { s: 'good', t: 'search_policies("electronics refund rules")' }, ans: { s: 'good', t: 'Electronics: 30 days, but opened items get store credit only [2].' } },
      f: [['store', 'rw', 'good', 'thread'], ['q', 'rw', 'acc2'], ['rw', 'rq', 'acc2', 'tool call'], ['rw', 'ans', 'good']], m: ['2', 'yes', 'yes', '1.2k'] },
    { tag: 'CONCEPT', n: 'Evaluate', h: 'Evaluate conversations, not single questions',
      p: ['A single-question test set never exercises follow-ups, pronouns or topic switches. Build multi-turn test conversations, replay them turn by turn, and score retrieval and answers **per turn**.', 'Include the hard shapes on purpose: ellipsis ("and Delhi?"), corrections ("no, I meant last year"), topic switches and greetings.'],
      c: ['tip', 'Ten well-chosen multi-turn conversations catch more conversational bugs than a thousand single questions.'],
      o: { rq: { s: '', l: 'EVAL SET', t: '40 conversations · 6 shapes · scored per turn' }, rw: { s: '' } }, f: [['store', 'hist', 'good', 'replay'], ['hist', 'rw', 'good'], ['rw', 'rq', 'acc2', 'score each turn']], m: ['per turn', 'scored', 'scored', '—'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When you don’t need conversational RAG',
      p: ['A search box where each query stands alone needs none of this machinery. For short threads, simply including the last two messages in a rewrite-free prompt may be enough.', 'Interview angle: explain the two naive failures, the rewrite step, history trimming, and how you would test topic switches.'],
      c: ['tip', 'Add rewriting when your logs show follow-up questions; measure it like any other component.'],
      table: [['Product', 'Approach'], ['Single-shot search box', 'Plain RAG'], ['Short Q&A threads', 'Last 2 turns + rewrite'], ['Long support chats', 'Rewrite + trimmed history + checkpointer'], ['Bot must decide when to search', 'Agent with retriever tool']],
      show: ['q', 'rw', 'ans'], o: { rw: { l: 'Plain RAG', i: 'search', sub: 'no history needed' }, q: { t: 'refund window for electronics?' }, ans: { s: 'good', t: 'Electronics: 30 days; opened items get store credit [2].' } }, f: [['q', 'rw', 'acc2'], ['rw', 'ans', 'good']], m: ['1', 'n/a', 'yes', '0'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: conversational RAG',
      table: [['Piece', 'How'], ['Rewrite follow-ups', 'create_history_aware_retriever (classic) or own LCEL'], ['Answer + sources', 'History + docs in the prompt; return docs'], ['History', 'Store or checkpointer, trimmed'], ['Agentic version', 'create_agent + retriever tool + checkpointer'], ['Testing', 'Multi-turn conversations, scored per turn']],
      c: ['tip', 'Test multi-turn conversations in your evals, not just single questions.'],
      show: ['hist', 'q', 'rw', 'ans', 'store', 'rq'], o: { rw: { l: 'History-aware retriever', i: 'sparkle', sub: 'rewrite → search', s: 'good' }, store: { l: 'Message store', sub: 'per session_id' }, q: { t: 'and for electronics?' }, rq: { s: 'good', t: 'refund rules for electronics' } },
      f: [['store', 'hist', 'good'], ['hist', 'rw', 'good'], ['q', 'rw', 'acc2'], ['rw', 'rq', 'good'], ['rw', 'ans', 'good']], m: ['8', 'yes', 'yes', '1.2k'] },
  ],
  code: { title: 'LANGCHAIN 1.x · AGENT WITH A RETRIEVER TOOL', src: `from langchain.agents import create_agent
from langchain.tools import tool
from langgraph.checkpoint.memory import InMemorySaver      # Postgres saver in production

@tool
def search_policies(query: str) -> str:
    """Search company policies. Write a standalone query that includes the
    topic from earlier turns, e.g. 'refund rules for electronics'."""
    docs = retriever.invoke(query)
    return "\\n\\n".join(f"[{d.metadata['source']}] {d.page_content}" for d in docs)

agent = create_agent("anthropic:claude-sonnet-5-5", tools=[search_policies],
                     system_prompt="Answer only from search results and cite sources.",
                     checkpointer=InMemorySaver())
cfg = {"configurable": {"thread_id": "session-42"}}
agent.invoke({"messages": [{"role": "user", "content": "What's the refund window?"}]}, cfg)
agent.invoke({"messages": [{"role": "user", "content": "and for electronics?"}]}, cfg)` },
  quiz: [
    ['Why rewrite follow-up questions?', ['Shorter prompts', 'Retrieval needs a standalone query', 'Required by Chroma'], 1, 'Pronouns and ellipsis break search.'],
    ['Searching with the entire chat history as the query tends to…', ['Work best', 'Keep retrieving earlier topics', 'Lower cost'], 1, 'The query vector is dominated by old turns.'],
    ['Modern way to keep chat state for an agentic RAG bot?', ['A global variable', 'A checkpointer keyed by thread_id', 'Embedding the history'], 1, 'Checkpointers persist each thread.'],
  ],
},
};
