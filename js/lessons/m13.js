// Module 13 · Vector Databases in Practice
export default {
'choosing-embeddings': {
  min: 11,
  learn: ['List what matters in an embedding model', 'Read leaderboards like MTEB with care', 'Benchmark candidates on your own data, with real numbers', 'Trade dimensions, languages and hosting against cost', 'Avoid the silent failures: prefixes, truncation, mixed models'],
  met: ['Model', 'Recall@5', 'Dims', 'Cost / 1M tokens'],
  nodes: {
    cands: { k: 'chips', x: 250, y: 100, w: 420, l: 'CANDIDATES', c: ['text-embedding-3-small', 'text-embedding-3-large', 'Cohere embed-v4', 'Voyage-3', 'bge-m3 (open)', 'e5-large (open)'] },
    bench: { x: 250, y: 300, l: 'Your benchmark', i: 'check', sub: '200 real queries + answers', w: 230 },
    board: { k: 'text', x: 720, y: 110, w: 360, l: 'PUBLIC LEADERBOARD', t: 'MTEB average: model X 70.1, Y 68.4, Z 66.9…' },
    res: { k: 'text', x: 720, y: 330, w: 360, l: 'YOUR RESULTS', t: '—' },
    space: { k: 'plot', x: 720, y: 290, w: 340, h: 230, l: 'EMBEDDING SPACE (2-D sketch)', pts: [[20, 62, 'refund?', 'q'], [28, 82, 'refund window', 'hl'], [12, 42, 'return an item', 'hl'], [70, 30, 'shipping times'], [80, 75, 'careers page'], [55, 15, 'office address']], ring: [20, 62, 22] },
  },
  steps: [
    { tag: 'SETUP', n: 'Many choices', h: 'Dozens of embedding models',
      p: ['Hosted (OpenAI, Cohere, Voyage, Google, Jina) and open-source (BGE, E5, GTE, Nomic) models all claim top scores.', 'The embedding model decides what "similar" means for your entire system, and switching later means re-embedding everything.'],
      c: ['key', 'Choose on: retrieval quality *on your data*, languages, max input length, dimensions, cost, latency, and whether data may leave your network.'],
      show: ['cands'], m: ['?', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'What it decides', h: 'The model draws the map your search walks on',
      p: ['An embedding model turns any text into a list of numbers (a **vector**). Texts with similar meaning land close together; unrelated texts land far apart.', 'Search is then just "find the points nearest to the question". If the model puts "refund window" far from "can I get my money back?", no database setting can fix it.'],
      c: ['key', 'The vector database only finds neighbours. The embedding model decides **who the neighbours are**.'],
      add: ['space'], m: ['?', '?', '?', '?'] },
    { tag: 'PROBLEM', n: 'Leaderboards', h: 'Leaderboards are a starting point, not an answer',
      p: ['**MTEB** averages dozens of tasks: classification, clustering, retrieval, across many domains. The average can hide poor retrieval on *your* kind of text (legal Hindi, code, medical notes).', 'Some models are also tuned to the benchmark itself, so their score overstates real-world quality.'],
      c: ['warn', 'Use the retrieval sub-scores, filter for your languages, and then test yourself.'],
      hide: ['space'], add: ['board'], d: ['- One average hides your use case'] },
    { tag: 'SOLUTION', n: 'Benchmark', h: 'Build a small benchmark from real queries',
      p: ['Collect ~100–300 real questions (from search logs, support tickets or users), each paired with the chunk(s) that answer it. Embed your corpus with each candidate and measure **recall@5** (is a right chunk in the top 5?) and **MRR** (how high is it?).', 'An afternoon of work prevents a costly re-index later.'],
      c: ['tip', 'Include hard cases: product codes and IDs, other languages, negations ("not refundable"), very short queries.'],
      add: ['bench', 'res'], o: { res: { t: '3-small: 0.81 · 3-large: 0.86\nembed-v4: 0.88 · bge-m3: 0.85' } }, f: [['cands', 'bench', 'good', 'embed corpus'], ['bench', 'res', 'good']], d: ['+ 4 models compared on 200 queries'], m: ['embed-v4', '+0.88', '1,536', '$0.12'] },
    { tag: 'CASE', n: 'The numbers', h: 'Case: reading one team’s benchmark',
      p: ['A support team ran 200 real questions over 40,000 help-centre chunks. The table shows their (illustrative) results. The best model beat the cheapest by 7 points of recall, at 6× the price per token.', 'Embedding 40,000 chunks of ~400 tokens is 16M tokens: about **$0.32** with the small model and **$1.90** with the premium one. Either is trivial next to the cost of a wrong answer, so here quality wins.'],
      c: ['key', 'Indexing cost is usually small. Decide on **recall first**, then latency and hosting, and only then price.'],
      o: { res: { l: 'BENCHMARK (200 q)', t: 'embed-v4 0.88 · 3-large 0.86\nbge-m3 0.85 · 3-small 0.81' }, bench: { s: 'good', sub: '200 q × 40k chunks' } },
      table: [['Model', 'Recall@5', 'MRR', 'Dims', '$ / 1M tokens'], ['text-embedding-3-small', '0.81', '0.64', '1,536', '0.02'], ['text-embedding-3-large', '0.86', '0.70', '3,072', '0.13'], ['Cohere embed-v4', '0.88', '0.72', '1,536', '~0.12'], ['bge-m3 (self-hosted)', '0.85', '0.69', '1,024', 'your GPU']],
      notes: ['Prices are list prices at the time of writing; recall numbers are from one example corpus. Run your own.'] },
    { tag: 'TRADE-OFF', n: 'Dimensions', h: 'Bigger vectors cost more',
      p: ['3,072 dims vs 768 dims = 4× storage, memory and slower search. Many modern models support **Matryoshka** truncation: they are trained so the first 512 or 1,024 numbers already carry most of the meaning, so you can keep just those with a small quality loss.', 'At 50M chunks, that choice is the difference between one server and four.'],
      c: ['tip', 'Test truncated dimensions; the quality drop is often smaller than the cost saving.'],
      o: { res: { l: 'YOUR RESULTS', t: '3-large @3072: 0.86 (12 KB/vector)\n3-large @1024: 0.85 (4 KB/vector)' }, bench: { s: '', sub: '200 real queries + answers' } }, f: [['bench', 'res', 'good', 'truncate & re-test']], d: ['~ 12 KB → 4 KB per vector, −1 point recall'], m: ['3-large@1024', '0.85', '+1,024', '$0.13'] },
    { tag: 'CASE', n: 'Languages', h: 'Case: Hindi and English in one index',
      p: ['Employees ask in Hindi; the policy is in English. A multilingual model (bge-m3, Cohere multilingual, OpenAI 3-series) maps both languages into one space, so the Hindi question finds the English answer.', 'An English-only model would fail silently: it still returns 5 chunks, they are just the wrong ones.'],
      c: ['warn', 'Check language coverage before anything else if your users aren’t English-only.'],
      o: { res: { t: 'Hindi query → English doc\nEnglish-only model: 0.31\nmultilingual model: 0.84' }, cands: { hl: [1, 2, 4], dim: [3, 5] } }, d: ['- English-only model: recall 0.31 on Hindi'], m: ['bge-m3', '0.84', '1,024', 'self-host'] },
    { tag: 'PROBLEM', n: 'Silent failures', h: 'Three mistakes that fail without an error',
      p: ['**Prefixes:** some models expect the query and the document to be marked differently (E5 wants `query:` and `passage:`; Cohere takes `input_type="search_query"` or `"search_document"`). Skip it and recall drops several points.', '**Truncation:** text past the model’s max input (8,191 tokens for OpenAI’s 3-series, 512 for many older open models) is cut off silently. **Mixed models:** a query embedded with model B against an index built with model A returns nonsense, confidently.'],
      c: ['warn', 'Store the embedding model name and version next to every vector, and refuse queries that don’t match.'],
      o: { res: { s: 'bad', l: 'SILENT FAILURE', t: 'missing query prefix: 0.85 → 0.78\nchunk > 512 tokens: tail cut off\nquery model ≠ index model: ~random' }, cands: { hl: [], dim: [], bad: [5] } }, f: [['cands', 'bench', 'bad', 'wrong usage'], ['bench', 'res', 'bad']], d: ['- No exception, just worse results'] },
    { tag: 'CONCEPT', n: 'Hosted vs open', h: 'Hosted API or self-hosted model?',
      p: ['Hosted: zero ops, strong quality, per-token cost, data leaves your network. Open models: run on your GPU or CPU, no per-call cost, full control, but you operate them (scaling, upgrades, batching).', 'For regulated data, self-hosting may be required regardless of cost.'],
      c: ['tip', 'Embedding is a one-time cost per chunk plus a tiny cost per query; at moderate scale, hosted is usually cheaper than keeping a GPU busy.'],
      o: { res: { s: '', l: 'HOSTING', t: 'Hosted: no ops, pay per token, data leaves\nSelf-hosted: GPU + ops, data stays in' }, cands: { bad: [], hl: [4, 5] } }, f: [['cands', 'bench', 'good'], ['bench', 'res', 'good']], m: ['?', '—', '—', 'per token vs GPU'] },
    { tag: 'CONCEPT', n: 'When not to switch', h: 'When a better model is not the fix',
      p: ['A 2-point recall gain rarely justifies re-embedding 50M chunks. If retrieval misses product codes, **hybrid search** (adding keyword matching) helps more than any embedding model. If the right chunk is ranked 8th, a **re-ranker** fixes ordering cheaply.', 'And if chunks are badly cut, every model will look bad: fix chunking first.'],
      c: ['tip', 'Change the embedding model last, and only with a benchmark that shows a clear win.'],
      o: { board: { l: 'BEFORE SWITCHING', t: 'Codes missed? → hybrid search\nRight chunk ranked low? → re-ranker\nBad chunks? → fix chunking' }, res: { t: 'Switch only for a clear, measured win\n(and plan a blue-green re-index)' } }, m: ['keep', '0.86', '1,024', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: choosing embeddings',
      table: [['Factor', 'Check'], ['Quality', 'Recall@k on YOUR queries'], ['Languages', 'Multilingual if needed'], ['Max input', 'Fits your chunk size'], ['Usage', 'Prefixes / input_type, same model for query and docs'], ['Dimensions', 'Storage × scale; Matryoshka'], ['Hosting', 'API vs self-host, data rules'], ['Lock-in', 'Changing = re-embed all']],
      c: ['tip', 'Benchmark 3–4 models on your own data before committing. It’s the cheapest decision to get right early.'],
      o: { res: { s: 'good', l: 'DECISION', t: 'embed-v4 @1,536: recall 0.88\nmultilingual · hosted · $0.12/1M' }, cands: { hl: [2], dim: [0, 1, 3, 4, 5] } }, f: [['cands', 'bench', 'good'], ['bench', 'res', 'good']], m: ['embed-v4', '+0.88', '1,536', '$0.12'] },
  ],
  code: { title: 'BENCHMARK SKETCH', src: `import numpy as np

def recall_at_k(embed_docs, embed_query, corpus, queries, k=5):
    ids = list(corpus)
    M = np.array(embed_docs([corpus[i] for i in ids]))       # docs: "passage" mode
    M /= np.linalg.norm(M, axis=1, keepdims=True)
    hits = 0
    for q, gold_ids in queries:                              # gold_ids: chunks that answer q
        qv = np.array(embed_query(q)); qv /= np.linalg.norm(qv)   # query: "query" mode
        top = [ids[i] for i in np.argsort(-(M @ qv))[:k]]
        hits += any(g in top for g in gold_ids)
    return hits / len(queries)

for name, (ed, eq) in candidates.items():
    print(name, round(recall_at_k(ed, eq, corpus, queries), 3))` },
  quiz: [
    ['Best way to pick an embedding model?', ['Top of MTEB average', 'Benchmark candidates on your own queries', 'Largest dimensions'], 1, 'Your data and languages decide.'],
    ['What does Matryoshka truncation offer?', ['Better recall', 'Smaller vectors with small quality loss', 'Multilingual support'], 1, 'Keep leading dimensions to cut cost.'],
    ['Recall dropped after a deploy, with no errors. A likely cause?', ['The vector DB ran out of disk', 'Queries are now embedded with a different model than the index', 'Temperature changed'], 1, 'Mismatched models (or missing query prefixes) fail silently: results come back, just wrong.'],
  ],
},

'pgvector': {
  min: 11,
  learn: ['Enable pgvector and create a vector column', 'Build an HNSW index with the right operator class', 'Query top-k with filters, and avoid the filtering trap', 'Join vectors with permissions and freshness in one query', 'Size it and know pgvector’s limits'],
  met: ['Rows', 'Query time', 'Index', 'Extra infra'],
  nodes: {
    app: { x: 130, y: 140, l: 'App', i: 'code', w: 140 },
    pg: { k: 'db', x: 450, y: 140, l: 'Postgres', i: 'db', sub: '+ pgvector', w: 190, h: 80 },
    tbl: { k: 'text', x: 800, y: 140, w: 320, l: 'TABLE chunks', t: 'id bigint\ndoc_id text\ntenant_id int\ncontent text\nembedding vector(1536)' },
    sql: { k: 'text', x: 450, y: 380, w: 620, l: 'SQL', t: 'CREATE EXTENSION vector;' },
  },
  steps: [
    { tag: 'SETUP', n: 'Already on Postgres', h: 'You already run Postgres',
      p: ['Your users, orders and permissions live in Postgres. Adding a separate vector database means another system to secure, back up, sync and pay for.', '**pgvector** is an extension that adds a `vector` type and similarity search to Postgres itself.'],
      c: ['key', 'pgvector = vectors next to your relational data, with transactions, backups and SQL joins for free.'],
      show: ['app', 'pg', 'sql'], f: [['app', 'pg', 'good', 'SQL']], m: ['0', '—', 'none', '+0'] },
    { tag: 'SOLUTION', n: 'Column', h: 'A vector column',
      p: ['`CREATE EXTENSION vector;` then add `embedding vector(1536)` to a table. Insert embeddings like any other value, from your app or a batch job.', 'Metadata is just normal columns: doc_id, tenant_id, created_at. No separate metadata store to keep in sync.'],
      c: ['tip', 'Use `halfvec` (16-bit floats) to halve storage with negligible quality loss for most use cases.'],
      add: ['tbl'], o: { sql: { t: 'CREATE TABLE chunks (\n  id bigserial PRIMARY KEY, doc_id text, tenant_id int,\n  content text, embedding vector(1536));' } }, f: [['app', 'pg', 'good', 'INSERT 2M rows']], m: ['2M', '—', 'none', '0'] },
    { tag: 'PROBLEM', n: 'No index', h: 'Without an index, every query reads every row',
      p: ['Run a similarity query now and Postgres computes the distance to **all 2 million** vectors, then sorts them. That is exact, but it takes about 2 seconds, and it gets slower with every row you add.', '`EXPLAIN` shows the cause: a sequential scan.'],
      c: ['warn', 'Exact search is fine for a few thousand rows. Beyond ~100k, you need an approximate index.'],
      o: { pg: { s: 'bad' }, sql: { s: 'bad', l: 'EXPLAIN', t: 'Limit → Sort → Seq Scan on chunks (rows=2,000,000)\nExecution time: 1,912 ms' } }, f: [['app', 'pg', 'bad', 'query'], ['pg', 'app', 'bad', '1.9 s']], d: ['- Full scan on every query'], m: ['2M', '!1.9 s', 'none', '0'] },
    { tag: 'SOLUTION', n: 'HNSW index', h: 'Add an HNSW index',
      p: ['`CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);` builds a graph that lets a query hop to its nearest neighbours instead of checking every row. The operator class must match your query operator: `<=>` cosine, `<->` L2, `<#>` negative inner product.', 'Set `hnsw.ef_search` per session to trade recall for speed (default 40).'],
      c: ['warn', 'Index with `vector_cosine_ops` but query with `<->` and Postgres silently ignores the index.'],
      o: { sql: { s: '', l: 'SQL', t: 'CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops)\n  WITH (m = 16, ef_construction = 64);\nSET hnsw.ef_search = 100;' }, pg: { s: 'good' } }, f: [['app', 'pg', 'good', 'query'], ['pg', 'app', 'good', '12 ms']], d: ['+ HNSW index', '~ 1.9 s → 12 ms'], m: ['2M', '+12 ms', 'HNSW', '0'] },
    { tag: 'CONCEPT', n: 'HNSW vs IVFFlat', h: 'pgvector’s two index types',
      p: ['**IVFFlat** clusters vectors into lists and searches only the closest few lists (`ivfflat.probes`). It builds fast and uses less memory, but it must be built *after* the data is loaded, and recall falls as data drifts.', '**HNSW** builds a navigable graph. It is slower to build and uses more memory, but gives a better speed-to-recall trade-off and handles inserts well. It is the usual default.'],
      c: ['tip', 'Start with HNSW. Reach for IVFFlat when build time or memory is the hard constraint.'],
      o: { tbl: { l: 'INDEX OPTIONS', t: 'HNSW: best recall/speed, more RAM\nIVFFlat: fast build, less RAM\n  (build after loading data)' } },
      table: [['', 'HNSW', 'IVFFlat'], ['Build time', 'Slower', 'Faster'], ['Memory', 'Higher', 'Lower'], ['Recall at same speed', 'Better', 'Lower'], ['Empty table at build', 'Fine', 'Bad (needs data to cluster)'], ['Tuning knob', 'hnsw.ef_search', 'ivfflat.probes']] },
    { tag: 'SOLUTION', n: 'Query', h: 'Top-k with filters, in SQL',
      p: ['`SELECT id, content FROM chunks WHERE tenant_id = $2 ORDER BY embedding <=> $1 LIMIT 5;` Filters are ordinary WHERE clauses.', 'Distance is "smaller is closer", so `1 - (embedding <=> $1)` gives a cosine similarity you can show or threshold.'],
      c: ['tip', 'For very selective filters (one small tenant), a B-tree on tenant_id plus exact search can beat the ANN index.'],
      o: { tbl: { l: 'TABLE chunks', t: 'id bigint\ndoc_id text\ntenant_id int\ncontent text\nembedding vector(1536)' }, sql: { t: 'SELECT id, content, 1 - (embedding <=> $1) AS score\nFROM chunks WHERE tenant_id = $2\nORDER BY embedding <=> $1 LIMIT 5;' } }, f: [['app', 'pg', 'acc2', 'query + tenant'], ['pg', 'app', 'good', '5 rows']] },
    { tag: 'PROBLEM', n: 'Filter trap', h: 'The filter trap: asked for 5, got 1',
      p: ['An HNSW scan first collects about `ef_search` candidates (say 40) from the whole table, *then* applies the WHERE clause. If tenant 42 owns 0.5% of rows, only 0 to 2 of those 40 candidates belong to it, so the query returns fewer than 5 rows.', 'Since pgvector 0.8, **iterative index scans** keep scanning until enough rows pass the filter. Partial indexes or partitioning by tenant also work.'],
      c: ['warn', 'Always test filtered queries for the smallest tenant, not just the biggest.'],
      o: { sql: { s: 'bad', l: 'FILTERED QUERY', t: 'ef_search=40 candidates → WHERE tenant_id=42 → 1 row\nfix: SET hnsw.iterative_scan = relaxed_order;' }, pg: { s: 'hot' } }, f: [['app', 'pg', 'acc2', 'tenant 42, k=5'], ['pg', 'app', 'bad', '1 row']], d: ['- Small tenant gets 1 of 5 results'], m: ['2M', '12 ms', 'HNSW', '0'] },
    { tag: 'SOLUTION', n: 'Joins', h: 'Join with permissions and freshness',
      p: ['Join chunks to a `documents` table to drop archived docs, and to `acl` to keep only what the user may read, all in one query and one transaction.', 'With a separate vector DB, you would have to copy permissions into it and keep the copy in sync.'],
      c: ['key', 'Being in the same database as your source of truth is pgvector’s superpower.'],
      o: { pg: { s: 'good' }, sql: { s: '', l: 'SQL', t: 'SELECT c.content FROM chunks c\nJOIN documents d ON d.id = c.doc_id AND NOT d.archived\nJOIN acl a ON a.doc_id = d.id AND a.group_id = ANY($2)\nORDER BY c.embedding <=> $1 LIMIT 5;' } }, f: [['app', 'pg', 'acc2', 'query + groups'], ['pg', 'app', 'good', 'only allowed rows']], d: ['+ Permissions enforced in the same query'] },
    { tag: 'CASE', n: 'Sizing', h: 'Case: sizing 2M chunks',
      p: ['Each 1,536-dim float vector is 6 KB, so 2M rows hold **12.3 GB** of vectors; as `halfvec` that is **6.1 GB**. The HNSW index is roughly the size of the vectors again, and it is fastest when it fits in RAM.', 'On a 32 GB database server this works comfortably. At `ef_search = 100`, a filtered top-5 query takes ~12 ms with recall around 0.97 against exact search (illustrative numbers; measure yours).'],
      c: ['key', 'Rule of thumb: vectors × dims × bytes, then roughly double it for the index. Compare that to RAM.'],
      o: { tbl: { l: 'NAPKIN MATH', t: '2M × 1,536 × 4 B = 12.3 GB\nhalfvec: 6.1 GB\n+ HNSW ≈ same again\nfits a 32 GB server' } },
      table: [['Item', 'Size / time'], ['One vector (float32, 1,536)', '6 KB'], ['2M vectors', '12.3 GB (halfvec 6.1 GB)'], ['HNSW build (m=16)', 'tens of minutes; give it maintenance_work_mem'], ['Query p95, ef_search=100', '~12 ms, recall ~0.97']] },
    { tag: 'TRADE-OFF', n: 'Limits / when not', h: 'Where pgvector strains, and when not to use it',
      p: ['Tens of millions of vectors work well; hundreds of millions push memory and build times. Heavy vector traffic competes with your transactional workload, so first add a **read replica** dedicated to search.', 'Choose a dedicated engine instead when you need billions of vectors, built-in hybrid search and quantization at scale, or you don’t run Postgres at all.'],
      c: ['warn', 'Watch index size vs RAM, and build HNSW indexes with enough `maintenance_work_mem`.'],
      o: { pg: { s: 'hot', badge: 'RAM' }, tbl: { l: 'WHEN NOT', t: '> ~100M vectors\nsearch load hurts OLTP\nno Postgres in your stack' }, sql: { l: 'NEXT STEP', t: 'search replica → or Qdrant / Pinecone / Milvus' } }, f: [['app', 'pg', 'acc2'], ['pg', 'app', 'good']], m: ['50M', '25 ms', 'HNSW', 'replica?'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: pgvector',
      table: [['Task', 'How'], ['Enable', 'CREATE EXTENSION vector'], ['Store', 'vector(n) / halfvec(n) column'], ['Index', 'HNSW + matching ops class'], ['Query', 'ORDER BY emb <=> $1 LIMIT k'], ['Filter safely', 'iterative scans / partial indexes'], ['Filter / join', 'Plain SQL'], ['Tune', 'hnsw.ef_search']],
      c: ['tip', 'If you run Postgres and have under ~10–50M vectors, start here.'],
      o: { pg: { s: 'good', badge: null }, tbl: { l: 'TABLE chunks', t: 'id bigint\ndoc_id text\ntenant_id int\ncontent text\nembedding vector(1536)' }, sql: { l: 'SQL', t: 'SELECT ... ORDER BY embedding <=> $1 LIMIT 5;' } }, f: [['app', 'pg', 'acc2', 'query + filter'], ['pg', 'app', 'good', '12 ms']], m: ['2M', '+12 ms', 'HNSW', '+0'] },
  ],
  code: { title: 'LANGCHAIN + PGVECTOR', src: `from langchain_postgres import PGVector
from langchain_openai import OpenAIEmbeddings

store = PGVector(embeddings=OpenAIEmbeddings(model="text-embedding-3-small"),
                 collection_name="policies", connection="postgresql+psycopg://app@db/kb",
                 use_jsonb=True)
store.add_documents(chunks, ids=[c.metadata["chunk_id"] for c in chunks])
docs = store.similarity_search("refund window", k=5, filter={"tenant_id": {"$eq": 42}})

# Raw SQL for the same search (pgvector 0.8+):
#   SET hnsw.iterative_scan = relaxed_order;
#   SELECT id, content FROM chunks WHERE tenant_id = 42
#   ORDER BY embedding <=> %(q)s LIMIT 5;` },
  quiz: [
    ['Index uses vector_cosine_ops. Which operator must the query use?', ['<->', '<=>', '<#>'], 1, '<=> is cosine distance.'],
    ['pgvector’s biggest advantage?', ['Fastest at billions', 'Vectors live with relational data: joins, transactions', 'No indexes needed'], 1, 'Same DB as your source of truth.'],
    ['A filtered query for a small tenant returns 1 row instead of 5. Why?', ['The tenant has only one chunk', 'The ANN scan picked candidates before the filter removed most of them', 'Cosine distance is wrong'], 1, 'Post-filtering a fixed candidate list starves selective filters; use iterative scans or partial indexes.'],
  ],
},

'chroma-faiss': {
  min: 10,
  learn: ['Spin up Chroma in a few lines', 'Avoid the default-settings traps', 'Use FAISS as a raw index library and pick an index type', 'Benchmark index settings with real numbers', 'Know when local tools are enough, and plan the move to production'],
  met: ['Setup time', 'Vectors', 'Server needed', 'Prod ready'],
  nodes: {
    nb: { x: 160, y: 150, l: 'Notebook / script', i: 'code', w: 200 },
    chroma: { k: 'db', x: 500, y: 110, l: 'Chroma', i: 'db', sub: 'embedded, persists to disk', w: 230, h: 76 },
    faiss: { x: 500, y: 320, l: 'FAISS', i: 'grid', sub: 'index library (no DB)', w: 220 },
    note: { k: 'text', x: 840, y: 220, w: 280, l: 'NOTE', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Prototype', h: 'Start on your laptop',
      p: ['For a prototype you want vectors working in minutes: no servers, no accounts, no infra tickets.', 'Two popular options: **Chroma** (an embedded vector database) and **FAISS** (a fast index library from Meta).'],
      c: ['key', 'Local tools let you iterate on chunking and prompts before committing to infrastructure.'],
      show: ['nb'], m: ['—', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Chroma', h: 'Chroma: a database in a pip install',
      p: ['`chromadb.PersistentClient(path="./db")`, create a collection, `add(ids, documents, metadatas)`. Chroma can embed for you or accept your own vectors.', 'Metadata filters (`where={"year": 2026}`) work out of the box, and the data survives restarts on disk.'],
      c: ['tip', 'Chroma can also run as a client-server for small team deployments.'],
      add: ['chroma', 'note'], o: { note: { t: 'collection.query(query_texts=["refund?"], n_results=5, where={"year": 2026})' } }, f: [['nb', 'chroma', 'good', 'add / query']], m: ['+5 min', '100k', 'no', 'small apps'] },
    { tag: 'PROBLEM', n: 'Defaults', h: 'Two defaults that bite',
      p: ['If you don’t pass an embedding function, Chroma uses a small built-in model (all-MiniLM-L6-v2, 384 dims, English-centric). Fine for a demo, weak for real retrieval.', 'The distance metric is fixed when the collection is created (the default is L2). Most text models are meant for **cosine**; setting it later means recreating the collection.'],
      c: ['warn', 'Choose the embedding model and the distance metric explicitly, on day one.'],
      o: { chroma: { s: 'hot', sub: 'default model · default L2' }, note: { s: 'bad', l: 'DEFAULTS', t: 'embedding: MiniLM (384-d, English)\nspace: l2 (fixed at creation)' } }, d: ['- Weak default model', '- Metric can’t be changed later'] },
    { tag: 'PROBLEM', n: 'Mixed models', h: 'Query and index must use the same model',
      p: ['You index with OpenAI embeddings, then a teammate queries with `query_texts` and no embedding function, so Chroma embeds the question with its default model. The two vectors live in different spaces.', 'Nothing errors (or you get a dimension mismatch, if you are lucky); the results are just unrelated.'],
      c: ['warn', 'Pass the same embedding function every time you open the collection, or store and query raw vectors yourself.'],
      o: { note: { t: 'indexed: text-embedding-3-small (1,536-d)\nqueried: MiniLM (384-d)\n→ dimension error, or garbage' } }, f: [['nb', 'chroma', 'bad', 'wrong embedder']] },
    { tag: 'SOLUTION', n: 'FAISS', h: 'FAISS: raw speed, no frills',
      p: ['FAISS gives you indexes (Flat, HNSW, IVF, IVF-PQ) and search over NumPy arrays, very fast on CPU or GPU.', 'No metadata, no persistence layer, no server: it returns row numbers, and you keep the mapping to IDs and text yourself.'],
      c: ['tip', 'FAISS is ideal for offline experiments, research and benchmarking index settings.'],
      add: ['faiss'], o: { chroma: { s: '', sub: 'embedded, persists to disk' }, note: { s: '', l: 'NOTE', t: 'index = faiss.IndexHNSWFlat(1536, 32)\nindex.add(vectors)\nD, I = index.search(q, 5)' } }, f: [['nb', 'chroma', 'good'], ['nb', 'faiss', 'good', 'numpy arrays']], m: ['10 min', '10M', 'no', 'DIY'] },
    { tag: 'CONCEPT', n: 'Index types', h: 'FAISS index types in one table',
      p: ['**Flat** compares the query with every vector: exact, simple, slow at scale. **HNSW** walks a graph: fast and accurate, more memory. **IVF** clusters vectors and searches only the nearest clusters (`nprobe`); it needs a training step.', '**PQ** (product quantization) compresses each vector into a few bytes, trading recall for a huge memory saving.'],
      c: ['tip', 'The index name tells you the recipe: `IVF4096,PQ64` = 4,096 clusters, vectors compressed to 64 bytes.'],
      o: { faiss: { s: 'good', sub: 'Flat · HNSW · IVF · PQ' }, note: { l: 'MEMORY, 1M × 768-d', t: 'Flat: 3.1 GB\nHNSW: ~3.3 GB\nIVF-PQ64: ~70 MB' } }, f: [['nb', 'faiss', 'good', 'choose index']],
      table: [['Index', 'Exact?', 'Memory', 'Needs training', 'Use when'], ['Flat', 'Yes', 'Full vectors', 'No', '< ~100k vectors, ground truth'], ['HNSW', 'No', 'Vectors + graph', 'No', 'Fast, high recall'], ['IVF', 'No', 'Full vectors', 'Yes', 'Large sets, tunable'], ['IVF-PQ', 'No', 'Tiny codes', 'Yes', 'Huge sets, RAM-limited']] },
    { tag: 'CASE', n: 'Benchmark', h: 'Case: picking an index for 1M vectors',
      p: ['You have 1M 768-dim vectors and 1,000 test queries. Flat search gives the true top-10 for each query; every other index is scored by how many of those it finds (recall@10).', 'Typical single-CPU orders of magnitude: Flat ~30 ms/query (recall 1.0), HNSW ~0.5 ms (0.98), IVF with nprobe=16 ~1 ms (0.93), IVF-PQ ~0.3 ms (0.80 before re-scoring).'],
      c: ['key', 'Always measure recall **against a Flat baseline** on your own vectors. Speed without recall is meaningless.'],
      o: { note: { l: 'RESULTS (illustrative)', t: 'Flat 30 ms · recall 1.00\nHNSW 0.5 ms · 0.98\nIVF 1 ms · 0.93\nIVF-PQ 0.3 ms · 0.80' } },
      table: [['Index', 'ms / query', 'Recall@10', 'RAM'], ['Flat', '~30', '1.00', '3.1 GB'], ['HNSW (M=32)', '~0.5', '0.98', '~3.3 GB'], ['IVF4096, nprobe 16', '~1', '0.93', '3.1 GB'], ['IVF4096, PQ64', '~0.3', '0.80', '~70 MB']] },
    { tag: 'TRADE-OFF', n: 'Limits', h: 'When local stops being enough',
      p: ['Multiple app servers need a shared store. You need backups, access control, monitoring, high availability and concurrent writes.', 'That’s when you move to pgvector, Qdrant, Weaviate, Milvus or a managed service.'],
      c: ['warn', 'Wrap your vector store behind an interface (e.g. LangChain VectorStore) so switching is a config change.'],
      o: { chroma: { s: 'hot', badge: '1 PROCESS' }, faiss: { s: 'hot', sub: 'no server, no backups' }, note: { l: 'MIGRATE', t: 'Swap Chroma → PGVector / Qdrant by changing one class.' } }, f: [['nb', 'chroma', 'acc2'], ['nb', 'faiss', 'acc2']], m: ['—', '—', 'yes, later', '→ migrate'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When local is fine, and when it isn’t',
      p: ['Local is **fine to keep** for a single-process internal tool, a batch job, an offline evaluation, or a corpus under ~1M vectors that you can rebuild in minutes.', 'It is the **wrong choice** for a web app behind several servers, serverless functions with throwaway disks, multi-tenant data that needs access control, or anything that must survive a machine dying.'],
      c: ['tip', 'In an interview, say what would make you migrate: concurrency, data size, uptime, or permissions.'],
      o: { chroma: { s: '', badge: null }, faiss: { s: '', sub: 'index library (no DB)' }, note: { l: 'KEEP LOCAL IF', t: '1 process · < ~1M vectors\nrebuildable · no tenants\nMOVE IF: many servers, HA, ACLs' } }, f: [['nb', 'chroma', 'good'], ['nb', 'faiss', 'dim']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: local vector tools',
      table: [['Tool', 'Is', 'Best for', 'Watch out'], ['Chroma', 'Embedded vector DB', 'Prototypes, small apps', 'Default model, fixed metric'], ['FAISS', 'Index library', 'Experiments, raw speed', 'You manage IDs, metadata, files'], ['Both', 'No ops', 'Fast iteration', 'Single machine']],
      c: ['tip', 'Prototype locally, but design ingestion with stable IDs so moving to production is painless.'],
      o: { chroma: { s: 'good' }, faiss: { s: 'good' }, note: { l: 'NOTE', t: 'Prototype here; keep stable chunk IDs; move behind an interface.' } }, f: [['nb', 'chroma', 'good', 'add / query'], ['nb', 'faiss', 'good', 'numpy arrays']], m: ['5 min', '≤ 1M', 'no', 'prototype'] },
  ],
  code: { title: 'CHROMA + FAISS', src: `import chromadb, faiss, numpy as np
from chromadb.utils import embedding_functions

ef = embedding_functions.OpenAIEmbeddingFunction(model_name="text-embedding-3-small")
client = chromadb.PersistentClient(path="./kb")
col = client.get_or_create_collection("policies", embedding_function=ef,
                                      metadata={"hnsw:space": "cosine"})   # fixed at creation
col.add(ids=["p1", "p2"], documents=["Refunds within 30 days...", "Shipping in 2 days..."],
        metadatas=[{"year": 2026}, {"year": 2026}])
print(col.query(query_texts=["how long for a refund?"], n_results=1, where={"year": 2026}))

# FAISS: exact baseline vs HNSW on your own vectors (float32, shape [n, d])
flat = faiss.IndexFlatIP(d); flat.add(X)
hnsw = faiss.IndexHNSWFlat(d, 32, faiss.METRIC_INNER_PRODUCT); hnsw.add(X)
_, truth = flat.search(Q, 10); _, got = hnsw.search(Q, 10)
recall = np.mean([len(set(t) & set(g)) / 10 for t, g in zip(truth, got)])` },
  quiz: [
    ['FAISS lacks which feature out of the box?', ['Fast search', 'Metadata storage and filtering', 'HNSW'], 1, 'It’s an index library, not a database.'],
    ['Why wrap the store behind an interface?', ['Speed', 'Easy migration to a production DB', 'Better recall'], 1, 'Switching becomes a config change.'],
    ['How should you judge a faster FAISS index?', ['By query time alone', 'By recall against an exact Flat baseline, then speed', 'By index file size'], 1, 'Speed only matters at a recall you can accept; Flat gives the true neighbours.'],
  ],
},

'qdrant-pinecone': {
  min: 11,
  learn: ['Model data as collections, points and payloads', 'Avoid the post-filtering trap with filter-aware search', 'Isolate tenants with namespaces or filters', 'Use hybrid search and quantization, with the memory maths', 'Choose self-hosted vs managed, or neither'],
  met: ['Vectors', 'p95 latency', 'Tenants', 'Ops effort'],
  nodes: {
    app: { x: 130, y: 150, l: 'App', i: 'code', w: 140 },
    qd: { k: 'db', x: 450, y: 110, l: 'Qdrant', i: 'db', sub: 'self-hosted / cloud', w: 200, h: 76 },
    pc: { k: 'db', x: 450, y: 330, l: 'Pinecone', i: 'db', sub: 'serverless, managed', w: 200, h: 76 },
    pt: { k: 'text', x: 820, y: 150, w: 300, l: 'A POINT', t: 'id: 8812\nvector: [...] (dense)\nsparse: {term: weight}\npayload: {tenant: 42, year: 2026}' },
    note: { k: 'text', x: 820, y: 370, w: 300, l: 'NOTE', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Dedicated engines', h: 'When you need a dedicated vector engine',
      p: ['Hundreds of millions of vectors, heavy query load, many tenants, or advanced features like hybrid search and quantization: dedicated engines are built for this.', 'Two representative choices: **Qdrant** (open source, self-host or cloud) and **Pinecone** (fully managed).'],
      c: ['key', 'Dedicated engines trade an extra system to run for scale, speed and vector-specific features.'],
      show: ['app', 'qd', 'pc'], m: ['200M', '—', '1,200', '—'] },
    { tag: 'SOLUTION', n: 'Data model', h: 'Collections, points, payloads',
      p: ['A **collection** holds **points**: an id, one or more vectors (dense, and sparse for keywords), and a JSON **payload** for metadata.', 'Pinecone has the same idea: index → records with values and metadata.'],
      c: ['tip', 'Use stable, deterministic ids (e.g. a hash of doc id + chunk number) so re-ingesting updates points instead of duplicating them.'],
      add: ['pt'], f: [['app', 'qd', 'good', 'upsert points']] },
    { tag: 'PROBLEM', n: 'Post-filtering', h: 'The trap: search first, filter after',
      p: ['A naive design asks the index for the top 100 nearest vectors, then drops those that don’t match `tenant = 42`. If tenant 42 owns 0.05% of 200M points, the expected number of survivors is **0.05**: usually zero results.', 'Raising the candidate count to 10,000 helps a little and makes every query slow.'],
      c: ['warn', 'Post-filtering fails exactly for the small tenants and narrow filters you care about.'],
      add: ['note'], o: { qd: { s: 'bad' }, note: { s: 'bad', l: 'POST-FILTER', t: 'top-100 of 200M → filter tenant=42\n→ 0 results' } }, f: [['app', 'qd', 'acc2', 'top-100'], ['qd', 'app', 'bad', '0 left after filter']], d: ['- Narrow filters return nothing'] },
    { tag: 'SOLUTION', n: 'Filtered search', h: 'Filtering built into the search',
      p: ['Qdrant applies payload filters **during** the graph search, using payload indexes, so filtered queries still return k good results quickly. Pinecone applies metadata filters inside the query too.', 'Declare an index on every field you filter by (tenant, year, type).'],
      c: ['key', 'Filter-aware ANN is a key reason to choose a dedicated engine for heavily filtered workloads.'],
      o: { qd: { s: 'good' }, note: { s: '', l: 'FILTERED QUERY', t: 'query(vector, filter={tenant: 42, year: {gte: 2025}}, limit=5)' } }, f: [['app', 'qd', 'acc2', 'query + filter'], ['qd', 'app', 'good', '5 hits']], d: ['+ Filter applied inside the search'], m: ['200M', '+18 ms', '1,200', 'medium'] },
    { tag: 'SOLUTION', n: 'Multi-tenancy', h: 'Isolating tenants',
      p: ['Options: one collection per tenant (strong isolation, many collections), a shared collection with a tenant filter (efficient), or Pinecone **namespaces** (a partition per tenant inside an index).', 'Always derive the tenant from the user’s authentication, never from the request body.'],
      c: ['warn', 'One collection per tenant doesn’t scale to thousands of tenants; shared + filter or namespaces usually does.'],
      o: { qd: { s: '' }, pc: { s: 'good' }, note: { l: 'TENANCY', t: 'Pinecone: index.query(namespace="tenant-42", vector=q, top_k=5)' } }, f: [['app', 'pc', 'acc2', 'namespace=tenant-42'], ['pc', 'app', 'good']] },
    { tag: 'SOLUTION', n: 'Hybrid', h: 'Hybrid search in one query',
      p: ['Dense vectors capture meaning; sparse vectors capture exact words (product codes, names). Both engines can store both and fuse the two result lists, for example with reciprocal rank fusion.', 'A query for "error E-4012" then finds the chunk containing that exact code even if its meaning is vague.'],
      c: ['tip', 'Hybrid search is often a bigger win than a better embedding model, especially for IDs and jargon.'],
      o: { pc: { s: '' }, pt: { s: 'acc2' }, note: { l: 'HYBRID', t: 'dense (meaning) + sparse (exact terms)\n→ fused ranking' } }, f: [['app', 'qd', 'acc2', 'dense + sparse'], ['qd', 'app', 'good', 'fused top-5']] },
    { tag: 'CASE', n: 'Quantization maths', h: 'Case: fitting 200M vectors in memory',
      p: ['200M vectors × 768 dims × 4 bytes = **614 GB** of float32: several large machines. **Scalar (int8) quantization** stores 1 byte per dimension: **154 GB**. **Binary quantization** stores 1 bit per dimension: **19 GB**.', 'Compressed vectors lose precision, so the engine searches the small copies, takes the top ~50, and **re-scores** them with the full vectors kept on disk.'],
      c: ['key', 'Quantize in RAM, re-score from disk: most of the memory saving, most of the recall.'],
      o: { pt: { s: '' }, qd: { s: 'good', sub: 'int8 in RAM · float32 on disk' }, note: { l: 'MEMORY', t: 'float32 614 GB → int8 154 GB\n→ binary 19 GB (+ rescore)' } }, f: [['app', 'qd', 'acc2', 'query'], ['qd', 'app', 'good', 'rescored top-5']],
      table: [['Storage', 'Bytes / vector (768-d)', '200M vectors', 'Typical recall after re-scoring'], ['float32', '3,072', '614 GB', 'baseline'], ['int8 (scalar)', '768', '154 GB', '~99%'], ['binary', '96', '19 GB', '~95% (model-dependent)']],
      notes: ['Binary quantization works well only with some embedding models; test it.'], m: ['200M', '15 ms', '1,200', 'medium'] },
    { tag: 'CONCEPT', n: 'Serverless', h: 'How managed serverless pricing works',
      p: ['Pinecone serverless separates storage from compute: you pay for stored data and for **read and write units** used by queries and upserts, not for servers that sit idle.', 'That is cheap for spiky or small workloads. For constant heavy traffic, provisioned capacity (or self-hosting) can cost less.'],
      c: ['warn', 'Model costs at your real scale: pricing that’s cheap at 1M vectors can surprise at 500M with high query volume.'],
      o: { qd: { s: '', sub: 'self-hosted / cloud' }, pc: { s: 'good', badge: 'PAY PER USE' }, note: { l: 'COST DRIVERS', t: 'storage GB + read units + write units\n(no idle servers)' } }, f: [['app', 'pc', 'acc2', 'queries'], ['pc', 'app', 'good']] },
    { tag: 'TRADE-OFF', n: 'Self vs managed', h: 'Self-host or managed?',
      p: ['Self-hosting Qdrant: you control data and cost, but run clusters, upgrades, backups and monitoring. Managed (Pinecone, Qdrant Cloud): pay per usage, no ops, data sits with the vendor.', 'Decide based on team skills, data residency rules and scale.'],
      c: ['tip', 'Write down the deciding factor. "We have no one on call for a database" is a valid reason to go managed.'],
      o: { pc: { badge: null }, note: { l: 'DECIDE', t: 'Self: control, ops burden\nManaged: no ops, vendor holds data' } }, f: [['app', 'qd', 'acc2'], ['app', 'pc', 'acc2']] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When you don’t need either',
      p: ['Under ~10–50M vectors with Postgres already running: **pgvector** avoids a new system. A prototype or an offline job: **Chroma or FAISS**. Search that is mostly keywords with light semantics: your existing **search engine** (Elasticsearch / OpenSearch) has vector fields too.', 'A dedicated engine earns its place with scale, heavy filtering, many tenants, or features you would otherwise build.'],
      c: ['tip', 'Interviewers like hearing the smallest system that works, plus the threshold where you would upgrade.'],
      o: { qd: { s: 'dim' }, pc: { s: 'dim' }, note: { l: 'WHEN NOT', t: '< 50M + Postgres → pgvector\nprototype → Chroma / FAISS\nkeyword-heavy → OpenSearch' } }, f: [['app', 'qd', 'dim'], ['app', 'pc', 'dim']], m: ['5M', '—', '20', 'none?'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: dedicated engines',
      table: [['', 'Qdrant', 'Pinecone'], ['Hosting', 'Self or cloud', 'Managed only'], ['Metadata', 'Payload (indexed)', 'Metadata'], ['Filtering', 'During search', 'In query'], ['Tenancy', 'Filter / collection', 'Namespaces'], ['Hybrid', 'Dense + sparse', 'Dense + sparse'], ['Memory tricks', 'Scalar / binary quantization', 'Managed for you']],
      c: ['tip', 'Pick the engine whose filtering, tenancy and hosting model match your workload.'],
      o: { qd: { s: 'good', sub: 'self-hosted / cloud' }, pc: { s: 'good' }, note: { l: 'NOTE', t: 'filter-aware · hybrid · quantized · tenant-safe' } }, f: [['app', 'qd', 'acc2', 'query + filter'], ['qd', 'app', 'good'], ['app', 'pc', 'acc2', 'namespace']], m: ['200M', '+15 ms', '1,200', 'medium'] },
  ],
  code: { title: 'QDRANT', src: `from qdrant_client import QdrantClient, models
qc = QdrantClient(url="http://localhost:6333")
qc.create_collection("kb",
    vectors_config=models.VectorParams(size=768, distance=models.Distance.COSINE, on_disk=True),
    quantization_config=models.ScalarQuantization(
        scalar=models.ScalarQuantizationConfig(type=models.ScalarType.INT8, always_ram=True)))
qc.create_payload_index("kb", field_name="tenant", field_schema="integer")
hits = qc.query_points("kb", query=qvec, limit=5,
    query_filter=models.Filter(must=[models.FieldCondition(key="tenant", match=models.MatchValue(value=42))]),
    search_params=models.SearchParams(quantization=models.QuantizationSearchParams(rescore=True)))` },
  quiz: [
    ['Why filter-aware ANN matters?', ['Saves storage', 'Filtered queries still return k good results fast', 'Required for cosine'], 1, 'It avoids post-filtering gaps.'],
    ['Pinecone namespaces are mainly for…', ['Hybrid search', 'Partitioning per tenant', 'Backups'], 1, 'They isolate data within an index.'],
    ['200M × 768-dim vectors with int8 quantization need roughly…', ['19 GB', '154 GB', '614 GB'], 1, '1 byte per dimension: 200M × 768 ≈ 154 GB (binary would be ~19 GB).'],
  ],
},

'vector-db-ops': {
  min: 11,
  learn: ['Estimate memory and storage with napkin maths', 'Scale with shards and replicas, and plan capacity', 'Re-index safely with aliases', 'Handle deletes, backups and monitoring', 'Know when not to build a cluster'],
  met: ['Vectors', 'RAM needed', 'Availability', 'Monthly cost'],
  nodes: {
    lb: { x: 130, y: 250, l: 'Queries', i: 'route', w: 140 },
    s1: { k: 'db', x: 440, y: 110, l: 'Shard 1', i: 'db', sub: 'replica ×2', w: 170, h: 66 },
    s2: { k: 'db', x: 440, y: 250, l: 'Shard 2', i: 'db', sub: 'replica ×2', w: 170, h: 66 },
    s3: { k: 'db', x: 440, y: 390, l: 'Shard 3', i: 'db', sub: 'replica ×2', w: 170, h: 66 },
    calc: { k: 'text', x: 820, y: 180, w: 300, l: 'NAPKIN MATH', t: '100M × 1,536 dims × 4 bytes\n= 614 GB raw\n+ HNSW graph ≈ +10–20%' },
    alias: { k: 'text', x: 820, y: 390, w: 300, l: 'ALIAS', t: 'kb → kb_v1' },
  },
  steps: [
    { tag: 'SETUP', n: 'Napkin math', h: 'Do the memory maths first',
      p: ['Raw size = vectors × dimensions × bytes per number. 100M × 1,536 × 4 bytes ≈ **614 GB**, before index overhead. HNSW wants most of that in RAM.', 'Halving dimensions or using int8 quantization changes the bill dramatically.'],
      c: ['key', 'Vector count × dimensions × precision is the number that drives your infrastructure cost.'],
      show: ['calc'], m: ['100M', '!~700 GB', '—', '?'] },
    { tag: 'CASE', n: 'Size table', h: 'Case: the same 100M vectors, four ways',
      p: ['The table shows how much the choice of dimensions and precision moves the total. The HNSW graph adds roughly 100–200 bytes per vector for its neighbour links (about 10–20 GB at 100M), on top of the vectors.', 'Going from 1,536-dim float32 to 1,024-dim int8 cuts the vectors from 614 GB to 102 GB: from a cluster to one large machine.'],
      c: ['tip', 'Do this maths before choosing an engine. It often decides the architecture for you.'],
      o: { calc: { t: '1,536 × float32: 614 GB\n1,024 × float32: 410 GB\n1,024 × int8: 102 GB\n1,024 × binary: 13 GB' } },
      table: [['Dims × precision', 'Bytes / vector', '100M vectors'], ['1,536 × float32', '6,144', '614 GB'], ['1,024 × float32', '4,096', '410 GB'], ['1,024 × int8', '1,024', '102 GB'], ['1,024 × binary', '128', '13 GB']], m: ['100M', '102–614 GB', '—', '?'] },
    { tag: 'SOLUTION', n: 'Shards', h: 'Shard to scale data, replicate to scale reads',
      p: ['**Shards** split the collection across nodes; a query fans out to all shards and merges each one’s top-k. **Replicas** copy each shard for availability and more query throughput.', 'Lose a node and its replicas keep serving.'],
      c: ['tip', 'Shard by data size; add replicas by query load and uptime needs.'],
      add: ['lb', 's1', 's2', 's3'], o: { calc: { t: '614 GB ÷ 3 shards ≈ 205 GB each\n+ graph ≈ 240 GB per node' } }, f: [['lb', 's1', 'acc2'], ['lb', 's2', 'acc2'], ['lb', 's3', 'acc2']], d: ['+ 3 shards × 2 replicas'], m: ['100M', '~240 GB/node', '+99.9%', '$$$'] },
    { tag: 'PROBLEM', n: 'Tail latency', h: 'A query is as slow as its slowest shard',
      p: ['Every query waits for **all** shards. If each shard is slow 1% of the time, a query over 3 shards is slow about 3% of the time, and over 20 shards about 18%.', 'One overloaded "hot" shard (say, the one holding your biggest tenant) drags the whole p99 up.'],
      c: ['warn', 'More shards help capacity but hurt tail latency. Don’t shard more than the data size needs.'],
      o: { s2: { s: 'bad', badge: 'HOT', sub: 'p99 180 ms' }, calc: { l: 'TAIL MATH', t: 'P(query slow) = 1 − 0.99^shards\n3 shards: 3% · 20 shards: 18%' } }, f: [['lb', 's1', 'acc2'], ['lb', 's2', 'bad', 'slow'], ['lb', 's3', 'acc2']], d: ['- p99 set by the slowest shard'], m: ['100M', '~240 GB/node', '99.9%', '$$$'] },
    { tag: 'SOLUTION', n: 'Reduce', h: 'Shrink before you scale',
      p: ['Smaller dimensions (Matryoshka), `halfvec` / int8 / binary quantization with re-scoring, and deleting stale chunks often cut memory 2–8×.', 'Fewer, smaller shards are cheaper *and* have better tail latency than adding nodes.'],
      c: ['tip', 'Measure recall after each reduction against a brute-force baseline.'],
      hide: ['s3'], o: { s2: { s: '', badge: null, sub: 'replica ×2' }, calc: { l: 'NAPKIN MATH', t: '1,024 dims × int8 = 1 KB/vector\n100M → ~100 GB (+ rescoring)\n→ 2 shards are enough' } }, f: [['lb', 's1', 'acc2'], ['lb', 's2', 'acc2']], d: ['~ RAM 700 GB → ~120 GB', '- One shard fewer'], m: ['100M', '+~120 GB', '99.9%', '+$'] },
    { tag: 'CASE', n: 'Capacity', h: 'Case: how many replicas?',
      p: ['Peak traffic is **1,200 queries/s**. Load testing shows one replica of a shard handles about **400 queries/s** at p95 under 20 ms. You need 3 replicas per shard for the peak, plus 1 spare so a node failure doesn’t overload the rest: **4 replicas**.', 'With 2 shards that is 8 nodes of ~60 GB RAM each, instead of 6 nodes of 240 GB before shrinking.'],
      c: ['key', 'Replicas = peak QPS ÷ QPS per replica, rounded up, plus headroom for one failure.'],
      o: { s1: { sub: 'replica ×4' }, s2: { sub: 'replica ×4' }, calc: { l: 'CAPACITY', t: '1,200 QPS ÷ 400 per replica = 3\n+1 spare → 4 replicas × 2 shards' } }, f: [['lb', 's1', 'acc2', '1,200 QPS'], ['lb', 's2', 'acc2', '1,200 QPS']], m: ['100M', '8 × 60 GB', '+99.95%', '$$'] },
    { tag: 'SOLUTION', n: 'Re-index', h: 'Re-index with zero downtime',
      p: ['New embedding model or chunking? Build a **new collection** (kb_v2) in the background, validate recall, then switch an **alias** (kb → kb_v2) atomically.', 'Keep kb_v1 for a quick rollback. Re-embedding 100M chunks takes hours to days, so this must happen alongside live traffic.'],
      c: ['key', 'Never re-embed in place. Blue-green collections plus an alias make migrations safe.'],
      add: ['alias'], o: { alias: { t: 'kb → kb_v1  (live)\nkb_v2 building… validated ✓\nkb → kb_v2  (switched)' } }, d: ['+ Alias switch, instant rollback'] },
    { tag: 'PROBLEM', n: 'Deletes', h: 'Deletes and updates quietly degrade the index',
      p: ['Most engines don’t remove a deleted vector from the HNSW graph immediately; they mark it as deleted (a **tombstone**). After many deletes and updates, searches waste time on dead entries and recall can drop.', 'Engines clean up in the background (Qdrant’s optimizer, Postgres `VACUUM`); heavy churn may need a scheduled rebuild.'],
      c: ['warn', 'Use **stable chunk IDs** and upserts so an edited document replaces its chunks instead of adding duplicates.'],
      o: { s1: { s: 'hot', sub: '18% tombstones' }, alias: { l: 'CHURN', t: '2M updates/day → tombstones\noptimizer / vacuum / rebuild' } }, f: [['lb', 's1', 'bad', 'slower'], ['lb', 's2', 'acc2']] },
    { tag: 'SOLUTION', n: 'Backups & monitoring', h: 'Backups and monitoring',
      p: ['Snapshot collections regularly; vectors are expensive to regenerate. Monitor p95 latency, **recall on a canary query set**, memory, disk and indexing lag.', 'Alert when indexing falls behind source documents.'],
      c: ['warn', 'Freshness lag ("docs updated 3 days ago aren’t searchable") is a silent failure. Monitor it.'],
      o: { s1: { s: '', sub: 'replica ×4' }, alias: { l: 'WATCH', t: 'p95 latency · canary recall\nRAM / disk · indexing lag' } }, f: [['lb', 's1', 'acc2'], ['lb', 's2', 'acc2']], m: ['100M', '~120 GB', '99.95%', '$$'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to run a cluster',
      p: ['A single node comfortably serves **tens of millions** of vectors. Below that, sharding adds failure modes (tail latency, rebalancing, partial outages) and buys nothing.', 'If you don’t have people to run databases, a managed service is the operations plan. Build a cluster when the napkin maths says one machine can’t hold it or serve the load.'],
      c: ['tip', 'Start with one node plus a replica. Shard when RAM or QPS forces you to, not before.'],
      hide: ['s2'], o: { s1: { l: 'One node', sub: '+1 replica' }, calc: { l: 'WHEN NOT', t: '< ~50M vectors → 1 node + replica\nno DB on-call → managed service' } }, f: [['lb', 's1', 'acc2', 'all queries']], m: ['10M', '~15 GB', '99.9%', '$'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: operating vector DBs',
      table: [['Concern', 'Tool'], ['Size', 'dims × count × precision'], ['Scale data', 'Shards (few)'], ['Scale reads / HA', 'Replicas = peak ÷ per-replica + 1'], ['Cost', 'Quantize, truncate, prune'], ['Migrations', 'New collection + alias'], ['Churn', 'Stable IDs, upserts, optimizer'], ['Safety', 'Snapshots + canary recall']],
      c: ['tip', 'Treat the vector index as a derived, rebuildable dataset, but one that’s slow and costly to rebuild. Plan for it.'],
      add: ['s2'], o: { s1: { l: 'Shard 1', sub: 'replica ×4' }, alias: { l: 'ALIAS', t: 'kb → kb_v2' }, calc: { l: 'NAPKIN MATH', t: '100M × 1,024 × int8 ≈ 100 GB\n2 shards × 4 replicas' } }, f: [['lb', 's1', 'acc2'], ['lb', 's2', 'acc2']], m: ['100M', '+~120 GB', '+99.95%', '$$'] },
  ],
  code: { title: 'NAPKIN MATHS', src: `def vector_ram_gb(n, dims, bytes_per_dim=4, graph_bytes=150):
    """Rough RAM for an HNSW index: vectors + neighbour links."""
    return n * (dims * bytes_per_dim + graph_bytes) / 1e9

def replicas_needed(peak_qps, qps_per_replica, spare=1):
    return -(-peak_qps // qps_per_replica) + spare        # ceil + headroom

print(vector_ram_gb(100_000_000, 1536))        # ~629 GB float32
print(vector_ram_gb(100_000_000, 1024, 1))     # ~117 GB int8
print(replicas_needed(1200, 400))              # 4` },
  quiz: [
    ['Raw size of 10M × 1,024-dim float32 vectors?', ['~4 GB', '~41 GB', '~410 GB'], 1, '10M × 1,024 × 4 bytes ≈ 41 GB.'],
    ['Safest way to switch embedding models?', ['Re-embed in place', 'Build a new collection and switch an alias', 'Mix old and new vectors'], 1, 'Blue-green with alias, rollback ready.'],
    ['Why can adding shards make p99 latency worse?', ['Shards use more disk', 'Each query waits for the slowest of all shards', 'Replicas go out of sync'], 1, 'Fan-out means the tail of any shard becomes the tail of the query.'],
  ],
},
};
