// Module 13 · Vector Databases in Practice
export default {
'choosing-embeddings': {
  min: 9,
  learn: ['List what matters in an embedding model', 'Read leaderboards like MTEB with care', 'Handle multilingual and domain text', 'Trade dimensions against cost', 'Benchmark candidates on your own data'],
  met: ['Model', 'Recall@5', 'Dims', 'Cost / 1M tokens'],
  nodes: {
    cands: { k: 'chips', x: 250, y: 100, w: 420, l: 'CANDIDATES', c: ['text-embedding-3-small', 'text-embedding-3-large', 'Cohere embed-v4', 'Voyage-3', 'bge-m3 (open)', 'e5-large (open)'] },
    bench: { x: 250, y: 300, l: 'Your benchmark', i: 'check', sub: '200 real queries + answers', w: 230 },
    board: { k: 'text', x: 720, y: 110, w: 360, l: 'PUBLIC LEADERBOARD', t: 'MTEB average: model X 70.1, Y 68.4, Z 66.9…' },
    res: { k: 'text', x: 720, y: 330, w: 360, l: 'YOUR RESULTS', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Many choices', h: 'Dozens of embedding models',
      p: ['Hosted (OpenAI, Cohere, Voyage, Google, Jina) and open-source (BGE, E5, GTE, Nomic) models all claim top scores.', 'The embedding model decides what "similar" means for your entire system, and switching later means re-embedding everything.'],
      c: ['key', 'Choose on: retrieval quality *on your data*, languages, max input length, dimensions, cost, latency, and whether data may leave your network.'],
      show: ['cands'], m: ['?', '?', '?', '?'] },
    { tag: 'PROBLEM', n: 'Leaderboards', h: 'Leaderboards are a starting point, not an answer',
      p: ['**MTEB** averages dozens of tasks: classification, clustering, retrieval, across many domains. The average can hide poor retrieval on *your* kind of text (legal Hindi, code, medical notes).', 'Some models are also tuned to the benchmark itself.'],
      c: ['warn', 'Use the retrieval sub-scores, filter for your languages, and then test yourself.'],
      add: ['board'], m: ['?', '?', '?', '?'] },
    { tag: 'SOLUTION', n: 'Benchmark', h: 'Build a small benchmark from real queries',
      p: ['Collect ~100–300 real questions with the chunk(s) that answer them. Embed your corpus with each candidate and measure **recall@5** and **MRR**.', 'An afternoon of work prevents a costly re-index later.'],
      c: ['tip', 'Include hard cases: codes and IDs, other languages, negations, very short queries.'],
      add: ['bench', 'res'], o: { res: { t: '3-small: 0.81 · 3-large: 0.86\nembed-v4: 0.88 · bge-m3: 0.85' } }, f: [['cands', 'bench', 'good', 'embed corpus'], ['bench', 'res', 'good']], d: ['+ 4 models compared on 200 queries'], m: ['embed-v4', '+0.88', '1,536', '$0.12'] },
    { tag: 'TRADE-OFF', n: 'Dimensions', h: 'Bigger vectors cost more',
      p: ['3,072 dims vs 768 dims = 4× storage, memory and slower search. Many modern models support **Matryoshka** truncation: keep the first 512 dims with a small quality loss.', 'At 50M chunks, that choice is the difference between one server and four.'],
      c: ['tip', 'Test truncated dimensions; the quality drop is often smaller than the cost saving.'],
      o: { res: { t: '3-large @3072: 0.86 (12 KB/vector)\n3-large @1024: 0.85 (4 KB/vector)' } }, m: ['3-large@1024', '0.85', '+1,024', '$0.13'] },
    { tag: 'CASE', n: 'Languages', h: 'Case: Hindi and English in one index',
      p: ['Employees ask in Hindi; the policy is in English. A multilingual model (bge-m3, Cohere multilingual, OpenAI 3-series) maps both languages into one space, so the Hindi question finds the English answer.', 'An English-only model would fail silently.'],
      c: ['warn', 'Check language coverage before anything else if your users aren’t English-only.'],
      o: { res: { t: 'Hindi query → English doc\nEnglish-only model: 0.31\nmultilingual model: 0.84' } } },
    { tag: 'CONCEPT', n: 'Hosted vs open', h: 'Hosted API or self-hosted model?',
      p: ['Hosted: zero ops, strong quality, per-token cost, data leaves your network. Open models: run on your GPU/CPU, no per-call cost, full control, but you operate them.', 'For regulated data, self-hosting may be required.'],
      c: ['tip', 'Embedding is a one-time cost per chunk plus queries; at moderate scale, hosted is usually cheaper than a GPU.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: choosing embeddings',
      table: [['Factor', 'Check'], ['Quality', 'Recall@k on YOUR queries'], ['Languages', 'Multilingual if needed'], ['Max input', 'Fits your chunk size'], ['Dimensions', 'Storage × scale; Matryoshka'], ['Hosting', 'API vs self-host, data rules'], ['Lock-in', 'Changing = re-embed all']],
      c: ['tip', 'Benchmark 3–4 models on your own data before committing. It’s the cheapest decision to get right early.'] },
  ],
  code: { title: 'BENCHMARK SKETCH', src: `def recall_at_k(embed, corpus, queries, k=5):
    index = {cid: embed(text) for cid, text in corpus.items()}
    hits = 0
    for q, gold_ids in queries:                # gold_ids: chunks that answer q
        qv = embed(q)
        top = sorted(index, key=lambda c: -cos(qv, index[c]))[:k]
        hits += any(g in top for g in gold_ids)
    return hits / len(queries)

for name, fn in candidates.items():
    print(name, recall_at_k(fn, corpus, queries))` },
  quiz: [
    ['Best way to pick an embedding model?', ['Top of MTEB average', 'Benchmark candidates on your own queries', 'Largest dimensions'], 1, 'Your data and languages decide.'],
    ['What does Matryoshka truncation offer?', ['Better recall', 'Smaller vectors with small quality loss', 'Multilingual support'], 1, 'Keep leading dimensions to cut cost.'],
  ],
},

'pgvector': {
  min: 10,
  learn: ['Enable pgvector and create a vector column', 'Build an HNSW index with the right operator class', 'Query top-k with filters in SQL', 'Join vectors with relational data', 'Know pgvector’s limits'],
  met: ['Rows', 'Query time', 'Index', 'Extra infra'],
  nodes: {
    app: { x: 130, y: 140, l: 'App', i: 'code', w: 140 },
    pg: { k: 'db', x: 450, y: 140, l: 'Postgres', i: 'db', sub: '+ pgvector', w: 190, h: 80 },
    tbl: { k: 'text', x: 800, y: 140, w: 320, l: 'TABLE chunks', t: 'id bigint\ndoc_id text\ntenant_id int\ncontent text\nembedding vector(1536)' },
    sql: { k: 'text', x: 450, y: 380, w: 620, l: 'SQL', t: 'CREATE EXTENSION vector;' },
  },
  steps: [
    { tag: 'SETUP', n: 'Already on Postgres', h: 'You already run Postgres',
      p: ['Your users, orders and permissions live in Postgres. Adding a separate vector database means another system to secure, back up, sync and pay for.', '**pgvector** adds a `vector` type and similarity search to Postgres itself.'],
      c: ['key', 'pgvector = vectors next to your relational data, with transactions, backups and SQL joins for free.'],
      show: ['app', 'pg', 'sql'], f: [['app', 'pg', 'good', 'SQL']], m: ['0', '—', 'none', '+0'] },
    { tag: 'SOLUTION', n: 'Column', h: 'A vector column',
      p: ['`CREATE EXTENSION vector;` then add `embedding vector(1536)` to a table. Insert embeddings like any other value.', 'Metadata is just normal columns: doc_id, tenant_id, created_at.'],
      c: ['tip', 'Use `halfvec` (16-bit) to halve storage with negligible quality loss for most use cases.'],
      add: ['tbl'], o: { sql: { t: 'CREATE TABLE chunks (\n  id bigserial PRIMARY KEY, doc_id text, tenant_id int,\n  content text, embedding vector(1536));' } }, m: ['2M', '!1.9 s (no index)', 'none', '0'] },
    { tag: 'SOLUTION', n: 'HNSW index', h: 'Add an HNSW index',
      p: ['`CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);` The operator class must match your query operator: `<=>` cosine, `<->` L2, `<#>` negative inner product.', 'Set `hnsw.ef_search` per session to trade recall for speed.'],
      c: ['warn', 'Index with `vector_cosine_ops` but query with `<->` and Postgres silently ignores the index.'],
      o: { sql: { t: 'CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops)\n  WITH (m = 16, ef_construction = 64);\nSET hnsw.ef_search = 100;' }, pg: { s: 'good' } }, d: ['+ HNSW index', '~ 1.9 s → 12 ms'], m: ['2M', '+12 ms', 'HNSW', '0'] },
    { tag: 'SOLUTION', n: 'Query', h: 'Top-k with filters, in SQL',
      p: ['`SELECT id, content FROM chunks WHERE tenant_id = $2 ORDER BY embedding <=> $1 LIMIT 5;` Filters are ordinary WHERE clauses.', 'Recent pgvector versions support iterative index scans so selective filters still return k rows.'],
      c: ['tip', 'For very selective filters (one small tenant), a B-tree on tenant_id plus exact search can beat the ANN index.'],
      o: { sql: { t: 'SELECT id, content, 1 - (embedding <=> $1) AS score\nFROM chunks WHERE tenant_id = $2\nORDER BY embedding <=> $1 LIMIT 5;' } }, f: [['app', 'pg', 'acc2', 'query + tenant'], ['pg', 'app', 'good', '5 rows']] },
    { tag: 'CASE', n: 'Joins', h: 'Case: join with permissions and freshness',
      p: ['Join chunks to a `documents` table to drop archived docs, and to `acl` to keep only what the user may read, all in one query and one transaction.', 'With a separate vector DB, you’d have to sync permissions into it.'],
      c: ['key', 'Being in the same database as your source of truth is pgvector’s superpower.'],
      o: { sql: { t: 'SELECT c.content FROM chunks c\nJOIN documents d ON d.id = c.doc_id AND NOT d.archived\nJOIN acl a ON a.doc_id = d.id AND a.group_id = ANY($2)\nORDER BY c.embedding <=> $1 LIMIT 5;' } } },
    { tag: 'TRADE-OFF', n: 'Limits', h: 'Where pgvector strains',
      p: ['Tens of millions of vectors work; hundreds of millions push memory (HNSW wants the index in RAM) and build times. Heavy vector traffic competes with your OLTP workload.', 'Then a read replica dedicated to search, or a dedicated vector engine, makes sense.'],
      c: ['warn', 'Watch index size vs RAM, and build HNSW indexes with enough `maintenance_work_mem`.'], m: ['50M', '25 ms', 'HNSW', 'replica?'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: pgvector',
      table: [['Task', 'How'], ['Enable', 'CREATE EXTENSION vector'], ['Store', 'vector(n) / halfvec(n) column'], ['Index', 'HNSW + matching ops class'], ['Query', 'ORDER BY emb <=> $1 LIMIT k'], ['Filter / join', 'Plain SQL'], ['Tune', 'hnsw.ef_search']],
      c: ['tip', 'If you run Postgres and have under ~10–50M vectors, start here.'] },
  ],
  code: { title: 'LANGCHAIN + PGVECTOR', src: `from langchain_postgres import PGVector
from langchain_openai import OpenAIEmbeddings

store = PGVector(embeddings=OpenAIEmbeddings(model="text-embedding-3-small"),
                 collection_name="policies", connection="postgresql+psycopg://app@db/kb",
                 use_jsonb=True)
store.add_documents(chunks, ids=[c.metadata["chunk_id"] for c in chunks])
docs = store.similarity_search("refund window", k=5, filter={"tenant_id": {"$eq": 42}})` },
  quiz: [
    ['Index uses vector_cosine_ops. Which operator must the query use?', ['<->', '<=>', '<#>'], 1, '<=> is cosine distance.'],
    ['pgvector’s biggest advantage?', ['Fastest at billions', 'Vectors live with relational data: joins, transactions', 'No indexes needed'], 1, 'Same DB as your source of truth.'],
  ],
},

'chroma-faiss': {
  min: 8,
  learn: ['Spin up Chroma in a few lines', 'Persist a local collection', 'Use FAISS as a raw index library', 'Know when local tools are enough', 'Plan the migration path to production'],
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
      p: ['`chromadb.PersistentClient(path="./db")`, create a collection, `add(ids, documents, metadatas)`; Chroma can embed for you or accept your vectors.', 'Metadata filters (`where={"year": 2026}`) work out of the box.'],
      c: ['tip', 'Chroma can also run as a client-server for small team deployments.'],
      add: ['chroma', 'note'], o: { note: { t: 'collection.query(query_texts=["refund?"], n_results=5, where={"year": 2026})' } }, f: [['nb', 'chroma', 'good', 'add / query']], m: ['+5 min', '100k', 'no', 'small apps'] },
    { tag: 'SOLUTION', n: 'FAISS', h: 'FAISS: raw speed, no frills',
      p: ['FAISS gives you indexes (Flat, HNSW, IVF, IVF-PQ) and search over NumPy arrays, very fast on CPU or GPU.', 'No metadata, no persistence layer, no server: you keep IDs and text yourself.'],
      c: ['tip', 'FAISS is ideal for offline experiments, research and benchmarking index settings.'],
      add: ['faiss'], o: { note: { t: 'index = faiss.IndexHNSWFlat(1536, 32)\nindex.add(vectors)\nD, I = index.search(q, 5)' } }, f: [['nb', 'chroma', 'good'], ['nb', 'faiss', 'good', 'numpy arrays']], m: ['10 min', '10M', 'no', 'DIY'] },
    { tag: 'TRADE-OFF', n: 'Limits', h: 'When local stops being enough',
      p: ['Multiple app servers need a shared store. You need backups, access control, monitoring, high availability and concurrent writes.', 'That’s when you move to pgvector, Qdrant, Weaviate, Milvus or a managed service.'],
      c: ['warn', 'Wrap your vector store behind an interface (e.g. LangChain VectorStore) so switching is a config change.'],
      o: { note: { t: 'Swap Chroma → PGVector / Qdrant by changing one class.' } }, m: ['—', '—', 'yes, later', '→ migrate'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: local vector tools',
      table: [['Tool', 'Is', 'Best for'], ['Chroma', 'Embedded vector DB', 'Prototypes, small apps'], ['FAISS', 'Index library', 'Experiments, raw speed'], ['Both', 'No ops', 'Fast iteration']],
      c: ['tip', 'Prototype locally, but design ingestion with stable IDs so moving to production is painless.'] },
  ],
  code: { title: 'CHROMA', src: `import chromadb
client = chromadb.PersistentClient(path="./kb")
col = client.get_or_create_collection("policies", metadata={"hnsw:space": "cosine"})
col.add(ids=["p1", "p2"], documents=["Refunds within 30 days...", "Shipping in 2 days..."],
        metadatas=[{"year": 2026}, {"year": 2026}])
print(col.query(query_texts=["how long for a refund?"], n_results=1, where={"year": 2026}))` },
  quiz: [
    ['FAISS lacks which feature out of the box?', ['Fast search', 'Metadata storage and filtering', 'HNSW'], 1, 'It’s an index library, not a database.'],
    ['Why wrap the store behind an interface?', ['Speed', 'Easy migration to a production DB', 'Better recall'], 1, 'Switching becomes a config change.'],
  ],
},

'qdrant-pinecone': {
  min: 9,
  learn: ['Model data as collections, points and payloads', 'Filter with payload indexes', 'Isolate tenants with namespaces or filters', 'Use built-in hybrid search', 'Choose self-hosted vs managed'],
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
      c: ['tip', 'Create payload indexes on fields you filter by (tenant, year, type) for fast filtered search.'],
      add: ['pt'], f: [['app', 'qd', 'good', 'upsert points']] },
    { tag: 'SOLUTION', n: 'Filtered search', h: 'Filtering built into the search',
      p: ['Qdrant applies payload filters inside the HNSW traversal, so filtered queries still return k good results quickly. Pinecone supports metadata filters per query too.', 'This avoids the post-filtering "zero results" trap.'],
      c: ['key', 'Filter-aware ANN is a key reason to choose a dedicated engine for heavily filtered workloads.'],
      o: { note: { t: 'query(vector, filter={tenant: 42, year: {gte: 2025}}, limit=5)' } }, f: [['app', 'qd', 'acc2', 'query + filter'], ['qd', 'app', 'good']], m: ['200M', '+18 ms', '1,200', 'medium'] },
    { tag: 'SOLUTION', n: 'Multi-tenancy', h: 'Isolating tenants',
      p: ['Options: one collection per tenant (strong isolation, many collections), a shared collection with a tenant filter (efficient), or Pinecone **namespaces** (a partition per tenant inside an index).', 'Always derive the tenant from authentication.'],
      c: ['warn', 'One collection per tenant doesn’t scale to thousands of tenants; shared + filter or namespaces usually does.'],
      add: ['note'], o: { note: { t: 'Pinecone: index.query(namespace="tenant-42", vector=q, top_k=5)' } }, f: [['app', 'pc', 'acc2', 'namespace=tenant-42']] },
    { tag: 'SOLUTION', n: 'Hybrid & quantization', h: 'Hybrid search and quantization built in',
      p: ['Both support sparse + dense vectors for hybrid search in one query. Qdrant offers scalar/binary quantization to cut memory 4–32× with re-scoring.', 'Features you’d otherwise build yourself.'],
      c: ['tip', 'Binary quantization + re-scoring can make huge collections affordable; test recall impact first.'],
      o: { note: { t: 'dense + sparse → fused results\nquantization: int8, rescore top-50' } }, m: ['200M', '15 ms', '1,200', 'medium'] },
    { tag: 'TRADE-OFF', n: 'Self vs managed', h: 'Self-host or managed?',
      p: ['Self-hosting Qdrant: you control data and cost, but run clusters, upgrades, backups and monitoring. Managed (Pinecone, Qdrant Cloud): pay per usage, no ops, data sits with the vendor.', 'Decide based on team skills, data rules and scale.'],
      c: ['warn', 'Model costs at your real scale: managed pricing that’s cheap at 1M vectors can surprise at 500M.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: dedicated engines',
      table: [['', 'Qdrant', 'Pinecone'], ['Hosting', 'Self or cloud', 'Managed only'], ['Metadata', 'Payload (indexed)', 'Metadata'], ['Tenancy', 'Filter / collection', 'Namespaces'], ['Hybrid', 'Dense + sparse', 'Dense + sparse'], ['Memory tricks', 'Quantization', 'Managed']],
      c: ['tip', 'Pick the engine whose filtering, tenancy and hosting model match your workload.'] },
  ],
  code: { title: 'QDRANT', src: `from qdrant_client import QdrantClient, models
qc = QdrantClient(url="http://localhost:6333")
qc.create_collection("kb", vectors_config=models.VectorParams(size=1536, distance=models.Distance.COSINE))
qc.create_payload_index("kb", field_name="tenant", field_schema="integer")
hits = qc.query_points("kb", query=qvec, limit=5,
    query_filter=models.Filter(must=[models.FieldCondition(key="tenant", match=models.MatchValue(value=42))]))` },
  quiz: [
    ['Why filter-aware ANN matters?', ['Saves storage', 'Filtered queries still return k good results fast', 'Required for cosine'], 1, 'It avoids post-filtering gaps.'],
    ['Pinecone namespaces are mainly for…', ['Hybrid search', 'Partitioning per tenant', 'Backups'], 1, 'They isolate data within an index.'],
  ],
},

'vector-db-ops': {
  min: 9,
  learn: ['Estimate memory and storage', 'Scale with shards and replicas', 'Re-index safely with aliases', 'Back up and monitor', 'Control cost'],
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
      p: ['Raw size = vectors × dimensions × bytes. 100M × 1,536 × 4 bytes ≈ **614 GB**, before index overhead. HNSW wants most of that in RAM.', 'Halving dimensions or using int8 quantization changes the bill dramatically.'],
      c: ['key', 'Vector count × dimensions × precision is the number that drives your infrastructure cost.'],
      show: ['calc'], m: ['100M', '!~700 GB', '—', '?'] },
    { tag: 'SOLUTION', n: 'Shards', h: 'Shard to scale data, replicate to scale reads',
      p: ['**Shards** split the collection across nodes; a query fans out to all shards and merges top-k. **Replicas** copy each shard for availability and more query throughput.', 'Lose a node and replicas keep serving.'],
      c: ['tip', 'Shard by data size; add replicas by query load and uptime needs.'],
      add: ['lb', 's1', 's2', 's3'], f: [['lb', 's1', 'acc2'], ['lb', 's2', 'acc2'], ['lb', 's3', 'acc2']], d: ['+ 3 shards × 2 replicas'], m: ['100M', '~240 GB/node', '+99.9%', '$$$'] },
    { tag: 'SOLUTION', n: 'Reduce', h: 'Shrink before you scale',
      p: ['Smaller dimensions (Matryoshka), `halfvec` / int8 / binary quantization with re-scoring, and deleting stale chunks often cut memory 2–8×.', 'Cheaper than adding nodes.'],
      c: ['tip', 'Measure recall after each reduction against a brute-force baseline.'],
      o: { calc: { t: '1,024 dims × int8 = 1 KB/vector\n100M → ~100 GB (+ rescoring)' } }, d: ['~ RAM 700 GB → ~120 GB'], m: ['100M', '+~120 GB', '99.9%', '+$'] },
    { tag: 'SOLUTION', n: 'Re-index', h: 'Re-index with zero downtime',
      p: ['New embedding model or chunking? Build a **new collection** (kb_v2) in the background, validate recall, then switch an **alias** (kb → kb_v2) atomically.', 'Keep kb_v1 for a quick rollback.'],
      c: ['key', 'Never re-embed in place. Blue-green collections plus an alias make migrations safe.'],
      add: ['alias'], o: { alias: { t: 'kb → kb_v1  (live)\nkb_v2 building… validated ✓\nkb → kb_v2  (switched)' } }, d: ['+ Alias switch, instant rollback'] },
    { tag: 'SOLUTION', n: 'Backups & monitoring', h: 'Backups and monitoring',
      p: ['Snapshot collections regularly; vectors are expensive to regenerate. Monitor p95 latency, recall on a canary query set, memory, disk and indexing lag.', 'Alert when indexing falls behind source documents.'],
      c: ['warn', 'Freshness lag ("docs updated 3 days ago aren’t searchable") is a silent failure. Monitor it.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: operating vector DBs',
      table: [['Concern', 'Tool'], ['Size', 'dims × count × precision'], ['Scale data', 'Shards'], ['Scale reads / HA', 'Replicas'], ['Cost', 'Quantize, truncate, prune'], ['Migrations', 'New collection + alias'], ['Safety', 'Snapshots + monitoring']],
      c: ['tip', 'Treat the vector index as a derived, rebuildable dataset, but one that’s slow and costly to rebuild. Plan for it.'] },
  ],
  quiz: [
    ['Raw size of 10M × 1,024-dim float32 vectors?', ['~4 GB', '~41 GB', '~410 GB'], 1, '10M × 1,024 × 4 bytes ≈ 41 GB.'],
    ['Safest way to switch embedding models?', ['Re-embed in place', 'Build a new collection and switch an alias', 'Mix old and new vectors'], 1, 'Blue-green with alias, rollback ready.'],
  ],
},
};
