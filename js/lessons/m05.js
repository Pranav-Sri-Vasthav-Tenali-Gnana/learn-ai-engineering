// Module 05 · Advanced RAG
export default {
'query-transformation': {
  min: 10,
  learn: ['See why raw user questions retrieve poorly', 'Rewrite queries using chat history', 'Use multi-query to widen recall', 'Generate hypothetical answers (HyDE)', 'Decompose complex questions'],
  met: ['Queries run', 'Recall@5', 'Latency', 'Extra LLM calls'],
  nodes: {
    q: { k: 'text', x: 180, y: 110, w: 300, l: 'USER SAYS', t: '"and what about for contractors?"' },
    tx: { x: 500, y: 110, l: 'Query rewriter', i: 'sparkle', sub: 'small LLM', w: 190 },
    qs: { k: 'chips', x: 500, y: 280, w: 560, l: 'SEARCH QUERIES', c: ['and what about for contractors?'] },
    vdb: { k: 'db', x: 830, y: 110, l: 'Retriever', i: 'db', w: 160, h: 70 },
    res: { k: 'text', x: 500, y: 440, w: 560, l: 'TOP RESULT', t: 'Contractor onboarding checklist' },
  },
  steps: [
    { tag: 'SETUP', n: 'Raw query', h: 'Users don’t write search queries',
      p: ['Real questions are short, vague, full of pronouns and follow-ups: "and what about for contractors?" only makes sense after the previous turn about **leave policy**.', 'Embedding that sentence as-is searches for… contractors in general.'],
      c: ['key', 'The text a user types is rarely the best text to search with.'],
      show: ['q', 'qs', 'vdb', 'res'], f: [['q', 'qs', 'dim'], ['qs', 'vdb', 'acc2'], ['vdb', 'res', 'bad']], o: { res: { s: 'bad', l: 'OFF-TOPIC' } }, m: ['1', '!42%', '0.3 s', '0'] },
    { tag: 'SOLUTION', n: 'Rewrite', h: 'Rewrite with conversation context',
      p: ['A small LLM call turns the follow-up into a standalone query using the chat history: "leave policy for contractors 2026".', 'Cheap, fast and a big win for chatbots.'],
      c: ['tip', 'Use a fast, cheap model for rewriting. It’s a short task.'],
      add: ['tx'], o: { qs: { c: ['leave policy for contractors 2026'], hl: [0] }, res: { s: 'good', l: 'TOP RESULT', t: 'Leave policy §6: Contractors' } },
      f: [['q', 'tx', 'good', '+ history'], ['tx', 'qs', 'good'], ['qs', 'vdb', 'acc2'], ['vdb', 'res', 'good']], d: ['+ Standalone query'], m: ['1', '+71%', '0.6 s', '1'] },
    { tag: 'SOLUTION', n: 'Multi-query', h: 'Multi-query: ask several ways',
      p: ['Generate 3–5 paraphrases ("contractor time off", "leave entitlement non-employees"…), retrieve for each, and merge with rank fusion.', 'Different phrasings hit different chunks, which raises recall.'],
      c: ['tip', 'Deduplicate merged results and keep the final top-k small.'],
      o: { qs: { c: ['leave policy for contractors', 'contractor time off rules', 'leave for non-employees', 'vendor staff holidays'], hl: [0, 1, 2, 3] } }, d: ['+ 4 queries, fused'], m: ['4', '+82%', '0.9 s', '1'] },
    { tag: 'SOLUTION', n: 'HyDE', h: 'HyDE: search with a fake answer',
      p: ['**Hypothetical Document Embeddings**: ask the LLM to write a plausible answer, then embed *that* and search. Answers look like documents, so they match documents better than questions do.', 'The fake answer is used only for search, never shown to users.'],
      c: ['warn', 'HyDE can drift if the model’s guess is off-domain. Test it on your data; it helps most for short queries.'],
      o: { qs: { c: ['"Contractors are not eligible for paid leave; unpaid leave may be approved by the vendor manager…"'], hl: [0] } }, d: ['+ Hypothetical answer embedded'], m: ['1', '78%', '1.1 s', '1'] },
    { tag: 'SOLUTION', n: 'Decompose', h: 'Decompose multi-part questions',
      p: ['"Compare leave for contractors vs interns in Pune and Berlin" has four sub-questions. One embedding can’t match them all.', 'Split into sub-queries, retrieve for each, and answer from the combined evidence.'],
      c: ['key', 'If a question needs facts from several places, retrieve for each place separately.'],
      o: { q: { t: '"Compare leave for contractors vs interns, Pune vs Berlin"' }, qs: { c: ['contractor leave Pune', 'contractor leave Berlin', 'intern leave Pune', 'intern leave Berlin'], hl: [0, 1, 2, 3] }, res: { t: '4 evidence sets → one comparison table' } },
      d: ['+ 4 sub-queries'], m: ['4', '+88%', '1.4 s', '1'] },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'Every transform adds a call',
      p: ['Each technique adds an LLM call (latency + cost) and more retrievals. Stack them blindly and a 1-second answer becomes 5 seconds.', 'Pick by failure mode: follow-ups → rewrite; vocabulary mismatch → multi-query/HyDE; compound questions → decomposition.'],
      c: ['warn', 'Measure recall gains on your eval set before adding a transform to every request.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: query transformation',
      table: [['Technique', 'Fixes', 'Cost'], ['Rewrite', 'Follow-ups, pronouns', '1 small call'], ['Multi-query', 'Vocabulary mismatch', '1 call + N searches'], ['HyDE', 'Short/abstract queries', '1 call'], ['Decompose', 'Compound questions', '1 call + N searches']],
      c: ['tip', 'For chatbots, query rewriting with history is the near-mandatory first step.'] },
  ],
  code: { title: 'LANGCHAIN', src: `from langchain.retrievers.multi_query import MultiQueryRetriever
from langchain.chains import create_history_aware_retriever
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

rewrite = ChatPromptTemplate.from_messages([MessagesPlaceholder("chat_history"), ("user", "{input}"),
    ("user", "Rewrite the last question as a standalone search query.")])
history_aware = create_history_aware_retriever(small_llm, retriever, rewrite)
multi = MultiQueryRetriever.from_llm(retriever=retriever, llm=small_llm)   # paraphrases + merge` },
  quiz: [
    ['"And for interns?" retrieves junk. First fix?', ['HyDE', 'Rewrite with chat history', 'Bigger top-k'], 1, 'Follow-ups need the conversation to become standalone queries.'],
    ['What does HyDE embed?', ['The question', 'A hypothetical answer', 'The chat history'], 1, 'Answers resemble documents more than questions do.'],
  ],
},

'reranking': {
  min: 10,
  learn: ['Explain why first-stage retrieval is coarse', 'Compare bi-encoders and cross-encoders', 'Build a retrieve-wide, re-rank-narrow pipeline', 'Use LLM re-rankers when needed', 'Budget re-ranking latency'],
  met: ['Candidates', 'Right chunk rank', 'Precision@4', 'Latency'],
  nodes: {
    q: { k: 'text', x: 160, y: 110, w: 260, l: 'QUERY', t: 'Can I return opened headphones?' },
    ret: { x: 440, y: 110, l: 'Retriever', i: 'search', sub: 'hybrid, top-50', w: 170 },
    cands: { k: 'chips', x: 780, y: 110, w: 360, l: 'CANDIDATES', c: ['#1 shipping §1', '#2 returns §3', '#3 careers', '#4 refunds §1', '…', '#7 warranty: opened electronics'], hl: [], bad: [] },
    rr: { x: 440, y: 320, l: 'Re-ranker', i: 'layers', sub: 'cross-encoder', w: 180 },
    top: { k: 'chips', x: 780, y: 320, w: 360, l: 'FINAL TOP-4', c: ['warranty: opened electronics', 'returns §3', 'refunds §1', 'shipping §1'] },
  },
  steps: [
    { tag: 'SETUP', n: 'Coarse', h: 'First-stage retrieval is fast and fuzzy',
      p: ['Vector search compares the query vector with pre-computed document vectors. The query and the document never "see" each other.', 'Great for scanning millions, but ranking within the top 50 is rough.'],
      c: ['key', 'Bi-encoders embed query and document **separately**, which is fast but loses fine-grained interaction.'],
      show: ['q', 'ret', 'cands'], f: [['q', 'ret', 'acc2'], ['ret', 'cands', 'good']], m: ['50', '!#7', '!50%', '40 ms'] },
    { tag: 'PROBLEM', n: 'Wrong order', h: 'The right chunk is #7',
      p: ['The chunk about opened electronics is in the candidates, at rank 7. With top-4, it never reaches the model.', 'The answer is wrong even though retrieval "found" it.'],
      c: ['warn', 'High recall@50 with low precision@4 is the classic RAG gap. Re-ranking closes it.'],
      o: { cands: { hl: [5], bad: [0, 2] } }, d: ['- Right chunk outside top-4'] },
    { tag: 'SOLUTION', n: 'Cross-encoder', h: 'A cross-encoder reads both together',
      p: ['A **cross-encoder** takes (query, chunk) as one input and outputs a relevance score. Because it reads both texts jointly, it catches nuance like "opened" + "electronics" + "return".', 'Too slow for millions of docs, but fine for 50 candidates.'],
      c: ['key', 'Retrieve wide with a fast model (top-50), re-rank narrow with a precise one (top-4).'],
      add: ['rr', 'top'], o: { top: { hl: [0] } }, f: [['q', 'ret', 'acc2'], ['ret', 'cands', 'good', 'top-50'], ['cands', 'rr', 'good'], ['rr', 'top', 'good', 'top-4']],
      d: ['+ Cross-encoder over 50 candidates', '~ Right chunk #7 → #1'], m: ['50 → 4', '+#1', '+88%', '180 ms'] },
    { tag: 'CONCEPT', n: 'Options', h: 'Re-ranker options',
      p: ['Hosted: **Cohere Rerank**, **Voyage**, **Jina**. Open source: **bge-reranker**, **ms-marco MiniLM** cross-encoders. Or an **LLM** scoring relevance (slowest, most flexible).', 'Most give a strong boost with zero training.'],
      c: ['tip', 'Start with a hosted or open cross-encoder; consider LLM re-ranking only when you need reasoning about relevance.'] },
    { tag: 'TRADE-OFF', n: 'Latency', h: 'Re-ranking costs time',
      p: ['Re-ranking 50 candidates adds roughly 100–300 ms; 200 candidates add more. LLM re-rankers can add seconds.', 'Tune candidate count: enough to include the right chunk, few enough to stay fast.'],
      c: ['warn', 'Plot precision vs. candidate count (20/50/100). Gains usually flatten early.'], m: ['50 → 4', '#1', '88%', '!180 ms'] },
    { tag: 'SOLUTION', n: 'Threshold', h: 'Bonus: drop irrelevant chunks',
      p: ['Re-ranker scores are better calibrated than vector similarity. Drop chunks below a threshold so the model isn’t distracted by junk.', 'If nothing passes, that’s a strong "I don’t know" signal.'],
      c: ['tip', 'Fewer, better chunks often beat more chunks. Less noise, fewer tokens.'],
      o: { top: { c: ['warranty: opened electronics', 'returns §3'], hl: [0] } }, d: ['- 2 low-score chunks dropped'], m: ['50 → 2', '#1', '+95%', '180 ms'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: re-ranking',
      table: [['Stage', 'Model', 'Scale', 'Goal'], ['Retrieve', 'Bi-encoder / BM25', 'Millions', 'Recall'], ['Re-rank', 'Cross-encoder', '20–100', 'Precision'], ['Generate', 'LLM', '3–8 chunks', 'Answer']],
      c: ['tip', 'Re-ranking is one of the cheapest, highest-impact upgrades to any RAG system.'] },
  ],
  code: { title: 'LANGCHAIN', src: `from langchain.retrievers import ContextualCompressionRetriever
from langchain_cohere import CohereRerank

base = hybrid_retriever                      # returns ~50 candidates
reranker = CohereRerank(model="rerank-v3.5", top_n=4)
retriever = ContextualCompressionRetriever(base_compressor=reranker, base_retriever=base)
docs = retriever.invoke("Can I return opened headphones?")` },
  quiz: [
    ['Why can cross-encoders be more accurate than vector search?', ['Bigger vectors', 'They read query and document together', 'They use BM25'], 1, 'Joint encoding captures interactions between the texts.'],
    ['Typical pattern?', ['Re-rank millions', 'Retrieve ~50, re-rank to ~4', 'Skip retrieval'], 1, 'Cheap wide recall, then precise narrow ranking.'],
  ],
},

'smarter-chunks': {
  min: 10,
  learn: ['Separate the unit you search from the unit you send', 'Use parent-child (small-to-big) retrieval', 'Use sentence-window retrieval', 'Add context to chunks before embedding', 'Choose by document type'],
  met: ['Match precision', 'Context to LLM', 'Answer quality', 'Index size'],
  nodes: {
    doc: { k: 'text', x: 180, y: 130, w: 300, l: 'SECTION (parent)', t: 'Q3 report, APAC: Revenue grew 12% to ₹84 Cr, led by India. Margins fell 2 pts due to logistics…' },
    child: { k: 'chips', x: 520, y: 130, w: 300, l: 'SMALL CHUNKS (children)', c: ['Revenue grew 12%', 'to ₹84 Cr', 'led by India', 'Margins fell 2 pts'] },
    vdb: { k: 'db', x: 840, y: 130, l: 'Vector index', i: 'db', w: 170, h: 70 },
    q: { k: 'text', x: 520, y: 320, w: 300, l: 'QUERY', t: 'How did APAC revenue change in Q3?' },
    send: { k: 'text', x: 840, y: 400, w: 260, l: 'SENT TO LLM', t: '"Revenue grew 12%"' },
  },
  steps: [
    { tag: 'SETUP', n: 'The tension', h: 'Small chunks match; big chunks explain',
      p: ['Small chunks give sharp embeddings: "Revenue grew 12%" matches the question precisely.', 'But alone it loses the context: which region? which quarter? The model needs the surrounding text.'],
      c: ['key', 'The best unit to **search** is often smaller than the best unit to **read**.'],
      show: ['doc', 'child', 'vdb', 'q', 'send'], f: [['child', 'vdb', 'good'], ['q', 'vdb', 'acc2'], ['vdb', 'send', 'bad']], o: { child: { hl: [0] }, send: { s: 'bad', l: 'NO CONTEXT' } }, m: ['+high', '!8 tokens', '!poor', '1×'] },
    { tag: 'SOLUTION', n: 'Parent-child', h: 'Parent-child: search small, return big',
      p: ['Index small child chunks for matching, but store a link to their **parent** section. On a hit, send the parent to the LLM.', 'Precision of small chunks, context of big ones.'],
      c: ['tip', 'LangChain’s `ParentDocumentRetriever` implements this with a vector store plus a document store.'],
      o: { send: { s: 'good', l: 'PARENT SENT', t: 'Q3 report, APAC: Revenue grew 12% to ₹84 Cr, led by India. Margins fell…' } }, f: [['child', 'vdb', 'good'], ['q', 'vdb', 'acc2'], ['vdb', 'send', 'good', 'child hit → parent']],
      d: ['+ Child matched, parent returned'], m: ['high', '+400 tokens', '+good', '1.2×'] },
    { tag: 'SOLUTION', n: 'Sentence window', h: 'Sentence window retrieval',
      p: ['Embed single sentences. On a hit, return the sentence plus N sentences before and after, a "window".', 'Good for dense prose where sections are long.'],
      c: ['tip', 'Window size (e.g. ±2 sentences) is tunable, like chunk size.'],
      o: { send: { t: '…Q3 APAC results. Revenue grew 12% to ₹84 Cr, led by India. Margins fell 2 pts…' } }, m: ['high', '120 tokens', 'good', '1.5×'] },
    { tag: 'PROBLEM', n: 'Orphan chunks', h: 'Chunks that don’t say what they’re about',
      p: ['A chunk reading "It grew 12% year over year" never mentions the company, region or quarter. Its embedding can’t match "APAC Q3 revenue".', 'Pronouns and implicit context are everywhere in real documents.'],
      c: ['warn', 'A chunk that only makes sense with its neighbours is invisible to search.'],
      o: { child: { c: ['It grew 12% YoY', 'This was led by India'], hl: [], bad: [0, 1] }, send: { s: 'bad', l: 'MISSED', t: '(not retrieved)' } }, f: [['child', 'vdb', 'good'], ['q', 'vdb', 'acc2'], ['vdb', 'send', 'bad']], d: ['- Chunk lacks entity and time'], m: ['!low', '—', '!poor', '1×'] },
    { tag: 'SOLUTION', n: 'Contextual', h: 'Contextual retrieval: add a context line',
      p: ['Before embedding, prepend a short, LLM-generated context to each chunk: "From Acme Q3 2026 report, APAC section: It grew 12% YoY…". Do this for both the vector and the BM25 index.', 'Anthropic reported this cut retrieval failures substantially, and more combined with re-ranking.'],
      c: ['tip', 'Generating context for every chunk is a one-time cost; prompt caching of the full document makes it cheap.'],
      o: { child: { c: ['[Acme Q3 2026 · APAC] It grew 12% YoY', '[Acme Q3 2026 · APAC] Led by India'], bad: [], hl: [0] }, send: { s: 'good', l: 'FOUND', t: '[Acme Q3 2026 · APAC] It grew 12% YoY…' } },
      f: [['child', 'vdb', 'good'], ['q', 'vdb', 'acc2'], ['vdb', 'send', 'good']], d: ['+ Context line per chunk'], m: ['+high', '200 tokens', '+good', '1.1×'] },
    { tag: 'TRADE-OFF', n: 'Choose', h: 'Pick per document type',
      p: ['Long reports and manuals → parent-child. Narrative prose → sentence windows. Documents with heavy implicit context → contextual retrieval. These combine.', 'Each adds indexing complexity; evaluate before adopting.'],
      c: ['warn', 'Bigger parents mean more tokens per query. Cap parent size.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: smarter chunks',
      table: [['Technique', 'Search unit', 'Sent to LLM'], ['Plain chunks', 'Chunk', 'Same chunk'], ['Parent-child', 'Small child', 'Parent section'], ['Sentence window', 'Sentence', 'Sentence ± N'], ['Contextual', 'Chunk + context line', 'Same']],
      c: ['tip', 'Decouple what you match from what you show.'] },
  ],
  code: { title: 'LANGCHAIN', src: `from langchain.retrievers import ParentDocumentRetriever
from langchain.storage import InMemoryStore
from langchain_text_splitters import RecursiveCharacterTextSplitter

retriever = ParentDocumentRetriever(
    vectorstore=vectorstore,                   # indexes small children
    docstore=InMemoryStore(),                  # holds full parents
    child_splitter=RecursiveCharacterTextSplitter(chunk_size=400),
    parent_splitter=RecursiveCharacterTextSplitter(chunk_size=3000))
retriever.add_documents(docs)
retriever.invoke("How did APAC revenue change in Q3?")   # returns parents` },
  quiz: [
    ['Parent-child retrieval searches over…', ['Parents', 'Small children, returning parents', 'Whole documents'], 1, 'Match on precise children, read the fuller parent.'],
    ['What does contextual retrieval add?', ['A re-ranker', 'A short context line to each chunk before indexing', 'More overlap'], 1, 'Chunks become self-describing.'],
  ],
},

'graphrag': {
  min: 10,
  learn: ['Spot questions that top-k retrieval can’t answer', 'Extract entities and relationships into a graph', 'Traverse multi-hop connections', 'Use community summaries for global questions', 'Weigh GraphRAG’s indexing cost'],
  met: ['Hops needed', 'Answerable', 'Index cost', 'Query latency'],
  nodes: {
    q: { k: 'text', x: 180, y: 90, w: 320, l: 'QUESTION', t: 'Which of our suppliers are affected by the Chennai port strike?' },
    vec: { x: 180, y: 260, l: 'Vector top-k', i: 'search', w: 170 },
    a: { x: 520, y: 110, l: 'Chennai port', i: 'flag', w: 150 },
    b: { x: 760, y: 110, l: 'Shipper: BlueSea', i: 'route', w: 170 },
    c: { x: 760, y: 280, l: 'Supplier: Kaveri Steel', i: 'server', w: 190 },
    d: { x: 520, y: 280, l: 'Supplier: Nila Parts', i: 'server', w: 180 },
    ans: { k: 'text', x: 520, y: 440, w: 560, l: 'ANSWER', t: 'Found an article about the strike, but no supplier list.' },
  },
  steps: [
    { tag: 'SETUP', n: 'Multi-hop', h: 'Some answers live between documents',
      p: ['The strike is in a news doc. That BlueSea uses Chennai port is in a logistics doc. That Kaveri Steel and Nila Parts ship with BlueSea is in contracts.', 'No single chunk contains the answer. It needs **hops** across facts.'],
      c: ['key', 'Top-k similarity retrieves passages that *look like* the question, not chains of related facts.'],
      show: ['q', 'vec', 'ans'], f: [['q', 'vec', 'acc2'], ['vec', 'ans', 'bad']], o: { ans: { s: 'bad', l: 'PARTIAL' } }, m: ['3', '!no', '—', '0.4 s'] },
    { tag: 'SOLUTION', n: 'Extract graph', h: 'Build a knowledge graph',
      p: ['At indexing time, an LLM extracts **entities** (companies, places, products) and **relationships** ("ships via", "located at", "supplies") from every chunk.', 'They’re stored as a graph: nodes and edges, each linked back to source chunks.'],
      c: ['tip', 'Store graphs in Neo4j or similar, or a lightweight in-memory graph for small corpora.'],
      add: ['a', 'b', 'c', 'd'], hide: ['vec'], f: [['b', 'a', 'acc2', 'uses port'], ['c', 'b', 'acc2', 'ships via'], ['d', 'b', 'acc2', 'ships via']],
      d: ['+ 12k entities, 31k relationships'], m: ['3', '—', '!LLM pass over corpus', '—'] },
    { tag: 'SOLUTION', n: 'Traverse', h: 'Answer by walking the graph',
      p: ['Find the entity in the question (Chennai port), walk edges: port ← BlueSea ← suppliers. Pull the source chunks for those facts and give them to the LLM.', 'The answer cites all three documents.'],
      c: ['key', 'Graph traversal handles "who is connected to what" questions that similarity search can’t.'],
      o: { a: { s: 'bad', badge: 'STRIKE' }, c: { s: 'hot' }, d: { s: 'hot' }, ans: { s: 'good', l: 'ANSWER', t: 'Kaveri Steel and Nila Parts ship via BlueSea, which uses Chennai port. [news-1102] [logistics-7] [contracts-44, 51]' } },
      f: [['a', 'b', 'bad', 'affects'], ['b', 'c', 'bad'], ['b', 'd', 'bad']], d: ['+ 3-hop path found'], m: ['3', '+yes', 'paid once', '1.2 s'] },
    { tag: 'SOLUTION', n: 'Global questions', h: 'Community summaries for "big picture" questions',
      p: ['"What are the main supply-chain risks across all reports?" No top-k is enough. Microsoft’s GraphRAG clusters the graph into **communities** and pre-writes summaries of each.', 'Global questions are answered from summaries, map-reduce style.'],
      c: ['tip', 'Use community summaries for corpus-wide themes; use local traversal for specific entities.'],
      o: { ans: { t: 'Top risks: port concentration (Chennai), single shipper (BlueSea), steel price swings… [8 community summaries]' } } },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'Powerful, and expensive to build',
      p: ['Extraction runs an LLM over every chunk: costly for large corpora, and extraction errors become wrong edges. Graphs also need entity resolution ("BlueSea Ltd" = "Blue Sea Shipping").', 'Keep vector RAG as the default; add a graph where questions are relational.'],
      c: ['warn', 'Start with a narrow schema (a few entity and relation types) instead of extracting everything.'], m: ['3', 'yes', '!high', '1.2 s'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: GraphRAG',
      table: [['Question type', 'Best tool'], ['"What does policy X say?"', 'Vector / hybrid RAG'], ['"Who is connected to X?"', 'Graph traversal'], ['"Main themes across everything?"', 'Community summaries'], ['Both', 'Hybrid: vectors + graph']],
      c: ['tip', 'GraphRAG shines on connected domains: supply chains, fraud, research literature, org knowledge.'] },
  ],
  quiz: [
    ['Which question needs GraphRAG most?', ['What is our refund window?', 'Which suppliers are linked to a strike-hit port?', 'Summarise this PDF'], 1, 'It requires multi-hop relationships.'],
    ['Main cost of GraphRAG?', ['Query latency only', 'LLM extraction over the whole corpus', 'Vector storage'], 1, 'Building the graph requires processing every chunk.'],
  ],
},

'agentic-rag': {
  min: 10,
  learn: ['Contrast fixed pipelines with agent-driven retrieval', 'Let the model decide whether to retrieve', 'Route between sources', 'Grade and retry retrieval', 'Cap loops for cost and latency'],
  met: ['Retrievals', 'Sources used', 'Accuracy', 'Latency'],
  nodes: {
    user: { k: 'user', x: 90, y: 200, l: 'User' },
    agent: { x: 360, y: 200, l: 'Agent (LLM)', i: 'brain', sub: 'decides next step', w: 190 },
    docs: { k: 'db', x: 660, y: 70, l: 'Policy docs', i: 'db', w: 170, h: 66 },
    sql: { k: 'db', x: 660, y: 200, l: 'Orders DB (SQL)', i: 'db', w: 180, h: 66 },
    web: { x: 660, y: 330, l: 'Web search', i: 'globe', w: 170 },
    grade: { x: 360, y: 400, l: 'Relevance grader', i: 'check', w: 190 },
    ans: { k: 'text', x: 880, y: 450, w: 220, l: 'ANSWER', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Fixed pipeline', h: 'Classic RAG always retrieves once',
      p: ['A fixed pipeline retrieves top-k from one index for every message, even "thanks!", and never checks whether the results were any good.', 'Real questions need different sources, sometimes none, sometimes several rounds.'],
      c: ['key', 'Agentic RAG puts retrieval under the model’s control, as a **tool** it can call, skip, repeat or route.'],
      show: ['user', 'agent', 'docs'], f: [['user', 'agent', 'good'], ['agent', 'docs', 'acc2', 'always']], m: ['1 always', '1', '74%', '1.5 s'] },
    { tag: 'SOLUTION', n: 'Decide', h: 'Retrieve only when needed',
      p: ['Give the model a `search_policies` tool. For "thanks!" it just replies. For a policy question it calls the tool.', 'Fewer pointless retrievals, faster small talk.'],
      c: ['tip', 'Describe each tool precisely: when to use it and what it returns. The description is the routing logic.'],
      add: ['ans'], o: { ans: { t: '"thanks!" → reply, no retrieval' } }, f: [['user', 'agent', 'good']], d: ['- Unnecessary retrievals'], m: ['0–1', '0–1', '74%', '+0.6 s'] },
    { tag: 'SOLUTION', n: 'Route', h: 'Route to the right source',
      p: ['"Where is my order #4411 and can I still return it?" needs the **orders database** (status, date) *and* **policy docs** (return window).', 'With several tools, the agent picks the sources the question needs.'],
      c: ['key', 'Not all knowledge is text. Structured facts belong in SQL or APIs, exposed as tools.'],
      add: ['sql', 'web'], o: { ans: { t: 'Order #4411 delivered 12 days ago; returns allowed within 30 days [orders, policy §3]' , s: 'good'} },
      f: [['user', 'agent', 'good'], ['agent', 'sql', 'acc2', 'order status'], ['agent', 'docs', 'acc2', 'return rule'], ['docs', 'ans', 'good'], ['sql', 'ans', 'good']], d: ['+ 2 sources combined'], m: ['2', '+2', '+86%', '2.4 s'] },
    { tag: 'SOLUTION', n: 'Grade & retry', h: 'Check results, retry if poor',
      p: ['A grader (an LLM call or the agent itself) judges if retrieved chunks are relevant. If not, the agent rewrites the query or tries another source (Corrective RAG).', 'This catches the "wrong chunk" failure before it becomes a wrong answer.'],
      c: ['tip', 'Self-RAG / CRAG patterns: retrieve → grade → (rewrite → retrieve) → generate → check grounding.'],
      add: ['grade'], f: [['agent', 'docs', 'acc2', 'try 1'], ['docs', 'grade', 'bad', 'irrelevant'], ['grade', 'agent', 'good', 'rewrite'], ['agent', 'web', 'acc2', 'try 2']],
      d: ['+ Relevance grading', '+ 1 retry with rewritten query'], m: ['2–3', '2', '+91%', '3.8 s'] },
    { tag: 'TRADE-OFF', n: 'Loops', h: 'Autonomy costs time and money',
      p: ['Each decision is an LLM call. An agent can loop: search, grade, rewrite, search again… A 1.5 s answer becomes 8 s and 5× the cost.', 'Set a maximum number of steps and fall back gracefully.'],
      c: ['warn', 'Always cap iterations (e.g. 3 retrievals) and log every step. Unbounded agents are unbounded bills.'], m: ['≤ 3', '2', '91%', '!3.8 s'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: agentic RAG',
      table: [['', 'Fixed RAG', 'Agentic RAG'], ['Retrieval', 'Always, once', 'When needed, maybe repeated'], ['Sources', 'One index', 'Docs, SQL, APIs, web'], ['Self-check', 'None', 'Grade + retry'], ['Latency/cost', 'Predictable', 'Variable: cap it'], ['Build with', 'Chain', 'LangGraph']],
      c: ['tip', 'Start with a fixed pipeline; move to agentic RAG when questions need routing or multiple sources.'] },
  ],
  code: { title: 'LANGGRAPH', src: `from langchain_core.tools import tool
from langgraph.prebuilt import create_react_agent

@tool
def search_policies(query: str) -> str:
    """Search return/refund/warranty policy documents. Use for policy questions."""
    return "\\n".join(d.page_content for d in policy_retriever.invoke(query))

@tool
def order_status(order_id: str) -> dict:
    """Look up delivery date and status for an order ID like 4411."""
    return db.get_order(order_id)

agent = create_react_agent(llm, tools=[search_policies, order_status])
agent.invoke({"messages": [("user", "Can I still return order 4411?")]}, {"recursion_limit": 8})` },
  quiz: [
    ['What makes RAG "agentic"?', ['A bigger model', 'The model decides when and where to retrieve', 'More chunks'], 1, 'Retrieval becomes a tool under the model’s control.'],
    ['Essential safeguard?', ['Temperature 1', 'A cap on steps / retrievals', 'No grading'], 1, 'Bound loops to control latency and cost.'],
  ],
},

'long-context-vs-rag': {
  min: 8,
  learn: ['Compare long-context prompting with RAG', 'Do the cost and latency maths', 'Know where long context wins', 'Combine both with caching', 'Choose per use case'],
  met: ['Tokens / query', 'Cost / query', 'Latency', 'Accuracy'],
  nodes: {
    q: { k: 'text', x: 170, y: 120, w: 260, l: 'QUESTION', t: 'What does clause 14 say about termination?' },
    lc: { x: 500, y: 90, l: 'Long context', i: 'layers', sub: 'whole contract: 180k tokens', w: 230 },
    rag: { x: 500, y: 300, l: 'RAG', i: 'search', sub: '5 chunks: 3k tokens', w: 230 },
    llm: { x: 830, y: 200, l: 'LLM', i: 'llm', w: 150 },
  },
  steps: [
    { tag: 'SETUP', n: 'Big windows', h: 'Windows are now huge',
      p: ['Models accept 200k to over 1M tokens: a whole contract, a codebase, a book. Why chunk and retrieve at all? Just send everything.', 'For some cases, that’s exactly right.'],
      c: ['key', 'Long context and RAG are complementary tools, not rivals.'],
      show: ['q', 'lc', 'llm'], f: [['q', 'lc', 'acc2'], ['lc', 'llm', 'good', '180k tokens']], m: ['180k', '$0.54', '22 s', '93%'] },
    { tag: 'SOLUTION', n: 'Where it wins', h: 'Long context wins on whole-document reasoning',
      p: ['"Summarise this contract", "find contradictions between sections", "explain this whole module": tasks that need *everything* at once.', 'No retrieval errors: the answer can’t be "not retrieved".'],
      c: ['tip', 'One document, many questions? Long context + **prompt caching** makes repeated questions cheap.'] },
    { tag: 'PROBLEM', n: 'Cost & speed', h: 'But you pay for every token, every time',
      p: ['180k input tokens per question: ~20 s and ~$0.50 per call. At 10,000 questions a day, that’s ~$5,000 daily, vs ~$90 with RAG.', 'And 5,000 documents don’t fit in any window.'],
      c: ['warn', 'Latency and cost scale with context length. Long context doesn’t scale to large or growing corpora.'],
      add: ['rag'], f: [['q', 'lc', 'acc2'], ['lc', 'llm', 'bad', '180k'], ['q', 'rag', 'acc2'], ['rag', 'llm', 'good', '3k']],
      d: ['~ Long context: $0.54, 22 s', '~ RAG: $0.009, 1.5 s'], m: ['!180k vs 3k', '!$0.54 vs $0.009', '!22 s vs 1.5 s', '93% vs 89%'] },
    { tag: 'SOLUTION', n: 'Combine', h: 'Best of both: retrieve, then read generously',
      p: ['Use RAG to pick the relevant **documents or sections**, then pass them in full (tens of thousands of tokens) instead of tiny chunks.', 'Cache stable documents. You get scale *and* rich context.'],
      c: ['key', 'Modern pattern: retrieval narrows *which* docs; long context reads them deeply.'],
      o: { rag: { l: 'RAG → full sections', sub: '3 sections: 25k tokens' } }, m: ['25k', '$0.08', '4 s', '+95%'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: long context vs RAG',
      table: [['Situation', 'Use'], ['1 doc, deep reasoning', 'Long context (+ cache)'], ['Thousands of docs', 'RAG'], ['Fast-changing data', 'RAG'], ['Per-user permissions', 'RAG'], ['Big docs, high accuracy', 'RAG → long sections']],
      c: ['tip', 'Ask: does it fit, is it affordable at my volume, and is it fast enough? If any answer is no, retrieve.'] },
  ],
  quiz: [
    ['Best fit for long context?', ['10M support tickets', 'Find contradictions within one contract', 'Per-user permissioned wiki'], 1, 'Whole-document reasoning on a single, fitting document.'],
    ['Why not long context for every query?', ['Lower accuracy always', 'Cost and latency per call', 'It can’t read PDFs'], 1, 'Every token is billed and processed every time.'],
  ],
},
};
