// Module 03 · Vector Search
export default {
'similarity': {
  min: 9,
  learn: ['Measure closeness with cosine similarity', 'Relate dot product and cosine', 'Know when Euclidean distance is used', 'Read similarity scores sensibly', 'Match the metric to your embedding model'],
  met: ['Metric', 'Score A', 'Score B', 'Winner'],
  nodes: {
    plot: { k: 'plot', x: 330, y: 260, w: 480, h: 420, l: 'VECTORS (2D view)', pts: [[50, 50, 'origin'], [80, 80, 'query', 'q'], [70, 85, 'doc A', 'b'], [95, 60, 'doc B', 'y']] },
    calc: { k: 'text', x: 790, y: 160, w: 330, l: 'CALCULATION', t: 'Which document is "closest" to the query?' },
    res: { k: 'text', x: 790, y: 360, w: 330, l: 'RESULT', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Closeness', h: 'Search = find the nearest vectors',
      p: ['Your query and every document are vectors. "Most relevant" becomes "most similar vector".', 'But "similar" needs a precise formula. There are three common ones.'],
      c: ['key', 'The similarity metric is a design choice. It must match how your embedding model was trained.'],
      m: ['?', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Cosine', h: 'Cosine similarity: compare directions',
      p: ['**Cosine similarity** measures the angle between two vectors, ignoring their length. 1 = same direction, 0 = unrelated, −1 = opposite.', 'cos(θ) = (a · b) / (|a| × |b|)'],
      c: ['key', 'Cosine is the default for text embeddings: direction carries meaning; length mostly doesn’t.'],
      o: { calc: { t: 'cos(query, A) = 0.94\ncos(query, B) = 0.71' }, res: { t: 'Doc A is closer in meaning', s: 'good' }, plot: { pts: [[50, 50, 'origin'], [80, 80, 'query', 'q'], [70, 85, 'doc A', 'hl'], [95, 60, 'doc B', 'y']] } },
      d: ['+ A: 0.94 · B: 0.71'], m: ['Cosine', '+0.94', '0.71', 'A'] },
    { tag: 'SOLUTION', n: 'Dot product', h: 'Dot product: direction × length',
      p: ['The **dot product** a · b is cosine times both lengths. Longer vectors score higher.', 'If vectors are **normalised** to length 1, dot product = cosine, and it’s faster to compute.'],
      c: ['tip', 'Most embedding APIs return unit-length vectors, so dot product and cosine give identical rankings.'],
      o: { calc: { t: 'normalised: dot = cosine\nA · q = 0.94\nB · q = 0.71' } }, m: ['Dot (normalised)', '+0.94', '0.71', 'A'] },
    { tag: 'SOLUTION', n: 'Euclidean', h: 'Euclidean distance: straight-line gap',
      p: ['**L2 distance** is the straight-line distance between points. Smaller = closer.', 'For normalised vectors, L2 ranking equals cosine ranking. It matters more for image features and some clustering.'],
      c: ['tip', 'Distance (lower is better) vs similarity (higher is better): check which one your database returns before you set thresholds.'],
      o: { calc: { t: 'L2(q, A) = 0.35\nL2(q, B) = 0.76' } }, m: ['Euclidean', '0.35', '0.76', 'A'] },
    { tag: 'CASE', n: 'Unnormalised', h: 'Case: the long vector that wins everything',
      p: ['With un-normalised vectors and dot product, a long, off-topic document with a big vector norm can outrank a short, perfect match.', 'Results look random and favour certain documents.'],
      c: ['warn', 'Use the metric your embedding model documents. If unsure, normalise and use cosine.'],
      o: { plot: { pts: [[50, 50, 'origin'], [80, 80, 'query', 'q'], [70, 85, 'doc A', 'b'], [99, 99, 'long doc C', 'bad']] }, calc: { t: 'dot(q, A) = 0.94\ndot(q, C) = 3.10  (huge norm)' }, res: { t: 'Off-topic doc C ranks first', s: 'bad' } },
      d: ['- Norm dominates score'], m: ['!Dot (raw)', '0.94', '!3.10', '!C'] },
    { tag: 'TRADE-OFF', n: 'Thresholds', h: 'Scores are relative, not absolute',
      p: ['Is 0.78 "relevant"? It depends on the model: some models put everything between 0.7 and 0.9.', 'Rank by score, and calibrate any cut-off threshold on your own labelled examples.'],
      c: ['warn', 'Never copy a similarity threshold from a blog post. Calibrate it per model and per dataset.'],
      o: { plot: { pts: [[50, 50, 'origin'], [80, 80, 'query', 'q'], [70, 85, 'doc A', 'hl'], [95, 60, 'doc B', 'y']] }, calc: { t: 'model X: relevant ≈ 0.80+\nmodel Y: relevant ≈ 0.35+' }, res: { t: 'Calibrate thresholds on labelled data', s: '' } }, m: ['Cosine', '0.94', '0.71', 'A'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: similarity metrics',
      table: [['Metric', 'Measures', 'Better', 'Use'], ['Cosine', 'Angle', 'Higher', 'Text default'], ['Dot', 'Angle × length', 'Higher', '= cosine if normalised'], ['Euclidean', 'Distance', 'Lower', 'Images, clustering']],
      c: ['tip', 'Normalise vectors and these three give the same ranking. Pick the one your database computes fastest.'] },
  ],
  code: { title: 'NUMPY', src: `import numpy as np
q, a = np.array([0.8, 0.8]), np.array([0.7, 0.85])
cos = q @ a / (np.linalg.norm(q) * np.linalg.norm(a))
dot = q @ a
l2  = np.linalg.norm(q - a)
print(cos, dot, l2)

unit = lambda v: v / np.linalg.norm(v)
print(unit(q) @ unit(a))      # == cosine` },
  quiz: [
    ['For unit-length vectors, dot product equals…', ['Euclidean distance', 'Cosine similarity', 'Zero'], 1, 'With |a| = |b| = 1, a·b = cos θ.'],
    ['How should you choose a relevance threshold?', ['Use 0.8 everywhere', 'Calibrate on labelled data for your model', 'Never rank'], 1, 'Score ranges differ by model and dataset.'],
  ],
},

'vector-db': {
  min: 9,
  learn: ['Explain what a vector database stores', 'Compare brute force with indexed search', 'Know the main options: pgvector, Qdrant, Pinecone, Chroma…', 'Plan for updates, deletes and metadata', 'Choose based on scale and existing stack'],
  met: ['Vectors', 'Query time', 'Infra', 'Recall'],
  nodes: {
    app: { x: 140, y: 120, l: 'App', i: 'code', sub: 'query vector', w: 150 },
    arr: { k: 'chips', x: 520, y: 120, w: 480, l: 'NUMPY ARRAY IN MEMORY', c: ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', '…', 'v10,000'], mono: true },
    vdb: { k: 'db', x: 520, y: 320, l: 'Vector DB', i: 'db', sub: 'index + metadata', w: 200, h: 80 },
    rec: { k: 'text', x: 840, y: 320, w: 270, l: 'A RECORD', t: 'id: chunk_8812\nvector: [0.12, -0.4, …]\ntext: "Refunds within 30 days…"\nmeta: {source: policy.pdf, page: 3}' },
  },
  steps: [
    { tag: 'SETUP', n: 'Brute force', h: 'Start simple: compare against everything',
      p: ['With 10,000 chunks you can keep vectors in a NumPy array and compute similarity with all of them for each query.', 'That takes a few milliseconds and is exact: perfect recall.'],
      c: ['tip', 'Under ~50k vectors, brute force in memory is often all you need.'],
      show: ['app', 'arr'], f: [['app', 'arr', 'acc2', 'compare all']], m: ['10k', '+3 ms', 'none', '+100%'] },
    { tag: 'PROBLEM', n: 'Scale', h: '10 million vectors later…',
      p: ['10M vectors × 1,536 floats ≈ **60 GB**. Each query scans everything: seconds per search. And you need to add, update and delete documents, filter by user, and survive restarts.', 'An array in memory isn’t a database.'],
      c: ['warn', 'Brute force is O(N) per query. At millions of vectors and many users, latency and memory explode.'],
      o: { arr: { c: ['v1', 'v2', '…', 'v10,000,000'], bad: [3] }, app: { s: 'bad' } }, d: ['~ 10k → 10M vectors', '- Query 3 ms → 2.4 s'], m: ['10M', '!2.4 s', '!60 GB RAM', '100%'] },
    { tag: 'SOLUTION', n: 'Vector DB', h: 'A vector database',
      p: ['A **vector database** stores records of id + vector + original text + metadata, and builds an **ANN index** to find nearest neighbours fast.', 'It also handles persistence, updates, deletes, filtering, replication and access control.'],
      c: ['key', 'A vector DB is a database whose main query is "give me the k nearest vectors, optionally filtered".'],
      add: ['vdb', 'rec'], hide: ['arr'], o: { app: { s: '' } }, f: [['app', 'vdb', 'acc2', 'top-k query'], ['vdb', 'app', 'good', '5 results'], ['vdb', 'rec', 'dim']],
      d: ['+ ANN index', '+ Metadata + persistence'], m: ['10M', '+25 ms', 'managed', '~98%'] },
    { tag: 'CONCEPT', n: 'Options', h: 'The landscape',
      p: ['**pgvector** adds vectors to Postgres, great if you already run Postgres. **Qdrant**, **Weaviate**, **Milvus** are dedicated open-source engines. **Pinecone** is fully managed. **Chroma** and **FAISS** are popular for local and prototype work.', 'Elasticsearch and OpenSearch also support vectors and keyword search together.'],
      c: ['tip', 'Default: use pgvector if you already run Postgres and have < ~10M vectors. Move to a dedicated engine when scale or features demand it.'],
      o: { rec: { l: 'OPTIONS', t: 'pgvector · Qdrant · Weaviate · Milvus\nPinecone (managed) · Chroma · FAISS (lib)\nElasticsearch / OpenSearch' } } },
    { tag: 'TRADE-OFF', n: 'Approximate', h: 'Fast means approximate',
      p: ['ANN indexes skip most vectors, so occasionally the true nearest neighbour is missed: recall of ~95–99% instead of 100%.', 'You tune the index to trade recall for speed (next lesson).'],
      c: ['warn', 'Measure recall of your index against brute force on a sample. Don’t assume it.'],
      o: { rec: { l: 'TRADE-OFF', t: 'exact: 100% recall, 2.4 s\nHNSW: 98% recall, 25 ms' } }, m: ['10M', '25 ms', 'managed', '98%'] },
    { tag: 'CASE', n: 'Updates', h: 'Case: the deleted policy that still answers',
      p: ['Legal removes an old refund policy from the wiki, but its chunks stay in the vector DB. The bot keeps quoting it.', 'Indexing is a pipeline: you need **upserts** and **deletes** keyed by document ID, not a one-time import.'],
      c: ['warn', 'Store a stable `doc_id` on every chunk so you can delete or replace all chunks of a document at once.'],
      o: { rec: { l: 'STALE', s: 'bad', t: 'doc_id: policy_v1 (deleted in wiki)\nstill retrievable ✗' } }, d: ['- Stale chunks still served'], m: ['10M', '25 ms', 'managed', '98%'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: vector databases',
      table: [['Scale', 'Good choice'], ['< 50k, prototype', 'In-memory / Chroma / FAISS'], ['Already on Postgres', 'pgvector'], ['10M+ or heavy filtering', 'Qdrant / Weaviate / Milvus'], ['No ops team', 'Managed (Pinecone, cloud)'], ['Need keywords too', 'Elastic / OpenSearch / hybrid']],
      c: ['tip', 'Pick for your scale and stack, and plan upserts and deletes from day one.'] },
  ],
  code: { title: 'PGVECTOR (SQL)', src: `CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE chunks (id bigserial PRIMARY KEY, doc_id text, content text,
                     source text, embedding vector(1536));
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);

-- top-5 nearest by cosine distance (<=>)
SELECT id, content, 1 - (embedding <=> $1) AS score
FROM chunks ORDER BY embedding <=> $1 LIMIT 5;

DELETE FROM chunks WHERE doc_id = 'policy_v1';    -- remove a whole document` },
  quiz: [
    ['When is brute-force search usually fine?', ['Under ~50k vectors', 'At 100M vectors', 'Never'], 0, 'Small collections can be scanned in milliseconds.'],
    ['How do you avoid stale answers after a document is deleted?', ['Re-embed queries', 'Delete its chunks by doc_id', 'Raise top-k'], 1, 'Keep doc IDs on chunks and delete or upsert them together.'],
  ],
},

'ann-indexes': {
  min: 11,
  learn: ['Explain why ANN beats brute force at scale', 'Picture how HNSW navigates a graph', 'Understand IVF clustering', 'Know what PQ compression saves and costs', 'Tune recall vs latency parameters'],
  met: ['Vectors checked', 'Latency', 'Recall', 'Memory'],
  nodes: {
    plot: { k: 'plot', x: 330, y: 260, w: 520, h: 430, l: '10M VECTORS (sketch)', pts: [[10, 20], [20, 70], [30, 40], [40, 85], [55, 30], [60, 60], [70, 15], [80, 75], [85, 45], [92, 90], [15, 50], [45, 10], [75, 35], [65, 90], [88, 20], [77, 82, 'query', 'q']] },
    info: { k: 'text', x: 800, y: 150, w: 320, l: 'METHOD', t: 'Brute force: compare with all 10,000,000 vectors.' },
    knob: { k: 'text', x: 800, y: 360, w: 320, l: 'KNOBS', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Brute force', h: 'Exact search checks everything',
      p: ['Exact k-nearest-neighbour search compares the query with all 10M vectors. Perfect results, but ~2 seconds and lots of memory bandwidth per query.', '**ANN** (approximate nearest neighbour) indexes check only a small fraction.'],
      c: ['key', 'ANN = give up a tiny bit of recall for 100× or more speed.'],
      m: ['!10,000,000', '!2.4 s', '100%', '60 GB'] },
    { tag: 'SOLUTION', n: 'HNSW', h: 'HNSW: a navigable graph',
      p: ['**Hierarchical Navigable Small World** links each vector to a few near neighbours, in several layers: sparse "highway" layers on top, dense local layers below.', 'Search starts at the top, greedily hops toward the query, and drops a layer each time it can’t improve: like flying, then driving, then walking.'],
      c: ['key', 'HNSW is the most popular default: excellent recall and speed, but memory-hungry because it stores the graph.'],
      o: { plot: { pts: [[10, 20, 'entry', 'b'], [20, 70], [30, 40, '', 'b'], [40, 85], [55, 30], [60, 60, '', 'b'], [70, 15], [80, 75, '', 'hl'], [85, 45], [92, 90], [15, 50], [45, 10], [75, 35], [65, 90], [88, 20], [77, 82, 'query', 'q']] }, info: { t: 'HNSW: hop entry → closer → closer… ~1,500 vectors checked.' }, knob: { t: 'M = links per node (16–64)\nef_search = candidates kept (64–512)' } },
      d: ['~ Checked 10M → ~1,500', '~ 2.4 s → 4 ms'], m: ['+~1,500', '+4 ms', '98%', '!75 GB'] },
    { tag: 'SOLUTION', n: 'IVF', h: 'IVF: search only nearby clusters',
      p: ['**Inverted File** indexes cluster vectors into, say, 4,096 groups with k-means. A query is compared to the cluster centres, then only the closest few clusters (`nprobe`) are searched.', 'Cheaper on memory than HNSW; recall depends on how many clusters you probe.'],
      c: ['tip', 'If the true neighbour sits just across a cluster border, low `nprobe` misses it. Raise nprobe for recall.'],
      o: { plot: { pts: [[10, 20, '', 'y'], [20, 70, '', 'y'], [30, 40, '', 'y'], [40, 85, '', 'b'], [55, 30, '', 'y'], [60, 60, '', 'b'], [70, 15], [80, 75, '', 'hl'], [85, 45], [92, 90, '', 'hl'], [15, 50, '', 'y'], [45, 10], [75, 35], [65, 90, '', 'hl'], [88, 20], [77, 82, 'query', 'q']], ring: [78, 82, 16] }, info: { t: 'IVF: 4,096 clusters; search nearest 8 → ~20,000 vectors.' }, knob: { t: 'nlist = clusters (≈ √N)\nnprobe = clusters searched (4–64)' } },
      d: ['~ Checked ~20,000'], m: ['~20,000', '9 ms', '95%', '62 GB'] },
    { tag: 'SOLUTION', n: 'PQ', h: 'PQ: compress the vectors',
      p: ['**Product Quantization** splits each vector into chunks and replaces each chunk with a 1-byte code from a small codebook. 6 KB per vector becomes ~96 bytes.', 'Distances are approximated from codes: far less memory, a bit less accuracy.'],
      c: ['tip', 'IVF-PQ fits billions of vectors on modest hardware. Re-score the top results with full vectors to recover precision.'],
      o: { plot: { ring: null }, info: { t: 'IVF-PQ: 1,536 floats (6 KB) → 96 one-byte codes.' }, knob: { t: 'm = sub-vectors (e.g. 96)\nbits per code = 8' } },
      d: ['~ Memory 60 GB → ~1 GB'], m: ['~20,000', '6 ms', '!90%', '+1 GB'] },
    { tag: 'TRADE-OFF', n: 'Tune it', h: 'Every index has a recall dial',
      p: ['Raising `ef_search` (HNSW) or `nprobe` (IVF) checks more candidates: higher recall, more latency. Lowering does the opposite.', 'Plot recall vs latency on your data and pick the knee of the curve.'],
      c: ['warn', 'Measure recall@k against brute force on ~1,000 sample queries. Default settings may give 85% recall without you knowing.'],
      o: { info: { t: 'ef_search 64 → 95% recall, 3 ms\nef_search 256 → 99% recall, 8 ms' }, knob: { t: 'pick by target recall, e.g. ≥ 98%' } }, m: ['~3,000', '6 ms', '+99%', '75 GB'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: ANN indexes',
      table: [['Index', 'Speed', 'Recall', 'Memory'], ['Flat (exact)', 'Slow', '100%', 'High'], ['HNSW', 'Very fast', '95–99%+', 'Highest'], ['IVF', 'Fast', '90–98%', 'Medium'], ['IVF-PQ', 'Fast', '85–95%', 'Very low']],
      c: ['tip', 'Start with HNSW. Reach for IVF-PQ when memory or cost forces you, and re-rank results.'] },
  ],
  quiz: [
    ['What does raising HNSW ef_search do?', ['Lower recall, faster', 'Higher recall, slower', 'Less memory'], 1, 'More candidates explored = better recall, more time.'],
    ['Main benefit of PQ?', ['Perfect recall', 'Huge memory savings', 'No training'], 1, 'It compresses vectors to small codes.'],
  ],
},

'hybrid-search': {
  min: 10,
  learn: ['Spot where dense search fails', 'Explain BM25 keyword scoring', 'Combine result lists with Reciprocal Rank Fusion', 'Weight dense vs sparse', 'Know when hybrid is worth it'],
  met: ['Query type', 'Dense', 'Keyword', 'Hybrid'],
  nodes: {
    q: { k: 'text', x: 160, y: 120, w: 260, l: 'QUERY', t: 'error E-4012 on checkout' },
    dense: { x: 450, y: 70, l: 'Dense search', i: 'grid', sub: 'embeddings', w: 180 },
    bm25: { x: 450, y: 220, l: 'BM25', i: 'search', sub: 'keyword index', w: 180 },
    fuse: { x: 700, y: 145, l: 'Fusion (RRF)', i: 'layers', w: 170 },
    res: { k: 'chips', x: 450, y: 400, w: 760, l: 'RESULTS', c: ['"Payment issues: common fixes"', '"Checkout troubleshooting"', '"Card declined errors"'] },
  },
  steps: [
    { tag: 'SETUP', n: 'Dense only', h: 'Dense search handles meaning well',
      p: ['Vector search finds "payment issues" when the user types "my card won’t go through": no shared words needed.', 'For natural-language questions, it’s excellent.'],
      c: ['key', 'Dense (embedding) search matches **meaning**. Sparse (keyword) search matches **exact terms**.'],
      show: ['q', 'dense', 'res'], o: { q: { t: 'my card won’t go through' }, res: { c: ['"Payment issues: common fixes"', '"Card declined errors"'], hl: [0, 1] } },
      f: [['q', 'dense', 'acc2'], ['dense', 'res', 'good']], m: ['Natural', '+good', '—', '—'] },
    { tag: 'PROBLEM', n: 'Exact terms', h: 'Then someone searches an error code',
      p: ['"error E-4012 on checkout". To an embedding model, `E-4012` looks like any other code, so it returns generic checkout articles.', 'The one page that mentions **E-4012** ranks 23rd.'],
      c: ['warn', 'Dense search is weak on IDs, codes, SKUs, names, rare jargon and exact phrases.'],
      o: { q: { t: 'error E-4012 on checkout' }, res: { c: ['"Payment issues: common fixes"', '"Checkout troubleshooting"', '"Card declined errors"'], hl: [], bad: [0, 1, 2] } },
      d: ['- Exact code ignored', '- Right page ranked #23'], m: ['Exact code', '!miss', '—', '—'] },
    { tag: 'SOLUTION', n: 'BM25', h: 'Keyword search with BM25',
      p: ['**BM25** scores documents by matching terms, boosting rare terms (high IDF) and dampening repeated ones. "E-4012" is rare, so a match is a strong signal.', 'It’s the classic search-engine algorithm: fast and exact.'],
      c: ['tip', 'BM25 misses synonyms ("card won’t go through" ≠ "payment declined"), which is exactly where dense search wins.'],
      add: ['bm25'], o: { res: { c: ['"E-4012: gateway timeout fix"', '"Error code list"', '"Checkout troubleshooting"'], hl: [0], bad: [] } },
      f: [['q', 'bm25', 'acc2'], ['bm25', 'res', 'good']], d: ['+ Exact match ranks #1'], m: ['Exact code', 'miss', '+hit', '—'] },
    { tag: 'SOLUTION', n: 'Fuse', h: 'Run both, then fuse the rankings',
      p: ['Run dense and BM25 in parallel, then merge the two ranked lists. **Reciprocal Rank Fusion (RRF)** gives each doc Σ 1/(60 + rank) across lists.', 'Docs that rank well in either list rise; docs that rank well in both rise most.'],
      c: ['key', 'RRF needs no score calibration, only ranks, which is why it’s the default fusion method.'],
      add: ['fuse'], o: { res: { c: ['"E-4012: gateway timeout fix"', '"Checkout troubleshooting"', '"Payment issues: common fixes"'], hl: [0, 1] } },
      f: [['q', 'dense', 'acc2'], ['q', 'bm25', 'acc2'], ['dense', 'fuse', 'good'], ['bm25', 'fuse', 'good'], ['fuse', 'res', 'good', 'RRF']],
      d: ['+ Dense + BM25 merged with RRF'], m: ['Both', 'good', 'good', '+best'] },
    { tag: 'CASE', n: 'Both query types', h: 'One system, both kinds of questions',
      p: ['Natural questions get dense matches; codes and names get keyword matches. Hybrid is rarely worse than either alone and often much better.', 'Typical gain: several points of recall@10 on real enterprise data.'],
      c: ['tip', 'Weighted fusion (e.g. 0.7 dense + 0.3 keyword) is an option. Tune weights on labelled queries.'],
      o: { q: { t: '"my card won’t go through" + "E-4012"' } }, m: ['Mixed', '78%', '71%', '+89%'] },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'Two indexes to keep in sync',
      p: ['Hybrid means two indexes, two queries per search, and one more component to tune. Many engines (Elasticsearch, OpenSearch, Weaviate, Qdrant, pgvector + full-text) now do both natively.', 'Add a **re-ranker** after fusion for the best final ordering (Module 05).'],
      c: ['warn', 'Remember to update both indexes on document changes.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: hybrid search',
      table: [['', 'Dense', 'BM25', 'Hybrid'], ['Synonyms, paraphrase', 'Strong', 'Weak', 'Strong'], ['Codes, IDs, names', 'Weak', 'Strong', 'Strong'], ['Needs', 'Embeddings', 'Inverted index', 'Both + fusion'], ['Default?', 'OK', 'OK', 'Best for production']],
      c: ['tip', 'For production RAG, start hybrid. Users mix natural questions with exact terms.'] },
  ],
  code: { title: 'LANGCHAIN', src: `from langchain_community.retrievers import BM25Retriever
from langchain.retrievers import EnsembleRetriever

bm25 = BM25Retriever.from_documents(chunks); bm25.k = 10
dense = vectorstore.as_retriever(search_kwargs={"k": 10})
hybrid = EnsembleRetriever(retrievers=[bm25, dense], weights=[0.4, 0.6])  # rank fusion
docs = hybrid.invoke("error E-4012 on checkout")` },
  quiz: [
    ['Which query is dense search most likely to miss?', ['"how do I get my money back"', '"SKU 88-1203-B"', '"I can’t log in"'], 1, 'Exact codes need keyword matching.'],
    ['What does RRF combine?', ['Raw scores', 'Ranks from each list', 'Embeddings'], 1, 'RRF sums 1/(k + rank) per document.'],
  ],
},

'metadata-filtering': {
  min: 8,
  learn: ['Attach useful metadata to chunks', 'Filter by tenant, date, type or language', 'Compare pre-filtering and post-filtering', 'Extract filters from the question', 'Avoid the over-filter trap'],
  met: ['Candidates', 'Relevant in top-5', 'Latency', 'Leaks'],
  nodes: {
    q: { k: 'text', x: 170, y: 110, w: 280, l: 'QUERY', t: 'What changed in the 2026 leave policy? (user: India office)' },
    vdb: { k: 'db', x: 500, y: 110, l: 'Vector DB', i: 'db', sub: '2M chunks', w: 180, h: 70 },
    filt: { x: 500, y: 290, l: 'Filter', i: 'filter', sub: 'year=2026 · region=IN', w: 200 },
    res: { k: 'chips', x: 500, y: 440, w: 760, l: 'TOP-5', c: ['Leave policy 2023 (US)', 'Leave policy 2024 (UK)', 'Leave FAQ 2021', 'Leave policy 2026 (US)', 'Leave policy 2026 (IN)'] },
    meta: { k: 'text', x: 840, y: 250, w: 270, l: 'CHUNK METADATA', t: 'source: hr/leave.pdf\nyear: 2026\nregion: IN\ndoc_type: policy\nacl: [all-staff-in]' },
  },
  steps: [
    { tag: 'SETUP', n: 'Similar ≠ right', h: 'Similar text from the wrong year',
      p: ['Every year’s leave policy, for every country, says nearly the same thing. Their vectors are almost identical.', 'Similarity alone can’t tell 2023-US from 2026-India.'],
      c: ['key', 'Embeddings capture topic. Facts like date, region, owner or permissions belong in **metadata**.'],
      show: ['q', 'vdb', 'res'], o: { res: { bad: [0, 1, 2, 3], hl: [4] } }, f: [['q', 'vdb', 'acc2'], ['vdb', 'res', 'good']], m: ['2M', '!1 / 5', '30 ms', '—'] },
    { tag: 'SOLUTION', n: 'Metadata', h: 'Store metadata with every chunk',
      p: ['At indexing time, attach fields: source, year, region, doc_type, language, owner, ACL groups.', 'Most of these come for free from file paths, CMS fields or document headers.'],
      c: ['tip', 'Decide metadata fields when you design ingestion. Adding them later means re-indexing.'],
      add: ['meta'], f: [['q', 'vdb', 'acc2'], ['vdb', 'res', 'good'], ['meta', 'vdb', 'dim']], d: ['+ year, region, doc_type, acl on each chunk'] },
    { tag: 'SOLUTION', n: 'Filter', h: 'Filter, then rank',
      p: ['Pass a filter with the query: `year = 2026 AND region = "IN"`. The database only ranks chunks that match.', 'Top-5 now contains only the right policy’s sections.'],
      c: ['key', 'Filters are exact and cheap. Use them for anything that is a hard constraint, not a preference.'],
      add: ['filt'], o: { res: { c: ['2026 (IN) §1 Annual leave', '2026 (IN) §2 Carry-over', '2026 (IN) §4 What changed', '2026 (IN) §5 Sick leave', '2026 (IN) §7 Parental'], hl: [0, 1, 2, 3, 4], bad: [] } },
      f: [['q', 'filt', 'acc2', 'year, region'], ['filt', 'vdb', 'acc2'], ['vdb', 'res', 'good']], d: ['~ Candidates 2M → 40', '~ Relevant 1 → 5 of 5'], m: ['+40', '+5 / 5', '12 ms', '—'] },
    { tag: 'TRADE-OFF', n: 'Pre vs post', h: 'Pre-filter or post-filter?',
      p: ['**Post-filtering** retrieves top-k by similarity, then drops non-matching results. With a strict filter, you may end up with zero results.', '**Pre-filtering** (filter inside the ANN search) keeps k results that all match. Most modern vector DBs support it efficiently.'],
      c: ['warn', 'Check how your database filters. Post-filtering top-10 out of 2M often returns nothing for narrow filters.'],
      o: { filt: { l: 'Post-filter', sub: 'top-10 then filter → 0 left', s: 'bad' }, res: { c: ['(no results)'], hl: [], bad: [0] } }, d: ['- Post-filter returned 0 results'], m: ['10 → 0', '!0 / 5', '30 ms', '—'] },
    { tag: 'SOLUTION', n: 'Self-query', h: 'Extract filters from the question',
      p: ['Users don’t type filters; they type "what changed in the 2026 leave policy?". An LLM can turn the question into a query + filter: `{query: "leave policy changes", filter: {year: 2026}}`.', 'Region and permissions come from the **user’s session**, never from the question.'],
      c: ['warn', 'Never let the user’s text set security filters. Tenant and ACL filters must come from authentication.'],
      o: { filt: { l: 'Pre-filter', sub: 'year=2026 (LLM) · region=IN (session)', s: 'good' }, res: { c: ['2026 (IN) §4 What changed', '2026 (IN) §1 Annual leave', '2026 (IN) §2 Carry-over'], hl: [0, 1, 2], bad: [] } },
      d: ['+ Filters from question + session'], m: ['40', '+5 / 5', '14 ms', '+0'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: metadata filtering',
      table: [['Use filters for', 'Example'], ['Hard constraints', 'year = 2026'], ['Tenancy & security', 'org_id, acl (from session)'], ['Scope', 'doc_type = policy'], ['Language', 'lang = hi'], ['Not for', 'Fuzzy relevance (use ranking)']],
      c: ['tip', 'Rank by meaning, filter by facts.'] },
  ],
  code: { title: 'LANGCHAIN', src: `retriever = vectorstore.as_retriever(search_kwargs={
    "k": 5,
    "filter": {"year": 2026, "region": user.region},   # region from the session, not the prompt
})
docs = retriever.invoke("What changed in the leave policy?")` },
  quiz: [
    ['Where must tenant / permission filters come from?', ['The user’s question', 'The authenticated session', 'The LLM'], 1, 'Security filters must never be controllable by user text.'],
    ['Strict filter + post-filtering top-10 often gives…', ['Perfect results', 'Zero results', 'Duplicate results'], 1, 'Non-matching results are dropped after ranking, possibly all of them.'],
  ],
},
};
