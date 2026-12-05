// Test Yourself · Vector Databases in Practice
export default {
'choosing-embeddings': [
  ['m', 'What does the embedding model decide in a retrieval system?', ['How fast the database writes to disk', 'What "similar" means: which texts end up as neighbours', 'How many replicas you need', 'The LLM’s temperature'], 1, 'The vector database only finds neighbours; the model decides who the neighbours are.'],
  ['m', 'Why is switching embedding models later expensive?', ['Licences cannot be transferred', 'Vectors from different models are not comparable, so the whole corpus must be re-embedded', 'Databases forbid it', 'It changes the chunk text'], 1, 'Changing the model means re-embedding everything and rebuilding the index.'],
  ['m', 'What is the main limitation of the MTEB average score?', ['It only covers one language', 'It averages many task types and domains, which can hide poor retrieval on your kind of text', 'It measures latency, not quality', 'It is only for images'], 1, 'Use retrieval sub-scores, filter for your languages, then test yourself.'],
  ['m', 'Why can a top leaderboard score overstate real-world quality?', ['Leaderboards are random', 'Some models are tuned to the benchmark itself', 'Scores are rounded up', 'Benchmarks use larger chunks'], 1, 'Benchmark-tuned models can look better than they perform on your data.'],
  ['m', 'What is the best way to pick an embedding model?', ['Take the top of the MTEB average', 'Benchmark a few candidates on your own real queries and corpus', 'Pick the largest dimensions', 'Pick the cheapest'], 1, 'Your data and languages decide.'],
  ['m', 'How large should a small in-house embedding benchmark be?', ['5 questions', 'About 100–300 real questions, each paired with the chunk(s) that answer it', '1 million synthetic questions', 'Every chunk in the corpus'], 1, 'An afternoon of work prevents a costly re-index later.'],
  ['m', 'Recall@5 in an embedding benchmark measures…', ['How many tokens the model accepts', 'Whether a right chunk appears in the top 5 results', 'Average latency of 5 queries', 'The similarity score of result 5'], 1, 'Hit or miss in the top 5, averaged over questions.'],
  ['m', 'Which hard cases should a benchmark include?', ['Only long, well-written questions', 'Product codes and IDs, other languages, negations and very short queries', 'Only questions with a single word', 'Questions about the benchmark itself'], 1, 'These are where models differ most.'],
  ['m', 'In the support-team case, why did quality win over price?', ['The premium model was free', 'Embedding 40,000 chunks cost about $0.32 vs $1.90: trivial next to the cost of wrong answers', 'The cheap model had no API', 'Price was not known'], 1, 'Indexing cost is usually small. Decide on recall first.'],
  ['m', 'What does Matryoshka truncation offer?', ['Better recall than the full vector', 'Keeping only the leading dimensions, with smaller vectors and a small quality loss', 'Multilingual support', 'Automatic re-ranking'], 1, 'The model is trained so the first 512 or 1,024 numbers carry most of the meaning.'],
  ['m', 'Going from 3,072 to 768 dimensions changes storage by…', ['Nothing', 'A factor of 4 less', 'A factor of 2 less', 'A factor of 8 less'], 1, '3,072 / 768 = 4: storage, memory and search cost all shrink.'],
  ['m', 'Employees ask in Hindi; the policy is in English. What do you need?', ['An English-only model with a translation prompt', 'A multilingual embedding model that maps both languages into one space', 'Larger chunks', 'A higher k'], 1, 'An English-only model fails silently: it returns 5 chunks, just the wrong ones.'],
  ['m', 'E5 models expect "query:" and "passage:" prefixes. What happens if you skip them?', ['An error is raised', 'Recall drops several points, with no error', 'Vectors get longer', 'Nothing at all'], 1, 'A silent failure: results still come back.'],
  ['m', 'What happens to text past an embedding model’s max input length?', ['It is summarised', 'It is cut off silently, so the end of the chunk never influences the vector', 'The API rejects it always', 'It is split into two vectors automatically'], 1, 'Keep chunks under the model’s limit (often 512 tokens for older open models).'],
  ['m', 'Recall dropped after a deploy, with no errors. A likely cause?', ['The vector DB ran out of disk', 'Queries are now embedded with a different model than the index', 'The LLM temperature changed', 'A new UI theme'], 1, 'Mixed models return confident nonsense.'],
  ['m', 'What safeguard prevents mixed-model queries?', ['Higher k', 'Store the embedding model name and version with every vector and refuse queries that don’t match', 'Use cosine instead of L2', 'Shorter chunks'], 1, 'Make the mismatch fail loudly instead of silently.'],
  ['m', 'A main reason to self-host an open embedding model?', ['It is always more accurate', 'Regulated data that may not leave your network', 'It needs no hardware', 'Hosted APIs have no latency'], 1, 'Data rules can decide hosting regardless of cost.'],
  ['m', 'Retrieval misses queries containing product codes. What usually helps most?', ['A bigger embedding model', 'Hybrid search: add keyword matching alongside vectors', 'Lower temperature', 'Fewer chunks'], 1, 'Exact strings are what keyword search is good at.'],
  ['m', 'The right chunk is consistently ranked 8th. Cheapest fix?', ['Re-embed with a new model', 'Add a re-ranker', 'Increase chunk size', 'Remove metadata'], 1, 'A re-ranker fixes ordering without touching the index.'],
  ['m', 'When should you change the embedding model?', ['Whenever a new one tops MTEB', 'Last, and only when a benchmark on your data shows a clear win', 'Every month', 'Before fixing chunking'], 1, 'A 2-point recall gain rarely justifies re-embedding 50M chunks.'],
  ['o', `chunks, tokens_each = 40_000, 400
total = chunks * tokens_each
print(total, total / 1e6 * 0.02)`, ['16000000 0.32', '16000000 0.032', '1600000 0.32', '16000000 3.2'], 0, '16M tokens at $0.02 per million: about 32 cents to index everything.'],
  ['o', `results = {"q1": ["c4", "c9", "c1"], "q2": ["c2", "c5", "c7"], "q3": ["c8", "c3", "c6"]}
gold = {"q1": "c9", "q2": "c7", "q3": "c0"}
hits = sum(gold[q] in r[:2] for q, r in results.items())
print(hits, round(hits / len(results), 2))`, ['1 0.33', '2 0.67', '1 0.5', '0 0.0'], 0, 'Only q1 has its gold chunk in the top 2: recall@2 = 1/3.'],
  ['o', `ranks = [2, 1, None]
print(round(sum(1 / r if r else 0 for r in ranks) / len(ranks), 2))`, ['0.5', '0.75', '1.5', '0.67'], 0, 'MRR: (0.5 + 1 + 0) / 3.'],
  ['o', `print(3072 * 4, 768 * 4, (3072 * 4) // (768 * 4))`, ['12288 3072 4', '3072 768 4', '12288 3072 4.0', '12288 768 16'], 0, 'Bytes per float32 vector, and the 4× ratio.'],
  ['o', `vec = [0.6, 0.8, 0.1, 0.05]
short = vec[:2]
print(short, len(short))`, ['[0.6, 0.8] 2', '[0.1, 0.05] 2', '[0.6, 0.8, 0.1] 3', '[0.6] 1'], 0, 'Matryoshka truncation keeps the leading dimensions.'],
  ['o', `import math
def cos(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.hypot(*a) * math.hypot(*b))
print(round(cos([1, 0], [1, 1]), 3), round(cos([3, 4], [6, 8]), 3))`, ['0.707 1.0', '0.5 1.0', '0.707 2.0', '1.0 0.707'], 0, 'Cosine ignores length: [3,4] and [6,8] point the same way.'],
  ['o', `tokens = list(range(600))
max_input = 512
kept = tokens[:max_input]
print(len(kept), 599 in kept)`, ['512 False', '600 True', '512 True', '88 False'], 0, 'The last 88 tokens never reach the model: silent truncation.'],
  ['o', `def embed_query(q, model):
    return ("query: " + q) if model.startswith("e5") else q
print(embed_query("refund window", "e5-large"))
print(embed_query("refund window", "text-embedding-3-small"))`, ['query: refund window\nrefund window', 'refund window\nrefund window', 'query: refund window\nquery: refund window', 'passage: refund window\nrefund window'], 0, 'Only E5-style models need the query prefix.'],
  ['o', `index_meta = {"model": "text-embedding-3-small", "dims": 1536}
query_model = "text-embedding-3-large"
if query_model != index_meta["model"]:
    print("refuse:", query_model)
else:
    print("ok")`, ['refuse: text-embedding-3-large', 'ok', 'refuse: text-embedding-3-small', 'refuse: 1536'], 0, 'Store the model with the index and refuse mismatches.'],
  ['o', `table = {"3-small": (0.81, 0.02), "3-large": (0.86, 0.13), "embed-v4": (0.88, 0.12)}
best = max(table, key=lambda m: table[m][0])
print(best, round(table[best][0] - table["3-small"][0], 2))`, ['embed-v4 0.07', '3-large 0.05', 'embed-v4 0.88', '3-small 0.0'], 0, 'Recall first: the best model beats the cheapest by 7 points.'],
  ['o', `chunks = 50_000_000
for dims in (3072, 1024):
    print(dims, chunks * dims * 4 // 10**9, "GB")`, ['3072 614 GB\n1024 204 GB', '3072 614 GB\n1024 205 GB', '3072 61 GB\n1024 20 GB', '3072 614.4 GB\n1024 204.8 GB'], 0, 'Integer division floors: 614.4 → 614 and 204.8 → 204. At 50M chunks, dimensions decide the hardware.'],
  ['o', `queries = ["E-4012 error", "refund", "kya refund milega"]
langs = ["en" if q.isascii() and "kya" not in q else "hi" for q in queries]
print(langs.count("hi"), langs)`, ["1 ['en', 'en', 'hi']", "0 ['en', 'en', 'en']", "2 ['en', 'hi', 'hi']", "1 ['hi', 'en', 'en']"], 0, 'A tiny heuristic tag; a real benchmark labels language by hand.'],
  ['t', 'List the factors you would weigh when choosing an embedding model.', 'Retrieval quality measured on your own queries and corpus, language coverage, maximum input length versus your chunk size, dimensions and the storage they imply at your scale, price per token, latency, and whether data may leave your network, which decides hosted versus self-hosted.'],
  ['t', 'How would you build a small benchmark to compare embedding models?', 'Collect about 100 to 300 real questions from search logs or tickets, pair each with the chunk that answers it, and include hard cases such as IDs, other languages, negations and short queries. Embed the corpus with each candidate and compare recall@5 and MRR, then weigh latency, hosting and price.'],
  ['t', 'Why should you not simply pick the top model on the MTEB leaderboard?', 'The headline score averages many tasks and domains, so it can hide weak retrieval on your text type or language. Some models are tuned to the benchmark and overstate real quality. Use the retrieval sub-scores and language filters to shortlist, then test the shortlist on your own data.'],
  ['t', 'Explain Matryoshka embeddings and when you would use truncation.', 'Matryoshka models are trained so that the leading dimensions carry most of the meaning, so you can keep only the first 512 or 1,024 numbers. Vectors shrink, cutting storage, memory and search time, with a small quality loss. It is worth testing at large scale, where it can mean one server instead of four.'],
  ['t', 'Describe three embedding mistakes that fail silently.', 'Missing query or document prefixes (E5 query:/passage:, Cohere input_type) quietly lowers recall. Text beyond the model’s max input is truncated, so the end of a chunk is ignored. Embedding queries with a different model than the index returns confident but unrelated results. None of these raises an error.'],
  ['t', 'How would you make a model mismatch between index and query fail loudly?', 'Store the embedding model name and version alongside every vector or in collection metadata, and check it at query time. If the query embedder does not match, refuse the query or route it to the matching index, and alert. This turns a silent quality drop into a visible error.'],
  ['t', 'Users ask questions in Hindi about English documents. What do you check and choose?', 'Check language coverage first. Choose a multilingual embedding model, such as bge-m3, Cohere multilingual or OpenAI’s 3-series, which maps both languages into one shared space so a Hindi question lands near the English answer. Benchmark with real Hindi queries, because an English-only model still returns chunks, just wrong ones.'],
  ['t', 'Compare hosted embedding APIs with self-hosted open models.', 'Hosted APIs need no operations and offer strong quality, but cost per token and send data off your network. Self-hosted open models have no per-call fee and full control, but you run GPUs or CPUs, scaling, batching and upgrades. Regulated data may force self-hosting; at moderate scale hosted is usually cheaper.'],
  ['t', 'Why is indexing cost rarely the deciding factor between embedding models?', 'Embedding is a one-time cost per chunk plus a tiny cost per query. In the example, 40,000 chunks of 400 tokens were 16M tokens: about $0.32 with a small model and $1.90 with a premium one. That is trivial compared with the cost of wrong answers, so recall should decide first.'],
  ['t', 'When is a better embedding model not the right fix for poor retrieval?', 'If queries with product codes or IDs fail, add hybrid keyword search. If the right chunk is found but ranked low, add a re-ranker. If chunks are badly cut, fix chunking because every model will look bad. Change the embedding model last, and only when your own benchmark shows a clear win.'],
  ['c', 'Recall@k and MRR', 'Write `evaluate(results, gold, k)` where `results` maps a question id to a ranked list of chunk ids and `gold` maps it to the set of correct chunk ids. Return `(recall_at_k, mrr)` rounded to 3 decimals. recall@k: share of questions with any gold chunk in the top k. MRR: mean of 1/rank of the first gold chunk anywhere in the list (0 if none).', `def evaluate(results, gold, k):
    hits = sum(1 for q in results if results[q][0] in gold[q])
    return round(hits / len(results), 3), 0.0`, `r = {"a": ["c1", "c2", "c3"], "b": ["c5", "c4", "c9"], "c": ["c7", "c8", "c6"]}
g = {"a": {"c1"}, "b": {"c9", "c4"}, "c": {"c0"}}
assert evaluate(r, g, 1) == (0.333, 0.5), evaluate(r, g, 1)
assert evaluate(r, g, 2) == (0.667, 0.5), evaluate(r, g, 2)
assert evaluate(r, g, 3) == (0.667, 0.5)
assert evaluate({"x": ["z", "y"]}, {"x": {"y"}}, 1) == (0.0, 0.5)`, `def evaluate(results, gold, k):
    hits, rr = 0, 0.0
    for q, ranked in results.items():
        if any(c in gold[q] for c in ranked[:k]):
            hits += 1
        for i, c in enumerate(ranked, 1):
            if c in gold[q]:
                rr += 1 / i
                break
    n = len(results)
    return round(hits / n, 3), round(rr / n, 3)`],
  ['c', 'Pick a model: recall first', 'Write `pick_model(rows, max_price, tol)` where `rows` is a list of `(name, recall, price_per_m)`. Ignore models above `max_price`. Among the rest, find the best recall; return the **cheapest** model whose recall is within `tol` of that best (ties on price: earliest in the list). Return `None` if no model fits the price.', `def pick_model(rows, max_price, tol):
    return min(rows, key=lambda r: r[2])[0]`, `rows = [("3-small", 0.81, 0.02), ("3-large", 0.86, 0.13), ("embed-v4", 0.88, 0.12), ("bge-m3", 0.85, 0.0)]
assert pick_model(rows, 1.0, 0.0) == "embed-v4", pick_model(rows, 1.0, 0.0)
assert pick_model(rows, 1.0, 0.03) == "bge-m3"
assert pick_model(rows, 0.1, 0.0) == "bge-m3"
assert pick_model(rows, 0.1, 0.05) == "bge-m3"
assert pick_model([("a", 0.9, 5)], 1, 0.1) is None
assert pick_model([("a", 0.9, 0.1), ("b", 0.9, 0.1)], 1, 0) == "a"`, `def pick_model(rows, max_price, tol):
    ok = [r for r in rows if r[2] <= max_price]
    if not ok:
        return None
    best = max(r[1] for r in ok)
    near = [r for r in ok if r[1] >= best - tol - 1e-9]
    return min(near, key=lambda r: r[2])[0]`],
  ['c', 'Guard against silent embedding failures', 'Write `prepare(texts, kind, model, max_tokens)` that returns the strings to send to the embedder. For models whose name starts with `"e5"`, prefix `"query: "` when `kind == "query"` and `"passage: "` when `kind == "doc"`; other models get no prefix. Count tokens as whitespace-separated words: if any text (before the prefix) has more than `max_tokens` words, raise `ValueError`.', `def prepare(texts, kind, model, max_tokens):
    return list(texts)`, `assert prepare(["refund window"], "query", "e5-large", 10) == ["query: refund window"]
assert prepare(["Returns within 30 days."], "doc", "e5-base", 10) == ["passage: Returns within 30 days."]
assert prepare(["refund"], "query", "text-embedding-3-small", 10) == ["refund"]
try:
    prepare(["a b c d"], "doc", "x", 3)
    raise SystemExit("expected ValueError")
except ValueError:
    pass
assert prepare(["a b c"], "doc", "x", 3) == ["a b c"]`, `def prepare(texts, kind, model, max_tokens):
    out = []
    for t in texts:
        if len(t.split()) > max_tokens:
            raise ValueError("text exceeds model max input: " + str(len(t.split())))
        if model.startswith("e5"):
            t = ("query: " if kind == "query" else "passage: ") + t
        out.append(t)
    return out`],
],
'pgvector': [
  ['m', 'What is pgvector?', ['A separate vector database that syncs with Postgres', 'A Postgres extension that adds a vector type and similarity search', 'A Python client for Pinecone', 'A Postgres backup tool'], 1, 'Vectors live next to your relational data.'],
  ['m', 'pgvector’s biggest advantage?', ['Fastest at billions of vectors', 'Vectors live with your relational data, so you get joins, transactions and backups for free', 'No indexes are ever needed', 'It needs no SQL'], 1, 'Same database as your source of truth.'],
  ['m', 'Which statement enables pgvector in a database?', ['ENABLE VECTORS;', 'CREATE EXTENSION vector;', 'INSTALL pgvector;', 'ALTER DATABASE ADD vector;'], 1, 'Then add a column such as embedding vector(1536).'],
  ['m', 'What does halfvec offer?', ['Twice the dimensions', '16-bit floats: half the storage with negligible quality loss for most uses', 'Binary vectors', 'Automatic re-ranking'], 1, 'A 1,536-dim halfvec is 3 KB instead of 6 KB.'],
  ['m', 'A similarity query on 2M rows with no index takes ~2 s. What does EXPLAIN show?', ['An index scan', 'A sequential scan: distance to every row, then a sort', 'A hash join', 'A bitmap heap scan on tenant_id'], 1, 'Exact search reads every row; it gets slower as rows are added.'],
  ['m', 'Roughly when do you need an approximate index instead of exact search?', ['Beyond a few hundred rows', 'Beyond about 100k rows', 'Only beyond 1 billion rows', 'Never'], 1, 'Exact search is fine for a few thousand rows.'],
  ['m', 'Index uses vector_cosine_ops. Which operator must the query use?', ['<->', '<=>', '<#>', '='], 1, '<=> is cosine distance; a mismatched operator makes Postgres ignore the index.'],
  ['m', 'What does <-> compute in pgvector?', ['Cosine distance', 'L2 (Euclidean) distance', 'Negative inner product', 'Jaccard distance'], 1, '<-> pairs with vector_l2_ops.'],
  ['m', 'What does hnsw.ef_search control?', ['Index build memory', 'How many candidates the search keeps: higher means better recall and slower queries', 'Number of dimensions', 'The distance metric'], 1, 'Set per session; default 40.'],
  ['m', 'Which index type is the usual default in pgvector?', ['IVFFlat', 'HNSW', 'B-tree', 'GIN'], 1, 'Better speed-to-recall trade-off and handles inserts well.'],
  ['m', 'Why is IVFFlat bad to build on an empty table?', ['It refuses to build', 'It clusters existing vectors into lists, so with no data the clusters are meaningless', 'It uses too much memory', 'It only supports L2'], 1, 'Build IVFFlat after loading data; recall also falls as data drifts.'],
  ['m', 'Which knob tunes IVFFlat recall at query time?', ['hnsw.ef_search', 'ivfflat.probes', 'work_mem', 'max_connections'], 1, 'More probes = more lists searched = better recall, slower.'],
  ['m', 'How do you turn pgvector cosine distance into a similarity score?', ['distance * -1', '1 - (embedding <=> $1)', 'sqrt(distance)', 'distance / 2'], 1, 'Distance is "smaller is closer"; 1 minus it gives cosine similarity.'],
  ['m', 'A filtered query for a small tenant returns 1 row instead of 5. Why?', ['The tenant has only one chunk', 'The HNSW scan collected ~ef_search candidates first and the WHERE clause removed most of them', 'Cosine is the wrong metric', 'LIMIT is ignored'], 1, 'Post-filtering a fixed candidate list starves selective filters.'],
  ['m', 'What did pgvector 0.8 add to fix the filter trap?', ['Binary quantization', 'Iterative index scans that keep scanning until enough rows pass the filter', 'Automatic sharding', 'A new distance operator'], 1, 'Partial indexes or partitioning by tenant also work.'],
  ['m', 'For one very small tenant, what can beat the ANN index?', ['A larger ef_search only', 'A B-tree on tenant_id plus exact search over that tenant’s few rows', 'Dropping the filter', 'IVFFlat with probes = 1'], 1, 'Exact search over a few thousand rows is fast and has perfect recall.'],
  ['m', 'Why is permission filtering easier with pgvector than with a separate vector DB?', ['pgvector encrypts vectors', 'You can join to the acl and documents tables in one query and transaction, with no copied permissions to keep in sync', 'Vector DBs cannot filter', 'pgvector has built-in users'], 1, 'Being in the same database as the source of truth is the superpower.'],
  ['m', 'How big are 2M float32 vectors of 1,536 dimensions?', ['~1.2 GB', '~12.3 GB', '~123 GB', '~3 GB'], 1, '2M × 1,536 × 4 bytes ≈ 12.3 GB; as halfvec ~6.1 GB.'],
  ['m', 'Heavy vector search competes with your transactional workload. First step?', ['Move to a dedicated vector DB immediately', 'Add a read replica dedicated to search', 'Lower ef_search to 1', 'Remove the index'], 1, 'Isolate the load before re-architecting.'],
  ['m', 'When should you pick a dedicated engine over pgvector?', ['Under 1M vectors with Postgres already running', 'Billions of vectors, built-in hybrid search and quantization at scale, or no Postgres at all', 'When you need SQL joins', 'When you need transactions'], 1, 'If you run Postgres and have under ~10–50M vectors, start with pgvector.'],
  ['o', `dims, rows = 1536, 2_000_000
f32 = dims * 4
print(f32, round(rows * f32 / 1e9, 1), round(rows * dims * 2 / 1e9, 1))`, ['6144 12.3 6.1', '6144 12.3 12.3', '1536 3.1 1.5', '6144 1.2 0.6'], 0, 'float32 is 4 bytes per dimension; halfvec is 2.'],
  ['o', `ops = {"vector_cosine_ops": "<=>", "vector_l2_ops": "<->", "vector_ip_ops": "<#>"}
index_ops, query_op = "vector_cosine_ops", "<->"
print("index used" if ops[index_ops] == query_op else "seq scan")`, ['seq scan', 'index used', '<=>', 'KeyError'], 0, 'Operator and operator class must match, or Postgres silently skips the index.'],
  ['o', `dist = 0.18
print(round(1 - dist, 2))`, ['0.82', '0.18', '1.18', '-0.82'], 0, 'Cosine similarity = 1 − cosine distance.'],
  ['o', `import random
random.seed(1)
rows = ["t42" if random.random() < 0.005 else "other" for _ in range(40)]
print(rows.count("t42") <= 2, len(rows))`, ['True 40', 'False 40', 'True 5', 'False 5'], 0, 'With 0.5% of rows, 40 candidates rarely include more than a couple from tenant 42.'],
  ['o', `cands = [("t1", 0.1), ("t42", 0.2), ("t1", 0.3), ("t7", 0.4)]
ef_search = 3
first = cands[:ef_search]
print([d for t, d in first if t == "t42"])`, ['[0.2]', '[0.2, 0.4]', '[]', "['t42']"], 0, 'Post-filtering: only what was in the candidate list can survive the WHERE clause.'],
  ['o', `def iterative(cands, tenant, k, batch):
    out, seen = [], 0
    while len(out) < k and seen < len(cands):
        for t, d in cands[seen:seen + batch]:
            if t == tenant:
                out.append(d)
        seen += batch
    return out[:k], seen
cands = [("a", i) for i in range(10)] + [("b", 10), ("b", 11)]
print(iterative(cands, "b", 2, 4))`, ['([10, 11], 12)', '([10, 11], 8)', '([], 4)', '([10], 12)'], 0, 'Iterative scans keep fetching batches until k rows pass the filter.'],
  ['o', `docs = {1: "active", 2: "archived", 3: "active"}
acl = {("u1", 1), ("u1", 2), ("u2", 3)}
chunks = [(101, 1), (102, 2), (103, 3), (104, 1)]
print([c for c, d in chunks if docs[d] == "active" and ("u1", d) in acl])`, ['[101, 104]', '[101, 102, 104]', '[103]', '[101]'], 0, 'One query can join freshness and permissions with the similarity search.'],
  ['o', `vectors_gb = 12.3
index_gb = vectors_gb
ram = 32
print(vectors_gb + index_gb, vectors_gb + index_gb < ram)`, ['24.6 True', '12.3 True', '24.6 False', '24.6 None'], 0, 'Rule of thumb: roughly double the vector size for HNSW, then compare to RAM.'],
  ['o', `rows = 5000
print("exact" if rows < 100_000 else "hnsw")
rows = 2_000_000
print("exact" if rows < 100_000 else "hnsw")`, ['exact\nhnsw', 'hnsw\nhnsw', 'exact\nexact', 'hnsw\nexact'], 0, 'Exact search is fine for small tables; beyond ~100k you want an ANN index.'],
  ['o', `import math
a, b = [1.0, 0.0], [0.6, 0.8]
cos = sum(x * y for x, y in zip(a, b)) / (math.hypot(*a) * math.hypot(*b))
l2 = math.dist(a, b)
print(round(1 - cos, 2), round(l2, 3))`, ['0.4 0.894', '0.6 0.894', '0.4 0.8', '0.6 1.0'], 0, '<=> would give cosine distance 0.4; <-> would give L2 distance ≈ 0.894.'],
  ['o', `settings = {"ef_search": 40}
for ef in (40, 100, 200):
    settings["ef_search"] = ef
print(settings)`, ["{'ef_search': 200}", "{'ef_search': 40}", "{'ef_search': [40, 100, 200]}", "{'ef_search': 100}"], 0, 'Each SET replaces the session value; the last one wins.'],
  ['o', `sql = "SELECT id FROM chunks WHERE tenant_id = $2 ORDER BY embedding <=> $1 LIMIT 5"
print(sql.split("ORDER BY ")[1].split(" LIMIT")[0], sql.endswith("5"))`, ['embedding <=> $1 True', 'embedding <=> $1 LIMIT 5 True', 'tenant_id = $2 True', 'embedding <=> $1 False'], 0, 'Distance ascending: nearest rows first.'],
  ['t', 'Why might a team choose pgvector over a separate vector database?', 'If the team already runs Postgres, pgvector keeps vectors next to users, orders and permissions. That means one system to secure, back up and pay for, transactions that cover both, and plain SQL joins for permissions and freshness, without copying metadata into another store and keeping it in sync.'],
  ['t', 'Explain the operator-class trap in pgvector.', 'An HNSW index is built with an operator class such as vector_cosine_ops, vector_l2_ops or vector_ip_ops. The query must use the matching operator: <=> for cosine, <-> for L2, <#> for inner product. If they do not match, Postgres silently ignores the index and falls back to a slow sequential scan.'],
  ['t', 'Compare HNSW and IVFFlat in pgvector.', 'HNSW builds a navigable graph: slower to build and more memory, but better recall at the same speed, fine on an empty table and good with inserts; tune with hnsw.ef_search. IVFFlat clusters vectors into lists: faster build and less memory, but must be built after loading data, loses recall as data drifts; tune with ivfflat.probes.'],
  ['t', 'Describe the filtered-query trap and three ways to fix it.', 'The HNSW scan gathers about ef_search candidates from the whole table and only then applies the WHERE clause, so a tenant owning a tiny share of rows may get fewer than k results. Fixes: iterative index scans in pgvector 0.8+, partial indexes or partitioning per tenant, or for tiny tenants a B-tree filter plus exact search.'],
  ['t', 'How would you size a pgvector deployment for 2M chunks of 1,536 dimensions?', 'Each float32 vector is 1,536 × 4 = 6 KB, so 2M rows are about 12.3 GB, or 6.1 GB as halfvec. The HNSW index is roughly the same size again, so plan around 25 GB and check that it fits in RAM; a 32 GB server works. Then measure query latency and recall at your chosen ef_search.'],
  ['t', 'Why is pgvector good for enforcing per-user permissions in RAG?', 'Permissions already live in Postgres tables, so a single SQL query can join chunks to documents (to drop archived ones) and to an ACL table (to keep only what the user may read) inside one transaction. A separate vector database would need a copy of the permissions kept in sync, which can drift.'],
  ['t', 'What does hnsw.ef_search trade, and how would you choose it?', 'It sets how many candidates the graph search keeps. Higher values raise recall but slow each query; lower values are faster but miss neighbours. Choose it by measuring recall against exact search on a sample of real queries and picking the lowest value that meets your recall target within your latency budget.'],
  ['t', 'When does exact search in pgvector make sense, even at scale?', 'For small tables of a few thousand rows exact search is fast and perfectly accurate. It also makes sense for a very selective filter, such as a small tenant: a B-tree on tenant_id narrows to a few rows and exact distance over them beats an ANN scan that may return too few results.'],
  ['t', 'What are the warning signs that pgvector is straining?', 'Index size approaching or exceeding RAM, HNSW builds that take hours or need more maintenance_work_mem, vector queries competing with the transactional workload, and growth toward hundreds of millions of vectors. First add a read replica for search; move to a dedicated engine for billions of vectors or heavy hybrid and quantization needs.'],
  ['t', 'Why must filtered queries be tested on the smallest tenant, not the biggest?', 'Post-filtering removes candidates that do not match. A large tenant owns most rows, so plenty survive and the query looks fine. A small tenant owns a tiny fraction, so few or none of the fixed candidates survive and the query returns fewer than k results. Only testing the smallest tenant reveals the trap.'],
  ['c', 'Size a pgvector table', 'Write `size_gb(rows, dims, kind)` returning `(vectors_gb, total_gb)` rounded to 1 decimal, using 10**9 bytes per GB. `kind` is `"vector"` (4 bytes per dimension) or `"halfvec"` (2 bytes). The total doubles the vector size to allow for the HNSW index. Raise `ValueError` for any other kind.', `def size_gb(rows, dims, kind):
    v = rows * dims * 4 / 10**9
    return round(v, 1), round(v, 1)`, `assert size_gb(2_000_000, 1536, "vector") == (12.3, 24.6), size_gb(2_000_000, 1536, "vector")
assert size_gb(2_000_000, 1536, "halfvec") == (6.1, 12.3), size_gb(2_000_000, 1536, "halfvec")
assert size_gb(1_000_000, 768, "vector") == (3.1, 6.1)
try:
    size_gb(1, 1, "int8")
    raise SystemExit("expected ValueError")
except ValueError:
    pass`, `def size_gb(rows, dims, kind):
    sizes = {"vector": 4, "halfvec": 2}
    if kind not in sizes:
        raise ValueError("unknown kind: " + kind)
    v = rows * dims * sizes[kind] / 10**9
    return round(v, 1), round(v * 2, 1)`],
  ['c', 'Iterative filtered scan', 'Write `filtered_topk(candidates, allowed, k, batch)` where `candidates` is a list of `(id, tenant, distance)` already sorted nearest first (as the index would yield them). Take candidates in batches of `batch`, keep those whose tenant is in `allowed`, and stop as soon as you have `k` matches or run out. Return the ids of the first `k` matches.', `def filtered_topk(candidates, allowed, k, batch):
    first = candidates[:batch]
    return [c[0] for c in first if c[1] in allowed][:k]`, `c = [(i, "big", i / 100) for i in range(20)] + [(100, "small", 0.3), (101, "small", 0.31), (102, "small", 0.4)]
assert filtered_topk(c, {"small"}, 2, 5) == [100, 101], filtered_topk(c, {"small"}, 2, 5)
assert filtered_topk(c, {"big"}, 3, 5) == [0, 1, 2]
assert filtered_topk(c, {"small"}, 5, 4) == [100, 101, 102]
assert filtered_topk(c, {"none"}, 2, 10) == []
assert filtered_topk(c, {"big", "small"}, 1, 1) == [0]`, `def filtered_topk(candidates, allowed, k, batch):
    out, i = [], 0
    while len(out) < k and i < len(candidates):
        for cid, tenant, _ in candidates[i:i + batch]:
            if tenant in allowed:
                out.append(cid)
        i += batch
    return out[:k]`],
  ['c', 'Permission-aware retrieval', 'Write `search(chunks, docs, acl, user, query_vec, k)`. `chunks` is a list of `(chunk_id, doc_id, vector)`, `docs` maps doc_id to `"active"` or `"archived"`, `acl` is a set of `(user, doc_id)` pairs. Keep chunks of active docs the user may read, rank by cosine **distance** (1 − cosine similarity, smallest first; ties by chunk_id), and return the top `k` chunk ids.', `def search(chunks, docs, acl, user, query_vec, k):
    return [c[0] for c in chunks[:k]]`, `chunks = [(1, "a", [1, 0]), (2, "b", [1, 0]), (3, "a", [0, 1]), (4, "c", [0.9, 0.1]), (5, "a", [0.7, 0.7])]
docs = {"a": "active", "b": "archived", "c": "active"}
acl = {("u1", "a"), ("u1", "b"), ("u2", "c")}
assert search(chunks, docs, acl, "u1", [1, 0], 2) == [1, 5], search(chunks, docs, acl, "u1", [1, 0], 2)
assert search(chunks, docs, acl, "u2", [1, 0], 3) == [4]
assert search(chunks, docs, acl, "u1", [0, 1], 3) == [3, 5, 1]
assert search(chunks, docs, acl, "nobody", [1, 0], 3) == []`, `import math
def search(chunks, docs, acl, user, query_vec, k):
    def dist(v):
        dot = sum(a * b for a, b in zip(v, query_vec))
        return 1 - dot / (math.hypot(*v) * math.hypot(*query_vec))
    ok = [(dist(v), cid) for cid, doc, v in chunks if docs.get(doc) == "active" and (user, doc) in acl]
    ok.sort()
    return [cid for _, cid in ok[:k]]`],
],
'chroma-faiss': [
  ['m', 'Why prototype with local vector tools first?', ['They are faster than any server at any scale', 'You can iterate on chunking and prompts in minutes, before committing to infrastructure', 'They have more features than production databases', 'They are required by most LLM APIs'], 1, 'No servers, accounts or infra tickets.'],
  ['m', 'What is Chroma?', ['A raw index library with no persistence', 'An embedded vector database you install with pip', 'A managed cloud service only', 'An embedding model'], 1, 'Collections, metadata filters and persistence on disk.'],
  ['m', 'What is FAISS?', ['A vector database with users and permissions', 'A fast similarity-search index library from Meta', 'A chunking library', 'A hosted embedding API'], 1, 'Indexes over arrays; no metadata or server.'],
  ['m', 'Which Chroma client keeps data across restarts?', ['chromadb.EphemeralClient()', 'chromadb.PersistentClient(path="./db")', 'chromadb.MemoryOnly()', 'chromadb.TempClient()'], 1, 'Data is stored on disk at the given path.'],
  ['m', 'What embedding model does Chroma use if you pass none?', ['OpenAI text-embedding-3-large', 'A small built-in model (all-MiniLM-L6-v2, 384 dims, English-centric)', 'No model: it raises an error', 'Cohere embed-v4'], 1, 'Fine for a demo, weak for real retrieval.'],
  ['m', 'Chroma’s default distance metric is L2. Why does that matter?', ['L2 is always wrong', 'Most text models are meant for cosine, and the metric is fixed when the collection is created', 'L2 is slower to compute', 'It changes the embedding size'], 1, 'Changing it later means recreating the collection.'],
  ['m', 'You index with OpenAI embeddings; a teammate queries with query_texts and no embedding function. What happens?', ['Chroma raises a clear error every time', 'The question is embedded with the default model, in a different space: results are unrelated (or a dimension error)', 'Chroma translates between models', 'Results are identical'], 1, 'Pass the same embedding function every time you open the collection.'],
  ['m', 'FAISS search returns…', ['Document texts and metadata', 'Row numbers (and distances); you keep the mapping to IDs and text yourself', 'JSON payloads', 'SQL rows'], 1, 'It is an index library, not a database.'],
  ['m', 'FAISS lacks which feature out of the box?', ['Fast search', 'Metadata storage and filtering', 'HNSW indexes', 'GPU support'], 1, 'You manage IDs, metadata and files.'],
  ['m', 'Which FAISS index gives exact results?', ['HNSW', 'Flat', 'IVF', 'IVF-PQ'], 1, 'Flat compares the query with every vector: exact, slow at scale.'],
  ['m', 'Which FAISS indexes need a training step?', ['Flat and HNSW', 'IVF and IVF-PQ', 'Only HNSW', 'None'], 1, 'IVF learns cluster centres; PQ learns codebooks.'],
  ['m', 'What does nprobe control in an IVF index?', ['The number of clusters built', 'How many of the nearest clusters are searched per query', 'Bytes per compressed vector', 'Graph neighbours per node'], 1, 'More probes: better recall, slower.'],
  ['m', 'What does the FAISS factory string "IVF4096,PQ64" mean?', ['4,096 dims, 64 results', '4,096 clusters, vectors compressed to 64 bytes', '4,096 vectors, 64 queries', '4,096 probes, 64 threads'], 1, 'The index name is the recipe.'],
  ['m', 'What does product quantization (PQ) trade?', ['Speed for exactness', 'Recall for a huge memory saving', 'Disk for RAM', 'Nothing'], 1, '1M vectors went from 3.1 GB to ~70 MB, with recall 0.80 before re-scoring.'],
  ['m', 'How should you judge a faster FAISS index?', ['By query time alone', 'By recall against an exact Flat baseline, then speed', 'By index file size', 'By build time'], 1, 'Speed only matters at a recall you can accept.'],
  ['m', 'In the 1M-vector case, which index had the best speed with recall ≥ 0.95?', ['Flat', 'HNSW (~0.5 ms, 0.98)', 'IVF nprobe 16 (~1 ms, 0.93)', 'IVF-PQ (~0.3 ms, 0.80)'], 1, 'IVF-PQ is faster but loses too much recall without re-scoring.'],
  ['m', 'Which is a sign you have outgrown local tools?', ['A corpus of 10k chunks', 'Several app servers need a shared store with backups, access control and concurrent writes', 'You want to change prompts', 'You need cosine distance'], 1, 'Then move to pgvector, Qdrant, Weaviate, Milvus or a managed service.'],
  ['m', 'Why wrap your vector store behind an interface?', ['It speeds up search', 'Switching to a production database becomes a config change', 'It improves recall', 'It is required by Chroma'], 1, 'For example a LangChain VectorStore.'],
  ['m', 'Where is local storage the wrong choice?', ['A single-process internal tool', 'Serverless functions with throwaway disks', 'An offline evaluation', 'A batch job you can rebuild in minutes'], 1, 'The disk disappears with the function instance.'],
  ['m', 'Why design ingestion with stable IDs from the start?', ['IDs make embeddings smaller', 'Re-ingesting updates the same records, and migrating to production is painless', 'FAISS requires string IDs', 'It removes the need for metadata'], 1, 'Stable IDs survive moves between stores.'],
  ['o', `ids = ["doc1#0", "doc1#1", "doc2#0"]
faiss_rows = [2, 0]
print([ids[r] for r in faiss_rows])`, ["['doc2#0', 'doc1#0']", "['doc1#1', 'doc1#0']", '[2, 0]', "['doc1#0', 'doc2#0']"], 0, 'FAISS returns row numbers; your own list maps them back to IDs.'],
  ['o', `import math
q = [1.0, 0.0]
docs = {"short": [0.5, 0.0], "long": [3.0, 1.0]}
l2 = min(docs, key=lambda d: math.dist(q, docs[d]))
cos = max(docs, key=lambda d: (q[0] * docs[d][0] + q[1] * docs[d][1]) / math.hypot(*docs[d]))
print(l2, cos)`, ['short short', 'short long', 'long short', 'long long'], 0, 'Here both agree; the "short" vector points exactly along the query and is also closest.'],
  ['o', `import math
q = [1.0, 0.0]
docs = {"a": [0.3, 0.3], "b": [4.0, 0.5]}
l2 = min(docs, key=lambda d: math.dist(q, docs[d]))
cos = max(docs, key=lambda d: docs[d][0] / math.hypot(*docs[d]))
print(l2, cos)`, ['a b', 'b b', 'a a', 'b a'], 0, 'L2 and cosine disagree when vector lengths differ: the metric choice changes results.'],
  ['o', `n, dims = 1_000_000, 768
print(round(n * dims * 4 / 1e9, 1), n * 64 // 10**6)`, ['3.1 64', '3.1 768', '0.8 64', '31.0 64'], 0, 'Full float32 vectors vs 64-byte PQ codes (before overheads, ~70 MB in practice).'],
  ['o', `truth = {"q1": {1, 2, 3}, "q2": {4, 5, 6}}
approx = {"q1": {1, 2, 9}, "q2": {4, 5, 6}}
r = sum(len(truth[q] & approx[q]) for q in truth) / sum(len(t) for t in truth.values())
print(round(r, 2))`, ['0.83', '0.67', '1.0', '0.5'], 0, 'Recall@3 against the Flat ground truth: 5 of 6 true neighbours found.'],
  ['o', `index = "IVF4096,PQ64"
parts = index.split(",")
print(int(parts[0][3:]), int(parts[1][2:]))`, ['4096 64', 'IVF4096 PQ64', '4096 PQ64', '64 4096'], 0, 'Clusters and bytes per code, parsed from the factory string.'],
  ['o', `rows = [("Flat", 30, 1.0), ("HNSW", 0.5, 0.98), ("IVF16", 1, 0.93), ("IVFPQ", 0.3, 0.80)]
ok = [r for r in rows if r[2] >= 0.95]
print(min(ok, key=lambda r: r[1])[0])`, ['HNSW', 'IVFPQ', 'Flat', 'IVF16'], 0, 'Filter on recall first, then take the fastest.'],
  ['o', `config = {"hnsw:space": "cosine"}
print(config.get("hnsw:space", "l2"), {}.get("hnsw:space", "l2"))`, ['cosine l2', 'cosine cosine', 'l2 l2', 'cosine None'], 0, 'Set the metric explicitly at creation; without it, Chroma falls back to L2.'],
  ['o', `default_dims, openai_dims = 384, 1536
q = [0.1] * default_dims
idx_dim = openai_dims
print("dimension mismatch" if len(q) != idx_dim else "ok", len(q))`, ['dimension mismatch 384', 'ok 384', 'dimension mismatch 1536', 'ok 1536'], 0, 'The lucky case: a default-model query against an OpenAI index fails loudly on dimensions.'],
  ['o', `meta = [{"year": 2025}, {"year": 2026}, {"year": 2026}]
where = {"year": 2026}
print([i for i, m in enumerate(meta) if all(m.get(k) == v for k, v in where.items())])`, ['[1, 2]', '[0]', '[2]', '[0, 1, 2]'], 0, 'A Chroma-style where filter is equality on metadata.'],
  ['o', `nlist, nprobe = 4096, 16
print(round(nprobe / nlist * 100, 2), "% of clusters searched")`, ['0.39 % of clusters searched', '0.4 % of clusters searched', '25.6 % of clusters searched', '0.0039 % of clusters searched'], 0, 'IVF searches only a sliver of the data, which is why it is fast and approximate.'],
  ['o', `def need_server(app_servers, serverless, needs_acl):
    return app_servers > 1 or serverless or needs_acl
print(need_server(1, False, False), need_server(3, False, False), need_server(1, True, False))`, ['False True True', 'False False True', 'True True True', 'False True False'], 0, 'Local is fine for one process; shared or ephemeral deployments need a server.'],
  ['t', 'Compare Chroma and FAISS.', 'Chroma is an embedded vector database: collections, documents, metadata filters, optional built-in embeddings and persistence on disk, good for prototypes and small apps. FAISS is a raw index library: very fast Flat, HNSW, IVF and PQ indexes over arrays, but no metadata, persistence layer or server, so you manage IDs and files yourself.'],
  ['t', 'Which two Chroma defaults should you change on day one, and why?', 'The default embedding model is a small English-centric 384-dimension model, weak for real retrieval, so pass your chosen embedding function. The default distance metric is L2 and is fixed at collection creation, while most text models expect cosine; set the metric explicitly or you must recreate the collection later.'],
  ['t', 'Explain why query and index must use the same embedding model, with the Chroma example.', 'Vectors from different models live in different spaces. If the index was built with OpenAI embeddings and a teammate queries with query_texts and no embedding function, Chroma embeds the question with its default model. You either get a dimension mismatch, which is lucky, or confident but unrelated results with no error.'],
  ['t', 'Describe the four main FAISS index types.', 'Flat compares the query with every vector: exact, simple, slow at scale. HNSW walks a graph: fast and accurate but uses extra memory. IVF clusters vectors and searches only the nearest nprobe clusters, needing training. IVF-PQ also compresses each vector to a few bytes, saving huge memory at the cost of recall.'],
  ['t', 'How would you choose a FAISS index for 1M vectors?', 'Build a Flat index to get the true top-k for about 1,000 test queries. Then build candidates such as HNSW, IVF with several nprobe values and IVF-PQ, and measure recall@10 against the Flat results plus latency and RAM. Pick the cheapest option that meets your recall target and latency budget.'],
  ['t', 'Why is recall measured against a Flat baseline?', 'Flat search is exact, so its results are the true nearest neighbours. Approximate indexes trade some accuracy for speed, and you can only know how much by comparing their results to that ground truth on your own vectors. A faster index with poor recall simply returns wrong neighbours quickly.'],
  ['t', 'When is it fine to keep using a local vector store in production?', 'For a single-process internal tool, a batch job, an offline evaluation, or a corpus under about 1M vectors that can be rebuilt in minutes. In those cases there is no concurrency, shared access or high-availability need, so a database server adds operations without benefit.'],
  ['t', 'What would make you migrate from a local store to a production vector database?', 'Several app servers needing one shared store, serverless functions with throwaway disks, multi-tenant data that needs access control, concurrent writes, backups and high availability, or data that must survive a machine dying. In an interview, name the trigger: concurrency, data size, uptime or permissions.'],
  ['t', 'How do you make a later move from Chroma or FAISS to a production database painless?', 'Wrap the store behind an interface such as a VectorStore abstraction so switching is a config change, give every chunk a stable deterministic ID so re-ingestion updates rather than duplicates, and keep the embedding model and metric explicit and recorded so the new store can be built the same way.'],
  ['t', 'What does product quantization buy you, and what does it cost?', 'PQ compresses each vector into a short code of a few dozen bytes, so 1M 768-dim vectors shrink from about 3.1 GB to around 70 MB and search gets faster. The cost is recall, around 0.80 in the example before re-scoring, so it is used for huge, RAM-limited sets, often with re-scoring on full vectors.'],
  ['c', 'A tiny Flat index', 'Write a class `FlatIndex` with `add(id, vector)` and `search(query, k)` returning the ids of the `k` nearest vectors by **cosine similarity** (highest first; ties by insertion order). Keep your own id mapping, like you would around FAISS. Zero vectors should be skipped in search results.', `class FlatIndex:
    def __init__(self):
        self.items = []
    def add(self, id, vector):
        self.items.append((id, vector))
    def search(self, query, k):
        return [i for i, _ in self.items[:k]]`, `ix = FlatIndex()
ix.add("a", [1, 0])
ix.add("b", [0, 1])
ix.add("c", [1, 1])
ix.add("z", [0, 0])
ix.add("d", [2, 0])
assert ix.search([1, 0], 2) == ["a", "d"], ix.search([1, 0], 2)
assert ix.search([0, 1], 2) == ["b", "c"]
assert ix.search([1, 1], 1) == ["c"]
assert "z" not in ix.search([1, 0], 10)
assert len(ix.search([1, 0], 10)) == 4`, `import math
class FlatIndex:
    def __init__(self):
        self.items = []
    def add(self, id, vector):
        self.items.append((id, vector))
    def search(self, query, k):
        qn = math.hypot(*query)
        scored = []
        for pos, (i, v) in enumerate(self.items):
            n = math.hypot(*v)
            if n == 0:
                continue
            s = sum(a * b for a, b in zip(query, v)) / (qn * n)
            scored.append((-s, pos, i))
        scored.sort()
        return [i for _, _, i in scored[:k]]`],
  ['c', 'Recall against Flat', 'Write `recall_at_k(exact, approx, k)` where both map a query id to a ranked list of neighbour ids. Return the average, over queries in `exact`, of |top-k of exact ∩ top-k of approx| / k, rounded to 3 decimals. A query missing from `approx` scores 0.', `def recall_at_k(exact, approx, k):
    return 1.0`, `ex = {"q1": [1, 2, 3, 4], "q2": [5, 6, 7, 8]}
ap = {"q1": [1, 3, 9, 2], "q2": [8, 7, 6, 5]}
assert recall_at_k(ex, ap, 3) == 0.667, recall_at_k(ex, ap, 3)
assert recall_at_k(ex, ap, 4) == 0.875
assert recall_at_k(ex, {"q1": [1, 2, 3]}, 3) == 0.5
assert recall_at_k({"q": [1]}, {"q": [1]}, 1) == 1.0`, `def recall_at_k(exact, approx, k):
    total = 0.0
    for q, truth in exact.items():
        got = set(approx.get(q, [])[:k])
        total += len(set(truth[:k]) & got) / k
    return round(total / len(exact), 3)`],
  ['c', 'Pick an index from a benchmark', 'Write `pick_index(rows, min_recall, max_ram_gb)` where `rows` is a list of `(name, ms_per_query, recall, ram_gb)`. Keep rows with recall ≥ `min_recall` and RAM ≤ `max_ram_gb`, and return the name of the fastest (ties: earliest in the list). Return `None` if none qualifies.', `def pick_index(rows, min_recall, max_ram_gb):
    return min(rows, key=lambda r: r[1])[0]`, `rows = [("Flat", 30, 1.0, 3.1), ("HNSW", 0.5, 0.98, 3.3), ("IVF16", 1, 0.93, 3.1), ("IVFPQ", 0.3, 0.80, 0.07)]
assert pick_index(rows, 0.95, 4) == "HNSW", pick_index(rows, 0.95, 4)
assert pick_index(rows, 0.95, 3.2) == "Flat"
assert pick_index(rows, 0.9, 3.2) == "IVF16"
assert pick_index(rows, 0.5, 1) == "IVFPQ"
assert pick_index(rows, 0.99, 1) is None`, `def pick_index(rows, min_recall, max_ram_gb):
    ok = [r for r in rows if r[2] >= min_recall and r[3] <= max_ram_gb]
    if not ok:
        return None
    return min(ok, key=lambda r: r[1])[0]`],
],
'qdrant-pinecone': [
  ['m', 'When does a dedicated vector engine earn its place?', ['A 5,000-chunk prototype', 'Hundreds of millions of vectors, heavy query load, many tenants, or features like hybrid search and quantization', 'Whenever you use embeddings', 'When you already run Postgres with 1M vectors'], 1, 'You trade an extra system for scale, speed and vector-specific features.'],
  ['m', 'How do Qdrant and Pinecone differ in hosting?', ['Both are managed only', 'Qdrant is open source (self-host or cloud); Pinecone is fully managed', 'Pinecone is open source; Qdrant is managed only', 'Both must be self-hosted'], 1, 'That difference often decides between them.'],
  ['m', 'In Qdrant, a point consists of…', ['Only a vector', 'An id, one or more vectors (dense and/or sparse) and a JSON payload', 'A SQL row', 'A document file'], 1, 'Pinecone’s equivalent: records with values and metadata.'],
  ['m', 'Why use deterministic ids such as a hash of doc id + chunk number?', ['They compress better', 'Re-ingesting updates existing points instead of creating duplicates', 'Pinecone requires numeric ids', 'They improve recall'], 1, 'Stable ids make upserts idempotent.'],
  ['m', 'A naive design takes the top 100 neighbours, then drops those not in tenant 42 (0.05% of 200M points). Expected survivors?', ['50', '0.05: usually zero results', '5', '100'], 1, '100 × 0.0005 = 0.05.'],
  ['m', 'Why doesn’t raising the candidate count to 10,000 fix post-filtering?', ['It helps a little and makes every query slow', 'It fixes it completely', 'Engines cap candidates at 100', 'It breaks cosine distance'], 0, 'Expected survivors become 5, at a large latency cost for every query.'],
  ['m', 'How does Qdrant handle payload filters?', ['After the search, on the final list', 'During the graph search, using payload indexes', 'By scanning every point exactly', 'It does not support filters'], 1, 'Filtered queries still return k good results quickly.'],
  ['m', 'Why filter-aware ANN matters?', ['It saves storage', 'Filtered queries still return k good results fast, even for narrow filters', 'It is required for cosine', 'It replaces embeddings'], 1, 'It avoids post-filtering gaps.'],
  ['m', 'What should you do for every field you filter on in Qdrant?', ['Nothing', 'Declare a payload index on it', 'Store it as a vector', 'Put it in the collection name'], 1, 'Tenant, year, type: index them.'],
  ['m', 'Pinecone namespaces are mainly for…', ['Hybrid search', 'Partitioning data per tenant inside one index', 'Backups', 'Quantization'], 1, 'They isolate data within an index.'],
  ['m', 'Why doesn’t "one collection per tenant" scale to thousands of tenants?', ['Collections cannot hold vectors', 'Thousands of collections add overhead and management cost; shared + filter or namespaces scale better', 'It breaks hybrid search', 'It is less isolated'], 1, 'Strong isolation, but many collections.'],
  ['m', 'Where must the tenant id for a query come from?', ['The request body', 'The user’s authentication', 'The query text', 'A URL parameter'], 1, 'Never trust the client to say which tenant it is.'],
  ['m', 'What do sparse vectors capture in hybrid search?', ['Meaning and paraphrase', 'Exact words such as product codes and names', 'Image features', 'Timestamps'], 1, 'Dense = meaning, sparse = exact terms.'],
  ['m', 'How are dense and sparse result lists commonly combined?', ['Take the dense list only', 'Reciprocal rank fusion', 'Multiply all scores', 'Pick at random'], 1, 'RRF merges by rank, not raw score.'],
  ['m', '200M × 768-dim vectors with int8 quantization need roughly…', ['19 GB', '154 GB', '614 GB', '1.2 TB'], 1, '1 byte per dimension: 200M × 768 ≈ 154 GB.'],
  ['m', 'Binary quantization stores…', ['1 byte per dimension', '1 bit per dimension', '2 bytes per dimension', 'Nothing in RAM'], 1, '768 bits = 96 bytes per vector: about 19 GB for 200M.'],
  ['m', 'What is "re-scoring" after quantized search?', ['Re-embedding the query', 'Taking the top ~50 from the compressed search and re-ranking them with full-precision vectors from disk', 'Asking the LLM to score chunks', 'Running the search twice'], 1, 'Quantize in RAM, re-score from disk.'],
  ['m', 'How does Pinecone serverless pricing work?', ['A fixed monthly server fee', 'You pay for stored data plus read and write units used, not idle servers', 'Free under 1B vectors', 'Per embedding dimension'], 1, 'Cheap for spiky or small workloads.'],
  ['m', 'When can provisioned capacity or self-hosting be cheaper than serverless?', ['For tiny prototypes', 'For constant heavy traffic at large scale', 'Never', 'Only for binary vectors'], 1, 'Model costs at your real scale and query volume.'],
  ['m', 'Under ~10–50M vectors with Postgres already running, what is usually the smallest system that works?', ['A Qdrant cluster', 'pgvector', 'Pinecone with 10 namespaces', 'A custom HNSW in C'], 1, 'Interviewers like the smallest system plus the threshold to upgrade.'],
  ['o', `points, share, top = 200_000_000, 0.0005, 100
print(round(top * share, 2), round(10_000 * share, 2))`, ['0.05 5.0', '0.5 5.0', '0.05 50.0', '5.0 0.05'], 0, 'Expected tenant-42 survivors from post-filtering 100 vs 10,000 candidates.'],
  ['o', `import hashlib
def pid(doc, n):
    return hashlib.sha1(f"{doc}#{n}".encode()).hexdigest()[:8]
print(pid("handbook", 3) == pid("handbook", 3), pid("handbook", 3) == pid("handbook", 4))`, ['True False', 'True True', 'False False', 'False True'], 0, 'Deterministic ids: re-ingesting the same chunk updates the same point.'],
  ['o', `n, d = 200_000_000, 768
for name, bytes_per in (("float32", d * 4), ("int8", d), ("binary", d // 8)):
    print(name, bytes_per, round(n * bytes_per / 1e9))`, ['float32 3072 614\nint8 768 154\nbinary 96 19', 'float32 3072 614\nint8 768 154\nbinary 768 19', 'float32 768 154\nint8 768 154\nbinary 96 19', 'float32 3072 614\nint8 3072 154\nbinary 96 19'], 0, 'The memory table from the lesson, computed.'],
  ['o', `def rrf(*lists, k=60):
    s = {}
    for lst in lists:
        for r, d in enumerate(lst, 1):
            s[d] = s.get(d, 0) + 1 / (k + r)
    return sorted(s, key=s.get, reverse=True)
dense = ["guide", "faq", "e4012"]
sparse = ["e4012", "log"]
print(rrf(dense, sparse)[:2])`, ["['e4012', 'guide']", "['guide', 'faq']", "['guide', 'e4012']", "['e4012', 'log']"], 0, 'e4012 appears in both lists, so fusion lifts it to the top.'],
  ['o', `points = [{"id": 1, "tenant": 42}, {"id": 2, "tenant": 7}, {"id": 3, "tenant": 42}]
auth_tenant = 42
body = {"tenant": 7}
print([p["id"] for p in points if p["tenant"] == auth_tenant])`, ['[1, 3]', '[2]', '[1, 2, 3]', '[]'], 0, 'The filter uses the authenticated tenant, ignoring what the body claims.'],
  ['o', `v = [0.3, -0.2, 0.0, 0.9, -0.5]
bits = [1 if x > 0 else 0 for x in v]
print(bits, sum(bits))`, ['[1, 0, 0, 1, 0] 2', '[1, 0, 1, 1, 0] 3', '[1, 1, 0, 1, 1] 4', '[0, 1, 1, 0, 1] 3'], 0, 'Binary quantization keeps only the sign of each dimension (0.0 is not > 0).'],
  ['o', `def ham(a, b):
    return sum(x != y for x, y in zip(a, b))
q = [1, 0, 1, 1]
cands = {"a": [1, 0, 1, 0], "b": [0, 1, 0, 0], "c": [1, 0, 1, 1]}
print(sorted(cands, key=lambda c: ham(q, cands[c])))`, ["['c', 'a', 'b']", "['a', 'b', 'c']", "['b', 'a', 'c']", "['c', 'b', 'a']"], 0, 'Binary vectors compare by Hamming distance: cheap bit operations.'],
  ['o', `ns = {"t42": ["a", "b"], "t7": ["c"]}
print(ns.get("t42", []), ns.get("t99", []))`, ["['a', 'b'] []", "['a', 'b'] None", "['c'] []", 'KeyError'], 0, 'A namespace per tenant: a query only sees its own partition.'],
  ['o', `reads_per_day, unit_price_per_m = 3_000_000, 16
print(reads_per_day * 30 / 1e6 * unit_price_per_m)`, ['1440.0', '48.0', '1440', '90.0'], 0, 'Usage-based pricing: multiply real volume by the unit price (illustrative numbers).'],
  ['o', `approx_top = ["d3", "d1", "d7", "d2"]
full_score = {"d1": 0.91, "d2": 0.88, "d3": 0.74, "d7": 0.60}
print(sorted(approx_top, key=full_score.get, reverse=True)[:2])`, ["['d1', 'd2']", "['d3', 'd1']", "['d1', 'd3']", "['d2', 'd1']"], 0, 'Re-scoring with full vectors fixes the order the compressed search produced.'],
  ['o', `tenants = 5000
per_collection_overhead_mb = 20
print(tenants * per_collection_overhead_mb / 1000, "GB of overhead")`, ['100.0 GB of overhead', '100 GB of overhead', '0.1 GB of overhead', '1000.0 GB of overhead'], 0, 'One collection per tenant multiplies fixed costs (illustrative overhead).'],
  ['o', `def choose(vectors_m, has_postgres, heavy_filters):
    if vectors_m <= 50 and has_postgres and not heavy_filters:
        return "pgvector"
    return "dedicated"
print(choose(20, True, False), choose(500, True, False), choose(20, False, False))`, ['pgvector dedicated dedicated', 'pgvector pgvector dedicated', 'dedicated dedicated dedicated', 'pgvector dedicated pgvector'], 0, 'Smallest system that works, with a clear threshold to upgrade.'],
  ['t', 'Describe Qdrant’s data model and Pinecone’s equivalent.', 'Qdrant stores collections of points. Each point has an id, one or more vectors (dense, and sparse for keywords) and a JSON payload holding metadata such as tenant, year and type. Pinecone has the same idea: an index of records, each with vector values and metadata, optionally partitioned into namespaces.'],
  ['t', 'Explain the post-filtering trap with numbers.', 'If you take the top 100 nearest vectors and then drop those not in tenant 42, and tenant 42 owns 0.05% of 200M points, the expected number of survivors is 100 × 0.0005 = 0.05, so usually zero results. Raising the candidate count to 10,000 yields only about 5 and makes every query slow.'],
  ['t', 'How do dedicated engines avoid the post-filtering trap?', 'They apply filters during the search. Qdrant uses payload indexes to restrict the graph traversal to matching points, and Pinecone applies metadata filters inside the query. So a filtered query still returns k good results quickly, even for small tenants. You should declare an index on every field you filter by.'],
  ['t', 'Compare three ways to isolate tenants in a vector engine.', 'One collection per tenant gives strong isolation but many collections, which does not scale to thousands of tenants. A shared collection with a tenant filter is efficient and scales well when filtering is search-aware. Pinecone namespaces partition one index per tenant. In every case the tenant must come from authentication, not the request body.'],
  ['t', 'Why is hybrid search often a bigger win than a better embedding model?', 'Dense vectors capture meaning but blur exact strings like product codes, error codes and names. Sparse vectors match those exact terms. Storing both and fusing the result lists, for example with reciprocal rank fusion, finds the chunk containing "E-4012" even when its meaning is vague, which no embedding upgrade guarantees.'],
  ['t', 'Walk through the memory maths for 200M 768-dim vectors and how quantization changes it.', 'Float32 is 768 × 4 = 3,072 bytes per vector, about 614 GB in total: several large machines. Int8 scalar quantization is 768 bytes, about 154 GB. Binary quantization is 96 bytes, about 19 GB. Engines search the compressed copies in RAM and re-score the top candidates with full vectors from disk to recover most of the recall.'],
  ['t', 'What is re-scoring and why is it needed with quantization?', 'Compressed vectors lose precision, so their ranking is approximate. The engine searches the small in-memory copies, takes the top 50 or so candidates, then recomputes their scores using the full-precision vectors stored on disk and re-orders them. You keep most of the memory saving and most of the recall.'],
  ['t', 'How does serverless pricing change the cost picture?', 'Serverless separates storage from compute: you pay for stored data plus read and write units consumed, not for servers sitting idle. That is cheap for small or spiky workloads. For constant heavy traffic at large scale, provisioned capacity or self-hosting can cost less, so model costs at your real data size and query volume.'],
  ['t', 'How would you decide between self-hosting Qdrant and a managed service?', 'Self-hosting gives control over data location and cost but means running clusters, upgrades, backups and monitoring. Managed services charge per usage with no operations, but data sits with the vendor. Decide on team skills, data-residency rules and scale, and write down the deciding factor, such as having no one on call for a database.'],
  ['t', 'When do you not need a dedicated vector engine at all?', 'Under roughly 10 to 50M vectors with Postgres already running, pgvector avoids a new system. For prototypes or offline jobs, Chroma or FAISS is enough. If search is mostly keywords with light semantics, the existing Elasticsearch or OpenSearch has vector fields. A dedicated engine earns its place with scale, heavy filtering, many tenants or features you would otherwise build.'],
  ['c', 'Filter during search, not after', 'Write `search(points, query, k, flt)` where `points` is a list of dicts `{"id", "vec", "payload"}` and `flt` is a dict of payload equality conditions. Return ids of the `k` best matches by **dot product** (highest first, ties by id), considering only points whose payload matches every condition in `flt`. Unlike post-filtering, you must return up to `k` results whenever enough points match.', `def search(points, query, k, flt):
    dot = lambda v: sum(a * b for a, b in zip(v, query))
    top = sorted(points, key=lambda p: -dot(p["vec"]))[:k]
    return [p["id"] for p in top if all(p["payload"].get(f) == v for f, v in flt.items())]`, `pts = [{"id": i, "vec": [1.0 - i / 10, 0.0], "payload": {"tenant": 1}} for i in range(8)]
pts += [{"id": 100, "vec": [0.1, 0.0], "payload": {"tenant": 42}}, {"id": 101, "vec": [0.05, 0.0], "payload": {"tenant": 42, "year": 2026}}]
assert search(pts, [1, 0], 2, {"tenant": 42}) == [100, 101], search(pts, [1, 0], 2, {"tenant": 42})
assert search(pts, [1, 0], 3, {"tenant": 1}) == [0, 1, 2]
assert search(pts, [1, 0], 5, {"tenant": 42, "year": 2026}) == [101]
assert search(pts, [1, 0], 2, {"tenant": 9}) == []`, `def search(points, query, k, flt):
    def ok(p):
        return all(p["payload"].get(f) == v for f, v in flt.items())
    scored = []
    for p in points:
        if ok(p):
            s = sum(a * b for a, b in zip(p["vec"], query))
            scored.append((-s, p["id"]))
    scored.sort()
    return [pid for _, pid in scored[:k]]`],
  ['c', 'Reciprocal rank fusion', 'Write `rrf(result_lists, k=60, top=None)` that fuses ranked lists of ids. Each id scores the sum over lists of 1 / (k + rank), rank starting at 1. Return ids sorted by score (highest first; ties by first appearance across the lists in order). If `top` is given, return only that many.', `def rrf(result_lists, k=60, top=None):
    out = []
    for lst in result_lists:
        out += lst
    return out[:top] if top else out`, `dense = ["guide", "faq", "e4012"]
sparse = ["e4012", "log"]
assert rrf([dense, sparse]) == ["e4012", "guide", "faq", "log"], rrf([dense, sparse])
assert rrf([dense, sparse], top=2) == ["e4012", "guide"]
assert rrf([["a", "b"], ["b", "a"]]) == ["a", "b"]
assert rrf([["x"]], k=0) == ["x"]
assert rrf([]) == []`, `def rrf(result_lists, k=60, top=None):
    score, first = {}, {}
    n = 0
    for lst in result_lists:
        for r, d in enumerate(lst, 1):
            score[d] = score.get(d, 0) + 1 / (k + r)
            if d not in first:
                first[d] = n
                n += 1
    out = sorted(score, key=lambda d: (-score[d], first[d]))
    return out[:top] if top is not None else out`],
  ['c', 'Binary quantization with re-scoring', 'Write `bq_search(vectors, query, k, oversample)` where `vectors` maps id to a float list. Binarise each vector and the query (1 if value > 0 else 0), rank all ids by Hamming distance to the query (ties by id), take the first `k * oversample` candidates, then re-score them by **full-precision dot product** and return the top `k` ids (highest first, ties by id).', `def bq_search(vectors, query, k, oversample):
    b = lambda v: [1 if x > 0 else 0 for x in v]
    q = b(query)
    ham = lambda i: sum(x != y for x, y in zip(b(vectors[i]), q))
    return sorted(vectors, key=lambda i: (ham(i), i))[:k]`, `vecs = {"a": [0.9, 0.1, 0.2], "b": [0.1, 0.1, 0.1], "c": [0.5, -0.3, 0.9], "d": [-0.9, 0.8, 0.0]}
assert bq_search(vecs, [1.0, 0.5, 0.5], 2, 2) == ["a", "c"], bq_search(vecs, [1.0, 0.5, 0.5], 2, 2)
assert bq_search(vecs, [1.0, 0.5, 0.5], 1, 1) == ["a"]
assert bq_search(vecs, [1.0, 0.5, 0.5], 2, 1) == ["a", "b"]
assert bq_search(vecs, [-1.0, 1.0, 0.0], 1, 4) == ["d"]`, `def bq_search(vectors, query, k, oversample):
    def b(v):
        return [1 if x > 0 else 0 for x in v]
    q = b(query)
    def ham(i):
        return sum(x != y for x, y in zip(b(vectors[i]), q))
    cands = sorted(vectors, key=lambda i: (ham(i), i))[:k * oversample]
    def dot(i):
        return sum(x * y for x, y in zip(vectors[i], query))
    return sorted(cands, key=lambda i: (-dot(i), i))[:k]`],
],
'vector-db-ops': [
  ['m', 'What number drives a vector database’s infrastructure cost?', ['The number of collections', 'Vector count × dimensions × bytes per number', 'The number of API keys', 'The length of the query text'], 1, 'Do the memory maths first.'],
  ['m', 'Raw size of 100M × 1,536-dim float32 vectors?', ['~61 GB', '~614 GB', '~6 TB', '~154 GB'], 1, '100M × 1,536 × 4 bytes ≈ 614 GB, before index overhead.'],
  ['m', 'Raw size of 10M × 1,024-dim float32 vectors?', ['~4 GB', '~41 GB', '~410 GB', '~10 GB'], 1, '10M × 1,024 × 4 bytes ≈ 41 GB.'],
  ['m', 'Roughly how much does the HNSW graph add per vector?', ['Nothing', 'About 100–200 bytes for neighbour links', 'Another full copy of the vector', '1 MB'], 1, 'About 10–20 GB at 100M vectors.'],
  ['m', 'What do shards do?', ['Copy data for availability', 'Split a collection across nodes so each holds part of the data', 'Compress vectors', 'Cache query results'], 1, 'A query fans out to all shards and merges each one’s top-k.'],
  ['m', 'What do replicas do?', ['Split the data', 'Copy each shard for availability and more query throughput', 'Reduce dimensions', 'Delete stale data'], 1, 'Shard by data size; replicate by query load and uptime.'],
  ['m', 'Why can adding shards make p99 latency worse?', ['Shards use more disk', 'Each query waits for the slowest of all shards', 'Replicas go out of sync', 'Shards disable the index'], 1, 'Fan-out means the tail of any shard becomes the tail of the query.'],
  ['m', 'Each shard is slow 1% of the time. Roughly how often is a 20-shard query slow?', ['1%', 'About 18%', '20% exactly', '0.05%'], 1, '1 − 0.99²⁰ ≈ 0.18.'],
  ['m', 'What is a "hot shard"?', ['A shard on a fast SSD', 'A shard overloaded by, for example, the biggest tenant, dragging the whole p99 up', 'A newly created shard', 'A shard with no replicas'], 1, 'Uneven load on one shard hurts every query.'],
  ['m', 'Which is usually better before adding nodes?', ['Add more shards', 'Shrink: fewer dimensions, quantization with re-scoring, and pruning stale chunks', 'Raise ef_search', 'Turn off replicas'], 1, 'Often cuts memory 2–8× and improves tail latency.'],
  ['m', 'Peak is 1,200 QPS and one replica handles 400 QPS. How many replicas per shard with one spare?', ['3', '4', '2', '12'], 1, '1,200 / 400 = 3, plus 1 for a node failure.'],
  ['m', 'Safest way to switch embedding models in production?', ['Re-embed in place', 'Build a new collection in the background, validate, then switch an alias', 'Mix old and new vectors in one collection', 'Delete the old index first'], 1, 'Blue-green collections with an alias, rollback ready.'],
  ['m', 'Why keep kb_v1 after switching the alias to kb_v2?', ['For extra recall', 'For a quick rollback if kb_v2 misbehaves', 'Aliases require two collections', 'To merge results'], 1, 'Rollback is one alias switch.'],
  ['m', 'What is a tombstone in a vector index?', ['A backup file', 'A marker on a deleted vector that is not yet removed from the graph', 'A failed shard', 'A replica in standby'], 1, 'Many tombstones waste search time and can lower recall.'],
  ['m', 'What prevents duplicates when a document is edited and re-ingested?', ['Random UUIDs per chunk', 'Stable chunk ids plus upserts', 'A larger index', 'Daily full rebuilds only'], 1, 'An edited document replaces its chunks instead of adding new ones.'],
  ['m', 'Which metric catches silent quality loss in a vector DB?', ['CPU usage', 'Recall on a canary query set', 'Disk free', 'Number of collections'], 1, 'Latency can look perfect while results get worse.'],
  ['m', '"Docs updated 3 days ago aren’t searchable." What should you monitor?', ['GPU temperature', 'Indexing (freshness) lag behind source documents', 'Query length', 'Embedding dimensions'], 1, 'Alert when indexing falls behind.'],
  ['m', 'Why snapshot collections regularly?', ['Snapshots speed up queries', 'Vectors are slow and expensive to regenerate', 'It is required for HNSW', 'To reduce dimensions'], 1, 'Treat the index as rebuildable, but costly to rebuild.'],
  ['m', 'Roughly how many vectors can a single node serve comfortably?', ['Thousands', 'Tens of millions', 'Exactly 1 billion', 'Hundreds'], 1, 'Below that, sharding adds failure modes and buys nothing.'],
  ['m', 'When should you build a cluster?', ['From day one', 'When the napkin maths says one machine can’t hold the data or serve the load', 'When you add a second tenant', 'When you change embedding models'], 1, 'Start with one node plus a replica.'],
  ['o', `n = 100_000_000
for dims, b in ((1536, 4), (1024, 4), (1024, 1)):
    print(dims, b, round(n * dims * b / 1e9))`, ['1536 4 614\n1024 4 410\n1024 1 102', '1536 4 614\n1024 4 410\n1024 1 410', '1536 4 61\n1024 4 41\n1024 1 10', '1536 4 614\n1024 4 409\n1024 1 102'], 0, 'Dimensions and precision move the bill from a cluster to one machine.'],
  ['o', `n, graph_bytes = 100_000_000, 150
print(n * graph_bytes / 1e9, "GB")`, ['15.0 GB', '1.5 GB', '150.0 GB', '15 GB'], 0, 'HNSW neighbour links on top of the vectors.'],
  ['o', `p_ok = 0.99
for shards in (1, 3, 20):
    print(shards, round(1 - p_ok ** shards, 2))`, ['1 0.01\n3 0.03\n20 0.18', '1 0.01\n3 0.03\n20 0.2', '1 0.99\n3 0.97\n20 0.82', '1 0.01\n3 0.01\n20 0.01'], 0, 'The chance at least one shard is slow grows with fan-out.'],
  ['o', `import math
peak, per_replica = 1200, 400
print(math.ceil(peak / per_replica) + 1)`, ['4', '3', '3.0', '5'], 0, 'Replicas = ceil(peak ÷ per-replica) + 1 for a failure.'],
  ['o', `import math
peak, per_replica = 1300, 400
print(math.ceil(peak / per_replica) + 1, peak // per_replica + 1)`, ['5 4', '4 4', '5 5', '4 5'], 0, 'Round up, not down: floor division would leave you short at peak.'],
  ['o', `shards = [[("a", 0.9), ("b", 0.4)], [("c", 0.8), ("d", 0.7)], [("e", 0.95)]]
merged = sorted((x for s in shards for x in s), key=lambda x: -x[1])
print([i for i, _ in merged[:3]])`, ["['e', 'a', 'c']", "['a', 'b', 'c']", "['e', 'c', 'd']", "['a', 'c', 'e']"], 0, 'Fan out, then merge every shard’s top-k into one global top-k.'],
  ['o', `aliases = {"kb": "kb_v1"}
collections = {"kb_v1", "kb_v2"}
aliases["kb"] = "kb_v2"
print(aliases["kb"], "kb_v1" in collections)`, ['kb_v2 True', 'kb_v1 True', 'kb_v2 False', 'kb True'], 0, 'Switch the alias atomically; keep v1 for rollback.'],
  ['o', `index = {"doc1#0": "v1", "doc1#1": "v1"}
def upsert(doc, chunks):
    for i, c in enumerate(chunks):
        index[f"{doc}#{i}"] = c
upsert("doc1", ["v2", "v2"])
print(len(index), sorted(set(index.values())))`, ["2 ['v2']", "4 ['v1', 'v2']", "2 ['v1', 'v2']", "4 ['v2']"], 0, 'Stable ids make an edit replace chunks instead of duplicating them.'],
  ['o', `import uuid
index = {}
for _ in range(2):
    for c in ["v", "v"]:
        index[str(uuid.uuid4())] = c
print(len(index))`, ['4', '2', '1', '0'], 0, 'Random ids per ingest: every re-ingest adds duplicates.'],
  ['o', `graph = {"a": "live", "b": "deleted", "c": "deleted", "d": "live"}
dead = sum(v == "deleted" for v in graph.values())
print(dead, f"{dead / len(graph):.0%}")`, ['2 50%', '2 0.5', '2 50.0%', '1 25%'], 0, 'Half the graph is tombstones: time for the optimizer or a rebuild.'],
  ['o', `canary = {"q1": "c7", "q2": "c3", "q3": "c9"}
top5 = {"q1": ["c7"], "q2": ["c1", "c2"], "q3": ["c9", "c4"]}
r = sum(canary[q] in top5[q] for q in canary) / len(canary)
print(round(r, 2), "ALERT" if r < 0.9 else "ok")`, ['0.67 ALERT', '0.67 ok', '1.0 ok', '0.33 ALERT'], 0, 'Recall on a fixed canary set catches silent regressions.'],
  ['o', `from datetime import date
source_updated = date(2026, 12, 2)
last_indexed = date(2026, 11, 29)
lag = (source_updated - last_indexed).days
print(lag, "ALERT" if lag > 1 else "ok")`, ['3 ALERT', '3 ok', '-3 ok', '4 ALERT'], 0, 'Freshness lag is a silent failure unless you monitor it.'],
  ['t', 'How do you estimate memory for a vector deployment?', 'Multiply vector count by dimensions by bytes per number: 100M × 1,536 × 4 bytes is about 614 GB. Add HNSW graph overhead of roughly 100 to 200 bytes per vector. Compare the total with available RAM, and recompute for fewer dimensions or int8 or binary quantization, which often changes the architecture.'],
  ['t', 'Explain the difference between shards and replicas.', 'Shards split the data across nodes so each holds part of the collection; a query fans out to all shards and merges their top-k results. Replicas are copies of each shard that add availability and query throughput. You shard according to data size and add replicas according to query load and uptime needs.'],
  ['t', 'Why does adding shards hurt tail latency?', 'Every query waits for all shards, so its latency is that of the slowest shard. If each shard is slow 1% of the time, a 3-shard query is slow about 3% of the time and a 20-shard query about 18%. A hot shard, such as one holding the biggest tenant, drags the whole p99 up.'],
  ['t', 'What does "shrink before you scale" mean for vector databases?', 'Before adding nodes, reduce the data: truncate dimensions with Matryoshka models, use halfvec, int8 or binary quantization with re-scoring, and delete stale chunks. These often cut memory 2 to 8 times, giving fewer, smaller shards that are cheaper and have better tail latency. Measure recall after each step against a brute-force baseline.'],
  ['t', 'How would you calculate the number of replicas needed?', 'Load-test one replica to find the queries per second it handles within your latency target. Divide peak QPS by that and round up, then add at least one spare so a node failure does not overload the rest. With 1,200 QPS at peak and 400 per replica that is 3, plus 1 spare: 4 replicas per shard.'],
  ['t', 'Describe a zero-downtime re-index for a new embedding model.', 'Build a new collection such as kb_v2 in the background while kb_v1 serves traffic, re-embedding all chunks over hours or days. Validate recall on a benchmark and canary set, then atomically switch the alias kb from kb_v1 to kb_v2. Keep kb_v1 for a quick rollback. Never re-embed in place.'],
  ['t', 'Why do deletes and updates degrade a vector index over time?', 'Most engines do not remove deleted vectors from the HNSW graph immediately; they mark them with tombstones. After heavy churn, searches waste time visiting dead entries and recall can drop. Background optimizers such as Qdrant’s optimizer or Postgres VACUUM clean up, and heavy churn may need scheduled rebuilds.'],
  ['t', 'What would you monitor on a production vector database?', 'p95 and p99 query latency, recall on a fixed canary query set to catch silent quality loss, memory and disk use against limits, and indexing lag behind source documents to catch freshness failures. Alert when canary recall drops or indexing falls behind, and take regular snapshots because vectors are costly to regenerate.'],
  ['t', 'Why use stable chunk ids and upserts?', 'With stable, deterministic ids such as doc id plus chunk number, re-ingesting an edited document overwrites its existing chunks instead of adding new ones. Random ids would create duplicates on every re-ingest, so stale and current versions would both be retrieved, wasting space and confusing answers.'],
  ['t', 'When should you not run a vector cluster?', 'When one node can hold the data and serve the load, which is tens of millions of vectors for most setups. Sharding below that adds tail latency, rebalancing and partial outages for no benefit. If no one can run databases, a managed service is the operations plan. Start with one node plus a replica and shard only when RAM or QPS forces it.'],
  ['c', 'Capacity plan', 'Write `plan(vectors, dims, bytes_per_dim, ram_per_node_gb, peak_qps, qps_per_replica, graph_bytes=150)` returning `(shards, replicas, nodes)`. Total GB = vectors × (dims × bytes_per_dim + graph_bytes) / 10**9. Shards = ceil(total / ram_per_node_gb), at least 1. Replicas per shard = ceil(peak_qps / qps_per_replica) + 1. Nodes = shards × replicas.', `def plan(vectors, dims, bytes_per_dim, ram_per_node_gb, peak_qps, qps_per_replica, graph_bytes=150):
    total = vectors * dims * bytes_per_dim / 10**9
    shards = int(total // ram_per_node_gb)
    replicas = peak_qps // qps_per_replica
    return shards, replicas, shards * replicas`, `assert plan(100_000_000, 1024, 1, 60, 1200, 400) == (2, 4, 8), plan(100_000_000, 1024, 1, 60, 1200, 400)
assert plan(1_000_000, 768, 4, 64, 100, 400) == (1, 2, 2)
assert plan(100_000_000, 1536, 4, 240, 1300, 400) == (3, 5, 15)
assert plan(10, 4, 4, 1, 1, 1) == (1, 2, 2)`, `import math
def plan(vectors, dims, bytes_per_dim, ram_per_node_gb, peak_qps, qps_per_replica, graph_bytes=150):
    total = vectors * (dims * bytes_per_dim + graph_bytes) / 10**9
    shards = max(1, math.ceil(total / ram_per_node_gb))
    replicas = math.ceil(peak_qps / qps_per_replica) + 1
    return shards, replicas, shards * replicas`],
  ['c', 'Blue-green collections with an alias', 'Write a class `Store` with `create(name)`, `upsert(name, id, vec)`, `point(alias, name)` (raise `KeyError` if the collection does not exist), `search_ids(alias)` returning the sorted ids in the collection the alias points to, and `rollback(alias)` that points the alias back to its previous collection (raise `ValueError` if there is none).', `class Store:
    def __init__(self):
        self.cols, self.alias = {}, {}
    def create(self, name):
        self.cols[name] = {}
    def upsert(self, name, id, vec):
        self.cols[name][id] = vec
    def point(self, alias, name):
        self.alias[alias] = name
    def search_ids(self, alias):
        return sorted(self.cols[self.alias[alias]])
    def rollback(self, alias):
        pass`, `s = Store()
s.create("kb_v1"); s.upsert("kb_v1", "a", [1]); s.upsert("kb_v1", "b", [2])
s.point("kb", "kb_v1")
s.create("kb_v2"); s.upsert("kb_v2", "a", [3])
assert s.search_ids("kb") == ["a", "b"]
s.point("kb", "kb_v2")
assert s.search_ids("kb") == ["a"]
s.rollback("kb")
assert s.search_ids("kb") == ["a", "b"], s.search_ids("kb")
try:
    s.point("kb", "kb_v9")
    raise SystemExit("expected KeyError")
except KeyError:
    pass
try:
    Store().rollback("kb")
    raise SystemExit("expected ValueError")
except ValueError:
    pass`, `class Store:
    def __init__(self):
        self.cols, self.alias, self.history = {}, {}, {}
    def create(self, name):
        self.cols[name] = {}
    def upsert(self, name, id, vec):
        self.cols[name][id] = vec
    def point(self, alias, name):
        if name not in self.cols:
            raise KeyError(name)
        if alias in self.alias:
            self.history.setdefault(alias, []).append(self.alias[alias])
        self.alias[alias] = name
    def search_ids(self, alias):
        return sorted(self.cols[self.alias[alias]])
    def rollback(self, alias):
        prev = self.history.get(alias)
        if not prev:
            raise ValueError("no previous collection for " + alias)
        self.alias[alias] = prev.pop()`],
  ['c', 'Health check', 'Write `health(canary, results, k, min_recall, source_updated, last_indexed, max_lag_days)` returning a sorted list of alert strings. `canary` maps a query to its gold chunk id; `results` maps it to a ranked list. If recall@k is below `min_recall`, add `"recall"`. If `source_updated - last_indexed` (both `datetime.date`) is more than `max_lag_days` days, add `"freshness"`. Return `[]` when healthy.', `def health(canary, results, k, min_recall, source_updated, last_indexed, max_lag_days):
    return []`, `from datetime import date
c = {"q1": "c7", "q2": "c3", "q3": "c9"}
r = {"q1": ["c7"], "q2": ["c1", "c3"], "q3": ["c4", "c9"]}
assert health(c, r, 2, 0.9, date(2026, 12, 2), date(2026, 12, 1), 1) == []
assert health(c, r, 1, 0.9, date(2026, 12, 2), date(2026, 12, 1), 1) == ["recall"], health(c, r, 1, 0.9, date(2026, 12, 2), date(2026, 12, 1), 1)
assert health(c, r, 2, 0.9, date(2026, 12, 5), date(2026, 12, 1), 1) == ["freshness"]
assert health(c, {}, 2, 0.5, date(2026, 12, 5), date(2026, 12, 1), 3) == ["freshness", "recall"]`, `def health(canary, results, k, min_recall, source_updated, last_indexed, max_lag_days):
    alerts = []
    hits = sum(1 for q, g in canary.items() if g in results.get(q, [])[:k])
    if hits / len(canary) < min_recall:
        alerts.append("recall")
    if (source_updated - last_indexed).days > max_lag_days:
        alerts.append("freshness")
    return sorted(alerts)`],
],
};
