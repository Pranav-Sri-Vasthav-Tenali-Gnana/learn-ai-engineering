// Module 03 · Vector Search
export default {
'similarity': {
  min: 11,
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
    { tag: 'CASE', n: 'The numbers', h: 'Case: cosine by hand, then at scale',
      p: ['Take q = [1, 2, 2], doc A = [2, 1, 2], doc B = [3, 0, 0]. Each has length 3. q · A = 2 + 2 + 4 = 8, so cos = 8 ÷ (3 × 3) = **0.89**. q · B = 3, so cos = 3 ÷ 9 = **0.33**. A wins.', 'Real embeddings have ~1,536 dimensions, so one comparison is 1,536 multiply-adds. Against 1M documents that is 1.5 billion operations and **6.1 GB** of float32 vectors read per query: roughly 0.1–0.3 s on a CPU. Fine for one query, far too slow for thousands a second.'],
      c: ['tip', 'That cost is why the next lessons exist: vector databases and ANN indexes avoid comparing against everything.'],
      o: { plot: { pts: [[50, 50, 'origin'], [70, 85, 'q [1,2,2]', 'q'], [85, 75, 'A [2,1,2]', 'hl'], [95, 50, 'B [3,0,0]', 'y']] }, calc: { t: 'q · A = 8 → cos = 8 / 9 = 0.89\nq · B = 3 → cos = 3 / 9 = 0.33' }, res: { t: '1M docs × 1,536 dims = 6.1 GB read per query', s: '' } },
      table: [['Pair', 'Dot', 'Lengths', 'Cosine'], ['q, A', '8', '3 × 3', '0.89'], ['q, B', '3', '3 × 3', '0.33']],
      m: ['Cosine', '+0.89', '0.33', 'A'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'How similarity search goes quietly wrong',
      p: ['**Mixed models**: documents embedded with model v1, queries with v2. The vectors live in different spaces, so the scores are noise. **Missing prefixes**: some models expect `query:` and `passage:` prefixes; leave them off and quality drops. **Wrong metric**: the index uses L2 on unnormalised vectors while the model was trained for cosine.', '**Distance read as similarity**: pgvector’s `<=>` returns cosine *distance* (1 − similarity), so sorting it descending puts the worst matches first.'],
      c: ['warn', 'Store the embedding model name and version with every vector, and never compare vectors from different models.'],
      o: { plot: { pts: [[50, 50, 'origin'], [20, 80, 'query (model v2)', 'bad'], [70, 85, 'doc A (v1)', 'b'], [95, 60, 'doc B (v1)', 'y']] }, calc: { t: 'query: model v2 · docs: model v1\ncos(q, A) = 0.12 · cos(q, B) = 0.15' }, res: { t: 'Rankings are noise', s: 'bad' } },
      d: ['- Query and docs from different models'], m: ['!Cosine (mixed)', '!0.12', '0.15', '!B?'] },
    { tag: 'TRADE-OFF', n: 'When not to', h: 'When similarity is the wrong question',
      p: ['Similar is not the same as **correct**. "vegan recipes" and "non-vegan recipes" often score above 0.85: embeddings blur negation. "Orders over ₹500" is a **numeric condition**, and "order #88213" is an **exact ID**; neither is a similarity problem.', 'Use a SQL filter or keyword match for exact and numeric conditions, and keep vector similarity for meaning.'],
      c: ['tip', 'If you can write the condition as a WHERE clause, you should.'],
      o: { plot: { pts: [[50, 50, 'origin'], [78, 82, '"vegan recipes"', 'q'], [82, 74, '"non-vegan recipes"', 'bad']] }, calc: { t: 'cos("vegan recipes", "non-vegan recipes") ≈ 0.9' }, res: { t: 'Opposite meaning, near-identical vectors', s: 'bad' } },
      d: ['- Negation barely moves the vector'], m: ['Cosine', '0.9', '—', '!wrong'] },
    { tag: 'CONCEPT', n: 'Interview angle', h: 'Interview: "Cosine, dot product or Euclidean?"',
      p: ['Say: for **normalised** vectors all three give the same ranking, so use what the embedding model documents and what the database computes fastest (usually dot product on unit vectors). For unnormalised vectors they differ, and length can dominate the dot product.', 'Then the practical points: scores are model-specific, so calibrate thresholds on labelled pairs; and brute force costs O(N × d) per query, which is why ANN indexes exist.'],
      c: ['key', 'For unit vectors ‖a − b‖² = 2 − 2·cos(a, b). Quoting that proves the ranking equivalence in one line.'],
      o: { plot: { pts: [[50, 50, 'origin'], [80, 80, 'query', 'q'], [70, 85, 'doc A', 'hl'], [95, 60, 'doc B', 'y']] }, calc: { t: 'unit vectors: ‖a − b‖² = 2 − 2·cos(a, b)\n→ same ranking for all three' }, res: { t: 'Use the model’s metric; calibrate thresholds', s: 'good' } },
      m: ['Any (normalised)', '0.94', '0.71', 'A'] },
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
    ['Queries are embedded with a new model; documents with the old one. What happens?', ['Scores improve slightly', 'Scores become meaningless because the vector spaces differ', 'Nothing: vectors are universal'], 1, 'Each model has its own vector space. Re-embed the corpus when you switch models.'],
  ],
},

'vector-db': {
  min: 11,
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
    { tag: 'CASE', n: 'Sizing', h: 'Case: sizing 10 million chunks',
      p: ['**Vectors**: 10M × 1,536 dims × 4 bytes = **61 GB**. **HNSW graph**: with M = 16, about 32 links per vector on the bottom layer × 4 bytes ≈ 1.3 GB more. **Text and metadata**: about 1 KB per chunk = 10 GB, usually on disk.', '**Ingest**: 10M chunks × ~300 tokens = 3B tokens; at $0.02 per million that is about **$60** to embed, plus hours of API time, so batch and checkpoint it. To shrink memory: a 768-dim model halves it, int8 quantisation quarters it, binary vectors with rescoring cut it ~32×.'],
      c: ['tip', 'Do this arithmetic before choosing a database. It decides whether you need one machine with 128 GB of RAM or a cluster.'],
      o: { rec: { l: 'SIZING', s: '', t: 'vectors 10M × 1,536 × 4 B = 61 GB\nHNSW links ≈ 1.3 GB\ntext + meta ≈ 10 GB (disk)\nembed once ≈ $60' } },
      table: [['Option', 'Vector memory'], ['float32, 1,536 dims', '61 GB'], ['float32, 768 dims', '31 GB'], ['int8, 1,536 dims', '15 GB'], ['binary + rescoring', '~2 GB']],
      m: ['10M', '25 ms', '~75 GB RAM', '98%'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'How vector stores go wrong in production',
      p: ['**No stable IDs**: chunks inserted with random IDs can’t be replaced, so every re-index duplicates content. **Half-migrated models**: part of the corpus re-embedded with a new model and part not; scores across the two mean nothing. **Drift between stores**: the source DB and the vector DB updated in separate steps, one fails, and they disagree.', '**Tombstones**: many ANN indexes mark deleted vectors instead of removing them. After heavy churn, latency and recall degrade until you rebuild or vacuum.'],
      c: ['warn', 'Store `doc_id`, `chunk_no`, `embed_model` and `content_hash` on every record. Re-embed only chunks whose hash changed.'],
      o: { rec: { l: 'BROKEN RECORDS', s: 'bad', t: 'chunk_8812 · model v1 · policy p3\nchunk_9120 · model v2 · policy p3 (duplicate)\nchunk_0041 · deleted · still in graph' } },
      d: ['- Duplicates, mixed models, tombstones'], m: ['!12M (dupes)', '!40 ms', 'managed', '!93%'] },
    { tag: 'TRADE-OFF', n: 'When not to', h: 'When you don’t need a vector database',
      p: ['Under ~50k vectors, an in-memory array or a library like FAISS is exact and fast. If you already run Postgres, **pgvector** avoids a new system. If the questions are structured ("orders over ₹500 last week"), SQL answers them exactly.', 'And if the whole corpus is a few hundred pages, a long-context model with prompt caching may beat a retrieval stack entirely.'],
      c: ['tip', 'Every new database is one more thing to back up, secure, monitor and pay for. Add one when scale forces you.'],
      add: ['arr'], o: { arr: { c: ['v1', 'v2', 'v3', 'v4', '…', 'v20,000'], bad: [] }, vdb: { s: 'dim' }, rec: { s: 'dim', l: 'NOT NEEDED', t: '20k vectors × 1,536 × 4 B = 123 MB\nexact search ≈ 5 ms' } },
      f: [['app', 'arr', 'acc2', 'compare all']], d: ['~ 20k vectors: in memory is enough'], m: ['20k', '+5 ms', 'none', '+100%'] },
    { tag: 'CONCEPT', n: 'Interview angle', h: 'Interview: "Design storage for 10M chunks"',
      p: ['Walk through the **record** (id, doc_id, chunk_no, vector, text, metadata, embed_model, content_hash); the **sizing** (61 GB of vectors, so quantise or shard); the **index** (HNSW, tuned and measured for recall); the **pipeline** (upsert and delete by doc_id, re-embed on hash change); and **operations** (backups, tenant filters, recall checks on a fixed query set).', 'Then make the call: pgvector if the team already runs Postgres and the numbers fit, a dedicated engine otherwise.'],
      c: ['key', 'Interviewers want the arithmetic and the update path, not a list of product names.'],
      hide: ['arr'], o: { vdb: { s: '' }, rec: { s: 'good', l: 'A RECORD', t: 'id: chunk_8812 · doc_id: policy_v2\nchunk_no: 3 · embed_model: v2\nvector: [0.12, -0.4, …]\ncontent_hash: 9f1c… · meta: {page: 3}' } },
      f: [['app', 'vdb', 'acc2', 'top-k query'], ['vdb', 'app', 'good', '5 results'], ['vdb', 'rec', 'dim']], m: ['10M', '+25 ms', 'managed', '+98%'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: vector databases',
      table: [['Scale', 'Good choice'], ['< 50k, prototype', 'In-memory / Chroma / FAISS'], ['Already on Postgres', 'pgvector'], ['10M+ or heavy filtering', 'Qdrant / Weaviate / Milvus'], ['No ops team', 'Managed (Pinecone, cloud)'], ['Need keywords too', 'Elastic / OpenSearch / hybrid']],
      c: ['tip', 'Pick for your scale and stack, and plan upserts and deletes from day one.'] },
  ],
  code: { title: 'PGVECTOR (SQL)', src: `CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE chunks (id bigserial PRIMARY KEY, doc_id text, chunk_no int,
                     content text, source text, embed_model text,
                     content_hash text, embedding vector(1536));
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);

-- top-5 nearest by cosine distance (<=>)
SELECT id, content, 1 - (embedding <=> $1) AS score
FROM chunks ORDER BY embedding <=> $1 LIMIT 5;

DELETE FROM chunks WHERE doc_id = 'policy_v1';    -- remove a whole document` },
  quiz: [
    ['When is brute-force search usually fine?', ['Under ~50k vectors', 'At 100M vectors', 'Never'], 0, 'Small collections can be scanned in milliseconds.'],
    ['How do you avoid stale answers after a document is deleted?', ['Re-embed queries', 'Delete its chunks by doc_id', 'Raise top-k'], 1, 'Keep doc IDs on chunks and delete or upsert them together.'],
    ['Roughly how much memory do 10M float32 vectors of 1,536 dimensions need?', ['~6 GB', '~61 GB', '~610 GB'], 1, '10M × 1,536 × 4 bytes ≈ 61 GB, before index overhead.'],
  ],
},

'ann-indexes': {
  min: 10,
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
    { tag: 'CASE', n: 'The numbers', h: 'Case: 10M vectors, 200 queries a second',
      p: ['Target: recall@10 ≥ 98% and p95 under 20 ms. **Flat** search takes ~2.4 s per query, so 200 QPS would need ~480 cores. **HNSW** (M = 32, ef_search = 128): about 4 ms, 98% recall, ~75 GB RAM. **IVF** (4,096 lists, nprobe = 16): about 9 ms, 95%.', '**IVF-PQ** plus re-scoring the top 100 with full vectors: about 6 ms and 97%, with only ~1 GB of codes in RAM and the full vectors on SSD. If the budget allows a 128 GB machine, HNSW wins; if not, IVF-PQ does.'],
      c: ['warn', 'These are typical ballpark figures. Your data, dimensions and hardware change them, so benchmark on a sample before you commit.'],
      o: { info: { t: 'Target: recall@10 ≥ 98%, p95 < 20 ms, 200 QPS' }, knob: { t: 'HNSW M=32 ef=128 → 4 ms · 98% · 75 GB\nIVF-PQ + rerank → 6 ms · 97% · ~1 GB' } },
      table: [['Index', 'Latency', 'Recall@10', 'RAM'], ['Flat', '~2.4 s', '100%', '61 GB'], ['HNSW', '~4 ms', '98%', '~75 GB'], ['IVF 4096 / 16', '~9 ms', '95%', '~62 GB'], ['IVF-PQ + rerank', '~6 ms', '97%', '~1 GB + SSD']],
      m: ['~1,500', '4 ms', '98%', '75 GB'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'Where ANN indexes surprise you',
      p: ['**Restrictive filters**: if only 0.5% of vectors match a filter, an HNSW walk keeps landing on non-matching neighbours and returns too few results. **Stale clusters**: IVF centroids trained on last year’s data fit new data badly, so recall decays. **Churn**: deletes leave tombstones in the graph.', '**Build cost**: building HNSW over 10M vectors can take hours and needs extra RAM while it runs. **Silent defaults**: an untuned index can sit at 85% recall with nobody measuring.'],
      c: ['warn', 'For narrow filters use filter-aware search, a partition per tenant, or exact search over the small matching subset.'],
      o: { plot: { pts: [[10, 20, '', 'bad'], [20, 70, '', 'bad'], [30, 40, '', 'bad'], [40, 85, '', 'bad'], [55, 30, '', 'bad'], [60, 60, '', 'bad'], [70, 15, '', 'bad'], [80, 75, 'match', 'hl'], [85, 45, '', 'bad'], [92, 90, '', 'bad'], [15, 50, 'match', 'hl'], [45, 10, '', 'bad'], [75, 35, '', 'bad'], [65, 90, '', 'bad'], [88, 20, '', 'bad'], [77, 82, 'query', 'q']] }, info: { t: 'Filter region=IN matches 0.5% of vectors.\nThe graph walk finds 2 of 10.' }, knob: { t: 'fix: filter-aware search, partitions, or exact search on the subset' } },
      d: ['- The filter starves the graph walk'], m: ['~1,500', '4 ms', '!20%', '75 GB'] },
    { tag: 'TRADE-OFF', n: 'When not to', h: 'When exact search is the better choice',
      p: ['Below ~100k vectors, flat search takes a few milliseconds and has perfect recall, with no index to build or tune. Exact search also wins when **every** match matters: de-duplication, legal discovery, or computing evaluation ground truth.', 'Offline batch jobs on a GPU can brute-force millions of vectors per second, so an index adds complexity for no gain.'],
      c: ['tip', 'Use ANN when latency and scale force you to. Keep a flat index around anyway, to measure the ANN index’s recall.'],
      o: { plot: { l: '50k VECTORS', pts: [[20, 30], [35, 70], [50, 45], [65, 20], [80, 60], [77, 82, 'query', 'q'], [70, 74, 'exact top-1', 'hl']] }, info: { t: 'Flat: 50k × 1,536 × 4 B = 307 MB, ~10 ms, 100% recall' }, knob: { t: 'no knobs: nothing to tune' } },
      d: ['~ Small set: exact search is enough'], m: ['50,000', '10 ms', '+100%', '307 MB'] },
    { tag: 'CONCEPT', n: 'Interview angle', h: 'Interview: "Explain HNSW and how you’d tune it"',
      p: ['In 30 seconds: a layered graph. Search enters at the sparse top layer, greedily moves to closer neighbours, and drops a layer when it can’t improve, ending in the dense bottom layer. **M** sets links per node (memory, recall), **ef_construction** sets build quality, **ef_search** trades latency for recall at query time.', 'Tuning: build ground truth with flat search on ~1,000 real queries, sweep ef_search, and pick the lowest value that meets the recall target within your p95 latency.'],
      c: ['key', 'Mention memory: HNSW keeps full vectors plus the graph in RAM. That is the usual reason to pick IVF-PQ instead.'],
      o: { plot: { l: '10M VECTORS (sketch)', pts: [[10, 20, 'entry', 'b'], [20, 70], [30, 40, '', 'b'], [40, 85], [55, 30], [60, 60, '', 'b'], [70, 15], [80, 75, '', 'hl'], [85, 45], [92, 90], [15, 50], [45, 10], [75, 35], [65, 90], [88, 20], [77, 82, 'query', 'q']] }, info: { t: 'HNSW: entry → closer → closer, layer by layer' }, knob: { t: 'M = 16–64 · ef_construction = 200\nsweep ef_search for recall ≥ 98%' } },
      m: ['~1,500', '4 ms', '+98%', '75 GB'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: ANN indexes',
      table: [['Index', 'Speed', 'Recall', 'Memory'], ['Flat (exact)', 'Slow', '100%', 'High'], ['HNSW', 'Very fast', '95–99%+', 'Highest'], ['IVF', 'Fast', '90–98%', 'Medium'], ['IVF-PQ', 'Fast', '85–95%', 'Very low']],
      c: ['tip', 'Start with HNSW. Reach for IVF-PQ when memory or cost forces you, and re-rank results.'] },
  ],
  code: { title: 'FAISS · MEASURE RECALL', src: `import faiss, numpy as np

d = 1536
xb = np.random.rand(200_000, d).astype("float32"); faiss.normalize_L2(xb)
xq = xb[:1000] + 0.01 * np.random.rand(1000, d).astype("float32"); faiss.normalize_L2(xq)

flat = faiss.IndexFlatIP(d); flat.add(xb)            # exact search = ground truth
_, truth = flat.search(xq, 10)

hnsw = faiss.IndexHNSWFlat(d, 32, faiss.METRIC_INNER_PRODUCT)   # M = 32
hnsw.hnsw.efConstruction = 200
hnsw.add(xb)
for ef in (16, 64, 256):
    hnsw.hnsw.efSearch = ef
    _, got = hnsw.search(xq, 10)
    recall = np.mean([len(set(g) & set(t)) / 10 for g, t in zip(got, truth)])
    print(f"efSearch={ef:4d}  recall@10={recall:.3f}")` },
  quiz: [
    ['What does raising HNSW ef_search do?', ['Lower recall, faster', 'Higher recall, slower', 'Less memory'], 1, 'More candidates explored = better recall, more time.'],
    ['Main benefit of PQ?', ['Perfect recall', 'Huge memory savings', 'No training'], 1, 'It compresses vectors to small codes.'],
    ['A filter matches 0.5% of vectors and HNSW returns only 2 of 10 results. Why?', ['The embeddings are wrong', 'The graph walk runs out of matching neighbours', 'ef_search is too high'], 1, 'Restrictive filters starve the graph walk. Use filter-aware search, partitions, or exact search on the small subset.'],
  ],
},

'hybrid-search': {
  min: 11,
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
    { tag: 'CASE', n: 'RRF by hand', h: 'Case: Reciprocal Rank Fusion, worked out',
      p: ['Score = Σ 1 / (60 + rank). Doc **Y** is 3rd in dense and 4th in BM25: 1/63 + 1/64 = **0.0315**. Doc **X**, the E-4012 page, is 1st in BM25 but 9th in dense: 1/61 + 1/69 = **0.0309**. Doc **Z** is 1st in dense only: 1/61 = **0.0164**.', 'Y edges out X because it is decent in both lists. The constant 60 flattens the curve, so one first place does not dominate. A **re-ranker** that reads the query and each document then lifts X back to the top.'],
      c: ['tip', 'Retrieve ~50 from each list before fusing. If either list returns only 5, fusion has little to work with.'],
      o: { q: { t: 'error E-4012 on checkout' }, res: { c: ['Y "Checkout troubleshooting" 0.0315', 'X "E-4012: gateway timeout fix" 0.0309', 'Z "Payment issues" 0.0164'], hl: [0, 1], bad: [] } },
      table: [['Doc', 'Dense rank', 'BM25 rank', 'RRF score'], ['Y', '3', '4', '0.0315'], ['X (E-4012)', '9', '1', '0.0309'], ['Z', '1', '—', '0.0164']],
      m: ['Exact code', '9th', '1st', '2nd → rerank'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'How hybrid search breaks',
      p: ['**Bad tokenising**: the keyword analyser splits "E-4012" into "e" and "4012", so the exact match is lost; index codes as whole tokens. **Adding raw scores**: BM25 scores run 0–30 or more, cosine 0–1, so a plain sum lets BM25 dominate; use RRF or normalise first. **Wrong language**: an English stemmer on Hindi text mangles terms.', '**Out of sync**: a document updated in the vector store but not the keyword index appears twice, once stale. **Weights by guess**: 0.7 / 0.3 copied from a blog post and never measured.'],
      c: ['warn', 'Test the keyword side on its own: run your 20 hardest code and name queries and check that they rank first.'],
      o: { bm25: { s: 'bad', sub: '"E-4012" → e · 4012' }, res: { c: ['"Error code list"', '"4012 return policy"', '"Checkout troubleshooting"'], hl: [], bad: [0, 1, 2] } },
      f: [['q', 'dense', 'acc2'], ['q', 'bm25', 'bad'], ['dense', 'fuse', 'good'], ['bm25', 'fuse', 'bad'], ['fuse', 'res', 'bad', 'RRF']], d: ['- Code split by the analyser'], m: ['Exact code', 'miss', '!miss', '!miss'] },
    { tag: 'TRADE-OFF', n: 'When not to', h: 'When hybrid isn’t worth it',
      p: ['If users only ask conversational questions over prose (an HR FAQ bot) and your eval shows hybrid adds under a point of recall, dense alone is simpler. If every query is a code or SKU lookup, a keyword index or plain SQL is enough and much cheaper.', 'Very tight latency budgets may also not fit two searches plus fusion.'],
      c: ['tip', 'Split your eval queries by type (natural, codes, names). Hybrid earns its place when the codes-and-names slice is large.'],
      o: { bm25: { s: 'dim', sub: 'keyword index' }, fuse: { s: 'dim' }, q: { t: 'how many days of leave do I get?' }, res: { c: ['"Annual leave policy"', '"Leave FAQ"'], hl: [0, 1], bad: [] } },
      f: [['q', 'dense', 'acc2'], ['dense', 'res', 'good']], d: ['~ Natural language only: dense is enough'], m: ['Natural', '+91%', '62%', '91.5%'] },
    { tag: 'CONCEPT', n: 'Interview angle', h: 'Interview: "RAG misses queries with product codes"',
      p: ['Diagnose first: label 100 real queries and measure recall@10 by query type. Then add **BM25** with an analyser that keeps codes whole, retrieve ~50 from each side, fuse with **RRF**, and **re-rank** the top 50 with a cross-encoder.', 'Report the gain per slice (codes vs natural questions), and feed both indexes from one ingestion pipeline so they stay in sync.'],
      c: ['key', 'The strong answer names the measurement (recall@10 by query type) before it names the fix.'],
      o: { bm25: { s: '', sub: 'codes kept whole' }, fuse: { s: '', l: 'RRF + re-rank' }, q: { t: 'error E-4012 on checkout' }, res: { c: ['"E-4012: gateway timeout fix"', '"Checkout troubleshooting"', '"Payment issues: common fixes"'], hl: [0], bad: [] } },
      f: [['q', 'dense', 'acc2', 'top 50'], ['q', 'bm25', 'acc2', 'top 50'], ['dense', 'fuse', 'good'], ['bm25', 'fuse', 'good'], ['fuse', 'res', 'good', 're-ranked']], m: ['Codes', '78%', '71%', '+93%'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: hybrid search',
      table: [['', 'Dense', 'BM25', 'Hybrid'], ['Synonyms, paraphrase', 'Strong', 'Weak', 'Strong'], ['Codes, IDs, names', 'Weak', 'Strong', 'Strong'], ['Needs', 'Embeddings', 'Inverted index', 'Both + fusion'], ['Default?', 'OK', 'OK', 'Best for production']],
      c: ['tip', 'For production RAG, start hybrid. Users mix natural questions with exact terms.'] },
  ],
  code: { title: 'LANGCHAIN', src: `from langchain_community.retrievers import BM25Retriever
from langchain.retrievers import EnsembleRetriever

bm25 = BM25Retriever.from_documents(chunks); bm25.k = 10
dense = vectorstore.as_retriever(search_kwargs={"k": 10})
hybrid = EnsembleRetriever(retrievers=[bm25, dense], weights=[0.4, 0.6])  # rank fusion
docs = hybrid.invoke("error E-4012 on checkout")

# Reciprocal Rank Fusion by hand: ranks only, no score calibration
def rrf(*ranked_lists, k=60):
    scores = {}
    for lst in ranked_lists:
        for rank, doc_id in enumerate(lst, start=1):
            scores[doc_id] = scores.get(doc_id, 0) + 1 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)

print(rrf(["Z", "W", "Y", "V"], ["X", "U", "T", "Y"]))   # Y and X rise` },
  quiz: [
    ['Which query is dense search most likely to miss?', ['"how do I get my money back"', '"SKU 88-1203-B"', '"I can’t log in"'], 1, 'Exact codes need keyword matching.'],
    ['What does RRF combine?', ['Raw scores', 'Ranks from each list', 'Embeddings'], 1, 'RRF sums 1/(k + rank) per document.'],
    ['Why not simply add the BM25 score and the cosine score?', ['It is too slow', 'They are on different scales, so one dominates', 'BM25 has no scores'], 1, 'BM25 scores are unbounded while cosine sits in [-1, 1]. RRF uses ranks to avoid calibrating them.'],
  ],
},

'metadata-filtering': {
  min: 11,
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
    { tag: 'CASE', n: 'Tenant leak', h: 'Case: the missing tenant filter',
      p: ['A SaaS app keeps 300 customers’ documents in one index: 2M chunks, about 6,700 per customer. One new code path forgets the `org_id` filter, and customer 42’s assistant quotes customer 17’s contract renewal terms.', 'With the filter enforced, the search sees only ~6,700 candidates instead of 2M, latency drops from ~30 ms to ~8 ms, and other tenants’ chunks can’t appear at all.'],
      c: ['warn', 'Enforce tenant filters in one retrieval wrapper (or with row-level security or a namespace per tenant), never in each caller, and test it with cross-tenant queries.'],
      o: { q: { t: 'Summarise our contract renewal terms (user: org 42)' }, filt: { l: 'Filter', sub: 'org_id filter missing', s: 'bad' }, res: { c: ['Renewal terms (org 17)', 'Renewal terms (org 42)', 'Pricing annex (org 17)'], hl: [1], bad: [0, 2] }, meta: { t: 'org_id: 17\nsource: contracts/acme.pdf\ndoc_type: contract' } },
      table: [['', 'No tenant filter', 'Enforced filter'], ['Candidates', '2M', '~6,700'], ['Latency', '~30 ms', '~8 ms'], ['Other tenants in top-3', '2', '0']],
      f: [['q', 'vdb', 'acc2'], ['vdb', 'res', 'bad', 'no tenant filter']], d: ['- Another customer’s contract retrieved'], m: ['2M', '1 / 3', '30 ms', '!2'] },
    { tag: 'PROBLEM', n: 'Over-filter', h: 'The over-filter trap',
      p: ['"Can I carry leave into next year?" The LLM extracts `doc_type = policy`, but the answer sits in the HR **FAQ**. The filter removes it, and the search returns nothing useful.', 'Extracted filters are guesses. Treat them as **soft**: if results are empty or weak, drop them one at a time and search again. Tenant and permission filters are **hard** and are never relaxed.'],
      c: ['tip', 'Log every zero-result search with its filters. Most over-filters show up there within a day.'],
      o: { q: { t: 'Can I carry leave into next year? (user: India office)' }, filt: { s: 'bad', l: 'Pre-filter', sub: 'doc_type=policy (LLM) · region=IN' }, res: { c: ['(no results)'], hl: [], bad: [0] }, meta: { t: 'source: hr/faq.md\nyear: 2026\nregion: IN\ndoc_type: faq ← answer is here' } },
      f: [['q', 'filt', 'acc2', 'extracted'], ['filt', 'vdb', 'bad'], ['vdb', 'res', 'bad']], d: ['- Guessed filter hid the answer'], m: ['0', '!0 / 5', '12 ms', '0'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'Metadata that quietly breaks filters',
      p: ['**Inconsistent values**: "IN", "India" and "in" from three ingestion scripts, so `region = "IN"` misses two thirds. **Missing fields**: chunks indexed before you added `year` are silently excluded by any year filter. **Wrong types**: dates stored as strings compare alphabetically.', '**Stale permissions**: someone leaves a team but the ACL on 50,000 chunks still lists them until the next re-index.'],
      c: ['warn', 'Validate metadata at ingestion with a schema (enums, types, required fields), and sync ACL changes without a full re-embed.'],
      o: { q: { t: 'What changed in the 2026 leave policy? (user: India office)' }, filt: { s: 'bad', l: 'Filter', sub: 'region = "IN"' }, meta: { t: 'region: "India" ← old ingest\nregion: "IN"\nregion: "in"\nyear: "2026" (string)' }, res: { c: ['2026 (IN) §1 Annual leave', '2026 (IN) §4 What changed'], hl: [0, 1], bad: [] } },
      f: [['q', 'filt', 'acc2'], ['filt', 'vdb', 'acc2'], ['vdb', 'res', 'good']], d: ['- 27 of 40 chunks tagged "India"'], m: ['13 (of 40)', '!2 / 5', '12 ms', '0'] },
    { tag: 'TRADE-OFF', n: 'When not to', h: 'When not to filter',
      p: ['Don’t filter on **preferences** like "recent" or "detailed": a hard cut-off drops a perfect 2025 answer. **Boost** newer documents in the ranking instead. Don’t add metadata fields that nobody filters on; each one is ingestion work that can go stale.', 'And for a few thousand chunks from one source, metadata filters add little over good ranking.'],
      c: ['key', 'Filter for facts that must be true. Boost for things that are nice to have.'],
      o: { q: { t: 'Show me recent, detailed leave guidance' }, filt: { s: '', l: 'Boost, not filter', sub: 'newer docs score higher' }, meta: { t: 'year 2026 → score × 1.2\nyear 2025 → score × 1.0\nyear 2021 → score × 0.7' }, res: { c: ['2026 leave guide', '2026 leave FAQ', '2025 leave guide'], hl: [0, 1], bad: [] } },
      f: [['q', 'vdb', 'acc2'], ['filt', 'vdb', 'acc2', 'boost'], ['vdb', 'res', 'good']], d: ['~ Recency as a boost, not a cut'], m: ['2M', '+4 / 5', '30 ms', '0'] },
    { tag: 'CONCEPT', n: 'Interview angle', h: 'Interview: "How do you build multi-tenant RAG safely?"',
      p: ['Take tenant and permissions from **authentication**, never from the prompt. Enforce them in one retrieval layer with pre-filtering, row-level security or a namespace per tenant. Test with cross-tenant queries in CI, and log which chunks each answer used.', 'Then cover quality: validated metadata at ingestion, LLM-extracted filters treated as soft with a fallback, and boosts for preferences.'],
      c: ['key', 'Say "security filters are enforced below the LLM". It shows you know the model can be talked into anything.'],
      o: { q: { t: 'What changed in the 2026 leave policy? (user: India office)' }, filt: { s: 'good', l: 'Pre-filter', sub: 'org + acl (auth) · year (LLM, soft)' }, meta: { t: 'org_id: 42\nacl: [all-staff-in]\nyear: 2026\nregion: IN\ndoc_type: policy' }, res: { c: ['2026 (IN) §4 What changed', '2026 (IN) §1 Annual leave', '2026 (IN) §2 Carry-over'], hl: [0, 1, 2], bad: [] } },
      f: [['q', 'filt', 'acc2', 'auth + query'], ['filt', 'vdb', 'acc2'], ['vdb', 'res', 'good']], m: ['40', '+5 / 5', '14 ms', '+0'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: metadata filtering',
      table: [['Use filters for', 'Example'], ['Hard constraints', 'year = 2026'], ['Tenancy & security', 'org_id, acl (from session)'], ['Scope', 'doc_type = policy'], ['Language', 'lang = hi'], ['Not for', 'Fuzzy relevance (use ranking)']],
      c: ['tip', 'Rank by meaning, filter by facts.'] },
  ],
  code: { title: 'LANGCHAIN', src: `retriever = vectorstore.as_retriever(search_kwargs={
    "k": 5,
    "filter": {"year": 2026, "region": user.region},   # region from the session, not the prompt
})
docs = retriever.invoke("What changed in the leave policy?")

# Hard filters from auth, soft filters from the question, relaxed on empty results
def search(question, user, soft):              # soft = LLM-extracted, e.g. {"year": 2026, "doc_type": "policy"}
    hard = {"org_id": user.org_id}             # never relaxed
    for drop in ([], ["doc_type"], ["doc_type", "year"]):
        flt = {**hard, **{k: v for k, v in soft.items() if k not in drop}}
        docs = vectorstore.similarity_search(question, k=5, filter=flt)
        if docs:
            return docs
    return []` },
  quiz: [
    ['Where must tenant / permission filters come from?', ['The user’s question', 'The authenticated session', 'The LLM'], 1, 'Security filters must never be controllable by user text.'],
    ['Strict filter + post-filtering top-10 often gives…', ['Perfect results', 'Zero results', 'Duplicate results'], 1, 'Non-matching results are dropped after ranking, possibly all of them.'],
    ['An LLM-extracted filter doc_type=policy returns nothing, but the answer is in an FAQ. Best fix?', ['Remove all filters for good', 'Relax soft filters step by step and keep security filters fixed', 'Raise top-k to 1,000'], 1, 'Treat extracted filters as soft with a fallback; tenant and ACL filters are never relaxed.'],
  ],
},
};
