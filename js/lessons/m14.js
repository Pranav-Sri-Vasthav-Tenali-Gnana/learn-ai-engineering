// Module 14 (Lang 2) · Retrieval with LangChain
export default {
'lc-loaders-splitters': {
  min: 8,
  learn: ['Load PDFs, web pages, Markdown and code into Documents', 'Lazy-load big corpora', 'Pick a splitter per content type', 'Size chunks by tokens', 'Keep metadata through splitting'],
  met: ['Sources', 'Documents', 'Chunks', 'Metadata kept'],
  nodes: {
    srcs: { k: 'chips', x: 180, y: 110, w: 300, l: 'SOURCES', c: ['PyPDFLoader', 'WebBaseLoader', 'DirectoryLoader', 'GitLoader', 'NotionDBLoader'] },
    doc: { k: 'text', x: 560, y: 110, w: 300, l: 'Document', t: 'page_content: "Refunds are…"\nmetadata: {source: policy.pdf, page: 3}' },
    spl: { k: 'chips', x: 560, y: 320, w: 380, l: 'SPLITTERS', c: ['RecursiveCharacter', 'MarkdownHeader', 'Language (code)', 'Semantic', 'Token-based'] },
    out: { k: 'text', x: 880, y: 230, w: 220, l: 'CHUNKS', t: '4,800 chunks, metadata intact' },
  },
  steps: [
    { tag: 'SETUP', n: 'Document', h: 'Everything becomes a Document',
      p: ['Loaders turn sources into `Document(page_content, metadata)`. The metadata (source, page, URL, title) is what later powers filters and citations.', 'There are loaders for files, web, databases, SaaS tools and code repos.'],
      c: ['key', 'Get metadata right at load time; every later step inherits it.'],
      show: ['srcs', 'doc'], f: [['srcs', 'doc', 'good', 'load()']], m: ['5', '1,200', '—', 'yes'] },
    { tag: 'SOLUTION', n: 'Lazy load', h: 'Stream big corpora with lazy_load()',
      p: ['`loader.lazy_load()` yields documents one at a time, so you can process 100k files without holding them all in memory.', 'Combine with batching when embedding.'],
      c: ['tip', 'For PDFs with complex layouts, swap in an Unstructured or Docling based loader.'] },
    { tag: 'SOLUTION', n: 'Pick splitter', h: 'One splitter per content type',
      p: ['Prose → `RecursiveCharacterTextSplitter`. Markdown docs → `MarkdownHeaderTextSplitter` (headings to metadata), then recursive. Code → `RecursiveCharacterTextSplitter.from_language(Language.PYTHON)` splits on functions and classes.', 'Transcripts → `SemanticChunker` (experimental).'],
      c: ['key', 'Match the splitter to the structure of the content.'],
      add: ['spl', 'out'], f: [['srcs', 'doc', 'good'], ['doc', 'spl', 'good', 'split_documents()'], ['spl', 'out', 'good']], m: ['5', '1,200', '4,800', 'yes'] },
    { tag: 'SOLUTION', n: 'Token sizing', h: 'Size by tokens, not characters',
      p: ['`RecursiveCharacterTextSplitter.from_tiktoken_encoder(chunk_size=400, chunk_overlap=60)` measures chunks in tokens, matching how models and embedding limits count.', 'Character sizes vary wildly across languages and code.'],
      c: ['warn', 'Chunks longer than the embedding model’s max input are silently truncated. Size below the limit.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: loaders & splitters',
      table: [['Content', 'Loader', 'Splitter'], ['PDF', 'PyPDF / Unstructured', 'Recursive'], ['Markdown', 'TextLoader', 'MarkdownHeader → Recursive'], ['Web', 'WebBaseLoader', 'HTMLHeader / Recursive'], ['Code', 'GitLoader', 'from_language()'], ['Transcripts', 'Custom', 'Semantic']],
      c: ['tip', 'Inspect 20 random chunks before embedding anything.'] },
  ],
  code: { title: 'LANGCHAIN', src: `from langchain_community.document_loaders import DirectoryLoader, PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter, Language

loader = DirectoryLoader("docs/", glob="**/*.pdf", loader_cls=PyPDFLoader)
prose = RecursiveCharacterTextSplitter.from_tiktoken_encoder(chunk_size=400, chunk_overlap=60)
code = RecursiveCharacterTextSplitter.from_language(Language.PYTHON, chunk_size=1200)
chunks = [c for doc in loader.lazy_load() for c in prose.split_documents([doc])]` },
  quiz: [
    ['Why lazy_load()?', ['Better chunks', 'Process huge corpora without loading all into memory', 'Adds metadata'], 1, 'It streams documents.'],
    ['Best splitter for Python source?', ['SemanticChunker', 'Recursive splitter from_language(PYTHON)', 'Fixed 50 chars'], 1, 'Splits on functions and classes.'],
  ],
},

'lc-retrievers': {
  min: 9,
  learn: ['Use MMR for diverse results', 'Filter with metadata and self-query', 'Fuse BM25 and vectors with EnsembleRetriever', 'Expand queries with MultiQueryRetriever', 'Compress / re-rank with ContextualCompressionRetriever'],
  met: ['Retriever', 'Recall@5', 'Diversity', 'Latency'],
  nodes: {
    q: { k: 'text', x: 160, y: 240, w: 240, l: 'QUERY', t: 'refund rules for opened electronics in 2026' },
    r: { x: 470, y: 240, l: 'as_retriever()', i: 'search', sub: 'similarity, k=4', w: 200 },
    res: { k: 'chips', x: 820, y: 240, w: 320, l: 'RESULTS', c: ['refunds §1 (copy A)', 'refunds §1 (copy B)', 'refunds §1 (copy C)', 'refunds §2'] },
  },
  steps: [
    { tag: 'SETUP', n: 'Basic', h: 'The basic vector retriever',
      p: ['`vectorstore.as_retriever(search_kwargs={"k": 4})` returns the 4 most similar chunks.', 'Near-duplicate chunks can fill all four slots.'],
      c: ['key', 'Retrievers share one interface: `.invoke(query) → list[Document]`, so they’re easy to swap and stack.'],
      show: ['q', 'r', 'res'], o: { res: { bad: [1, 2] } }, f: [['q', 'r', 'acc2'], ['r', 'res', 'good']], m: ['similarity', '70%', '!low', '30 ms'] },
    { tag: 'SOLUTION', n: 'MMR', h: 'MMR: relevant *and* diverse',
      p: ['`search_type="mmr", search_kwargs={"k": 4, "fetch_k": 20, "lambda_mult": 0.5}` fetches 20, then picks 4 that are relevant but not redundant.', 'More distinct evidence per token.'],
      c: ['tip', 'lambda_mult near 1 = pure relevance; near 0 = maximum diversity.'],
      o: { r: { sub: 'mmr, fetch 20 → 4' }, res: { c: ['refunds §1', 'electronics exception', 'returns §3', '2026 changes'], bad: [], hl: [1] } }, m: ['MMR', '78%', '+high', '35 ms'] },
    { tag: 'SOLUTION', n: 'Self-query', h: 'Self-query: filters from the question',
      p: ['`SelfQueryRetriever` uses an LLM to split "refund rules for opened electronics in 2026" into a semantic query plus a metadata filter `year == 2026`.', 'You describe the metadata fields; it writes the filter.'],
      c: ['warn', 'Never let self-query set security filters. Add tenant/ACL filters from the session separately.'],
      o: { r: { l: 'SelfQueryRetriever', sub: 'query + filter(year=2026)' } }, m: ['self-query', '84%', 'high', '0.6 s'] },
    { tag: 'SOLUTION', n: 'Ensemble', h: 'EnsembleRetriever: hybrid search',
      p: ['`EnsembleRetriever(retrievers=[bm25, dense], weights=[0.4, 0.6])` merges keyword and vector results with weighted rank fusion.', 'Catches exact terms and meaning together.'],
      c: ['tip', 'Many vector stores also offer native hybrid search; prefer it when available.'],
      o: { r: { l: 'EnsembleRetriever', sub: 'BM25 + dense (RRF)' } }, m: ['ensemble', '88%', 'high', '45 ms'] },
    { tag: 'SOLUTION', n: 'Compress', h: 'Multi-query and compression',
      p: ['`MultiQueryRetriever` paraphrases the query and unions the results. `ContextualCompressionRetriever` wraps any retriever with a re-ranker or extractor that keeps only the relevant parts.', 'Stack them: ensemble → multi-query → re-rank.'],
      c: ['warn', 'Each layer adds latency and cost. Measure recall gains on your eval set.'],
      o: { r: { l: 'Compression(Ensemble)', sub: 'top-30 → rerank → 4' }, res: { c: ['electronics exception', 'refunds §1', 'returns §3', '2026 changes'], hl: [0, 1] } }, m: ['stacked', '+93%', 'high', '220 ms'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LangChain retrievers',
      table: [['Retriever', 'Fixes'], ['MMR', 'Duplicate results'], ['SelfQuery', 'Filters in natural language'], ['Ensemble', 'Exact terms + meaning'], ['MultiQuery', 'Vocabulary mismatch'], ['ContextualCompression', 'Imprecise ranking']],
      c: ['tip', 'Start with ensemble + re-ranking; add others when evals show the need.'] },
  ],
  code: { title: 'LANGCHAIN', src: `from langchain.retrievers import EnsembleRetriever, ContextualCompressionRetriever
from langchain_community.retrievers import BM25Retriever
from langchain_cohere import CohereRerank

dense = vs.as_retriever(search_type="mmr", search_kwargs={"k": 15, "fetch_k": 40})
bm25 = BM25Retriever.from_documents(chunks, k=15)
hybrid = EnsembleRetriever(retrievers=[bm25, dense], weights=[0.4, 0.6])
retriever = ContextualCompressionRetriever(base_retriever=hybrid,
                                           base_compressor=CohereRerank(top_n=4))` },
  quiz: [
    ['MMR mainly improves…', ['Speed', 'Diversity of results', 'Embedding quality'], 1, 'It reduces redundant chunks.'],
    ['Which retriever turns "in 2026" into a metadata filter?', ['Ensemble', 'SelfQuery', 'BM25'], 1, 'Self-query writes structured filters.'],
  ],
},

'lc-conversational-rag': {
  min: 9,
  learn: ['See why follow-up questions break naive RAG', 'Build a history-aware retriever', 'Keep chat history per session', 'Return answers with sources', 'Move to LangGraph for agentic chat RAG'],
  met: ['Turn', 'Standalone query', 'Correct', 'History tokens'],
  nodes: {
    hist: { k: 'chips', x: 200, y: 90, w: 340, l: 'CHAT HISTORY', c: ['user: What’s the refund window?', 'ai: 30 days with receipt [1]'] },
    q: { k: 'text', x: 200, y: 260, w: 340, l: 'NEW MESSAGE', t: 'and for electronics?' },
    rw: { x: 520, y: 180, l: 'History-aware retriever', i: 'sparkle', sub: 'rewrite → search', w: 230 },
    ans: { k: 'text', x: 850, y: 180, w: 260, l: 'ANSWER', t: 'Electronics: 30 days, but opened items get store credit [2].' },
    store: { k: 'db', x: 520, y: 400, l: 'Message store', i: 'db', sub: 'per session_id', w: 200, h: 70 },
  },
  steps: [
    { tag: 'SETUP', n: 'Follow-ups', h: 'Turn 2: "and for electronics?"',
      p: ['Searching for "and for electronics?" alone returns electronics marketing pages, not refund rules. The meaning depends on turn 1.', 'Chat RAG must account for history *before* retrieval.'],
      c: ['key', 'Retrieval must use a standalone version of the question.'],
      show: ['hist', 'q'], m: ['2', '!no', '!no', '—'] },
    { tag: 'SOLUTION', n: 'History-aware', h: 'create_history_aware_retriever',
      p: ['It asks a model to rewrite the latest message using the history: "refund rules for electronics", then runs the retriever on that.', 'On the first turn (no history), it passes the question straight through.'],
      c: ['tip', 'Use a small, fast model for the rewrite step.'],
      add: ['rw', 'ans'], o: { ans: { s: 'good' } }, f: [['hist', 'rw', 'good'], ['q', 'rw', 'acc2'], ['rw', 'ans', 'good']], d: ['+ Rewritten: "refund rules for electronics"'], m: ['2', '+yes', '+yes', '300'] },
    { tag: 'SOLUTION', n: 'Answer chain', h: 'Combine with an answer chain',
      p: ['`create_retrieval_chain(history_aware_retriever, create_stuff_documents_chain(llm, qa_prompt))` returns `{"answer", "context"}`: the answer and the source documents.', 'Show the sources in your UI.'],
      c: ['tip', 'The QA prompt should include the chat history too, so answers stay consistent with earlier turns.'] },
    { tag: 'SOLUTION', n: 'Session history', h: 'Persist history per session',
      p: ['Store messages per `session_id` (Redis, Postgres, or LangGraph checkpoints) and load them each turn. Trim to the last N turns or summarise older ones.', 'Today the recommended path is a small LangGraph graph with a checkpointer.'],
      c: ['warn', 'Unbounded history grows token cost every turn. Trim or summarise.'],
      add: ['store'], f: [['store', 'hist', 'good', 'load'], ['hist', 'rw', 'good'], ['q', 'rw', 'acc2'], ['rw', 'ans', 'good'], ['ans', 'store', 'dim', 'save']], m: ['8', 'yes', 'yes', '+1.2k (trimmed)'] },
    { tag: 'BRIDGE', n: 'To LangGraph', h: 'Next step: agentic chat RAG in LangGraph',
      p: ['Wrap the retriever as a tool, give it to an agent graph with a checkpointer, and the model decides when to search, rewrites queries itself, and remembers the thread.', 'That’s the modern pattern for production chatbots.'],
      c: ['key', 'Chains for fixed flows; LangGraph when the bot must decide.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: conversational RAG',
      table: [['Piece', 'API'], ['Rewrite follow-ups', 'create_history_aware_retriever'], ['Answer + sources', 'create_retrieval_chain'], ['History', 'Message store / checkpointer'], ['Agentic version', 'Retriever tool + LangGraph']],
      c: ['tip', 'Test multi-turn conversations in your evals, not just single questions.'] },
  ],
  code: { title: 'LANGCHAIN', src: `from langchain.chains import create_history_aware_retriever, create_retrieval_chain
from langchain.chains.combine_documents import create_stuff_documents_chain
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

rewrite = ChatPromptTemplate.from_messages([MessagesPlaceholder("chat_history"), ("user", "{input}"),
    ("user", "Rewrite the last message as a standalone search query.")])
qa = ChatPromptTemplate.from_messages([("system", "Answer from context, cite sources.\\n\\n{context}"),
    MessagesPlaceholder("chat_history"), ("user", "{input}")])
rag = create_retrieval_chain(create_history_aware_retriever(small_llm, retriever, rewrite),
                             create_stuff_documents_chain(llm, qa))
out = rag.invoke({"input": "and for electronics?", "chat_history": history})
print(out["answer"], [d.metadata["source"] for d in out["context"]])` },
  quiz: [
    ['Why rewrite follow-up questions?', ['Shorter prompts', 'Retrieval needs a standalone query', 'Required by Chroma'], 1, 'Pronouns and ellipsis break search.'],
    ['Modern way to persist chat RAG state?', ['Global variable', 'LangGraph checkpointer per thread', 'Embedding the history'], 1, 'Checkpointers persist per thread_id.'],
  ],
},
};
