// Test Yourself · Module 03 · Vector Search
export default {
'similarity': [
  ['m', 'What does cosine similarity measure?', ['The angle between two vectors, ignoring their length', 'The straight-line distance between points', 'The sum of the vector components', 'The number of shared words'], 0, 'cos θ = (a · b) / (|a| × |b|).'],
  ['m', 'Cosine similarity of 1 means…', ['Same length', 'Unrelated', 'Opposite direction', 'Same direction'], 3, '1 = same direction, 0 = unrelated, −1 = opposite.'],
  ['m', 'For unit-length vectors, the dot product equals…', ['Zero', 'Euclidean distance', 'Cosine similarity', 'The vector length'], 2, 'With |a| = |b| = 1, a · b = cos θ.'],
  ['m', 'Why is dot product often preferred on normalised vectors?', ['It gives better recall than cosine', 'Same ranking as cosine and faster to compute', 'It needs no vectors', 'It ignores direction'], 1, 'No division by norms is needed.'],
  ['m', 'For Euclidean (L2) distance, a better match has…', ['A smaller value', 'A larger value', 'A value of exactly 1', 'A negative value'], 0, 'Distance: lower is better. Similarity: higher is better.'],
  ['m', 'For normalised vectors, L2 ranking compared with cosine ranking is…', ['Only equal in 2D', 'Reversed', 'Random', 'The same'], 3, '‖a − b‖² = 2 − 2·cos(a, b) for unit vectors.'],
  ['m', 'Un-normalised vectors with dot product can make…', ['Search exact', 'Every score equal', 'A long, off-topic document outrank a short perfect match', 'Scores negative'], 2, 'The vector norm dominates the score.'],
  ['m', 'Which metric should you use?', ['Always Euclidean', 'The one your embedding model documents', 'Whatever a blog post used', 'Manhattan distance'], 1, 'If unsure, normalise and use cosine.'],
  ['m', 'Is a similarity score of 0.78 "relevant"?', ['It depends on the model; calibrate thresholds on labelled data', 'Always yes', 'Always no', 'Only for cosine'], 0, 'Score ranges differ by model and dataset.'],
  ['m', 'How should you choose a relevance threshold?', ['Never use one', 'Use 0.8 everywhere', 'Copy it from the vendor docs', 'Calibrate on labelled examples for your model and data'], 3, 'Never copy thresholds blindly.'],
  ['m', 'Brute-force search costs per query…', ['O(1)', 'O(N × d)', 'O(log N)', 'O(d²)'], 1, 'Every document, every dimension.'],
  ['m', 'Against 1M docs at 1,536 dims, one brute-force query is about…', ['1,536 multiply-adds', '1.5 million multiply-adds', '1.5 billion multiply-adds', '1.5 trillion multiply-adds'], 2, '1M × 1,536 ≈ 1.5 × 10⁹.'],
  ['m', 'Documents were embedded with model v1, queries with v2. Scores are…', ['Always zero', 'Slightly better', 'Unchanged', 'Noise, because the vector spaces differ'], 3, 'Re-embed the corpus when you switch models.'],
  ['m', 'Some embedding models expect "query:" and "passage:" prefixes. Leaving them off…', ['Lowers retrieval quality', 'Has no effect', 'Causes an API error', 'Doubles the dimensions'], 0, 'Follow the model card.'],
  ['m', 'pgvector’s <=> operator returns…', ['Cosine similarity', 'Cosine distance (1 − similarity)', 'Dot product', 'L1 distance'], 1, 'Sort it ascending; descending puts the worst first.'],
  ['m', 'Why do "vegan recipes" and "non-vegan recipes" often score above 0.85?', ['Cosine ignores words', 'They are identical strings', 'Embeddings blur negation', 'The model is broken'], 2, 'Negation barely moves the vector.'],
  ['m', '"Orders over ₹500" is best answered with…', ['A lower threshold', 'Vector similarity', 'A bigger embedding model', 'A SQL filter'], 3, 'If you can write it as a WHERE clause, you should.'],
  ['m', 'What should you store with every vector to avoid mixed-model bugs?', ['The embedding model name and version', 'The query that created it', 'Its cosine score', 'A random seed'], 0, 'Never compare vectors from different models.'],
  ['m', 'For unit vectors, ‖a − b‖² equals…', ['1 − cos(a, b)', '2 − 2·cos(a, b)', 'cos(a, b)', '2·cos(a, b)'], 1, 'This one-liner proves the ranking equivalence.'],
  ['m', 'Most embedding APIs return…', ['Vectors of length 100', 'Integer vectors', 'Unit-length vectors', 'Sparse one-hot vectors'], 2, 'So dot product and cosine rank identically.'],
  ['o', `import math
def cos(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))
q, A, B = [1, 2, 2], [2, 1, 2], [3, 0, 0]
print(round(cos(q, A), 2), round(cos(q, B), 2))`, ['8 3', '0.33 0.89', '0.89 0.33', '0.89 0.5'], 2, 'The lesson’s worked example: A wins.'],
  ['o', 'print(sum(x * y for x, y in zip([1, 2, 3], [4, 5, 6])))', ['21', '32', '15', '[4, 10, 18]'], 1, '4 + 10 + 18 = 32.'],
  ['o', `import math
v = [3, 4]
n = math.sqrt(sum(x * x for x in v))
print(n, [x / n for x in v])`, ['5.0 [0.6, 0.8]', '5 [0.6, 0.8]', '7.0 [0.43, 0.57]', '5.0 [3, 4]'], 0, 'Normalise by dividing by the norm.'],
  ['o', `import math
a, b = [0.6, 0.8], [1.0, 0.0]
dot = sum(x * y for x, y in zip(a, b))
l2sq = sum((x - y) ** 2 for x, y in zip(a, b))
print(round(dot, 2), round(l2sq, 2), round(2 - 2 * dot, 2))`, ['0.6 0.8 1.2', '0.6 0.4 0.8', '0.8 0.6 0.6', '0.6 0.8 0.8'], 3, 'For unit vectors, ‖a − b‖² = 2 − 2·cos.'],
  ['o', `q = [1, 0]
short_match = [0.9, 0.1]
long_offtopic = [5, 5]
dot = lambda a, b: sum(x * y for x, y in zip(a, b))
print(dot(q, short_match) < dot(q, long_offtopic))`, ['0.9', 'False', 'True', '5'], 2, 'Un-normalised dot product: the long vector wins.'],
  ['o', 'print(1_000_000 * 1536, round(1_000_000 * 1536 * 4 / 1e9, 1))', ['1536000000 6.2', '1536000000 6.1', '153600000 0.6', '1536000000 61.4'], 1, '1.5 billion multiply-adds and ~6.1 GB of float32 per query.'],
  ['o', `scores = {"a": 0.12, "b": 0.45, "c": 0.08}
print(sorted(scores, key=scores.get))`, ['[\'c\', \'a\', \'b\']', '[\'b\', \'a\', \'c\']', '[\'a\', \'b\', \'c\']', '[\'c\', \'b\', \'a\']'], 0, 'If these are distances, ascending order puts the best (c) first.'],
  ['o', `distance = {"a": 0.12, "b": 0.45}
similarity = {k: round(1 - v, 2) for k, v in distance.items()}
print(similarity)`, ['{\'a\': 1.12, \'b\': 1.45}', '{\'a\': 0.12, \'b\': 0.45}', '{\'a\': -0.88, \'b\': -0.55}', '{\'a\': 0.88, \'b\': 0.55}'], 3, 'Cosine distance = 1 − similarity.'],
  ['o', `import math
def cos(a, b):
    return sum(x * y for x, y in zip(a, b)) / (math.hypot(*a) * math.hypot(*b))
print(round(cos([1, 1], [-1, -1]), 2), round(cos([1, 0], [0, 1]), 2))`, ['-1.0 1.0', '1.0 0.0', '-1.0 0.0', '0.0 -1.0'], 2, 'Opposite vectors score −1; perpendicular score 0.'],
  ['o', `pairs = [(0.91, True), (0.84, False), (0.80, True), (0.72, False)]
for t in (0.75, 0.85):
    kept = [ok for s, ok in pairs if s >= t]
    print(t, len(kept), sum(kept))`, [`0.75 2 2
0.85 1 1`, `0.75 3 2
0.85 1 1`, `0.75 3 3
0.85 2 1`, `0.75 4 2
0.85 1 1`], 1, 'Calibrate the threshold: see how many relevant pairs each cut keeps.'],
  ['o', `rec = {"id": 1, "embed_model": "emb-v1"}
query_model = "emb-v2"
print("compare" if rec["embed_model"] == query_model else "re-embed")`, ['None', 'compare', 'emb-v1', 're-embed'], 3, 'Never compare vectors from different models.'],
  ['o', `import math
a = [2, 0]
b = [10, 0]
cos = sum(x * y for x, y in zip(a, b)) / (math.hypot(*a) * math.hypot(*b))
print(cos, math.dist(a, b))`, ['1.0 8.0', '1.0 0.0', '0.2 8.0', '20.0 8.0'], 0, 'Same direction (cosine 1) but far apart in L2 when not normalised.'],
  ['t', 'Explain cosine similarity and why it is the default for text embeddings.', 'Cosine = (a · b) / (|a| × |b|): the cosine of the angle between vectors, from 1 (same direction) to −1 (opposite). For text embeddings direction carries meaning and length mostly does not, so ignoring length gives a fair comparison.'],
  ['t', 'How are dot product, cosine and Euclidean distance related?', 'Dot product = cosine × both lengths. For unit-length vectors dot product equals cosine, and ‖a − b‖² = 2 − 2·cos, so all three give the same ranking. For unnormalised vectors they differ and length can dominate the dot product.'],
  ['t', 'Why must similarity thresholds be calibrated rather than copied?', 'Score ranges depend on the model and data: some models put nearly everything between 0.7 and 0.9. Rank by score, and set any cut-off using your own labelled relevant and irrelevant pairs for that model and dataset.'],
  ['t', 'Work through the cosine example q = [1,2,2], A = [2,1,2], B = [3,0,0].', 'Each vector has length 3. q · A = 2 + 2 + 4 = 8, so cos = 8 / 9 ≈ 0.89. q · B = 3, so cos = 3 / 9 ≈ 0.33. A is the better match.'],
  ['t', 'Why is brute-force search too slow at scale?', 'Each query compares against every vector: O(N × d). At 1M docs × 1,536 dims that is ~1.5 billion multiply-adds and ~6 GB of float32 read per query, about 0.1–0.3 s on a CPU: fine once, far too slow for thousands of queries a second.'],
  ['t', 'List four ways similarity search goes quietly wrong.', 'Documents and queries embedded with different models (scores become noise); missing query/passage prefixes; the wrong metric, such as L2 on unnormalised vectors for a cosine-trained model; and reading a distance as a similarity, e.g. sorting pgvector’s <=> descending.'],
  ['t', 'When is vector similarity the wrong tool?', 'When the condition is exact or numeric: "orders over ₹500" or "order #88213" belong in SQL or keyword match. Embeddings also blur negation ("vegan" vs "non-vegan" score high). Use similarity for meaning and filters for facts.'],
  ['t', 'What does the "long vector that wins everything" case teach?', 'With unnormalised vectors and dot product, a long off-topic document with a large norm can outrank a short perfect match, making results look random. Use the metric the model documents, or normalise and use cosine.'],
  ['t', 'Answer the interview question "cosine, dot product or Euclidean?"', 'For normalised vectors all three rank the same (‖a − b‖² = 2 − 2·cos), so use what the model documents and what the database computes fastest, usually dot product on unit vectors. Mention that scores are model-specific, so calibrate thresholds, and brute force is O(N × d).'],
  ['t', 'Why store the embedding model name with each vector?', 'Vectors from different models live in different spaces, so comparing them gives meaningless scores. Recording the model and version lets you detect mixed or half-migrated corpora and re-embed only what needs it.'],
  ['c', 'Cosine similarity', 'Write `cosine(a, b)` returning the cosine similarity of two equal-length lists of numbers. Return 0.0 if either vector has zero length.', `def cosine(a, b):
    return sum(x * y for x, y in zip(a, b))`, `assert abs(cosine([1, 2, 2], [2, 1, 2]) - 8 / 9) < 1e-12
assert abs(cosine([1, 0], [0, 1])) < 1e-12
assert abs(cosine([1, 1], [-2, -2]) + 1) < 1e-12
assert cosine([0, 0], [1, 2]) == 0.0
assert abs(cosine([2, 0], [10, 0]) - 1) < 1e-12`, `import math

def cosine(a, b):
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return sum(x * y for x, y in zip(a, b)) / (na * nb)`],
  ['c', 'Brute-force top-k', 'Write `top_k(query, docs, k)` where `docs` maps an id to a vector. Return the ids of the k docs with the highest cosine similarity to `query`, best first; break ties by id ascending.', `def top_k(query, docs, k):
    return list(docs)[:k]`, `docs = {"A": [2, 1, 2], "B": [3, 0, 0], "C": [0, 1, 1], "D": [1, 2, 2]}
assert top_k([1, 2, 2], docs, 2) == ["D", "C"]
assert top_k([1, 0, 0], docs, 1) == ["B"]
assert top_k([1, 2, 2], {"x": [1, 0, 0], "w": [1, 0, 0]}, 2) == ["w", "x"]`, `import math

def top_k(query, docs, k):
    def cos(a, b):
        return sum(x * y for x, y in zip(a, b)) / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))
    ranked = sorted(docs, key=lambda i: (-cos(query, docs[i]), i))
    return ranked[:k]`],
  ['c', 'Calibrate a threshold', 'Write `best_threshold(pairs, candidates)` where `pairs` is a list of `(score, is_relevant)`. For each candidate threshold t, treat score >= t as predicted relevant and compute F1. Return the candidate with the highest F1 (the lowest such t on ties; F1 is 0 when there are no true positives).', `def best_threshold(pairs, candidates):
    return candidates[0]`, `pairs = [(0.91, True), (0.84, False), (0.80, True), (0.72, False), (0.65, True)]
assert best_threshold(pairs, [0.6, 0.75, 0.85, 0.95]) == 0.6
assert best_threshold([(0.9, True), (0.5, False)], [0.4, 0.6, 0.95]) == 0.6
assert best_threshold([(0.9, False)], [0.5, 0.95]) == 0.5`, `def best_threshold(pairs, candidates):
    def f1(t):
        tp = sum(1 for s, r in pairs if s >= t and r)
        fp = sum(1 for s, r in pairs if s >= t and not r)
        fn = sum(1 for s, r in pairs if s < t and r)
        if tp == 0:
            return 0.0
        p, rc = tp / (tp + fp), tp / (tp + fn)
        return 2 * p * rc / (p + rc)
    best = None
    for t in sorted(candidates):
        if best is None or f1(t) > f1(best):
            best = t
    return best`],
],
'vector-db': [
  ['m', 'Under roughly how many vectors is brute force in memory often enough?', ['~50M', '~50k', '~5 billion', 'Never'], 1, 'Small collections scan in milliseconds with perfect recall.'],
  ['m', 'What recall does exact brute-force search give?', ['~50%', '~95%', '100%', 'It depends on ef_search'], 2, 'It checks everything.'],
  ['m', 'About how much memory do 10M float32 vectors of 1,536 dims need?', ['~1 GB', '~6 GB', '~610 GB', '~61 GB'], 3, '10M × 1,536 × 4 bytes.'],
  ['m', 'A vector database record typically holds…', ['id, vector, original text and metadata', 'Only the vector', 'Only the text', 'The model weights'], 0, 'Plus an ANN index to find neighbours fast.'],
  ['m', 'Beyond nearest-neighbour search, a vector DB handles…', ['Model training', 'Persistence, updates, deletes, filtering, replication and access control', 'Tokenization', 'Prompt writing'], 1, 'An array in memory is not a database.'],
  ['m', 'When is pgvector a good default?', ['You never use SQL', 'You need billions of vectors on one laptop', 'You already run Postgres and have under ~10M vectors', 'You need no persistence'], 2, 'Avoid a new system until scale demands it.'],
  ['m', 'Which option is fully managed?', ['A NumPy array', 'FAISS', 'Chroma running locally', 'Pinecone'], 3, 'Qdrant, Weaviate and Milvus are open-source engines; Pinecone is managed.'],
  ['m', 'Which are popular for local and prototype work?', ['Chroma and FAISS', 'Pinecone and Elasticsearch only', 'Oracle and DB2', 'Redis Streams'], 0, 'Lightweight and easy to start.'],
  ['m', 'Typical ANN recall compared with brute force is…', ['100%', '~95–99%', '~50%', '~10%'], 1, 'Fast means approximate; measure it.'],
  ['m', 'A deleted policy keeps being quoted by the bot. The fix is…', ['Re-embed the queries', 'Raise top-k', 'Delete or upsert its chunks by doc_id', 'Lower the temperature'], 2, 'Indexing is a pipeline, not a one-time import.'],
  ['m', 'Why store a stable doc_id on every chunk?', ['To shrink vectors', 'To speed up cosine', 'To delete or replace all chunks of a document at once', 'It is required by HTTP'], 2, 'Random IDs make re-indexing duplicate content.'],
  ['m', 'Embedding 10M chunks × ~300 tokens at $0.02/M tokens costs about…', ['$6,000', '$60', '$0.60', '$600,000'], 1, '3B tokens × $0.02/M = $60.'],
  ['m', 'Switching to a 768-dim model changes vector memory by…', ['Halving it', 'Doubling it', 'Nothing', 'Quartering it'], 0, '768 is half of 1,536.'],
  ['m', 'int8 quantisation of float32 vectors cuts memory by about…', ['100×', '2×', '32×', '4×'], 3, '4 bytes → 1 byte.'],
  ['m', 'Binary vectors with rescoring can cut memory by about…', ['4×', '2×', '32×', '1,000×'], 2, '32 bits → 1 bit per dimension.'],
  ['m', 'What is a "tombstone" problem?', ['Vectors that never get indexed', 'Deleted vectors are marked, not removed, and degrade latency and recall after heavy churn', 'An expired cache', 'A model that returns empty vectors'], 1, 'Rebuild or vacuum after heavy churn.'],
  ['m', 'Why store a content_hash on each chunk?', ['Re-embed only chunks whose content changed', 'To encrypt the text', 'To compute cosine faster', 'To pick the metric'], 0, 'Saves time and money on re-indexing.'],
  ['m', 'Source DB and vector DB disagree after one update failed. This is…', ['Over-filtering', 'A tombstone', 'Mixed models', 'Drift between stores'], 3, 'Updated in separate steps, one failed.'],
  ['m', 'A corpus of a few hundred pages may be better served by…', ['Binary quantisation', 'A 10-node vector cluster', 'A long-context model with prompt caching', 'A bigger HNSW M'], 2, 'Every new database is one more thing to run.'],
  ['m', 'In a storage-design interview, what do interviewers most want?', ['A list of product names', 'The sizing arithmetic and the update path', 'The vendor’s pricing page', 'The embedding model’s paper'], 1, 'Numbers and upserts, then a reasoned choice.'],
  ['o', 'print(round(10_000_000 * 1536 * 4 / 1e9, 1))', ['6.1', '61.4', '614.4', '61'], 1, '~61 GB of float32 vectors.'],
  ['o', 'print(10_000_000 * 300 / 1e6 * 0.02)', ['6.0', '60', '60.0', '600.0'], 2, '3B tokens = 3,000 M tokens × $0.02 = $60.'],
  ['o', `gb = 61.44
print(gb / 2, gb / 4, gb / 32)`, ['30.72 15.36 2', '30.7 15.4 1.9', '122.88 245.76 1966.08', '30.72 15.36 1.92'], 3, '768 dims halves; int8 quarters; binary cuts 32×.'],
  ['o', 'print(round(10_000_000 * 32 * 4 / 1e9, 2))', ['1.28', '12.8', '0.13', '1.3'], 0, 'HNSW bottom-layer links: ~1.3 GB.'],
  ['o', `store = {}
def upsert(doc_id, chunks):
    for k in [k for k in store if k[0] == doc_id]:
        del store[k]
    for i, c in enumerate(chunks):
        store[(doc_id, i)] = c
upsert("policy", ["a", "b", "c"])
upsert("policy", ["new"])
print(len(store), store)`, ['3 {(\'policy\', 0): \'new\', (\'policy\', 1): \'b\', (\'policy\', 2): \'c\'}', '1 {(\'policy\', 0): \'new\'}', '4 {(\'policy\', 0): \'a\'}', '1 {(\'policy\', 1): \'new\'}'], 1, 'Upsert by doc_id removes stale chunks.'],
  ['o', `import hashlib
old = {"c1": hashlib.sha1(b"refund 30 days").hexdigest(), "c2": hashlib.sha1(b"shipping").hexdigest()}
new = {"c1": hashlib.sha1(b"refund 14 days").hexdigest(), "c2": hashlib.sha1(b"shipping").hexdigest()}
print([k for k in new if new[k] != old.get(k)])`, ['[\'c1\', \'c2\']', '[\'c2\']', '[\'c1\']', '[]'], 2, 'Only changed chunks are re-embedded.'],
  ['o', `records = [{"id": i, "embed_model": m} for i, m in enumerate(["v1", "v2", "v1", "v2", "v2"])]
from collections import Counter
print(Counter(r["embed_model"] for r in records))`, ['Counter({\'v2\': 2, \'v1\': 3})', 'Counter({\'v1\': 2, \'v2\': 3})', '{\'v1\': 2, \'v2\': 3}', 'Counter({\'v2\': 3, \'v1\': 2})'], 3, 'A half-migrated corpus; Counter shows most common first.'],
  ['o', `n = 20_000
print(n < 50_000 and "in memory" or "vector db")`, ['in memory', 'vector db', 'True', '20000'], 0, 'Under ~50k vectors brute force is enough.'],
  ['o', `ids = set()
import uuid
for _ in range(2):
    for chunk in ["a", "b"]:
        ids.add(str(uuid.uuid5(uuid.NAMESPACE_URL, "doc1/" + chunk)))
print(len(ids))`, ['4', '2', '1', '0'], 1, 'Deterministic IDs: re-indexing replaces instead of duplicating.'],
  ['o', `live = {1, 2, 3, 4, 5}
tombstones = {2, 4}
print(len(live - tombstones), round(len(tombstones) / len(live), 1))`, ['3 0.6', '5 0.4', '3 0.4', '2 0.4'], 2, '40% of the index is dead weight until a vacuum.'],
  ['o', `def plan(n_vectors, has_postgres):
    if n_vectors < 50_000:
        return "in-memory"
    if has_postgres and n_vectors < 10_000_000:
        return "pgvector"
    return "dedicated"
print(plan(5_000_000, True), plan(50_000_000, True), plan(1000, False))`, ['pgvector dedicated in-memory', 'dedicated dedicated in-memory', 'pgvector pgvector in-memory', 'pgvector dedicated pgvector'], 0, 'The lesson’s default choice rules.'],
  ['o', `text_bytes = 10_000_000 * 1024
print(round(text_bytes / 1e9, 1), "GB")`, ['102.4 GB', '10 GB', '1.0 GB', '10.2 GB'], 3, '~1 KB per chunk × 10M ≈ 10 GB of text and metadata.'],
  ['t', 'When is brute-force search enough, and when does it break?', 'Under ~50k vectors, an in-memory array scanned per query takes milliseconds with perfect recall. At 10M vectors it is ~60 GB and seconds per query, and you also need updates, deletes, filters and persistence, which an array does not provide.'],
  ['t', 'What does a vector database provide beyond an array of vectors?', 'Records of id + vector + text + metadata, an ANN index for fast nearest-neighbour search, persistence, updates and deletes, metadata filtering, replication and access control. Its main query is "the k nearest vectors, optionally filtered".'],
  ['t', 'How would you choose between pgvector, a dedicated engine and a managed service?', 'Use pgvector if you already run Postgres and have under ~10M vectors. Move to a dedicated engine (Qdrant, Weaviate, Milvus) or a managed one (Pinecone) when scale, latency or features demand it. Chroma and FAISS suit local prototypes.'],
  ['t', 'Size storage for 10M chunks of 1,536-dim embeddings.', 'Vectors: 10M × 1,536 × 4 bytes ≈ 61 GB. HNSW links (M = 16): ~1.3 GB. Text and metadata: ~1 KB per chunk ≈ 10 GB, usually on disk. Embedding: 3B tokens ≈ $60. Shrink with 768 dims (½), int8 (¼) or binary with rescoring (~1/32).'],
  ['t', 'Explain the deleted-policy case and the fix.', 'Legal removed an old refund policy from the wiki, but its chunks stayed in the vector DB, so the bot kept quoting it. Indexing must be a pipeline: store a stable doc_id on every chunk and upsert or delete all chunks of a document together.'],
  ['t', 'List the production failure modes of vector stores.', 'No stable IDs, so re-indexing duplicates content; half-migrated embedding models with incomparable scores; drift between the source DB and the vector DB after a failed step; and tombstones from deletes that degrade latency and recall until a rebuild or vacuum.'],
  ['t', 'Which fields would you store on every chunk record and why?', 'id, doc_id and chunk_no (to replace or delete a document’s chunks), the vector, the text, metadata for filters, embed_model (to avoid mixing spaces) and content_hash (to re-embed only changed chunks).'],
  ['t', 'When don’t you need a vector database at all?', 'Under ~50k vectors use an in-memory array or FAISS. If you run Postgres, pgvector avoids a new system. Structured questions belong in SQL. A corpus of a few hundred pages may fit a long-context model with prompt caching.'],
  ['t', 'Why must you measure ANN recall rather than assume it?', 'ANN indexes skip most vectors, so the true nearest neighbour is sometimes missed: 95–99% recall when tuned, sometimes far less on defaults. Compare the index against brute force on a sample of queries to know the real number.'],
  ['t', 'Answer "design storage for 10M chunks" in an interview.', 'Define the record (id, doc_id, chunk_no, vector, text, metadata, embed_model, content_hash); size it (61 GB vectors, so quantise or shard); pick an index (HNSW, measured for recall); design the pipeline (upsert/delete by doc_id, re-embed on hash change); cover operations; then choose pgvector or a dedicated engine.'],
  ['c', 'Vector memory calculator', 'Write `vector_gb(n, dims, bytes_per_dim=4)` returning the memory in GB (1e9 bytes) needed for `n` vectors, rounded to 2 decimals.', `def vector_gb(n, dims, bytes_per_dim=4):
    return 0.0`, `assert vector_gb(10_000_000, 1536) == 61.44
assert vector_gb(10_000_000, 768) == 30.72
assert vector_gb(10_000_000, 1536, bytes_per_dim=1) == 15.36
assert vector_gb(0, 1536) == 0.0`, `def vector_gb(n, dims, bytes_per_dim=4):
    return round(n * dims * bytes_per_dim / 1e9, 2)`],
  ['c', 'Upsert by document', 'Write a class `Store` with `upsert(doc_id, chunks)` replacing all chunks of `doc_id` with the new list, `delete(doc_id)` removing them, and `count()` returning the total number of chunks.', `class Store:
    def __init__(self):
        self.rows = []
    def upsert(self, doc_id, chunks):
        self.rows += [(doc_id, c) for c in chunks]
    def delete(self, doc_id):
        pass
    def count(self):
        return len(self.rows)`, `s = Store()
s.upsert("a", ["1", "2", "3"])
s.upsert("b", ["x"])
s.upsert("a", ["new"])
assert s.count() == 2
s.delete("b")
assert s.count() == 1
s.delete("missing")
assert s.count() == 1`, `class Store:
    def __init__(self):
        self.docs = {}

    def upsert(self, doc_id, chunks):
        self.docs[doc_id] = list(chunks)

    def delete(self, doc_id):
        self.docs.pop(doc_id, None)

    def count(self):
        return sum(len(c) for c in self.docs.values())`],
  ['c', 'Chunks to re-embed', 'Write `to_reembed(records, texts, model)` where `records` maps chunk id to a dict with `hash` and `embed_model`, and `texts` maps chunk id to current text. Return the sorted ids that need embedding: new ids, ids whose sha256 hex of the text differs from the stored hash, or ids stored with a different model.', `def to_reembed(records, texts, model):
    return sorted(texts)`, `import hashlib
h = lambda s: hashlib.sha256(s.encode()).hexdigest()
rec = {"c1": {"hash": h("a"), "embed_model": "v2"}, "c2": {"hash": h("b"), "embed_model": "v1"}, "c3": {"hash": h("c"), "embed_model": "v2"}}
txt = {"c1": "a", "c2": "b", "c3": "C", "c4": "d"}
assert to_reembed(rec, txt, "v2") == ["c2", "c3", "c4"]
assert to_reembed(rec, {"c1": "a"}, "v2") == []`, `import hashlib

def to_reembed(records, texts, model):
    out = []
    for cid, text in texts.items():
        r = records.get(cid)
        if r is None or r["embed_model"] != model or r["hash"] != hashlib.sha256(text.encode()).hexdigest():
            out.append(cid)
    return sorted(out)`],
],
'ann-indexes': [
  ['m', 'What does ANN trade away for speed?', ['The ability to filter', 'All accuracy', 'Persistence', 'A little recall'], 3, 'Give up a bit of recall for 100× or more speed.'],
  ['m', 'How does HNSW search proceed?', ['Start at a sparse top layer, hop greedily toward the query, drop a layer when it cannot improve', 'Scan every vector in order', 'Hash the query into a bucket', 'Sort all vectors by norm'], 0, 'Like flying, then driving, then walking.'],
  ['m', 'Why is HNSW memory-hungry?', ['It stores every query', 'It keeps full vectors plus the graph in RAM', 'It duplicates text', 'It uses float64'], 1, 'The graph links add to the full vectors.'],
  ['m', 'How does IVF narrow the search?', ['Compress vectors to codes', 'Build a layered graph', 'Cluster vectors with k-means and search only the nearest clusters', 'Filter by metadata'], 2, 'Compare to centroids, then probe a few lists.'],
  ['m', 'In IVF, raising nprobe…', ['Changes the metric', 'Searches fewer clusters', 'Reduces memory', 'Searches more clusters: higher recall, slower'], 3, 'Neighbours across a cluster border are found with more probes.'],
  ['m', 'Why can low nprobe miss the true neighbour?', ['It may sit just across a cluster border', 'IVF does not store vectors', 'Clusters are random', 'nprobe changes the embedding'], 0, 'Only the closest few clusters are searched.'],
  ['m', 'What does Product Quantization do?', ['Builds a graph', 'Splits vectors into chunks and replaces each with a 1-byte code', 'Normalises vectors', 'Removes metadata'], 1, '6 KB per vector → ~96 bytes.'],
  ['m', 'Main benefit of PQ?', ['No training step', 'Perfect recall', 'Huge memory savings', 'Faster ingestion of text'], 2, 'It compresses vectors to small codes.'],
  ['m', 'How do you recover precision after PQ?', ['Drop metadata', 'Lower nprobe', 'Increase quantisation', 'Re-score the top results with full vectors'], 3, 'Codes for candidate generation, full vectors for the final order.'],
  ['m', 'Raising HNSW ef_search does what?', ['Higher recall, slower queries', 'Lower recall, faster', 'Less memory', 'Faster index build'], 0, 'More candidates explored.'],
  ['m', 'HNSW parameter M controls…', ['Links per node: memory and recall', 'The query batch size', 'The number of clusters', 'The PQ code size'], 0, 'More links: more memory, better recall.'],
  ['m', 'ef_construction controls…', ['The number of replicas', 'Query-time recall only', 'The embedding dimension', 'Build quality of the graph'], 3, 'Higher builds a better graph, more slowly.'],
  ['m', 'How should you pick ef_search?', ['Use the default without measuring', 'Use the maximum always', 'Sweep it against flat-search ground truth and take the lowest value meeting your recall target and p95', 'Set it equal to M'], 2, 'Pick the knee of the recall–latency curve.'],
  ['m', 'An untuned index might silently sit at about…', ['100% recall', '85% recall', '0% recall', '50% recall'], 1, 'Measure recall@k against brute force.'],
  ['m', 'In the 10M-vector case with a tight RAM budget, which index won?', ['IVF-PQ with re-scoring', 'Flat search', 'HNSW with M = 64', 'No index'], 0, '~1 GB of codes in RAM, full vectors on SSD, 97% recall.'],
  ['m', 'A filter matches 0.5% of vectors and HNSW returns 2 of 10 results. Why?', ['The metric is L2', 'The embeddings are wrong', 'ef_search is too high', 'The graph walk runs out of matching neighbours'], 3, 'Restrictive filters starve the walk.'],
  ['m', 'Why does IVF recall decay over time on changing data?', ['nprobe increases', 'Vectors shrink', 'Centroids trained on old data fit new data badly', 'The graph gets more links'], 2, 'Retrain clusters periodically.'],
  ['m', 'When is exact search the better choice?', ['At 1 billion vectors', 'Below ~100k vectors, or when every match matters', 'When memory is unlimited only', 'Never'], 1, 'De-duplication, legal discovery, eval ground truth.'],
  ['m', 'Why keep a flat index around even when using ANN?', ['To measure the ANN index’s recall', 'To serve all traffic', 'To store metadata', 'It is required by HNSW'], 0, 'Flat search gives ground truth.'],
  ['m', 'Flat search at 2.4 s per query and 200 QPS needs roughly…', ['4,800 cores', '48 cores', '4 cores', '480 cores'], 3, '200 × 2.4 = 480 core-seconds per second.'],
  ['o', 'print(200 * 2.4)', ['0.012', '480', '83.3', '480.0'], 3, '200 QPS × 2.4 s = 480 cores busy.'],
  ['o', 'print(1536 * 4, 1536 * 4 // 96)', ['6144 64', '6144 16', '1536 16', '6144 96'], 0, '6 KB per vector, ~64× smaller as 96-byte codes.'],
  ['o', `true = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10}
got = {1, 2, 3, 4, 5, 6, 7, 8, 11, 12}
print(len(true & got) / len(true))`, ['0.2', '0.8', '0.6', '8'], 1, 'recall@10 = 8 / 10.'],
  ['o', `results = [(16, 0.91, 2.1), (64, 0.96, 3.0), (128, 0.98, 4.1), (256, 0.985, 7.9)]
ok = [ef for ef, r, ms in results if r >= 0.98 and ms <= 5]
print(min(ok))`, ['64', '256', '128', '16'], 2, 'The lowest ef_search meeting both targets.'],
  ['o', `centroids = {"A": 0.1, "B": 0.5, "C": 0.9}
q = 0.45
nearest = sorted(centroids, key=lambda c: abs(centroids[c] - q))
print(nearest[:1], nearest[:2])`, ['[\'C\'] [\'C\', \'B\']', '[\'A\'] [\'A\', \'B\']', '[\'B\'] [\'B\', \'C\']', '[\'B\'] [\'B\', \'A\']'], 3, 'nprobe = 1 searches B; nprobe = 2 adds A.'],
  ['o', `vec = [0.1, 0.9, 0.4, 0.6]
codebook = [0.0, 0.5, 1.0]
codes = [min(range(len(codebook)), key=lambda i: abs(codebook[i] - x)) for x in vec]
print(codes, [codebook[c] for c in codes])`, ['[0, 2, 1, 1] [0.0, 1.0, 0.5, 0.5]', '[0, 1, 1, 1] [0.0, 0.5, 0.5, 0.5]', '[0, 2, 0, 1] [0.0, 1.0, 0.0, 0.5]', '[1, 2, 1, 1] [0.5, 1.0, 0.5, 0.5]'], 0, 'Quantise each value to its nearest codebook entry.'],
  ['o', `matching = 0.005
n = 10_000_000
print(int(n * matching))`, ['5000', '50000', '500000', '50'], 1, 'A 0.5% filter leaves 50,000 candidates: exact search over them is cheap.'],
  ['o', 'print(round(10_000_000 * 96 / 1e9, 2), "GB of codes")', ['0.1 GB of codes', '9.6 GB of codes', '0.96 GB of codes', '96 GB of codes'], 2, '~1 GB of PQ codes for 10M vectors.'],
  ['o', `import random
random.seed(0)
layers = [0] * 8
for _ in range(10000):
    lvl = 0
    while random.random() < 0.5 and lvl < 7:
        lvl += 1
    layers[lvl] += 1
print(layers[0] > layers[1] > layers[2])`, ['[0]', 'False', '10000', 'True'], 3, 'Fewer nodes on each higher layer: sparse highways on top.'],
  ['o', `graph = {"a": ["b", "c"], "b": ["d"], "c": ["d"], "d": []}
pos = {"a": 0, "b": 4, "c": 6, "d": 9}
q, cur = 10, "a"
while True:
    best = min(graph[cur] + [cur], key=lambda n: abs(pos[n] - q))
    if best == cur:
        break
    cur = best
print(cur)`, ['d', 'c', 'a', 'b'], 0, 'Greedy hops: a → c → d, then no neighbour is closer.'],
  ['o', `options = {"HNSW": (4, 0.98, 75), "IVF": (9, 0.95, 62), "IVF-PQ": (6, 0.97, 1)}
ram = 64
print([k for k, (ms, r, gb) in options.items() if gb <= ram and r >= 0.96])`, ['[\'IVF\', \'IVF-PQ\']', '[\'HNSW\', \'IVF-PQ\']', '[\'IVF-PQ\']', '[]'], 2, 'HNSW exceeds RAM; IVF misses recall.'],
  ['o', `def recall_at_k(truth, got, k):
    return len(set(truth[:k]) & set(got[:k])) / k
print(recall_at_k([1, 2, 3, 4], [2, 1, 9, 3], 2), recall_at_k([1, 2, 3, 4], [2, 1, 9, 3], 4))`, ['0.5 0.75', '1.0 0.75', '1.0 1.0', '0.5 1.0'], 1, 'Top-2 sets match; top-4 misses one.'],
  ['t', 'Explain why ANN indexes are used instead of exact search at scale.', 'Exact k-NN compares the query with every vector: perfect results but ~2 seconds and heavy memory bandwidth at 10M vectors. ANN indexes examine a small fraction, giving 100× or more speed for a small loss in recall (typically 95–99%).'],
  ['t', 'Describe how HNSW works.', 'It links each vector to a few near neighbours in several layers: sparse long-range layers on top, dense local layers below. Search enters at the top, greedily moves to closer neighbours, and drops a layer when it cannot improve, ending in the dense bottom layer.'],
  ['t', 'Describe IVF and its recall trade-off.', 'IVF clusters vectors with k-means into lists (e.g. 4,096). A query is compared with centroids and only the nearest nprobe lists are searched. It uses less memory than HNSW; low nprobe can miss neighbours just across a border, so raising nprobe raises recall and latency.'],
  ['t', 'What does Product Quantization save and cost?', 'PQ splits each vector into chunks and replaces each with a 1-byte codebook code, shrinking 6 KB to ~96 bytes, so billions of vectors fit on modest hardware. Distances become approximate, costing some accuracy; re-score the top results with full vectors to recover it.'],
  ['t', 'How do you tune an ANN index for recall and latency?', 'Build ground truth with flat search on ~1,000 real queries, sweep ef_search (HNSW) or nprobe (IVF), plot recall@k against latency, and pick the lowest setting that meets your recall target within the p95 budget: the knee of the curve.'],
  ['t', 'Compare the three options in the 10M-vector, 200 QPS case.', 'Flat would need ~480 cores. HNSW (M = 32, ef 128): ~4 ms, 98% recall, ~75 GB RAM. IVF (4,096 lists, nprobe 16): ~9 ms, 95%. IVF-PQ with re-scoring: ~6 ms, 97%, ~1 GB of codes in RAM. HNSW if a 128 GB machine fits the budget, else IVF-PQ.'],
  ['t', 'Why do restrictive filters break HNSW, and what are the fixes?', 'If only 0.5% of vectors match, the graph walk keeps landing on non-matching neighbours and returns too few results. Use filter-aware search, a partition per tenant, or exact search over the small matching subset.'],
  ['t', 'List other ways ANN indexes surprise you in production.', 'IVF centroids go stale as data shifts, so recall decays; deletes leave tombstones in the graph; building HNSW over 10M vectors can take hours and extra RAM; and untuned defaults can sit at 85% recall with nobody measuring.'],
  ['t', 'When is exact search the better choice?', 'Below ~100k vectors flat search takes milliseconds with perfect recall and nothing to tune. Also when every match matters (de-duplication, legal discovery, eval ground truth) and for offline GPU batch jobs that can brute-force millions per second.'],
  ['t', 'Explain the HNSW parameters M, ef_construction and ef_search.', 'M sets links per node, trading memory for recall. ef_construction sets the candidate list size while building, trading build time for graph quality. ef_search sets candidates explored per query, trading latency for recall at query time.'],
  ['c', 'Recall at k', 'Write `recall_at_k(truth, results, k)` returning the share of the true top-k ids (first k of `truth`) that appear in the first k of `results`, as a float.', `def recall_at_k(truth, results, k):
    return 1.0`, `assert recall_at_k([1, 2, 3, 4, 5], [1, 2, 3, 4, 5], 5) == 1.0
assert recall_at_k([1, 2, 3, 4], [2, 1, 9, 3], 4) == 0.75
assert recall_at_k([1, 2, 3, 4], [9, 8, 1, 2], 2) == 0.0
assert recall_at_k([1, 2], [2, 7], 2) == 0.5`, `def recall_at_k(truth, results, k):
    return len(set(truth[:k]) & set(results[:k])) / k`],
  ['c', 'Pick the knee', 'Write `pick_setting(sweep, min_recall, max_ms)` where `sweep` is a list of `(setting, recall, ms)`. Return the smallest setting that meets both `recall >= min_recall` and `ms <= max_ms`, or None if none does.', `def pick_setting(sweep, min_recall, max_ms):
    return sweep[-1][0]`, `s = [(16, 0.91, 2.1), (64, 0.96, 3.0), (128, 0.98, 4.1), (256, 0.985, 7.9)]
assert pick_setting(s, 0.98, 5) == 128
assert pick_setting(s, 0.9, 5) == 16
assert pick_setting(s, 0.99, 10) is None
assert pick_setting(list(reversed(s)), 0.95, 8) == 64`, `def pick_setting(sweep, min_recall, max_ms):
    ok = [s for s, r, ms in sweep if r >= min_recall and ms <= max_ms]
    return min(ok) if ok else None`],
  ['c', 'A tiny IVF', 'Write `ivf_search(query, centroids, lists, nprobe, k)`: `centroids` maps a list id to a number, `lists` maps a list id to a list of `(doc_id, value)`. Using 1-D distance `abs(a - b)`, pick the `nprobe` centroids nearest the query, gather their docs, and return the k nearest doc ids (ties by doc_id).', `def ivf_search(query, centroids, lists, nprobe, k):
    return []`, `cent = {"A": 0.0, "B": 5.0, "C": 10.0}
lists = {"A": [("a1", 0.5), ("a2", 2.4)], "B": [("b1", 4.0), ("b2", 6.0)], "C": [("c1", 9.0)]}
assert ivf_search(2.4, cent, lists, 1, 2) == ["a2", "a1"]
assert ivf_search(2.4, cent, lists, 2, 2) == ["a2", "b1"]
assert ivf_search(9.5, cent, lists, 3, 1) == ["c1"]`, `def ivf_search(query, centroids, lists, nprobe, k):
    probe = sorted(centroids, key=lambda c: (abs(centroids[c] - query), c))[:nprobe]
    cands = [d for c in probe for d in lists.get(c, [])]
    cands.sort(key=lambda d: (abs(d[1] - query), d[0]))
    return [d[0] for d in cands[:k]]`],
],
'hybrid-search': [
  ['m', 'What does dense search match?', ['Meaning', 'Exact terms only', 'File names', 'Metadata'], 0, 'Embeddings match meaning; sparse search matches terms.'],
  ['m', 'Which query is dense search most likely to miss?', ['"my card won’t go through"', '"how do I get my money back"', '"I can’t log in"', '"SKU 88-1203-B"'], 3, 'Exact codes need keyword matching.'],
  ['m', 'Dense search is weak on…', ['Synonyms', 'Paraphrased questions', 'IDs, codes, SKUs, names, rare jargon and exact phrases', 'Natural language'], 2, 'A code looks like any other code to an embedding.'],
  ['m', 'BM25 boosts…', ['Common words', 'Rare terms (high IDF) and dampens repeated ones', 'Long documents', 'Semantic similarity'], 1, 'A rare matching term is a strong signal.'],
  ['m', 'Where does BM25 fall short?', ['Synonyms: "card won’t go through" vs "payment declined"', 'Exact error codes', 'Rare terms', 'Speed'], 0, 'That is where dense search wins.'],
  ['m', 'What does RRF combine?', ['Document lengths', 'Raw scores', 'Embeddings', 'Ranks from each list'], 3, 'Σ 1/(k + rank) per document.'],
  ['m', 'Why is RRF the default fusion method?', ['It uses embeddings', 'It is the most accurate in every case', 'It needs no score calibration, only ranks', 'It is required by BM25'], 2, 'Ranks avoid mismatched score scales.'],
  ['m', 'Which documents rise most under RRF?', ['Those first in exactly one list', 'Those ranking well in both lists', 'The longest ones', 'The newest ones'], 1, 'Contributions add across lists.'],
  ['m', 'The usual RRF constant k is…', ['60', '1', '1,000', '0'], 0, 'It flattens the curve so one first place does not dominate.'],
  ['m', 'Why not simply add BM25 and cosine scores?', ['Cosine is always negative', 'It is too slow', 'BM25 has no scores', 'They are on different scales, so one dominates'], 3, 'BM25 can run 0–30+; cosine sits in [−1, 1].'],
  ['m', 'Hybrid search compared with either method alone is…', ['Always worse', 'Rarely worse and often much better', 'Identical', 'Only better for images'], 1, 'Typically several points of recall@10.'],
  ['m', 'What usually follows fusion for the best final order?', ['Lower temperature', 'A second BM25 pass', 'A re-ranker (cross-encoder)', 'Random shuffling'], 2, 'It reads the query and each document together.'],
  ['m', 'How many results should each list return before fusion?', ['10,000', '1', '5', '~50'], 3, 'Fusion has little to work with if a list returns only 5.'],
  ['m', 'The analyser splits "E-4012" into "e" and "4012". Result?', ['The exact match is lost', 'Recall improves', 'Nothing changes', 'Dense search fails'], 0, 'Index codes as whole tokens.'],
  ['m', 'Running an English stemmer on Hindi text…', ['Improves recall', 'Mangles terms', 'Is required', 'Has no effect'], 1, 'Use the right language analyser.'],
  ['m', 'A document updated in the vector store but not the keyword index…', ['Ranks first', 'Is deleted', 'Can appear twice, once stale', 'Is merged automatically'], 2, 'Feed both indexes from one pipeline.'],
  ['m', 'When is dense-only search fine?', ['Error-code search', 'Product code lookups', 'Legal citations by number', 'Conversational questions over prose where hybrid adds under a point of recall'], 3, 'Measure by query type.'],
  ['m', 'If every query is a code or SKU lookup, use…', ['A keyword index or plain SQL', 'A bigger embedding model', 'Dense search only', 'A cross-encoder alone'], 0, 'Much cheaper and exact.'],
  ['m', 'The strong interview answer to "RAG misses product codes" starts with…', ['Switching vector databases', 'Measuring recall@10 by query type', 'Raising top-k to 1,000', 'Fine-tuning the LLM'], 1, 'Name the measurement before the fix.'],
  ['m', 'Weighted fusion like 0.7 dense + 0.3 keyword should be…', ['Fixed at 0.5/0.5', 'Copied from a blog post', 'Tuned on labelled queries', 'Avoided entirely'], 2, 'Measure before trusting a weight.'],
  ['o', 'print(round(1/63 + 1/64, 4), round(1/61 + 1/69, 4), round(1/61, 4))', ['0.0315 0.0309 0.0328', '0.0309 0.0315 0.0164', '0.0315 0.0309 0.0164', '0.032 0.031 0.016'], 2, 'The worked RRF example: Y, X, Z.'],
  ['o', `def rrf(lists, k=60):
    s = {}
    for lst in lists:
        for rank, d in enumerate(lst, start=1):
            s[d] = s.get(d, 0) + 1 / (k + rank)
    return sorted(s, key=lambda d: -s[d])
print(rrf([["a", "b", "c"], ["c", "a", "d"]]))`, ['[\'c\', \'a\', \'b\', \'d\']', '[\'a\', \'c\', \'b\', \'d\']', '[\'a\', \'b\', \'c\', \'d\']', '[\'a\', \'c\', \'d\', \'b\']'], 1, 'a: 1/61 + 1/62; c: 1/63 + 1/61; a edges out c.'],
  ['o', `import math
N, df = 1000, 2
print(round(math.log(N / df), 2), round(math.log(N / 500), 2))`, ['6.21 0.69', '0.69 6.21', '6.2 0.7', '2.7 0.3'], 0, 'Rare terms get a much higher IDF.'],
  ['o', 'print("E-4012".lower().replace("-", " ").split(), "E-4012".lower().split())', ['[\'e4012\'] [\'e-4012\']', '[\'e-4012\'] [\'e\', \'4012\']', '[\'E\', \'4012\'] [\'E-4012\']', '[\'e\', \'4012\'] [\'e-4012\']'], 3, 'A naive analyser splits the code; whitespace split keeps it whole.'],
  ['o', `bm25 = {"x": 24.0, "y": 3.0}
cos = {"x": 0.2, "y": 0.9}
print(max(bm25, key=lambda d: bm25[d] + cos[d]))`, ['24.2', 'y', 'x', '3.9'], 2, 'Adding raw scores lets BM25’s scale dominate.'],
  ['o', `def minmax(d):
    lo, hi = min(d.values()), max(d.values())
    return {k: (v - lo) / (hi - lo) for k, v in d.items()}
b = minmax({"x": 24.0, "y": 3.0, "z": 10.0})
print(b)`, ['{\'x\': 24.0, \'y\': 3.0, \'z\': 10.0}', '{\'x\': 1.0, \'y\': 0.0, \'z\': 0.3333333333333333}', '{\'x\': 1, \'y\': 0, \'z\': 0.33}', '{\'x\': 0.0, \'y\': 1.0, \'z\': 0.6666666666666666}'], 1, 'Min–max normalisation puts scores on [0, 1].'],
  ['o', `dense = ["d1", "d2", "d3"]
sparse = ["d9", "d1"]
seen = []
for d in dense + sparse:
    if d not in seen:
        seen.append(d)
print(seen, len(set(dense) & set(sparse)))`, ['[\'d1\', \'d2\', \'d3\', \'d9\'] 1', '[\'d1\', \'d2\', \'d3\', \'d9\', \'d1\'] 1', '[\'d1\', \'d2\', \'d3\', \'d9\'] 2', '[\'d9\', \'d1\', \'d2\', \'d3\'] 1'], 0, 'Union of candidates; one doc appears in both lists.'],
  ['o', 'print(round(1 / (60 + 1), 4), round(1 / (1 + 1), 4))', ['0.0167 0.5', '0.5 0.0164', '0.0164 0.0164', '0.0164 0.5'], 3, 'With k = 60, a first place is worth little more than a 10th; with k = 1 it dominates.'],
  ['o', `slices = {"natural": (0.82, 0.84), "codes": (0.41, 0.88)}
for name, (dense, hybrid) in slices.items():
    print(name, round(hybrid - dense, 2))`, [`natural -0.02
codes -0.47`, `natural 0.84
codes 0.88`, `natural 0.02
codes 0.47`, `natural 0.02
codes 0.88`], 2, 'Hybrid earns its place on the codes slice.'],
  ['o', `def wfuse(d, s, w=0.7):
    return {k: w * d.get(k, 0) + (1 - w) * s.get(k, 0) for k in set(d) | set(s)}
r = wfuse({"a": 1.0, "b": 0.5}, {"b": 1.0, "c": 1.0})
print(sorted(r.items(), key=lambda kv: -kv[1])[0])`, ['(\'b\', 0.65)', '(\'a\', 0.7)', '(\'c\', 0.3)', '(\'b\', 0.85)'], 1, 'a: 0.7; b: 0.35 + 0.3 = 0.65; c: 0.3.'],
  ['o', `docs = {"1": "error E-4012 on checkout", "2": "checkout help", "3": "payment declined"}
q = "e-4012"
print([i for i, t in docs.items() if q in t.lower()])`, ['[\'2\']', '[\'1\', \'2\']', '[]', '[\'1\']'], 3, 'Keyword match finds the exact code.'],
  ['o', `ranks = {"X": (9, 1), "Y": (3, 4), "Z": (1, None)}
def score(r):
    return sum(1 / (60 + x) for x in r if x is not None)
print(sorted(ranks, key=lambda d: -score(ranks[d])))`, ['[\'Y\', \'X\', \'Z\']', '[\'X\', \'Y\', \'Z\']', '[\'Z\', \'X\', \'Y\']', '[\'Y\', \'Z\', \'X\']'], 0, 'Decent in both lists beats first in one.'],
  ['t', 'Why do dense and keyword search complement each other?', 'Dense search matches meaning, finding "payment issues" for "my card won’t go through" with no shared words, but is weak on codes, IDs, names and exact phrases. BM25 matches exact terms and boosts rare ones but misses synonyms. Together they cover both kinds of query.'],
  ['t', 'Explain BM25 briefly.', 'A keyword scoring function: documents score for matching query terms, rare terms (high inverse document frequency) count much more, repeated occurrences are dampened, and length is normalised. It is fast and exact, the classic search-engine algorithm.'],
  ['t', 'How does Reciprocal Rank Fusion work and why is it popular?', 'Each document scores Σ 1/(60 + rank) over the lists it appears in. Documents ranked well in either list rise, and those ranked well in both rise most. It uses only ranks, so BM25 and cosine scores never need calibrating against each other.'],
  ['t', 'Work through the RRF example with docs X, Y and Z.', 'Y is 3rd dense and 4th BM25: 1/63 + 1/64 ≈ 0.0315. X is 1st BM25 and 9th dense: 1/61 + 1/69 ≈ 0.0309. Z is 1st dense only: 1/61 ≈ 0.0164. Y edges X because it is decent in both; a re-ranker then lifts X to the top.'],
  ['t', 'Why is adding raw BM25 and cosine scores a mistake?', 'They live on different scales: BM25 scores are unbounded (0–30 or more) while cosine sits in [−1, 1], so a plain sum lets BM25 dominate. Use RRF, or normalise both (e.g. min–max) before weighting.'],
  ['t', 'List the common ways hybrid search breaks.', 'The analyser splits codes like E-4012 into pieces; raw score addition lets BM25 dominate; the wrong language stemmer mangles terms; the two indexes drift out of sync so a doc appears twice; and fusion weights are guessed instead of measured.'],
  ['t', 'When is hybrid search not worth it?', 'When users only ask conversational questions over prose and the eval shows hybrid adds under a point of recall, dense alone is simpler. When every query is a code lookup, a keyword index or SQL suffices. Very tight latency budgets may not fit two searches plus fusion.'],
  ['t', 'What are the operational costs of hybrid search?', 'Two indexes to build and keep in sync, two queries per search, fusion to tune and often a re-ranker. Many engines (Elasticsearch, OpenSearch, Weaviate, Qdrant, pgvector + full-text) now do both natively, which reduces the burden.'],
  ['t', 'Answer "our RAG misses queries with product codes" in an interview.', 'Label ~100 real queries and measure recall@10 by type. Add BM25 with an analyser that keeps codes whole, retrieve ~50 from each side, fuse with RRF and re-rank the top 50 with a cross-encoder. Report gains per slice and feed both indexes from one pipeline.'],
  ['t', 'How do you test the keyword side of a hybrid system?', 'Run your hardest code and name queries (say 20) against the keyword index alone and check that the exact matches rank first. This catches analyser problems such as codes split into pieces before they hide inside fused results.'],
  ['c', 'Reciprocal Rank Fusion', 'Write `rrf(lists, k=60)` taking a list of ranked id lists. Each id scores the sum of 1/(k + rank) over the lists it appears in (rank starts at 1). Return all ids sorted by score descending, ties by id ascending.', `def rrf(lists, k=60):
    return lists[0] if lists else []`, `assert rrf([["a", "b", "c"], ["c", "a", "d"]]) == ["a", "c", "b", "d"]
assert rrf([]) == []
assert rrf([["x"], ["y"]]) == ["x", "y"]
assert rrf([["z", "y"], ["y", "z"]], k=1) == ["y", "z"]`, `def rrf(lists, k=60):
    s = {}
    for lst in lists:
        for rank, d in enumerate(lst, start=1):
            s[d] = s.get(d, 0) + 1 / (k + rank)
    return sorted(s, key=lambda d: (-s[d], d))`],
  ['c', 'Code-preserving tokenizer', 'Write `tokenize(text)` that lowercases text and splits on whitespace and on the punctuation characters `,.;:!?()`, but keeps hyphenated codes like `E-4012` or `88-1203-B` as single tokens. Return the list of non-empty tokens.', `def tokenize(text):
    return text.lower().replace("-", " ").split()`, `assert tokenize("Error E-4012 on checkout!") == ["error", "e-4012", "on", "checkout"]
assert tokenize("SKU 88-1203-B, please.") == ["sku", "88-1203-b", "please"]
assert tokenize("  (hi)  ") == ["hi"]`, "import re\n\ndef tokenize(text):\n    return [t for t in re.split(r\"[\\s,.;:!?()]+\", text.lower()) if t]"],
  ['c', 'Min–max weighted fusion', 'Write `fuse(dense, sparse, w=0.7)` where both are dicts of id to raw score. Min–max normalise each dict to [0, 1] (if all values are equal, map them to 1.0), treat a missing id as 0, combine as `w * dense + (1 - w) * sparse`, and return ids sorted by combined score descending, ties by id.', `def fuse(dense, sparse, w=0.7):
    s = {}
    for d in (dense, sparse):
        for k, v in d.items():
            s[k] = s.get(k, 0) + v
    return sorted(s, key=lambda k: -s[k])`, `d = {"a": 0.9, "b": 0.5, "c": 0.1}
s = {"c": 30.0, "d": 3.0}
assert fuse(d, s) == ["a", "b", "c", "d"]
assert fuse(d, s, w=0.2) == ["c", "a", "b", "d"]
assert fuse({"x": 1.0}, {"x": 5.0}) == ["x"]`, `def fuse(dense, sparse, w=0.7):
    def norm(d):
        if not d:
            return {}
        lo, hi = min(d.values()), max(d.values())
        if hi == lo:
            return {k: 1.0 for k in d}
        return {k: (v - lo) / (hi - lo) for k, v in d.items()}
    nd, ns = norm(dense), norm(sparse)
    ids = set(nd) | set(ns)
    score = {i: w * nd.get(i, 0) + (1 - w) * ns.get(i, 0) for i in ids}
    return sorted(ids, key=lambda i: (-score[i], i))`],
],
'metadata-filtering': [
  ['m', 'Why can’t similarity alone tell the 2023-US leave policy from the 2026-India one?', ['Embeddings ignore text', 'Their text and vectors are almost identical', 'The years are in metadata already', 'Cosine cannot compare policies'], 1, 'Embeddings capture topic; facts belong in metadata.'],
  ['m', 'Which belongs in metadata rather than embeddings?', ['Synonyms', 'The topic of the text', 'Date, region, owner and permissions', 'The tone of the document'], 2, 'Hard facts are filtered, not embedded.'],
  ['m', 'When should metadata fields be decided?', ['Never', 'After launch', 'At query time only', 'When designing ingestion'], 3, 'Adding them later means re-indexing.'],
  ['m', 'Where does much metadata come from for free?', ['File paths, CMS fields and document headers', 'The LLM’s answers', 'User queries', 'Random sampling'], 0, 'Capture it at ingestion.'],
  ['m', 'Filters should be used for…', ['Preferences like "recent"', 'Hard constraints', 'Tone', 'Synonyms'], 1, 'Filters are exact and cheap.'],
  ['m', 'Strict filter + post-filtering top-10 often gives…', ['Duplicate results', 'Perfect results', 'Zero results', 'Faster results'], 2, 'Non-matching results are dropped after ranking.'],
  ['m', 'Pre-filtering means…', ['Removing stop words', 'Filtering after ranking', 'Filtering the query text', 'Filtering inside the ANN search so all k results match'], 3, 'Keeps k matching results.'],
  ['m', 'An LLM can turn "what changed in the 2026 leave policy?" into…', ['A query plus a filter like {year: 2026}', 'A new embedding model', 'A SQL schema', 'A tenant ID'], 0, 'Self-query style extraction.'],
  ['m', 'Where must tenant and permission filters come from?', ['The user’s question', 'The authenticated session', 'The LLM', 'Retrieved documents'], 1, 'Never let user text set security filters.'],
  ['m', 'In the missing-tenant-filter case, what went wrong?', ['Embeddings were mixed', 'Search became slower', 'Customer 42’s assistant quoted customer 17’s contract', 'The index was deleted'], 2, 'A new code path forgot the org_id filter.'],
  ['m', 'Where should tenant filters be enforced?', ['In the prompt', 'In each caller', 'In one retrieval wrapper, row-level security or a namespace per tenant', 'In the UI'], 2, 'One place, tested with cross-tenant queries.'],
  ['m', 'Besides safety, what did the tenant filter improve?', ['Embedding quality', 'Latency: ~30 ms → ~8 ms', 'Token price', 'Nothing'], 1, '6,700 candidates instead of 2M.'],
  ['m', 'An extracted filter doc_type=policy returns nothing but the answer is in an FAQ. Best fix?', ['Relax soft filters step by step and keep security filters fixed', 'Remove all filters for good', 'Raise top-k to 1,000', 'Re-embed everything'], 0, 'Extracted filters are guesses.'],
  ['m', 'Which filters are never relaxed?', ['Language filters', 'Year filters', 'Doc-type filters', 'Tenant and permission filters'], 3, 'Security filters are hard.'],
  ['m', 'How do you find over-filtering quickly?', ['Increase ef_search', 'Ask users', 'Log every zero-result search with its filters', 'Lower the threshold'], 2, 'Most show up within a day.'],
  ['m', '"IN", "India" and "in" in the region field cause…', ['Faster search', 'A filter on "IN" missing most matching chunks', 'Better recall', 'Nothing'], 1, 'Validate with enums at ingestion.'],
  ['m', 'Dates stored as strings in a non-ISO format…', ['Compare alphabetically, giving wrong results', 'Work perfectly', 'Are rejected by every DB', 'Improve ranking'], 0, 'Use proper types.'],
  ['m', 'How should "recent" be handled?', ['As a tenant filter', 'As a strict filter', 'Ignored', 'As a ranking boost, not a hard cut-off'], 3, 'Filter facts that must be true; boost nice-to-haves.'],
  ['m', 'Chunks indexed before a year field was added are…', ['Re-embedded automatically', 'Always included', 'Silently excluded by any year filter', 'Deleted'], 2, 'Missing fields fail filters.'],
  ['m', 'The phrase that shows you understand multi-tenant RAG is…', ['"The LLM decides who sees what"', '"Security filters are enforced below the LLM"', '"Users choose their tenant in the prompt"', '"Filters are optional"'], 1, 'The model can be talked into anything.'],
  ['o', `chunks = [{"id": i, "year": y, "region": r} for i, (y, r) in enumerate([(2023, "US"), (2026, "IN"), (2026, "US"), (2026, "IN")])]
print([c["id"] for c in chunks if c["year"] == 2026 and c["region"] == "IN"])`, ['[1, 2, 3]', '[1, 3]', '[0]', '[3]'], 1, 'Only chunks matching both conditions.'],
  ['o', `ranked = ["a", "b", "c", "d", "e"]
allowed = {"e", "f"}
top3_post = [d for d in ranked[:3] if d in allowed]
pre = [d for d in ranked if d in allowed][:3]
print(top3_post, pre)`, ['[] []', '[\'e\'] [\'e\']', '[] [\'e\']', '[\'e\'] []'], 2, 'Post-filtering the top 3 returns nothing; pre-filtering keeps the match.'],
  ['o', 'print(2_000_000 // 300, round(2_000_000 / 300))', ['666 667', '6667 6667', '6666 6666', '6666 6667'], 3, 'About 6,700 chunks per customer.'],
  ['o', `def search(query, session, filters):
    f = dict(filters)
    f["org_id"] = session["org_id"]
    return f
print(search("q", {"org_id": 42}, {"org_id": 17, "year": 2026}))`, ['{\'org_id\': 42, \'year\': 2026}', '{\'org_id\': 17, \'year\': 2026}', '{\'org_id\': 42}', '{\'year\': 2026}'], 0, 'The session overrides anything the question tried to set.'],
  ['o', `def relax(hard, soft, run):
    soft = dict(soft)
    while True:
        res = run({**soft, **hard})
        if res or not soft:
            return res, list(soft)
        soft.popitem()
docs = [{"org": 1, "type": "faq", "year": 2026}]
run = lambda f: [d for d in docs if all(d.get(k) == v for k, v in f.items())]
print(relax({"org": 1}, {"year": 2026, "type": "policy"}, run))`, ['([], [])', '([{\'org\': 1, \'type\': \'faq\', \'year\': 2026}], [\'year\'])', '([{\'org\': 1, \'type\': \'faq\', \'year\': 2026}], [])', '([], [\'year\', \'type\'])'], 1, 'Dropping the guessed type filter finds the FAQ; the org filter stays.'],
  ['o', `regions = ["IN", "India", "in", "IN", "US"]
canon = {"in": "IN", "india": "IN", "us": "US"}
print([canon[r.lower()] for r in regions].count("IN"), regions.count("IN"))`, ['4 4', '2 4', '4 2', '2 2'], 2, 'Normalising values finds all four Indian chunks.'],
  ['o', `dates = ["9/1/2026", "10/1/2026", "2/1/2026"]
print(sorted(dates))`, ['[\'10/1/2026\', \'9/1/2026\', \'2/1/2026\']', '[\'2/1/2026\', \'9/1/2026\', \'10/1/2026\']', '[\'9/1/2026\', \'10/1/2026\', \'2/1/2026\']', '[\'10/1/2026\', \'2/1/2026\', \'9/1/2026\']'], 3, 'Strings sort alphabetically, not by date.'],
  ['o', `chunks = [{"id": 1, "year": 2026}, {"id": 2}, {"id": 3, "year": 2025}]
print([c["id"] for c in chunks if c.get("year") == 2026], [c["id"] for c in chunks if "year" not in c])`, ['[1] [2]', '[1, 2] [2]', '[1] []', '[1, 3] [2]'], 0, 'Chunk 2 is silently excluded by the year filter.'],
  ['o', `def boosted(sim, year, now=2026, w=0.05):
    return round(sim + w * max(0, 3 - (now - year)), 3)
print(boosted(0.80, 2026), boosted(0.86, 2025), boosted(0.86, 2020))`, ['0.8 0.86 0.86', '0.95 0.96 0.86', '0.95 0.91 0.71', '0.95 0.96 0.71'], 1, 'Recency boosts the score instead of cutting older docs.'],
  ['o', `import json
extracted = json.loads('{"query": "leave policy changes", "filter": {"year": 2026, "org_id": 99}}')
SAFE = {"year", "doc_type", "language"}
print({k: v for k, v in extracted["filter"].items() if k in SAFE})`, ['{\'org_id\': 99}', '{\'year\': 2026, \'org_id\': 99}', '{\'year\': 2026}', '{}'], 2, 'Drop any security field the LLM tried to set.'],
  ['o', `zero_results = [("q1", {"type": "policy"}), ("q2", {"year": 2026}), ("q3", {"type": "policy"})]
from collections import Counter
print(Counter(k for _, f in zero_results for k in f).most_common(1))`, ['[(\'type\', 2)]', '[(\'year\', 1)]', '[(\'policy\', 2)]', '[(\'type\', 3)]'], 0, 'Zero-result logs reveal the over-filtering field.'],
  ['o', `SCHEMA = {"region": {"IN", "US"}, "doc_type": {"policy", "faq"}}
def valid(meta):
    return [k for k, allowed in SCHEMA.items() if meta.get(k) not in allowed]
print(valid({"region": "India", "doc_type": "faq"}), valid({"region": "US"}))`, ['[\'doc_type\'] [\'region\']', '[] []', '[\'region\'] []', '[\'region\'] [\'doc_type\']'], 3, 'Schema validation catches bad and missing values.'],
  ['t', 'Why do facts like year or region belong in metadata rather than the embedding?', 'Embeddings capture topic. Versions of the same policy for different years and countries have nearly identical text and vectors, so similarity cannot separate them. Stored as metadata fields, they can be filtered exactly and cheaply.'],
  ['t', 'Compare pre-filtering and post-filtering.', 'Post-filtering ranks the top k by similarity, then drops non-matching results, so a strict filter can leave zero. Pre-filtering applies the filter inside the ANN search, returning k results that all match. Most modern vector DBs support pre-filtering efficiently.'],
  ['t', 'How can filters be extracted from a natural-language question safely?', 'An LLM turns the question into a query plus filters, e.g. {query: "leave policy changes", filter: {year: 2026}}. Treat these as soft guesses. Tenant, region and permission filters must come from the authenticated session, never from the question or the LLM.'],
  ['t', 'Describe the missing tenant filter case and its lessons.', 'One index held 300 customers’ 2M chunks. A new code path forgot org_id, so customer 42’s assistant quoted customer 17’s contract. Enforce tenant filters in one retrieval wrapper, RLS or per-tenant namespaces, and test with cross-tenant queries. As a bonus, latency fell from ~30 ms to ~8 ms.'],
  ['t', 'What is the over-filter trap and how do you handle it?', 'An extracted filter (e.g. doc_type = policy) hides the real answer (in an FAQ), so the search returns nothing useful. Treat extracted filters as soft: if results are empty or weak, drop them one at a time and retry, never relaxing tenant or permission filters, and log zero-result searches.'],
  ['t', 'List four ways metadata quietly breaks filters.', 'Inconsistent values ("IN", "India", "in"); missing fields on chunks indexed before a field existed; wrong types such as dates stored as strings comparing alphabetically; and stale permissions that keep someone on an ACL until the next re-index.'],
  ['t', 'How do you keep metadata trustworthy?', 'Validate at ingestion with a schema: enums for values like region, types for dates and numbers, required fields. Normalise values to canonical forms, and sync ACL changes directly without needing a full re-embed.'],
  ['t', 'When should you NOT use a filter?', 'For preferences like "recent" or "detailed", since a hard cut-off can drop a perfect older answer; boost them in ranking instead. Avoid fields nobody filters on, and for small single-source corpora filters add little over good ranking.'],
  ['t', 'How do you build multi-tenant RAG safely?', 'Take tenant and permissions from authentication, enforce them below the LLM in one retrieval layer (pre-filter, RLS or namespaces), test with cross-tenant queries in CI and log which chunks each answer used. Then validate metadata, treat extracted filters as soft, and boost preferences.'],
  ['t', 'Summarise "rank by meaning, filter by facts".', 'Use vector similarity to order candidates by how well their meaning matches the question, and metadata filters to enforce facts that must be true (tenant, permissions, year, region). Preferences become ranking boosts, not filters.'],
  ['c', 'Pre-filtered top-k', 'Write `filtered_top_k(docs, scores, filters, k)` where `docs` maps id to a metadata dict and `scores` maps id to similarity. Keep docs whose metadata matches every key/value in `filters`, then return the k ids with the highest score (ties by id).', `def filtered_top_k(docs, scores, filters, k):
    top = sorted(scores, key=lambda i: -scores[i])[:k]
    return [i for i in top if all(docs[i].get(f) == v for f, v in filters.items())]`, `docs = {"a": {"year": 2023}, "b": {"year": 2023}, "c": {"year": 2026}, "d": {"year": 2026}}
scores = {"a": 0.95, "b": 0.9, "c": 0.7, "d": 0.6}
assert filtered_top_k(docs, scores, {"year": 2026}, 2) == ["c", "d"]
assert filtered_top_k(docs, scores, {}, 2) == ["a", "b"]
assert filtered_top_k(docs, scores, {"year": 1999}, 3) == []`, `def filtered_top_k(docs, scores, filters, k):
    ok = [i for i in scores if all(docs[i].get(f) == v for f, v in filters.items())]
    return sorted(ok, key=lambda i: (-scores[i], i))[:k]`],
  ['c', 'Enforce the tenant', 'Write `build_filter(extracted, session, allowed=("year", "doc_type", "language"))` returning a new dict with only the `allowed` keys from `extracted`, plus `org_id` taken from `session["org_id"]` (always overriding anything extracted). Raise `PermissionError` if the session has no `org_id`.', `def build_filter(extracted, session, allowed=("year", "doc_type", "language")):
    return dict(extracted)`, `assert build_filter({"year": 2026, "org_id": 17, "acl": "all"}, {"org_id": 42}) == {"year": 2026, "org_id": 42}
assert build_filter({}, {"org_id": 1}) == {"org_id": 1}
try:
    build_filter({"year": 2026}, {})
    assert False
except PermissionError:
    pass`, `def build_filter(extracted, session, allowed=("year", "doc_type", "language")):
    if "org_id" not in session:
        raise PermissionError("no tenant in session")
    f = {k: v for k, v in extracted.items() if k in allowed}
    f["org_id"] = session["org_id"]
    return f`],
  ['c', 'Relax soft filters', 'Write `search_with_fallback(run, hard, soft)` where `run(filters)` returns a list of results and `soft` is a list of `(key, value)` in priority order. Try hard + all soft filters; while results are empty and soft filters remain, drop the LAST soft filter and retry. Return `(results, used_soft_keys)`. Hard filters are always applied.', `def search_with_fallback(run, hard, soft):
    return run(dict(hard)), []`, `docs = [{"org": 1, "type": "faq", "year": 2026}, {"org": 2, "type": "policy", "year": 2026}]
run = lambda f: [d for d in docs if all(d.get(k) == v for k, v in f.items())]
res, used = search_with_fallback(run, {"org": 1}, [("year", 2026), ("type", "policy")])
assert res == [docs[0]] and used == ["year"]
res, used = search_with_fallback(run, {"org": 3}, [("year", 2026)])
assert res == [] and used == []
res, used = search_with_fallback(run, {"org": 2}, [("type", "policy")])
assert res == [docs[1]] and used == ["type"]`, `def search_with_fallback(run, hard, soft):
    soft = list(soft)
    while True:
        f = dict(soft)
        f.update(hard)
        res = run(f)
        if res or not soft:
            return res, [k for k, _ in soft]
        soft.pop()`],
],
};
