// Module 05 · Advanced RAG
export default {
'query-transformation': {
  min: 12,
  learn: ['See why raw user questions retrieve poorly', 'Rewrite queries using chat history', 'Use multi-query with rank fusion, and HyDE', 'Decompose complex questions and extract filters', 'Pick transforms by failure mode, and know when to skip them'],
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
    { tag: 'PROBLEM', n: 'Wrong words', h: 'Users and documents use different words',
      p: ['The user asks about "time off"; the policy says "leave entitlement". The user says "my laptop won’t turn on"; the manual says "device fails to power up".', 'Embeddings bridge some of this gap, but not all of it, especially for jargon, abbreviations and very short questions.'],
      c: ['warn', 'This **vocabulary mismatch** is the second big reason raw queries miss, after missing conversation context.'],
      o: { q: { t: '"how much time off do contractors get?"' }, qs: { c: ['how much time off do contractors get?'] }, res: { t: 'Contractor timesheet guide (mentions "time")' } }, d: ['- "time off" ≠ "leave entitlement"'], m: ['1', '!48%', '0.3 s', '0'] },
    { tag: 'SOLUTION', n: 'Rewrite', h: 'Rewrite with conversation context',
      p: ['A small LLM call turns the follow-up into a standalone query using the chat history: "leave policy for contractors 2026".', 'Cheap, fast and a big win for chatbots.'],
      c: ['tip', 'Use a fast, cheap model for rewriting. It’s a short task.'],
      add: ['tx'], o: { q: { t: '"and what about for contractors?"' }, qs: { c: ['leave policy for contractors 2026'], hl: [0] }, res: { s: 'good', l: 'TOP RESULT', t: 'Leave policy §6: Contractors' } },
      f: [['q', 'tx', 'good', '+ history'], ['tx', 'qs', 'good'], ['qs', 'vdb', 'acc2'], ['vdb', 'res', 'good']], d: ['+ Standalone query'], m: ['1', '+71%', '0.6 s', '1'] },
    { tag: 'SOLUTION', n: 'Multi-query', h: 'Multi-query: ask several ways',
      p: ['Generate 3–5 paraphrases ("contractor time off", "leave entitlement non-employees"…), retrieve for each, and merge the lists.', 'Different phrasings hit different chunks, which raises recall.'],
      c: ['tip', 'Deduplicate merged results and keep the final top-k small.'],
      o: { qs: { c: ['leave policy for contractors', 'contractor time off rules', 'leave for non-employees', 'vendor staff holidays'], hl: [0, 1, 2, 3] } }, d: ['+ 4 queries, fused'], m: ['4', '+82%', '0.9 s', '1'] },
    { tag: 'CONCEPT', n: 'Rank fusion', h: 'How to merge four result lists',
      p: ['Scores from different queries aren’t comparable, so merge by **rank** instead. **Reciprocal rank fusion (RRF)** gives each chunk `1 / (60 + rank)` for every list it appears in, and sums them.', 'A chunk ranked 2nd, 1st and 3rd in three lists beats one ranked 1st in a single list: agreement across phrasings is strong evidence.'],
      c: ['key', 'RRF needs no tuning and no score normalisation. That is why it is the default for multi-query and hybrid search.'],
      o: { res: { l: 'RRF SCORES', t: '§6 Contractors: 1/62 + 1/61 + 1/63 = 0.048\nTimesheet guide: 1/61 = 0.016' } },
      table: [['Chunk', 'Ranks in 4 lists', 'RRF score'], ['Leave policy §6', '2, 1, 3, –', '0.048'], ['Leave policy §2', '4, 3, 1, 5', '0.063'], ['Timesheet guide', '1, –, –, –', '0.016']] },
    { tag: 'SOLUTION', n: 'HyDE', h: 'HyDE: search with a fake answer',
      p: ['**Hypothetical Document Embeddings**: ask the LLM to write a plausible answer, then embed *that* and search. Answers look like documents, so they match documents better than questions do.', 'The fake answer is used only for search, never shown to users.'],
      c: ['warn', 'HyDE can drift if the model’s guess is off-domain. Test it on your data; it helps most for short queries.'],
      o: { qs: { c: ['"Contractors are not eligible for paid leave…"'], hl: [0] }, res: { l: 'TOP RESULT', t: 'Leave policy §6: Contractors' } }, f: [['q', 'tx', 'good', 'write an answer'], ['tx', 'qs', 'good', 'fake answer'], ['qs', 'vdb', 'acc2'], ['vdb', 'res', 'good']], d: ['+ Hypothetical answer embedded'], m: ['1', '78%', '1.1 s', '1'] },
    { tag: 'SOLUTION', n: 'Decompose', h: 'Decompose multi-part questions',
      p: ['"Compare leave for contractors vs interns in Pune and Berlin" has four sub-questions. One embedding can’t match them all.', 'Split into sub-queries, retrieve for each, and answer from the combined evidence.'],
      c: ['key', 'If a question needs facts from several places, retrieve for each place separately.'],
      o: { q: { t: '"Compare leave for contractors vs interns, Pune vs Berlin"' }, qs: { c: ['contractor leave Pune', 'contractor leave Berlin', 'intern leave Pune', 'intern leave Berlin'], hl: [0, 1, 2, 3] }, res: { t: '4 evidence sets → one comparison table' } }, f: [['q', 'tx', 'good', 'split'], ['tx', 'qs', 'good'], ['qs', 'vdb', 'acc2', '×4'], ['vdb', 'res', 'good']],
      d: ['+ 4 sub-queries'], m: ['4', '+88%', '1.4 s', '1'] },
    { tag: 'SOLUTION', n: 'Extract filters', h: 'Turn part of the question into filters',
      p: ['"Leave rules for Berlin updated since 2025" contains two **filters** hiding in the text: city = Berlin, updated ≥ 2025. A **self-query** step has the LLM split the question into a search string plus structured filters on your metadata.', 'Similarity search is bad at exact constraints like dates and places; filters are perfect at them.'],
      c: ['tip', 'Give the LLM the list of filterable fields and allowed values, and validate its output before running the query.'],
      o: { q: { t: '"Leave rules for Berlin updated since 2025"' }, qs: { c: ['query: leave rules', 'city = Berlin', 'updated ≥ 2025'], hl: [0], dim: [] }, res: { t: 'Leave policy (Berlin), rev. 2026-03 · only matching docs searched' } }, f: [['q', 'tx', 'good', 'parse'], ['tx', 'qs', 'good'], ['qs', 'vdb', 'acc2', 'query + filter'], ['vdb', 'res', 'good']], d: ['+ Metadata filters from the question'], m: ['1', '+90%', '0.7 s', '1'] },
    { tag: 'CASE', n: 'The numbers', h: 'Case: which transform paid off',
      p: ['An HR assistant scored each transform on 300 logged questions (40% of them follow-ups). Rewriting helped every follow-up for one cheap call. Multi-query added recall but tripled retrieval work. HyDE helped short questions and hurt a few specific ones.', 'The team kept **rewrite on every turn**, and multi-query only when the first retrieval’s scores were low.'],
      c: ['key', 'Measure each transform on its own. The best pipeline is often one transform always, one conditionally.'],
      o: { res: { l: 'DECISION', t: 'rewrite: always · multi-query: if low scores · HyDE: off' } }, f: [['q', 'tx', 'good'], ['tx', 'qs', 'good'], ['qs', 'vdb', 'acc2'], ['vdb', 'res', 'good']],
      table: [['Pipeline', 'Recall@5', 'p50 latency', 'Extra LLM calls'], ['Raw question', '42%', '0.3 s', '0'], ['+ rewrite', '71%', '0.6 s', '1'], ['+ rewrite + multi-query', '82%', '0.9 s', '1 (+4 searches)'], ['+ rewrite + HyDE', '78%', '1.1 s', '2'], ['+ decompose (compound only)', '88%', '1.4 s', '1 (+N searches)']],
      notes: ['Illustrative numbers from one evaluation set.'] },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'Every transform adds a call',
      p: ['Each technique adds an LLM call (latency + cost) and more retrievals. Stack them blindly and a 1-second answer becomes 5 seconds.', 'Pick by failure mode: follow-ups → rewrite; vocabulary mismatch → multi-query or HyDE; compound questions → decomposition; constraints in the text → filters.'],
      c: ['warn', 'Measure recall gains on your eval set before adding a transform to every request.'],
      o: { tx: { s: 'hot', badge: '+1 CALL' }, res: { l: 'LATENCY', t: 'rewrite + multi-query + HyDE + decompose ≈ 5 s' } }, m: ['8+', '89%', '!5 s', '!4'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When to search with the raw question',
      p: ['Skip transforms for **exact lookups** (an order number, an error code, a SKU), where rewriting can only damage the key term. Skip them for **single-turn, well-formed** questions from search boxes, where recall is already high.', 'And skip them where every 100 ms matters (autocomplete, voice), unless the eval shows a large gain.'],
      c: ['tip', 'A cheap classifier ("is this a follow-up or a compound question?") can decide when a transform is worth its call.'],
      o: { tx: { s: 'dim', badge: null }, q: { t: '"error E-4012"' }, qs: { c: ['error E-4012'], hl: [0] }, res: { s: 'good', l: 'TOP RESULT', t: 'E-4012: power supply fault (exact match)' } }, f: [['q', 'qs', 'good', 'as typed'], ['qs', 'vdb', 'acc2'], ['vdb', 'res', 'good']], m: ['1', '+95%', '+0.3 s', '+0'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: query transformation',
      table: [['Technique', 'Fixes', 'Cost'], ['Rewrite', 'Follow-ups, pronouns', '1 small call'], ['Multi-query + RRF', 'Vocabulary mismatch', '1 call + N searches'], ['HyDE', 'Short/abstract queries', '1 call'], ['Decompose', 'Compound questions', '1 call + N searches'], ['Self-query filters', 'Dates, places, types in the text', '1 call'], ['None', 'Exact lookups, latency-critical', 'free']],
      c: ['tip', 'For chatbots, query rewriting with history is the near-mandatory first step.'],
      o: { tx: { s: 'good' }, q: { t: '"and what about for contractors?"' }, qs: { c: ['leave policy for contractors 2026'], hl: [0] }, res: { s: 'good', l: 'TOP RESULT', t: 'Leave policy §6: Contractors' } }, f: [['q', 'tx', 'good', '+ history'], ['tx', 'qs', 'good'], ['qs', 'vdb', 'acc2'], ['vdb', 'res', 'good']], m: ['1', '+71%', '0.6 s', '1'] },
  ],
  code: { title: 'LANGCHAIN', src: `from langchain.retrievers.multi_query import MultiQueryRetriever
from langchain.chains import create_history_aware_retriever
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

rewrite = ChatPromptTemplate.from_messages([MessagesPlaceholder("chat_history"), ("user", "{input}"),
    ("user", "Rewrite the last question as a standalone search query.")])
history_aware = create_history_aware_retriever(small_llm, retriever, rewrite)
multi = MultiQueryRetriever.from_llm(retriever=retriever, llm=small_llm)   # paraphrases + merge

def rrf(result_lists, k=60):                       # reciprocal rank fusion
    scores = {}
    for results in result_lists:
        for rank, doc_id in enumerate(results, start=1):
            scores[doc_id] = scores.get(doc_id, 0) + 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)` },
  quiz: [
    ['"And for interns?" retrieves junk. First fix?', ['HyDE', 'Rewrite with chat history', 'Bigger top-k'], 1, 'Follow-ups need the conversation to become standalone queries.'],
    ['What does HyDE embed?', ['The question', 'A hypothetical answer', 'The chat history'], 1, 'Answers resemble documents more than questions do.'],
    ['Why merge multi-query results with reciprocal rank fusion?', ['It is the only option LangChain supports', 'Scores from different queries aren’t comparable, but ranks are', 'It reduces the number of LLM calls'], 1, 'RRF combines lists by rank, rewarding chunks that several phrasings agree on.'],
  ],
},

'reranking': {
  min: 11,
  learn: ['Explain why first-stage retrieval is coarse', 'Compare bi-encoders and cross-encoders', 'Build a retrieve-wide, re-rank-narrow pipeline and measure it', 'Tune candidate count and thresholds', 'Spot re-ranker failure modes and when to skip it'],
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
    { tag: 'CONCEPT', n: 'Two encoders', h: 'Bi-encoder vs cross-encoder',
      p: ['A **bi-encoder** turns query and chunk into vectors independently. Chunk vectors are computed once at indexing, so search is one cheap comparison per chunk.', 'A **cross-encoder** reads the query and one chunk **together** in a single forward pass and outputs a relevance score. It sees "opened" next to "electronics" next to "return". But nothing can be pre-computed: 50 candidates means 50 model calls per query.'],
      c: ['key', 'Bi-encoder: fast, approximate, scales to millions. Cross-encoder: slow, precise, fine for dozens.'],
      o: { cands: { hl: [], bad: [] }, ret: { sub: 'bi-encoder: 1 comparison/chunk' } },
      table: [['', 'Bi-encoder', 'Cross-encoder'], ['Input', 'Query or chunk alone', 'Query + chunk together'], ['Pre-compute chunks?', 'Yes', 'No'], ['Cost per query', '1 embedding + ANN search', '1 forward pass per candidate'], ['Good for', 'Millions of chunks', '20–100 candidates']] },
    { tag: 'SOLUTION', n: 'Cross-encoder', h: 'Retrieve wide, re-rank narrow',
      p: ['Retrieve the top 50 with the fast retriever, score each (query, chunk) pair with a cross-encoder, and keep the best 4.', 'The opened-electronics chunk jumps from #7 to #1.'],
      c: ['key', 'Retrieve wide with a fast model (top-50), re-rank narrow with a precise one (top-4).'],
      add: ['rr', 'top'], o: { ret: { sub: 'hybrid, top-50' }, top: { hl: [0] }, cands: { hl: [5] } }, f: [['q', 'ret', 'acc2'], ['ret', 'cands', 'good', 'top-50'], ['cands', 'rr', 'good'], ['rr', 'top', 'good', 'top-4']],
      d: ['+ Cross-encoder over 50 candidates', '~ Right chunk #7 → #1'], m: ['50 → 4', '+#1', '+88%', '180 ms'] },
    { tag: 'CASE', n: 'The numbers', h: 'Case: re-ranking on 400 support questions',
      p: ['A retail support bot was evaluated on 400 labelled questions. The right chunk was somewhere in the top 50 for 94% of questions, but in the top 4 for only half.', 'Adding a hosted re-ranker lifted precision@4 from 50% to 88% and MRR from 0.41 to 0.79, for about 180 ms more per query and roughly $2 per 1,000 searches at list price.'],
      c: ['key', 'Recall@50 tells you whether re-ranking *can* help. If it is low, fix retrieval first.'],
      o: { rr: { s: 'good', sub: 'cross-encoder · +180 ms' } },
      table: [['Metric', 'Retriever only', '+ re-ranker'], ['Recall@50', '94%', '94% (unchanged)'], ['Precision@4', '50%', '88%'], ['MRR', '0.41', '0.79'], ['Latency p50', '40 ms', '220 ms'], ['Answer accuracy', '71%', '86%']],
      notes: ['Illustrative figures from one evaluation; pricing varies by provider.'] },
    { tag: 'CONCEPT', n: 'Options', h: 'Re-ranker options',
      p: ['Hosted: **Cohere Rerank**, **Voyage**, **Jina**. Open source: **bge-reranker**, **ms-marco MiniLM** cross-encoders that run on a CPU or small GPU. Or an **LLM** scoring relevance (slowest, most flexible).', 'Most give a strong boost with zero training.'],
      c: ['tip', 'Start with a hosted or open cross-encoder; consider LLM re-ranking only when you need reasoning about relevance.'],
      o: { rr: { l: 'Re-ranker', sub: 'hosted · open · LLM' } } },
    { tag: 'TRADE-OFF', n: 'Candidate count', h: 'How many candidates to re-rank?',
      p: ['Re-ranking time grows with the number of candidates. Too few and the right chunk isn’t in the pool; too many and you wait for little gain.', 'Plot precision against candidate count on your eval set. Gains usually flatten between 30 and 100.'],
      c: ['warn', 'LLM re-rankers can add seconds. Keep their candidate pool small (10–20).'],
      o: { ret: { sub: 'top-20 / 50 / 100 / 200' }, rr: { s: 'hot' } },
      table: [['Candidates', 'Right chunk in pool', 'Precision@4', 'Added latency'], ['20', '86%', '81%', '~80 ms'], ['50', '94%', '88%', '~180 ms'], ['100', '96%', '89%', '~350 ms'], ['200', '97%', '89%', '~700 ms']], m: ['50 → 4', '#1', '88%', '!180 ms'] },
    { tag: 'SOLUTION', n: 'Threshold', h: 'Bonus: drop irrelevant chunks',
      p: ['Re-ranker scores are better calibrated than vector similarity. Drop chunks below a threshold so the model isn’t distracted by junk.', 'If nothing passes, that’s a strong "I don’t know" signal.'],
      c: ['tip', 'Fewer, better chunks often beat more chunks. Less noise, fewer tokens.'],
      o: { rr: { s: 'good', sub: 'score ≥ 0.3 only' }, top: { c: ['warranty: opened electronics', 'returns §3'], hl: [0] } }, d: ['- 2 low-score chunks dropped'], m: ['50 → 2', '#1', '+95%', '180 ms'] },
    { tag: 'PROBLEM', n: 'Failure modes', h: 'When the re-ranker gets it wrong',
      p: ['**Domain mismatch:** many re-rankers were trained on web search data; on legal clauses, code or non-English text they can rank worse than the retriever. **Truncation:** inputs past the model’s limit (often 512 tokens) are cut, so a long chunk’s key sentence may never be read.', '**The recall ceiling:** a re-ranker only reorders. If the right chunk isn’t in the 50 candidates, nothing changes.'],
      c: ['warn', 'Always compare "with" and "without" re-ranking on your own eval set. Never assume it helps.'],
      o: { top: { c: ['careers', 'shipping §1', 'refunds §1', 'returns §3'], hl: [], bad: [0] }, rr: { s: 'bad', sub: 'web-trained, 512-token limit' } }, f: [['q', 'ret', 'acc2'], ['ret', 'cands', 'good', 'top-50'], ['cands', 'rr', 'good'], ['rr', 'top', 'bad', 'worse order']], d: ['- Re-ranker hurts on out-of-domain text'], m: ['50 → 4', '!#9', '!45%', '180 ms'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When to skip re-ranking',
      p: ['Skip it when the right chunk is already in the top 4 almost always (small, clean corpora), when the latency budget is tight (autocomplete, voice), or when your problem is recall, not ranking.', 'In those cases, spend the effort on chunking, hybrid search or query rewriting instead.'],
      c: ['tip', 'Diagnose first: low recall@50 → fix retrieval; high recall@50 but low precision@4 → add a re-ranker.'],
      hide: ['rr', 'top'], o: { rr: { s: '', sub: 'cross-encoder' }, cands: { c: ['#1 warranty: opened electronics', '#2 returns §3', '#3 refunds §1'], hl: [0], bad: [] } }, f: [['q', 'ret', 'acc2'], ['ret', 'cands', 'good', 'already right']], m: ['4', '+#1', '+90%', '+40 ms'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: re-ranking',
      table: [['Stage', 'Model', 'Scale', 'Goal'], ['Retrieve', 'Bi-encoder / BM25', 'Millions', 'Recall'], ['Re-rank', 'Cross-encoder', '20–100', 'Precision'], ['Threshold', 'Re-ranker score', 'Top few', 'Drop junk'], ['Generate', 'LLM', '3–8 chunks', 'Answer']],
      c: ['tip', 'Re-ranking is one of the cheapest, highest-impact upgrades to any RAG system, when the right chunk is already in the pool.'],
      add: ['rr', 'top'], o: { rr: { s: 'good', sub: 'cross-encoder' }, cands: { c: ['#1 shipping §1', '#2 returns §3', '#3 careers', '#4 refunds §1', '…', '#7 warranty: opened electronics'], hl: [5], bad: [] }, top: { c: ['warranty: opened electronics', 'returns §3', 'refunds §1', 'shipping §1'], hl: [0], bad: [] } }, f: [['q', 'ret', 'acc2'], ['ret', 'cands', 'good', 'top-50'], ['cands', 'rr', 'good'], ['rr', 'top', 'good', 'top-4']], m: ['50 → 4', '+#1', '+88%', '180 ms'] },
  ],
  code: { title: 'LANGCHAIN', src: `from langchain.retrievers import ContextualCompressionRetriever
from langchain_cohere import CohereRerank

base = hybrid_retriever                      # returns ~50 candidates
reranker = CohereRerank(model="rerank-v3.5", top_n=4)
retriever = ContextualCompressionRetriever(base_compressor=reranker, base_retriever=base)
docs = retriever.invoke("Can I return opened headphones?")

# Open-source alternative (sentence-transformers):
# from sentence_transformers import CrossEncoder
# ce = CrossEncoder("BAAI/bge-reranker-base")
# scores = ce.predict([(query, d.page_content) for d in candidates])` },
  quiz: [
    ['Why can cross-encoders be more accurate than vector search?', ['Bigger vectors', 'They read query and document together', 'They use BM25'], 1, 'Joint encoding captures interactions between the texts.'],
    ['Typical pattern?', ['Re-rank millions', 'Retrieve ~50, re-rank to ~4', 'Skip retrieval'], 1, 'Cheap wide recall, then precise narrow ranking.'],
    ['Recall@50 is 60%. Will a re-ranker fix your answers?', ['Yes, it finds missing chunks', 'Mostly not: it only reorders candidates, so fix retrieval first', 'Only with an LLM re-ranker'], 1, 'A re-ranker can’t promote a chunk that isn’t in the candidate pool.'],
  ],
},

'smarter-chunks': {
  min: 11,
  learn: ['Separate the unit you search from the unit you send', 'Use parent-child (small-to-big) retrieval, and cap its cost', 'Use sentence-window retrieval', 'Add context to chunks before embedding, and price it', 'Choose by document type'],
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
    { tag: 'PROBLEM', n: 'One size', h: 'One chunk size forces a bad compromise',
      p: ['Index the whole 3,000-token section instead and the opposite happens: its vector averages revenue, margins, hiring and logistics, so it matches the revenue question only weakly and is often outranked.', 'Plain chunking makes you pick one size for two different jobs.'],
      c: ['warn', 'Searching and reading want different sizes. Stop forcing them to be the same.'],
      o: { child: { c: ['whole section (3,000 tokens)'], hl: [], bad: [0] }, send: { s: 'bad', l: 'OUTRANKED', t: '(section ranked #6, not sent)' } }, f: [['child', 'vdb', 'good'], ['q', 'vdb', 'acc2', 'weak match'], ['vdb', 'send', 'bad']], d: ['- Big chunk: blurred vector'], m: ['!low', '—', '!poor', '0.2×'] },
    { tag: 'SOLUTION', n: 'Parent-child', h: 'Parent-child: search small, return big',
      p: ['Index small child chunks for matching, but store a link to their **parent** section. On a hit, send the parent to the LLM.', 'Precision of small chunks, context of big ones.'],
      c: ['tip', 'LangChain’s `ParentDocumentRetriever` implements this with a vector store plus a document store.'],
      o: { child: { c: ['Revenue grew 12%', 'to ₹84 Cr', 'led by India', 'Margins fell 2 pts'], hl: [0], bad: [] }, send: { s: 'good', l: 'PARENT SENT', t: 'Q3 report, APAC: Revenue grew 12% to ₹84 Cr, led by India. Margins fell…' } }, f: [['child', 'vdb', 'good'], ['q', 'vdb', 'acc2'], ['vdb', 'send', 'good', 'child hit → parent']],
      d: ['+ Child matched, parent returned'], m: ['high', '+400 tokens', '+good', '1.2×'] },
    { tag: 'PROBLEM', n: 'Parent bloat', h: 'Parents can flood the prompt',
      p: ['Top-4 children can come from 4 different 3,000-token parents: 12,000 tokens per question. Or 3 of them come from the same parent, which then gets sent three times.', 'Deduplicate parents, cap parent size (split huge sections), and send fewer parents than you retrieved children.'],
      c: ['warn', 'Watch tokens per query when you switch to parent-child. It is easy to triple your bill.'],
      o: { child: { hl: [0, 1, 3] }, send: { s: 'bad', l: 'BLOATED', t: 'parent A ×3 + parent B = 12,000 tokens' } }, f: [['child', 'vdb', 'good'], ['q', 'vdb', 'acc2'], ['vdb', 'send', 'bad', '4 parents']], d: ['- Same parent sent 3 times'], m: ['high', '!12,000 tokens', 'good', '1.2×'] },
    { tag: 'CASE', n: 'The numbers', h: 'Case: parent-child on a 900-page report set',
      p: ['Children of ~400 tokens, parents of ~2,000 tokens (big sections split). The index holds 5× more vectors than with 2,000-token chunks, but each is sharper.', 'With parent deduplication and a cap of 3 parents per question, answer accuracy rose from 68% to 84% while tokens per query stayed near 6,000.'],
      c: ['key', 'Parent-child wins when questions are specific but answers need surrounding context: reports, manuals, policies.'],
      o: { send: { s: 'good', l: 'PARENT SENT', t: '3 unique parents ≈ 6,000 tokens' } }, f: [['child', 'vdb', 'good'], ['q', 'vdb', 'acc2'], ['vdb', 'send', 'good', 'dedupe, max 3']],
      table: [['Setup', 'Vectors', 'Tokens / query', 'Answer accuracy'], ['Plain 2,000-token chunks', '9,000', '8,000', '68%'], ['Plain 400-token chunks', '45,000', '1,600', '71%'], ['Parent-child, no dedupe', '45,000', '12,000', '83%'], ['Parent-child, dedupe + cap 3', '45,000', '6,000', '84%']],
      notes: ['Illustrative figures from one corpus.'], m: ['high', '6,000 tokens', '+84%', '5×'] },
    { tag: 'SOLUTION', n: 'Sentence window', h: 'Sentence window retrieval',
      p: ['Embed single sentences. On a hit, return the sentence plus N sentences before and after, a "window".', 'Good for dense prose where sections are long and a parent would be too big.'],
      c: ['tip', 'Window size (e.g. ±2 sentences) is tunable, like chunk size.'],
      o: { child: { c: ['s41: Revenue grew 12%…', 's42: Margins fell…'], hl: [0] }, send: { s: 'good', l: 'WINDOW SENT', t: '…Q3 APAC results. Revenue grew 12% to ₹84 Cr, led by India. Margins fell 2 pts…' } }, f: [['child', 'vdb', 'good'], ['q', 'vdb', 'acc2'], ['vdb', 'send', 'good', 'sentence ± 2']], m: ['high', '120 tokens', 'good', '15×'] },
    { tag: 'PROBLEM', n: 'Orphan chunks', h: 'Chunks that don’t say what they’re about',
      p: ['A chunk reading "It grew 12% year over year" never mentions the company, region or quarter. Its embedding can’t match "APAC Q3 revenue".', 'Pronouns and implicit context are everywhere in real documents.'],
      c: ['warn', 'A chunk that only makes sense with its neighbours is invisible to search.'],
      o: { child: { c: ['It grew 12% YoY', 'This was led by India'], hl: [], bad: [0, 1] }, send: { s: 'bad', l: 'MISSED', t: '(not retrieved)' } }, f: [['child', 'vdb', 'good'], ['q', 'vdb', 'acc2'], ['vdb', 'send', 'bad']], d: ['- Chunk lacks entity and time'], m: ['!low', '—', '!poor', '1×'] },
    { tag: 'SOLUTION', n: 'Contextual', h: 'Contextual retrieval: add a context line',
      p: ['Before embedding, prepend a short, LLM-generated context to each chunk: "From Acme Q3 2026 report, APAC section: It grew 12% YoY…". Do this for both the vector and the keyword (BM25) index.', 'Anthropic reported that this cut failed retrievals by about a third with embeddings alone, about half with keyword search added, and about two thirds with re-ranking on top.'],
      c: ['tip', 'The context line is written once per chunk at indexing time, not per query.'],
      o: { child: { c: ['[Acme Q3 2026 · APAC] It grew 12% YoY', '[Acme Q3 2026 · APAC] Led by India'], bad: [], hl: [0] }, send: { s: 'good', l: 'FOUND', t: '[Acme Q3 2026 · APAC] It grew 12% YoY…' } },
      f: [['child', 'vdb', 'good'], ['q', 'vdb', 'acc2'], ['vdb', 'send', 'good']], d: ['+ Context line per chunk'], m: ['+high', '200 tokens', '+good', '1.1×'] },
    { tag: 'CASE', n: 'Pricing it', h: 'Case: what contextual retrieval costs to build',
      p: ['500 documents of ~8,000 tokens, cut into 10,000 chunks. Each context call must read the whole document plus the chunk: 10,000 × 8,000 = **80M input tokens** without caching.', 'With **prompt caching**, each document is written to the cache once, and the other 19 calls per document read it at roughly a tenth of the price: about **12M token-equivalents**, a 6–7× saving. Outputs are only ~50 tokens per chunk.'],
      c: ['key', 'Group chunks by document and process them back to back, so the cached document is reused while it is still warm.'],
      o: { doc: { l: 'WHOLE DOC (cached)', t: 'Acme Q3 2026 report, 8,000 tokens, cached once, read 20× at ~10% price' }, send: { s: '', l: 'BUILD COST', t: '80M tokens → ~12M with caching' } }, f: [['doc', 'child', 'acc2', '×20'], ['child', 'vdb', 'good']],
      table: [['', 'No caching', 'With caching'], ['Document reads', '10,000 × 8,000', '500 writes + 9,500 cached reads'], ['Input token-equivalents', '~80M', '~12M'], ['Output tokens', '~0.5M', '~0.5M'], ['One-time?', 'Yes, plus changed docs', 'Yes, plus changed docs']] },
    { tag: 'TRADE-OFF', n: 'Choose', h: 'Pick per document type, and when not to bother',
      p: ['Long reports and manuals → parent-child. Narrative prose → sentence windows. Documents with heavy implicit context → contextual retrieval. These combine.', 'Skip all of them when chunks are already small and self-contained (FAQ entries, product records): plain chunks work, and each technique adds indexing complexity.'],
      c: ['warn', 'Bigger parents mean more tokens per query. Cap parent size, and evaluate before adopting.'],
      o: { doc: { l: 'SECTION (parent)', t: 'Q3 report, APAC: Revenue grew 12% to ₹84 Cr, led by India. Margins fell 2 pts due to logistics…' }, send: { l: 'BY DOC TYPE', t: 'reports → parent-child\nprose → windows\nimplicit context → contextual\nFAQs → plain' } }, f: [['child', 'vdb', 'good'], ['q', 'vdb', 'acc2'], ['vdb', 'send', 'acc2']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: smarter chunks',
      table: [['Technique', 'Search unit', 'Sent to LLM', 'Watch out'], ['Plain chunks', 'Chunk', 'Same chunk', 'One size for two jobs'], ['Parent-child', 'Small child', 'Parent section', 'Dedupe + cap parents'], ['Sentence window', 'Sentence', 'Sentence ± N', 'Index size'], ['Contextual', 'Chunk + context line', 'Same', 'Build cost: cache it']],
      c: ['tip', 'Decouple what you match from what you show.'],
      o: { child: { c: ['[Acme Q3 2026 · APAC] Revenue grew 12%', '[Acme Q3 2026 · APAC] Margins fell'], hl: [0] }, send: { s: 'good', l: 'PARENT SENT', t: 'Q3 report, APAC: Revenue grew 12% to ₹84 Cr, led by India…' } }, f: [['child', 'vdb', 'good'], ['q', 'vdb', 'acc2'], ['vdb', 'send', 'good', 'child hit → parent']], m: ['+high', '+~2,000 tokens', '+good', '5×'] },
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
parents = retriever.invoke("How did APAC revenue change in Q3?")   # returns parents (deduplicated)
context = parents[:3]                                                # cap what you send` },
  quiz: [
    ['Parent-child retrieval searches over…', ['Parents', 'Small children, returning parents', 'Whole documents'], 1, 'Match on precise children, read the fuller parent.'],
    ['What does contextual retrieval add?', ['A re-ranker', 'A short context line to each chunk before indexing', 'More overlap'], 1, 'Chunks become self-describing.'],
    ['After switching to parent-child, cost per query tripled. Likely cause?', ['Children are too small', 'Many hits map to big or duplicate parents', 'The re-ranker is slow'], 1, 'Deduplicate parents and cap how many (and how big) you send.'],
  ],
},

'graphrag': {
  min: 11,
  learn: ['Spot questions that top-k retrieval can’t answer', 'Extract entities and relationships into a graph, and resolve duplicates', 'Traverse multi-hop connections with a graph query', 'Use community summaries for global questions', 'Weigh GraphRAG’s indexing cost, and when not to use it'],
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
    { tag: 'PROBLEM', n: 'Why top-k fails', h: 'Why similarity search can’t follow the chain',
      p: ['The question mentions "suppliers", "Chennai port" and "strike". The five most similar chunks are all news articles about the strike. The contract saying "Kaveri Steel ships via BlueSea" mentions neither the port nor the strike, so it scores low.', 'Raising k to 50 doesn’t help much: the missing links are about *different words*, not slightly lower-ranked ones.'],
      c: ['warn', 'Multi-hop questions fail silently in plain RAG: the model answers from the one hop it saw.'],
      o: { vec: { s: 'bad', sub: 'top-5: all strike news' }, ans: { t: 'There is a strike at Chennai port. (No suppliers named.)' } }, d: ['- Hops 2 and 3 never retrieved'] },
    { tag: 'SOLUTION', n: 'Extract graph', h: 'Build a knowledge graph',
      p: ['At indexing time, an LLM extracts **entities** (companies, places, products) and **relationships** ("ships via", "uses port", "supplies") from every chunk.', 'They’re stored as a graph: nodes and edges, each linked back to the source chunk it came from.'],
      c: ['tip', 'Store graphs in Neo4j or a similar graph database, or a lightweight in-memory graph for small corpora.'],
      add: ['a', 'b', 'c', 'd'], hide: ['vec'], o: { vec: { s: '', sub: '' } }, f: [['b', 'a', 'acc2', 'uses port'], ['c', 'b', 'acc2', 'ships via'], ['d', 'b', 'acc2', 'ships via']],
      d: ['+ 12k entities, 31k relationships'], m: ['3', '—', '!LLM pass over corpus', '—'] },
    { tag: 'CONCEPT', n: 'Triples', h: 'What the extractor actually produces',
      p: ['Each fact becomes a **triple**: (subject, relation, object), plus the id of the chunk it came from. "Kaveri Steel’s coils are shipped by BlueSea Logistics" → (Kaveri Steel, SHIPS_VIA, BlueSea).', 'A **schema** (allowed entity and relation types) keeps extraction consistent; without one, the LLM invents "transported_by", "uses_shipper" and "ships with" for the same idea.'],
      c: ['key', 'A narrow schema (5–10 relation types) gives a cleaner, more useful graph than "extract everything".'],
      o: { ans: { s: '', l: 'EXTRACTED TRIPLES', t: '(Kaveri Steel, SHIPS_VIA, BlueSea) ← contracts-44\n(BlueSea, USES_PORT, Chennai port) ← logistics-7' } }, f: [['b', 'a', 'acc2', 'USES_PORT'], ['c', 'b', 'acc2', 'SHIPS_VIA'], ['d', 'b', 'acc2', 'SHIPS_VIA']] },
    { tag: 'PROBLEM', n: 'Entity resolution', h: 'One company, three names',
      p: ['The contract says "BlueSea Ltd", the logistics doc says "Blue Sea Shipping", an email says "BSL". Extracted naively, that’s three separate nodes, and the chain port → shipper → supplier is broken.', '**Entity resolution** merges them: normalise names, compare embeddings of names and descriptions, and keep a table of aliases.'],
      c: ['warn', 'Unresolved duplicates are the most common reason graph queries return nothing.'],
      o: { b: { s: 'bad', badge: '3 NAMES', sub: 'BlueSea Ltd / Blue Sea / BSL' }, ans: { s: 'bad', l: 'BROKEN CHAIN', t: 'Chennai port → "Blue Sea Shipping" (no suppliers)\n"BlueSea Ltd" ← Kaveri Steel, Nila Parts' } }, f: [['b', 'a', 'dim', '?'], ['c', 'b', 'acc2'], ['d', 'b', 'acc2']], d: ['- Duplicate nodes break the path'] },
    { tag: 'SOLUTION', n: 'Traverse', h: 'Answer by walking the graph',
      p: ['Find the entity in the question (Chennai port), walk the edges: port ← BlueSea ← suppliers. Pull the source chunks for those facts and give them to the LLM.', 'The answer cites all three documents.'],
      c: ['key', 'Graph traversal handles "who is connected to what" questions that similarity search can’t.'],
      o: { a: { s: 'bad', badge: 'STRIKE' }, b: { s: '', badge: null, sub: 'aliases merged' }, c: { s: 'hot' }, d: { s: 'hot' }, ans: { s: 'good', l: 'ANSWER', t: 'Kaveri Steel and Nila Parts ship via BlueSea, which uses Chennai port. [news-1102] [logistics-7] [contracts-44, 51]' } },
      f: [['a', 'b', 'bad', 'affects'], ['b', 'c', 'bad'], ['b', 'd', 'bad']], d: ['+ 3-hop path found'], m: ['3', '+yes', 'paid once', '1.2 s'] },
    { tag: 'CONCEPT', n: 'Graph query', h: 'From question to graph query',
      p: ['Two ways to traverse. **Fixed patterns**: you write the query for common question shapes ("suppliers affected by an event at place X") and the LLM only fills in X. **Text-to-query**: the LLM writes the graph query (e.g. Cypher) itself, which is flexible but can be wrong.', 'Most production systems start with fixed patterns and add text-to-query with validation for the long tail.'],
      c: ['tip', 'Give the LLM the graph schema and run its queries read-only, with a row limit and a timeout.'],
      o: { ans: { s: '', l: 'CYPHER', t: 'MATCH (p:Port {name:"Chennai"})<-[:USES_PORT]-(s:Shipper)<-[:SHIPS_VIA]-(x:Supplier) RETURN x.name' } } },
    { tag: 'SOLUTION', n: 'Global questions', h: 'Community summaries for "big picture" questions',
      p: ['"What are the main supply-chain risks across all reports?" No top-k is enough. Microsoft’s GraphRAG clusters the graph into **communities** (tightly connected groups of entities) and pre-writes a summary of each.', 'Global questions are answered from those summaries, map-reduce style: answer per community, then combine.'],
      c: ['tip', 'Use community summaries for corpus-wide themes; use local traversal for specific entities.'],
      o: { a: { s: 'acc' }, b: { s: 'acc' }, c: { s: 'acc' }, d: { s: 'acc' }, ans: { s: 'good', l: 'GLOBAL ANSWER', t: 'Top risks: port concentration (Chennai), single shipper (BlueSea), steel price swings… [8 community summaries]' } }, f: [['a', 'b', 'acc2'], ['b', 'c', 'acc2'], ['b', 'd', 'acc2']] },
    { tag: 'CASE', n: 'The cost', h: 'Case: building a graph over 20,000 chunks',
      p: ['Extraction is one LLM call per chunk: about 1,000 input tokens (instructions + schema + chunk) and 300 output tokens. For 20,000 chunks that is **20M input + 6M output tokens**, before community summaries and entity resolution.', 'With a small, cheap model this costs tens of dollars and a few hours; with a frontier model, hundreds. Re-extraction is needed whenever documents change.'],
      c: ['key', 'Plain vector indexing of the same corpus costs well under a dollar. The graph is a 100× investment: make sure the questions need it.'],
      o: { a: { s: 'bad', badge: null }, b: { s: '' }, c: { s: '' }, d: { s: '' }, ans: { s: '', l: 'BUILD COST', t: '20,000 extraction calls · 26M tokens · hours\nvs vector index: < $1, minutes' } }, f: [['b', 'a', 'acc2'], ['c', 'b', 'acc2'], ['d', 'b', 'acc2']],
      table: [['Stage', 'Work', 'Rough cost'], ['Entity + relation extraction', '20,000 LLM calls', '26M tokens'], ['Entity resolution', 'Embeddings + merges', 'small'], ['Community summaries', '~1 call per community', 'a few M tokens'], ['Vector index (for comparison)', '20,000 embeddings', '~8M tokens, < $1']], m: ['3', 'yes', '!high', '1.2 s'] },
    { tag: 'TRADE-OFF', n: 'When not to', h: 'When GraphRAG is overkill',
      p: ['Most questions ("what is our refund window?") are single-hop: vector or hybrid RAG answers them better and cheaper. If the "relationships" you need are already in a database (orders → customers), query the database instead of extracting a graph from text.', 'Add a graph where questions are genuinely relational and the links live in unstructured text: supply chains, investigations, research literature.'],
      c: ['warn', 'Keep vector RAG as the default and route only relational questions to the graph.'],
      hide: ['a', 'b', 'c', 'd'], add: ['vec'], o: { vec: { s: 'good', sub: 'hybrid: default path' }, q: { t: 'What is our refund window?' }, ans: { s: 'good', l: 'ANSWER', t: '30 days with receipt. [refunds §1] (no graph needed)' } }, f: [['q', 'vec', 'acc2'], ['vec', 'ans', 'good']], m: ['1', '+yes', '+low', '+0.4 s'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: GraphRAG',
      table: [['Question type', 'Best tool'], ['"What does policy X say?"', 'Vector / hybrid RAG'], ['"Who is connected to X?"', 'Graph traversal'], ['"Main themes across everything?"', 'Community summaries'], ['Links already in a database', 'SQL, not a graph'], ['Both kinds of question', 'Route: vectors + graph']],
      c: ['tip', 'GraphRAG shines on connected domains: supply chains, fraud, research literature, org knowledge.'],
      add: ['a', 'b', 'c', 'd'], hide: ['vec'], o: { q: { t: 'Which of our suppliers are affected by the Chennai port strike?' }, a: { s: 'bad', badge: 'STRIKE' }, c: { s: 'hot' }, d: { s: 'hot' }, ans: { s: 'good', l: 'ANSWER', t: 'Kaveri Steel and Nila Parts ship via BlueSea, which uses Chennai port. [news-1102] [logistics-7] [contracts-44, 51]' } }, f: [['a', 'b', 'bad', 'affects'], ['b', 'c', 'bad'], ['b', 'd', 'bad']], m: ['3', '+yes', 'paid once', '1.2 s'] },
  ],
  code: { title: 'GRAPH QUERY (networkx sketch)', src: `import networkx as nx

G = nx.MultiDiGraph()
for s, rel, o, chunk_id in triples:              # from the LLM extraction pass
    G.add_edge(resolve(s), resolve(o), rel=rel, source=chunk_id)   # resolve() merges aliases

def affected_suppliers(port):
    out = []
    for shipper, _, e in G.in_edges(port, data=True):
        if e["rel"] != "USES_PORT": continue
        for supplier, _, e2 in G.in_edges(shipper, data=True):
            if e2["rel"] == "SHIPS_VIA":
                out.append((supplier, [e["source"], e2["source"]]))   # keep citations
    return out

print(affected_suppliers("Chennai port"))` },
  quiz: [
    ['Which question needs GraphRAG most?', ['What is our refund window?', 'Which suppliers are linked to a strike-hit port?', 'Summarise this PDF'], 1, 'It requires multi-hop relationships.'],
    ['Main cost of GraphRAG?', ['Query latency only', 'LLM extraction over the whole corpus', 'Vector storage'], 1, 'Building the graph requires processing every chunk.'],
    ['A graph query returns nothing though the facts are in the documents. Likely cause?', ['Too few community summaries', 'The same entity was extracted under different names', 'The embedding model is too small'], 1, 'Unresolved aliases split one entity into several nodes and break the path.'],
  ],
},

'agentic-rag': {
  min: 11,
  learn: ['Contrast fixed pipelines with agent-driven retrieval', 'Let the model decide whether and where to retrieve', 'Grade and retry retrieval', 'Trace one agentic answer with real timings', 'Cap loops, evaluate trajectories, and know when not to'],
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
      p: ['A fixed pipeline retrieves top-k from one index for every message and passes whatever it gets to the model.', 'Real questions need different sources, sometimes none, sometimes several rounds.'],
      c: ['key', 'Agentic RAG puts retrieval under the model’s control, as a **tool** it can call, skip, repeat or route.'],
      show: ['user', 'agent', 'docs'], f: [['user', 'agent', 'good'], ['agent', 'docs', 'acc2', 'always']], m: ['1 always', '1', '74%', '1.5 s'] },
    { tag: 'PROBLEM', n: 'Three failures', h: 'Where the fixed pipeline breaks',
      p: ['"thanks!" triggers a search and 4 random chunks. "Where is order #4411?" searches policy docs, which can’t know. And when retrieval returns the wrong chunks, nothing notices: the model answers from them anyway.', 'One index, one search, no checking.'],
      c: ['warn', 'A fixed pipeline can’t skip, can’t choose a source, and can’t tell that it failed.'],
      add: ['ans'], o: { ans: { s: 'bad', l: 'ANSWER', t: '"Where is #4411?" → refund policy text' } }, f: [['user', 'agent', 'good'], ['agent', 'docs', 'bad', 'wrong source'], ['docs', 'ans', 'bad']], d: ['- Wrong source, no check'], m: ['1 always', '1', '!74%', '1.5 s'] },
    { tag: 'SOLUTION', n: 'Decide', h: 'Retrieve only when needed',
      p: ['Give the model a `search_policies` tool. For "thanks!" it just replies. For a policy question it calls the tool.', 'Fewer pointless retrievals, faster small talk.'],
      c: ['tip', 'Describe each tool precisely: when to use it and what it returns. The description is the routing logic.'],
      o: { ans: { s: '', t: '"thanks!" → reply, no retrieval' } }, f: [['user', 'agent', 'good'], ['agent', 'ans', 'good', 'no tool']], d: ['- Unnecessary retrievals'], m: ['0–1', '0–1', '74%', '+0.6 s'] },
    { tag: 'SOLUTION', n: 'Route', h: 'Route to the right source',
      p: ['"Where is my order #4411 and can I still return it?" needs the **orders database** (status, date) *and* **policy docs** (return window).', 'With several tools, the agent picks the sources the question needs.'],
      c: ['key', 'Not all knowledge is text. Structured facts belong in SQL or APIs, exposed as tools.'],
      add: ['sql', 'web'], o: { ans: { t: 'Order #4411 delivered 12 days ago; returns allowed within 30 days [orders, policy §3]', s: 'good' } },
      f: [['user', 'agent', 'good'], ['agent', 'sql', 'acc2', 'order status'], ['agent', 'docs', 'acc2', 'return rule'], ['docs', 'ans', 'good'], ['sql', 'ans', 'good']], d: ['+ 2 sources combined'], m: ['2', '+2', '+86%', '2.4 s'] },
    { tag: 'SOLUTION', n: 'Grade & retry', h: 'Check results, retry if poor',
      p: ['A grader (an LLM call or the agent itself) judges if retrieved chunks are relevant. If not, the agent rewrites the query or tries another source (the **Corrective RAG** pattern).', 'This catches the "wrong chunk" failure before it becomes a wrong answer.'],
      c: ['tip', 'Self-RAG / CRAG patterns: retrieve → grade → (rewrite → retrieve) → generate → check grounding.'],
      add: ['grade'], o: { ans: { s: '', t: 'try 1 irrelevant → rewrite → try 2 found it' } }, f: [['agent', 'docs', 'acc2', 'try 1'], ['docs', 'grade', 'bad', 'irrelevant'], ['grade', 'agent', 'good', 'rewrite'], ['agent', 'web', 'acc2', 'try 2']],
      d: ['+ Relevance grading', '+ 1 retry with rewritten query'], m: ['2–3', '2', '+91%', '3.8 s'] },
    { tag: 'CASE', n: 'One trace', h: 'Case: one agentic answer, step by step',
      p: ['"Can I still return order #4411, a pair of opened headphones?" The trace shows five model or tool steps. The agent called two tools in parallel, graded the policy chunks (first set was about shipping, so it rewrote and searched again), then answered.', 'Total: **3.4 s** and **4 LLM calls**, versus 1.5 s and 1 call for the fixed pipeline, which answered wrongly.'],
      c: ['key', 'Read traces, not just answers. The trace shows where the time and the mistakes went.'],
      o: { ans: { s: 'good', t: 'Delivered 12 days ago; opened electronics get store credit within 30 days [orders] [policy §4]' } }, f: [['agent', 'sql', 'acc2', '0.1 s'], ['agent', 'docs', 'acc2', '0.2 s ×2'], ['docs', 'grade', 'good', '0.5 s'], ['grade', 'agent', 'good'], ['agent', 'ans', 'good', '1.6 s']],
      table: [['Step', 'What happened', 'Time'], ['1. Plan (LLM)', 'Call order_status + search_policies', '0.6 s'], ['2. Tools (parallel)', 'Order: delivered 12 days ago; policy: shipping chunks', '0.2 s'], ['3. Grade (LLM)', 'Policy chunks irrelevant → rewrite', '0.5 s'], ['4. Search again', '"opened electronics return" → §4', '0.2 s'], ['5. Answer (LLM)', 'Cites order + §4', '1.6 s']], m: ['3', '2', '+92%', '3.4 s'] },
    { tag: 'PROBLEM', n: 'Failure modes', h: 'New ways to fail',
      p: ['Agents add their own failures: **wrong tool** (searching the web for an internal policy), **loops** (search, grade, rewrite, search the same thing again), **over-retrieval** (calling every tool "to be safe"), and **tool errors** handled badly (a SQL timeout turned into "your order doesn’t exist").', 'Each looks like a reasonable step on its own; only the trace reveals the pattern.'],
      c: ['warn', 'Return clear error messages from tools, and tell the agent what to do when a tool fails.'],
      o: { web: { s: 'bad', badge: 'WRONG TOOL' }, ans: { s: 'bad', t: 'Searched the web 4 times for an internal policy' } }, f: [['agent', 'web', 'bad', '×4'], ['web', 'grade', 'bad'], ['grade', 'agent', 'bad', 'retry']], d: ['- Loop on the wrong source'], m: ['!6', '1', '!60%', '!9 s'] },
    { tag: 'TRADE-OFF', n: 'Loops', h: 'Autonomy costs time and money',
      p: ['Each decision is an LLM call. An agent can loop: search, grade, rewrite, search again… A 1.5 s answer becomes 8 s and 5× the cost.', 'Set a maximum number of steps and fall back gracefully: answer with what you have, or say you couldn’t find it.'],
      c: ['warn', 'Always cap iterations (e.g. 3 retrievals) and log every step. Unbounded agents are unbounded bills.'],
      o: { web: { s: '', badge: null }, agent: { badge: 'MAX 3' }, ans: { s: '', t: 'After 3 tries: "I couldn’t find this; here is what I found…"' } }, f: [['agent', 'docs', 'acc2', '≤ 3'], ['docs', 'grade', 'good'], ['grade', 'agent', 'good']], m: ['≤ 3', '2', '91%', '3.8 s'] },
    { tag: 'SOLUTION', n: 'Evaluate trajectories', h: 'Evaluate the path, not only the answer',
      p: ['Score each test question on the final answer *and* the trajectory: did it pick the right tools, how many steps, how many tokens, did it stop?', 'A change that keeps accuracy flat but doubles steps per question is a regression you would otherwise miss.'],
      c: ['tip', 'Track tool-choice accuracy, steps per question and cost per question on every release (Module 08).'],
      o: { grade: { l: 'Trajectory eval', sub: 'tools · steps · cost', s: 'good' }, ans: { s: 'good', l: 'EVAL', t: 'right tool 94% · 2.3 steps · $0.011/q' } }, f: [['agent', 'grade', 'acc2', 'trace'], ['grade', 'ans', 'good', 'scores']] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When a fixed pipeline is the better choice',
      p: ['One source, predictable questions, a strict latency budget, or a need for fully predictable cost: keep the fixed pipeline. It is easier to test and debug.', 'A middle ground is a **router**: one cheap classification call picks a fixed pipeline per question type, with no open-ended loop.'],
      c: ['tip', 'Start with a fixed pipeline; move to agentic RAG when questions need routing, multiple sources or self-correction.'],
      hide: ['web', 'grade'], o: { agent: { l: 'Router', sub: '1 classification call', badge: null, i: 'route' }, ans: { s: 'good', l: 'ROUTED', t: 'policy question → RAG pipeline; order question → SQL pipeline' } }, f: [['user', 'agent', 'good'], ['agent', 'docs', 'acc2', 'policy'], ['agent', 'sql', 'acc2', 'orders']], m: ['1', '1', '85%', '+1.7 s'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: agentic RAG',
      table: [['', 'Fixed RAG', 'Router', 'Agentic RAG'], ['Retrieval', 'Always, once', 'Once, chosen source', 'When needed, maybe repeated'], ['Sources', 'One index', 'Several, one per question', 'Docs, SQL, APIs, web'], ['Self-check', 'None', 'None', 'Grade + retry'], ['Latency/cost', 'Predictable', 'Predictable', 'Variable: cap it'], ['Build with', 'Chain', 'Chain + classifier', 'LangGraph']],
      c: ['tip', 'Pick the least autonomy that answers your questions well.'],
      add: ['web', 'grade'], o: { agent: { l: 'Agent (LLM)', sub: 'decides next step', i: 'brain', badge: 'MAX 3' }, grade: { l: 'Relevance grader', sub: '', s: '' }, ans: { s: 'good', l: 'ANSWER', t: 'Order #4411 delivered 12 days ago; returns allowed within 30 days [orders, policy §3]' } }, f: [['user', 'agent', 'good'], ['agent', 'sql', 'acc2'], ['agent', 'docs', 'acc2'], ['docs', 'grade', 'good'], ['grade', 'agent', 'good'], ['agent', 'ans', 'good']], m: ['≤ 3', '+2', '+91%', '3.4 s'] },
  ],
  code: { title: 'LANGGRAPH', src: `from langchain_core.tools import tool
from langgraph.prebuilt import create_react_agent

@tool
def search_policies(query: str) -> str:
    """Search return/refund/warranty policy documents. Use for policy questions."""
    return "\\n".join(d.page_content for d in policy_retriever.invoke(query))

@tool
def order_status(order_id: str) -> dict:
    """Look up delivery date and status for an order ID like 4411.
    Returns {"error": ...} if the order system is unavailable."""
    try:
        return db.get_order(order_id)
    except TimeoutError:
        return {"error": "order system timed out; tell the user to retry"}

agent = create_react_agent(llm, tools=[search_policies, order_status])
agent.invoke({"messages": [("user", "Can I still return order 4411?")]}, {"recursion_limit": 8})` },
  quiz: [
    ['What makes RAG "agentic"?', ['A bigger model', 'The model decides when and where to retrieve', 'More chunks'], 1, 'Retrieval becomes a tool under the model’s control.'],
    ['Essential safeguard?', ['Temperature 1', 'A cap on steps / retrievals', 'No grading'], 1, 'Bound loops to control latency and cost.'],
    ['Accuracy is unchanged after a prompt edit, but cost per question doubled. What revealed it?', ['The final-answer score', 'Trajectory metrics: steps and tokens per question', 'User thumbs-up rate'], 1, 'Agent regressions often show up in the path (more steps), not the answer.'],
  ],
},

'long-context-vs-rag': {
  min: 10,
  learn: ['Compare long-context prompting with RAG', 'Do the cost and latency maths at real volume', 'Know where long context wins, and where it degrades', 'Combine both with caching', 'Choose per use case and defend it in an interview'],
  met: ['Tokens / query', 'Cost / query', 'Latency', 'Accuracy'],
  nodes: {
    q: { k: 'text', x: 170, y: 120, w: 260, l: 'QUESTION', t: 'What does clause 14 say about termination?' },
    lc: { x: 500, y: 90, l: 'Long context', i: 'layers', sub: 'whole contract: 180k tokens', w: 230 },
    rag: { x: 500, y: 300, l: 'RAG', i: 'search', sub: '5 chunks: 3k tokens', w: 230 },
    llm: { x: 830, y: 200, l: 'LLM', i: 'llm', w: 150 },
    calc: { k: 'text', x: 830, y: 420, w: 280, l: 'COST', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Big windows', h: 'Windows are now huge',
      p: ['Models accept 200k to over 1M tokens: a whole contract, a codebase, a book. Why chunk and retrieve at all? Just send everything.', 'For some cases, that’s exactly right.'],
      c: ['key', 'Long context and RAG are complementary tools, not rivals.'],
      show: ['q', 'lc', 'llm'], f: [['q', 'lc', 'acc2'], ['lc', 'llm', 'good', '180k tokens']], m: ['180k', '$0.54', '22 s', '93%'] },
    { tag: 'SOLUTION', n: 'Where it wins', h: 'Long context wins on whole-document reasoning',
      p: ['"Summarise this contract", "find contradictions between sections", "explain this whole module": tasks that need *everything* at once.', 'No retrieval errors: the answer can’t be "not retrieved". No chunking, no index, no pipeline to maintain.'],
      c: ['tip', 'One document, many questions? Long context + **prompt caching** makes repeated questions cheap.'],
      o: { q: { t: 'Find contradictions between sections 4 and 14.' }, lc: { s: 'good' } }, m: ['180k', '$0.54', '22 s', '+95%'] },
    { tag: 'PROBLEM', n: 'Cost & speed', h: 'But you pay for every token, every time',
      p: ['180k input tokens per question: ~20 s and ~$0.50 per call. A RAG prompt with 5 chunks is ~3k tokens.', 'And 5,000 documents don’t fit in any window.'],
      c: ['warn', 'Latency and cost scale with context length. Long context doesn’t scale to large or growing corpora.'],
      add: ['rag'], o: { q: { t: 'What does clause 14 say about termination?' }, lc: { s: 'bad' } }, f: [['q', 'lc', 'acc2'], ['lc', 'llm', 'bad', '180k'], ['q', 'rag', 'acc2'], ['rag', 'llm', 'good', '3k']],
      d: ['~ Long context: $0.54, 22 s', '~ RAG: $0.009, 1.5 s'], m: ['!180k vs 3k', '!$0.54 vs $0.009', '!22 s vs 1.5 s', '93% vs 89%'] },
    { tag: 'CASE', n: 'The maths', h: 'Case: 10,000 questions a day',
      p: ['Assume an input price of **$3 per million tokens**. Long context: 180,000 tokens × $3/M = **$0.54** per question, **$5,400 a day**. RAG: 3,000 tokens = **$0.009** per question, **$90 a day**.', 'Speed follows the same shape: the model must process every input token before the first output token, so 180k tokens means many seconds of waiting.'],
      c: ['key', 'Always multiply by volume. A cost that looks small per call decides the architecture at 10,000 calls a day.'],
      add: ['calc'], o: { lc: { s: '' }, calc: { t: 'long context: $5,400/day\nRAG: $90/day' } },
      table: [['', 'Long context', 'RAG (5 chunks)', 'RAG → 3 full sections'], ['Input tokens', '180,000', '3,000', '25,000'], ['Cost / question', '$0.54', '$0.009', '$0.075'], ['Cost / day (10k q)', '$5,400', '$90', '$750'], ['Typical latency', '~20 s', '~1.5 s', '~4 s']],
      notes: ['Price is an assumption for the arithmetic; plug in your model’s current rates.'] },
    { tag: 'PROBLEM', n: 'Lost in the middle', h: 'More context isn’t always better reading',
      p: ['Models find facts near the start and end of a long prompt more reliably than facts buried in the middle. Accuracy on "needle" questions often drops as context grows, and irrelevant text can distract the model into using the wrong clause.', 'Benchmarks that find one planted sentence overstate real performance on questions that need several scattered facts.'],
      c: ['warn', 'Test long-context accuracy on *your* documents and question types before trusting it, especially past ~100k tokens.'],
      o: { lc: { s: 'hot', sub: 'clause 14 is at token 92,000' }, calc: { s: 'bad', l: 'ACCURACY', t: 'clause near start: 96%\nclause mid-document: 84%' } }, f: [['q', 'lc', 'acc2'], ['lc', 'llm', 'bad', 'mid-context'], ['q', 'rag', 'acc2'], ['rag', 'llm', 'good', '3k']], d: ['- Facts in the middle recalled less often'], m: ['180k', '$0.54', '22 s', '!84%'] },
    { tag: 'SOLUTION', n: 'Caching', h: 'Prompt caching changes the maths for one document',
      p: ['If many questions hit the **same** large document, cache it. The first call writes the cache; later calls within the cache lifetime read the cached prefix at a fraction of the normal input price (often around a tenth) and start answering faster.', 'Put the stable document first and the changing question last, so the prefix is identical on every call.'],
      c: ['tip', 'Caching helps one big, stable, frequently-asked document. It does not help a corpus too big to fit.'],
      o: { lc: { s: 'good', sub: 'contract cached', badge: 'CACHED' }, calc: { s: 'good', l: 'COST', t: 'first call: $0.54+\nlater calls: ~$0.06 each' } }, f: [['q', 'lc', 'acc2'], ['lc', 'llm', 'good', 'cached prefix'], ['q', 'rag', 'dim'], ['rag', 'llm', 'dim']], d: ['+ Cached prefix: ~10× cheaper reads'], m: ['180k (cached)', '+~$0.06', '6 s', '93%'] },
    { tag: 'SOLUTION', n: 'Combine', h: 'Best of both: retrieve, then read generously',
      p: ['Use RAG to pick the relevant **documents or sections**, then pass them in full (tens of thousands of tokens) instead of tiny chunks.', 'Cache stable documents. You get scale *and* rich context.'],
      c: ['key', 'Modern pattern: retrieval narrows *which* docs; long context reads them deeply.'],
      o: { lc: { s: '', badge: null, sub: 'whole contract: 180k tokens' }, rag: { s: 'good', l: 'RAG → full sections', sub: '3 sections: 25k tokens' }, calc: { s: '', l: 'COST', t: '$0.075 / question\n~4 s · 95% accuracy' } }, f: [['q', 'rag', 'acc2'], ['rag', 'llm', 'good', '25k']], m: ['25k', '$0.08', '4 s', '+95%'] },
    { tag: 'CONCEPT', n: 'Permissions', h: 'What long context can’t do: per-user access and freshness',
      p: ['A shared long prompt is the same for every user, so it can only contain what *everyone* may read. RAG filters per user at retrieval time.', 'And a changing corpus means rebuilding the giant prompt (and losing the cache) on every change, while RAG re-indexes one document.'],
      c: ['tip', 'Permissions and freshness are often the deciding factors, not cost.'],
      o: { rag: { l: 'RAG', sub: 'filtered per user · re-index 1 doc' }, calc: { l: 'ACCESS', t: 'long context: one prompt for all\nRAG: only what this user may read' } }, f: [['q', 'rag', 'acc2', 'user groups'], ['rag', 'llm', 'good']] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to retrieve, and when not to stuff',
      p: ['**Skip RAG** when the knowledge is one document that fits comfortably, questions need the whole thing, volume is low, and everyone may read it. Building a pipeline would be wasted effort.', '**Skip long context** when the corpus is large or growing, volume is high, latency matters, or access differs per user.'],
      c: ['tip', 'Interview answer to "is RAG dead?": no. Long context replaced RAG for small corpora; for large, changing, permissioned ones, retrieval still decides what the model reads.'],
      o: { calc: { l: 'DECIDE', t: 'fits + low volume + shared → long context\nbig / busy / private → RAG' } }, f: [['q', 'lc', 'acc2', 'small corpus'], ['q', 'rag', 'acc2', 'large corpus'], ['lc', 'llm', 'good'], ['rag', 'llm', 'good']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: long context vs RAG',
      table: [['Situation', 'Use'], ['1 doc, deep reasoning', 'Long context (+ cache)'], ['Same big doc, many questions', 'Long context + prompt caching'], ['Thousands of docs', 'RAG'], ['Fast-changing data', 'RAG'], ['Per-user permissions', 'RAG'], ['Big docs, high accuracy', 'RAG → long sections']],
      c: ['tip', 'Ask: does it fit, is it affordable at my volume, is it fast enough, and may everyone see it? If any answer is no, retrieve.'],
      o: { rag: { l: 'RAG → full sections', sub: '3 sections: 25k tokens', s: 'good' }, calc: { s: 'good', l: 'COST', t: '$0.075 / question · 4 s' } }, f: [['q', 'rag', 'acc2'], ['rag', 'llm', 'good', '25k'], ['q', 'lc', 'dim'], ['lc', 'llm', 'dim']], m: ['25k', '$0.08', '4 s', '+95%'] },
  ],
  code: { title: 'COST MATHS', src: `def daily_cost(tokens_in, questions_per_day, price_per_m=3.0, cached_share=0.0, cache_discount=0.1):
    """Input-token cost only. cached_share: fraction of tokens read from the prompt cache."""
    per_q = tokens_in / 1e6 * price_per_m * ((1 - cached_share) + cached_share * cache_discount)
    return round(per_q, 4), round(per_q * questions_per_day)

print(daily_cost(180_000, 10_000))                      # long context: (0.54, 5400)
print(daily_cost(180_000, 10_000, cached_share=0.99))   # same doc, cached: (~0.059, ~589)
print(daily_cost(3_000, 10_000))                        # RAG: (0.009, 90)` },
  quiz: [
    ['Best fit for long context?', ['10M support tickets', 'Find contradictions within one contract', 'Per-user permissioned wiki'], 1, 'Whole-document reasoning on a single, fitting document.'],
    ['Why not long context for every query?', ['Lower accuracy always', 'Cost and latency per call', 'It can’t read PDFs'], 1, 'Every token is billed and processed every time.'],
    ['Many users ask questions about the same 150k-token manual. Cheapest good option?', ['Re-send it in full every time', 'Long context with prompt caching, document first', 'Fine-tune on the manual'], 1, 'A stable shared prefix is read from the cache at a fraction of the price.'],
  ],
},
};
