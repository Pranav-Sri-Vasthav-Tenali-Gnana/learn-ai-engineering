// Test Yourself · RAG Core
export default {
'why-rag': [
  ['m', 'Which three gaps of a plain LLM does RAG address?', ['Speed, cost and context length', 'Private data it never saw, fresh data after its cutoff, and verifiability of answers', 'Tokenisation, sampling and decoding', 'Multilinguality, maths and code'], 1, 'A model never saw your private documents, cannot know what changed after its training cutoff, and cannot show where an answer came from.'],
  ['m', 'An employee asks a plain LLM about the company’s travel limit, which it never saw in training. What usually happens?', ['It raises an error', 'It replies "I don’t know" reliably', 'It produces a confident, plausible-sounding guess', 'It refuses all company questions'], 2, 'The model does not know that it does not know: predicting plausible text is all it does, so a missing fact becomes a confident guess.'],
  ['m', 'Which job is fine-tuning best at?', ['Adding this week’s prices', 'Teaching a consistent style, format or behaviour', 'Citing the source document of each fact', 'Hiding documents from users without access'], 1, 'Fine-tune for how to answer; retrieve for what to answer.'],
  ['m', 'Why is fine-tuning unreliable for injecting company facts?', ['It cannot change model weights', 'Facts get blended, cannot be cited, go stale when documents change, and cannot be un-trained per user', 'It only works on images', 'It makes the model slower at inference'], 1, 'Weights are a lossy blend: no citations, no freshness and no per-user access control.'],
  ['m', 'You have 10,000 documents of about 2,000 tokens each. How many tokens would "paste everything" send per question?', ['2 million', '20 million', '200,000', '2 billion'], 1, '10,000 × 2,000 = 20,000,000 tokens, far beyond any context window.'],
  ['m', 'A policy changed this morning. In a RAG system, what makes the next answer reflect it?', ['Retraining the LLM', 'Re-indexing that document', 'Raising the temperature', 'Increasing max_tokens'], 1, 'Knowledge lives in the index, so updating the document there is enough; no retraining.'],
  ['m', '"Total travel spend by team last quarter" is best answered by…', ['RAG over expense PDFs', 'A SQL query on the expenses table', 'A bigger context window', 'Fine-tuning on expense reports'], 1, 'Aggregations over structured data need computation, not passage retrieval.'],
  ['m', 'Your bot only needs one stable 30-page handbook. What is the simplest good design?', ['A full RAG pipeline with a vector DB', 'Put the handbook in the prompt and use prompt caching', 'Fine-tune on the handbook', 'Use a graph database'], 1, 'Small, stable corpora fit in the prompt; caching makes the repeated prefix cheap.'],
  ['m', 'Why can RAG enforce per-user access rules while fine-tuning cannot?', ['RAG models are smaller', 'Knowledge stays in your systems, so retrieval can filter chunks by who is asking', 'Fine-tuned models ignore system prompts', 'RAG encrypts embeddings'], 1, 'Once a fact is in the weights, every user can extract it; retrieval can apply ACL filters per request.'],
  ['m', 'RAG is best described as…', ['A training technique', 'A search problem followed by a reading problem', 'A decoding strategy', 'A tokenizer upgrade'], 1, 'First find the right passages, then have the model read and answer from them. Most failures are in the search half.'],
  ['m', 'Retrieval finds the right chunk 80% of the time and the model answers correctly from a right chunk 90% of the time. Roughly how often is the end answer right?', ['90%', '85%', '72%', '80%'], 2, 'Quality multiplies: 0.8 × 0.9 = 0.72. Both halves need measuring.'],
  ['m', 'Which question is hardest for plain top-k RAG?', ['"What is the refund window?"', '"Which of our 400 policies conflict with each other?"', '"Who approves travel above the limit?"', '"What is the hotel cap in Pune?"'], 1, 'Reasoning across all documents needs more than the top few chunks (aggregation, GraphRAG or agentic approaches).'],
  ['m', 'The "open-book exam" analogy for RAG means…', ['The model memorises the book before the exam', 'The model looks up the relevant pages at question time and answers from them', 'The model writes its own book', 'The exam questions are shown during training'], 1, 'RAG turns closed-book recall into open-book reading of retrieved passages.'],
  ['m', 'A plain LLM happens to state the correct travel limit. Why is that answer still hard to use in finance or HR?', ['It is too short', 'There is no source, so nobody can tell a right answer from a lucky one without checking anyway', 'It uses the wrong currency', 'LLM answers are not legally binding'], 1, 'Trust needs a trail: without a citation someone must verify it, so no time was saved.'],
  ['m', 'Besides cost and window limits, why is pasting a huge corpus into the prompt risky for accuracy?', ['Models attend less reliably to facts buried in the middle of a very long prompt', 'Long prompts disable the system prompt', 'Tokens beyond 10k are ignored', 'It changes the tokenizer'], 0, 'The "lost in the middle" effect: recall of mid-prompt facts drops in very long contexts.'],
  ['m', 'In a typical RAG request (embed ~10 ms, search ~30 ms, generate ~1–1.5 s), which stage dominates latency?', ['Embedding the question', 'Vector search', 'Generation', 'Building the prompt string'], 2, 'Retrieval is tens of milliseconds; token generation is where the seconds go.'],
  ['m', 'A team wants every answer in a friendly, on-brand tone. Which tool fits first?', ['RAG', 'Prompting (or fine-tuning if prompting is not enough)', 'A vector database', 'A SQL tool'], 1, 'Tone and format are behaviours, not facts. Retrieval does not change style.'],
  ['m', '"Model knowledge is a snapshot; business data is a stream." What design follows from this?', ['Retrain weekly', 'Fetch current facts at question time instead of relying on weights', 'Use a bigger model', 'Lower the temperature'], 1, 'Retrieval at query time keeps answers as fresh as the index.'],
  ['m', 'A support assistant must answer policy questions and report monthly ticket counts. Best architecture?', ['RAG for everything', 'RAG for policies plus a SQL/analytics tool for counts, routed per question', 'Fine-tune on tickets', 'Paste the ticket database into the prompt'], 1, 'Real systems mix tools: retrieval for text, queries for numbers.'],
  ['m', 'Retrieval misses the right document for a question. What can still go wrong even with RAG?', ['Nothing: RAG prevents hallucination', 'The model may still guess, so it needs an explicit "I don’t know" path and retrieval needs evaluating', 'The vector DB crashes', 'The embeddings get deleted'], 1, 'RAG reduces but does not eliminate guessing; missing evidence must lead to a refusal, not invention.'],
  ['o', `docs, tokens_each = 10_000, 2_000
total = docs * tokens_each
print(total, total > 1_000_000)`, ['20000000 True', '2000000 True', '20000000 False', '200000000 True'], 0, '10,000 × 2,000 = 20 million tokens, far beyond a 1M window.'],
  ['o', `paste_all = 20_000_000
rag_prompt = 2_000
print(paste_all // rag_prompt)`, ['1000', '10000', '100000', '20000'], 1, 'The RAG prompt is 10,000× smaller than pasting everything.'],
  ['o', `price_per_m = 3.0
rag = 2_500 * price_per_m / 1_000_000
paste = 400_000 * price_per_m / 1_000_000
print(round(rag, 4), round(paste, 2), round(paste / rag))`, ['0.0075 1.2 160', '0.0075 1.2 16', '0.075 12.0 160', '7.5 1200.0 160'], 0, 'Cost scales with input tokens: 400k tokens costs 160× more than 2.5k on every question.'],
  ['o', `stages = {"embed": 10, "search": 30, "generate": 1200}
print(sum(stages.values()), max(stages, key=stages.get))`, ['1240 generate', '1240 search', '1200 generate', '40 embed'], 0, 'Generation dominates the latency budget; retrieval is cheap.'],
  ['o', `docs = {"travel": "travel limit pune hotel", "leave": "annual leave days", "it": "laptop reset password"}
q = set("what is the travel limit for pune".split())
scores = {k: len(q & set(v.split())) for k, v in docs.items()}
print(max(scores, key=scores.get), scores["travel"])`, ['travel 3', 'travel 4', 'leave 0', 'travel 2'], 0, 'travel, limit and pune overlap: a toy keyword retriever picks the travel document.'],
  ['o', `chunks = [("salary bands", {"hr"}), ("travel limit", {"all"}), ("deal pipeline", {"sales"})]
user = {"sales", "all"}
print([t for t, acl in chunks if acl & user])`, ["['travel limit', 'deal pipeline']", "['salary bands', 'travel limit', 'deal pipeline']", "['deal pipeline']", "['travel limit']"], 0, 'Permission-aware retrieval: only chunks whose ACL intersects the user’s groups are eligible.'],
  ['o', `index = {"travel-policy": "limit 4000"}
def answer():
    return index["travel-policy"]
before = answer()
index["travel-policy"] = "limit 5000"
print(before, "->", answer())`, ['limit 4000 -> limit 5000', 'limit 4000 -> limit 4000', 'limit 5000 -> limit 5000', 'KeyError: travel-policy'], 0, 'Updating the index changes the next answer: freshness without retraining.'],
  ['o', `def route(q):
    if any(w in q for w in ("total", "sum", "average")):
        return "sql"
    if "tone" in q:
        return "prompt"
    return "rag"
print([route(q) for q in ["total spend by team", "refund policy?", "make the tone friendlier"]])`, ["['sql', 'rag', 'prompt']", "['rag', 'rag', 'prompt']", "['sql', 'rag', 'rag']", "['sql', 'prompt', 'prompt']"], 0, 'A toy router: numbers go to SQL, behaviour to the prompt, document questions to RAG.'],
  ['o', `retrieval, generation = 0.8, 0.9
print(round(retrieval * generation, 2), round(retrieval * 0.99, 2))`, ['0.72 0.79', '0.85 0.9', '0.72 0.99', '0.8 0.79'], 0, 'Even near-perfect generation is capped by retrieval: 0.8 × 0.99 ≈ 0.79.'],
  ['o', `window = 200_000
for docs in (1, 50, 10_000):
    print(docs, docs * 2_000 <= window)`, ['1 True\n50 True\n10000 False', '1 True\n50 False\n10000 False', '1 True\n50 True\n10000 True', '1 False\n50 False\n10000 False'], 0, '50 × 2,000 = 100k fits; 10,000 documents (20M tokens) do not.'],
  ['o', `chunks = {"c1": ("travel-policy.pdf", "§3"), "c2": ("hr.pdf", "§1")}
f, sec = chunks["c1"]
print(f"{f} {sec}")`, ['travel-policy.pdf §3', 'c1', 'hr.pdf §1', "('travel-policy.pdf', '§3')"], 0, 'Retrieval carries the source name, which is what makes the answer citable.'],
  ['o', `index = {"travel": "limit 5000"}
print("searching")
print(index["visa"])`, ["searching\nKeyError: 'visa'", 'searching\nNone', "KeyError: 'visa'", 'searching'], 0, 'The first print runs, then the lookup raises. A real system must turn "nothing found" into an honest refusal.'],
  ['t', 'Explain the three gaps of a plain LLM on company data and how RAG closes each one.', 'Private: the model never saw your intranet, so facts are missing and it guesses confidently. Fresh: its knowledge stops at the training cutoff while prices, policies and org charts change weekly. Verifiable: even a right answer has no source, so nobody can trust it without re-checking.\nRAG searches your knowledge base at question time and puts the relevant passages in the prompt. Private facts are now in context, freshness only needs re-indexing the changed document, and each answer can cite the passage it used.'],
  ['t', 'An interviewer asks: "Why not just fine-tune the model on our documents?" Give a strong answer.', 'Fine-tuning is good at behaviour (style, format, tone) but unreliable for facts: the model blends what it learned, cannot cite where a fact came from, goes stale the moment a document changes (another training run), and cannot un-learn a document for users who should not see it.\nRAG keeps facts outside the weights, so they are citable, fresh after a re-index and filterable by permission. The usual answer is both: fine-tune or prompt for how to answer, retrieve for what to answer.'],
  ['t', 'Context windows now hold hundreds of thousands of tokens. Why not paste the whole knowledge base into every prompt?', 'Scale: 10,000 documents of 2,000 tokens is 20 million tokens, beyond any window. Cost: you pay for every input token on every question, often hundreds of times more than a 2,500-token RAG prompt. Latency: time to first token grows with prompt size.\nQuality also suffers: models attend less reliably to facts buried in the middle of very long prompts. Long context is great for one long document; for a library, select first and then read.'],
  ['t', 'When is RAG the wrong tool? Give three situations and what you would use instead.', 'Computation over structured data ("total spend by team") needs a SQL or analytics tool, because retrieving passages cannot sum a table. A small, stable corpus (one 30-page handbook) fits in the prompt, ideally with prompt caching, so a pipeline adds moving parts for no gain.\nA need for behaviour rather than facts (tone, format, a house style) is solved by prompting or fine-tuning. Naming the rejected alternative and why is what shows judgment in an interview.'],
  ['t', 'Walk through one question in a RAG system end to end, with rough numbers for each stage.', 'The question is embedded (~10 ms) and compared against tens of thousands of chunk vectors in an index, which returns the top 4 (~30 ms, ~2,000 tokens). The prompt is built from instructions, those chunks labelled with their sources, and the question (~2,500 tokens).\nThe model generates a short answer with a citation (~1–1.5 s). Total is under 2 seconds and the prompt is orders of magnitude smaller than pasting everything; generation dominates latency, retrieval dominates quality.'],
  ['t', 'Why is permission-aware retrieval a core enterprise requirement, and why can’t you get it from fine-tuning?', 'Different users may see different documents: a sales rep should not get HR salary bands. In RAG each chunk carries the source system’s ACL, and retrieval filters by the asking user’s groups before anything reaches the prompt.\nOnce facts are trained into weights, any user can coax them out with the right prompt, and there is no way to remove one document for one user. Keeping knowledge in your systems is what makes access control possible.'],
  ['t', 'What does RAG not fix? Describe its main failure modes.', 'If the answer is not in the documents, or retrieval misses it, the model may still guess. A wrong chunk produces an answer that is grounded and still wrong. Questions needing reasoning across all documents ("which policies conflict?") exceed what top-k retrieval returns.\nRAG also adds moving parts (ingestion, chunking, indexing, evaluation) that each fail in their own way. Quality is retrieval × generation, so both halves must be measured separately.'],
  ['t', 'A product manager wants a chatbot over a single 30-page employee handbook that changes twice a year. Would you build RAG?', 'Probably not at first. Thirty pages is roughly 15–20k tokens, which fits comfortably in a modern context window, and with prompt caching the repeated prefix is cheap and fast. The model sees the whole handbook, so there is no retrieval failure mode to debug.\nI would revisit RAG if the corpus grows to many documents, changes frequently, needs per-user permissions, or the per-question cost and latency of the long prompt become a problem.'],
  ['t', 'Design an assistant that answers policy questions, reports spend figures and always replies in the company’s house style.', 'Route each question: document questions go to a RAG pipeline over the policy corpus with citations; numeric and aggregate questions go to a SQL tool against the expenses database, whose results the model explains. A classifier or the model’s own tool choice does the routing.\nHouse style comes from a strong system prompt with examples, and fine-tuning only if prompting cannot hold the style consistently. Each part is measured on its own: retrieval recall, SQL correctness and style adherence.'],
  ['t', '"RAG quality = retrieval quality × generation quality." What does this imply for how you evaluate and debug a RAG system?', 'The end-to-end answer can only be right if the right evidence was retrieved and the model used it correctly, so the error rates compound. A great model cannot fix a missed chunk, and perfect retrieval is wasted if the model ignores it.\nSo you measure them separately: retrieval with recall@k or hit rate on labelled questions, generation with faithfulness and answer correctness given gold context. When an answer is wrong, first inspect what was retrieved, then the generation.'],
  ['c', 'Keyword top-k retriever', 'Write `retrieve(question, docs, k)` where `docs` is a dict `{doc_id: text}`. Score each document by the number of **distinct lowercase words** it shares with the question and return the ids of the `k` highest scores, best first. Break ties by the order of `docs`. Documents with score 0 are never returned.', `def retrieve(question, docs, k):
    return list(docs)[:k]`, `docs = {"leave": "Annual leave: 24 days", "travel": "Travel limit in Pune is 5000 per day", "it": "Reset your laptop password", "visa": "Visa travel needs approval"}
assert retrieve("What is the travel limit in Pune?", docs, 2) == ["travel", "visa"], retrieve("What is the travel limit in Pune?", docs, 2)
assert retrieve("laptop password", docs, 3) == ["it"]
assert retrieve("TRAVEL", docs, 1) == ["travel"]
assert retrieve("quantum", docs, 2) == []`, `def retrieve(question, docs, k):
    q = set(question.lower().replace("?", "").split())
    scored = []
    for i, (doc_id, text) in enumerate(docs.items()):
        s = len(q & set(text.lower().split()))
        if s > 0:
            scored.append((-s, i, doc_id))
    scored.sort()
    return [d for _, _, d in scored[:k]]`],
  ['c', 'Permission-aware filter', 'Write `visible(chunks, user_groups)` where each chunk is a dict with `"text"` and `"acl"` (a list of groups). Return the texts the user may see, in order: a chunk is visible if its ACL shares a group with `user_groups` or contains `"public"`. A chunk with an empty or missing ACL is **not** visible (fail closed).', `def visible(chunks, user_groups):
    return [c["text"] for c in chunks]`, `chunks = [
    {"text": "salary bands", "acl": ["hr"]},
    {"text": "travel limit", "acl": ["public"]},
    {"text": "deal pipeline", "acl": ["sales", "leadership"]},
    {"text": "orphan doc", "acl": []},
    {"text": "no acl"},
]
assert visible(chunks, ["sales"]) == ["travel limit", "deal pipeline"]
assert visible(chunks, ["hr"]) == ["salary bands", "travel limit"]
assert visible(chunks, []) == ["travel limit"]`, `def visible(chunks, user_groups):
    groups = set(user_groups)
    out = []
    for c in chunks:
        acl = set(c.get("acl") or [])
        if acl and ("public" in acl or acl & groups):
            out.append(c["text"])
    return out`],
  ['c', 'Prompt or RAG?', 'Write `choose(doc_tokens, window, reserve)` that returns `"prompt"` if all documents (a list of token counts) plus `reserve` tokens for instructions, question and answer fit in `window`, otherwise `"rag"`. Raise `ValueError` if `reserve >= window`.', `def choose(doc_tokens, window, reserve):
    return "prompt" if sum(doc_tokens) < window else "rag"`, `assert choose([15_000], 200_000, 8_000) == "prompt"
assert choose([2_000] * 96, 200_000, 8_000) == "prompt"
assert choose([2_000] * 97, 200_000, 8_000) == "rag"
assert choose([195_000], 200_000, 8_000) == "rag"
try:
    choose([1], 1_000, 1_000)
    raise SystemExit("expected ValueError")
except ValueError:
    pass`, `def choose(doc_tokens, window, reserve):
    if reserve >= window:
        raise ValueError("reserve must be smaller than the window")
    return "prompt" if sum(doc_tokens) + reserve <= window else "rag"`],
],
'rag-pipeline': [
  ['m', 'What does it mean that an LLM is a "frozen snapshot"?', ['Its weights are encrypted', 'It only knows what was in its training data, up to the training cutoff', 'It cannot run on GPUs', 'It answers the same text every time'], 1, 'Everything the model knows was learned at training time; later or private facts are absent.'],
  ['m', 'What is a hallucination?', ['A refusal to answer', 'A fluent, plausible answer that is factually wrong or unsupported', 'A tokenisation error', 'A timeout from the API'], 1, 'Hallucinations sound exactly as confident as correct answers, which is what makes them dangerous.'],
  ['m', 'Pasting a document into the prompt and having the model answer from it is called…', ['Fine-tuning', 'In-context learning', 'Distillation', 'Pre-training'], 1, 'The model uses whatever text is in its context window, with no weight updates.'],
  ['m', 'A knowledge base of 5,000 documents is about 40 million tokens. Why does "paste it all" fail?', ['LLMs cannot read PDFs', 'It exceeds the largest windows (~1–2M) and would cost and slow every call even if it fit', 'Tokens above 1M are free', 'It breaks the embedding model'], 1, 'Context is limited, and every input token is paid for and processed on every call.'],
  ['m', 'In what order do the three steps of RAG happen per question?', ['Generate → retrieve → augment', 'Retrieve → augment → generate', 'Augment → generate → retrieve', 'Embed → train → generate'], 1, 'Find relevant chunks, add them to the prompt, then let the model answer from them.'],
  ['m', 'Which part of RAG runs once per document rather than once per question?', ['Embedding the query', 'Top-k search', 'Chunking and embedding the documents', 'Generation'], 2, 'Indexing (chunk → embed → store) is offline; only query embedding, search and generation run per question.'],
  ['m', 'Typical chunk sizes in a RAG index are about…', ['5–20 tokens', '200–800 tokens', '10,000–20,000 tokens', 'One whole document always'], 1, 'Big enough to carry context, small enough to be specific and cheap to include.'],
  ['m', 'Why must the query be embedded with the same model as the chunks?', ['To save money', 'Vectors from different models live in different spaces, so similarity between them is meaningless', 'Only one model can be loaded at a time', 'The vector DB requires it for licensing'], 1, 'Each embedding model defines its own coordinate system; mixing models breaks nearest-neighbour search.'],
  ['m', 'What is a common value of k for top-k retrieval?', ['1 always', '3–10', '500', 'Equal to the number of documents'], 1, 'A handful of chunks gives enough evidence without flooding the prompt.'],
  ['m', 'What does an embedding capture?', ['The exact spelling of each word', 'The meaning of the text as a vector, so similar topics get nearby vectors', 'The file size', 'The author of the document'], 1, 'Semantic similarity becomes geometric closeness.'],
  ['m', 'What is the job of the vector database in RAG?', ['Generating answers', 'Storing vectors and finding the nearest ones to a query quickly', 'Training the embedding model', 'Tokenising prompts'], 1, 'Approximate nearest-neighbour indexes return the closest chunks in milliseconds.'],
  ['m', 'A user asks about returning opened headphones; the shipping chunk is retrieved and the electronics rule ranks 7th with k = 4. The model summarises the shipping chunk faithfully. Which half failed?', ['Generation', 'Retrieval', 'Tokenisation', 'Both equally'], 1, 'The answer is grounded and still wrong because the right evidence never reached the prompt.'],
  ['m', 'A RAG bot gives a confident wrong answer. What should you inspect first?', ['The LLM temperature', 'The retrieved chunks for that question', 'The embedding dimension', 'The GPU type'], 1, 'Most bad answers are retrieval failures; check what the model was given before blaming it.'],
  ['m', 'Why do chunkers often add a little overlap between neighbouring chunks?', ['To compress the index', 'So a sentence cut at a boundary still appears whole in one chunk', 'To make embeddings faster', 'Vector DBs require it'], 1, 'Overlap prevents facts from being split across two chunks with neither holding them whole.'],
  ['m', 'In the online step, what does the augmented prompt contain?', ['Only the question', 'Instructions, the retrieved chunks and the question', 'The whole corpus', 'The embedding vectors'], 1, 'About 2,500 tokens instead of 40 million: instructions, evidence, question.'],
  ['m', 'One policy document is edited. What needs to happen in the index?', ['Re-embed the entire corpus', 'Re-chunk and re-embed only that document, replacing its old chunks', 'Retrain the LLM', 'Nothing; the index updates itself'], 1, 'Indexing is incremental: process changed documents and remove their stale chunks.'],
  ['m', 'What is the typical failure of the long-context approach in the lesson’s comparison?', ['Wrong chunk', 'Lost in the middle', 'Training cutoff', 'No citations at all'], 1, 'Facts buried in a huge prompt are attended to less reliably.'],
  ['m', 'Which techniques target the "wrong chunk" problem?', ['Higher temperature and longer answers', 'Hybrid search, re-ranking and query transformation', 'Smaller LLMs', 'Removing the system prompt'], 1, 'They improve what is retrieved and how it is ordered.'],
  ['m', 'Rule of thumb from the lesson: when should you put documents directly in the prompt instead of building RAG?', ['Large, changing, permissioned corpora', 'Small and static content', 'Whenever you have a vector DB', 'Never'], 1, 'Small and static → prompt; large, changing or permissioned → RAG.'],
  ['m', 'You switch to a new, better embedding model. What must you do?', ['Only embed new queries with it', 'Re-embed the entire corpus with the new model', 'Nothing; vectors are portable', 'Average old and new vectors'], 1, 'Old and new vectors are not comparable, so the whole index must be rebuilt (often side by side, then switched).'],
  ['o', `import math
def cos(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.hypot(*a) * math.hypot(*b))
print(round(cos([1, 0], [1, 1]), 3))`, ['0.707', '1.0', '0.5', '1.414'], 0, '1 / (1 × √2) ≈ 0.707: the vectors are 45° apart.'],
  ['o', `scores = {"refund": 0.82, "shipping": 0.79, "warranty": 0.61, "careers": 0.12}
top = sorted(scores, key=scores.get, reverse=True)[:2]
print(top)`, ["['refund', 'shipping']", "['careers', 'warranty']", "['refund', 'warranty']", "[0.82, 0.79]"], 0, 'Top-k keeps the k highest-scoring chunk ids.'],
  ['o', `words = list(range(1000))
size, overlap = 300, 50
step = size - overlap
chunks = [words[i:i + size] for i in range(0, len(words), step)]
print(len(chunks), len(chunks[-1]))`, ['4 250', '4 300', '3 300', '5 0'], 0, 'Starts at 0, 250, 500, 750; the last chunk runs to the end, 250 words.'],
  ['o', `instructions, chunk, k, question = 300, 500, 4, 20
print(instructions + k * chunk + question)`, ['2320', '820', '2020', '8320'], 0, '300 + 4 × 500 + 20 = 2,320 tokens of input per question.'],
  ['o', `q = [0.1, 0.2, 0.3]
doc = [0.1, 0.2]
print(len(q) == len(doc))
print(round(sum(a * b for a, b in zip(q, doc)), 2))`, ['False\n0.05', 'False\nValueError: dimension mismatch', 'True\n0.05', 'False\n0.14'], 0, 'zip silently truncates, so mismatched dimensions give a meaningless score instead of an error. Validate dimensions.'],
  ['o', `per_m = 1.0
print(40_000_000 / 1e6 * per_m, 2_500 / 1e6 * per_m)`, ['40.0 0.0025', '40 0.0025', '4.0 0.025', '40.0 0.025'], 0, '$40 of input per question for paste-all versus a quarter of a cent with RAG.'],
  ['o', `ranked = ["shipping", "returns", "refund-a", "refund-b", "faq", "careers", "warranty"]
k = 4
print(ranked.index("warranty") + 1, "warranty" in ranked[:k])`, ['7 False', '6 False', '7 True', '4 True'], 0, 'The answer chunk is ranked 7th, outside the top 4, so the model never sees it.'],
  ['o', `import hashlib
old = {"a": hashlib.sha256(b"v1").hexdigest(), "b": hashlib.sha256(b"x").hexdigest()}
new_docs = {"a": b"v2", "b": b"x"}
changed = [d for d, body in new_docs.items() if hashlib.sha256(body).hexdigest() != old[d]]
print(changed)`, ["['a']", "['a', 'b']", '[]', "['b']"], 0, 'Only documents whose content hash changed need re-embedding.'],
  ['o', `import math
v = [3, 4]
n = math.hypot(*v)
unit = [x / n for x in v]
print(n, unit, round(sum(x * x for x in unit), 6))`, ['5.0 [0.6, 0.8] 1.0', '5 [0.6, 0.8] 1', '7.0 [0.43, 0.57] 1.0', '5.0 [3, 4] 25'], 0, 'After normalising to unit length, the dot product equals cosine similarity.'],
  ['o', `chunks, questions_per_day, days = 82_000, 1_000, 30
offline_calls = chunks
online_calls = questions_per_day * days
print(offline_calls, online_calls, offline_calls > online_calls)`, ['82000 30000 True', '82000 30000 False', '82000 1000 True', '2460000 30000 True'], 0, 'Indexing embeds every chunk once; the online path embeds one query per question.'],
  ['o', `chunks = ["Refunds within 30 days.", "Opened electronics: store credit."]
ctx = "\\n".join(f"[{i}] {c}" for i, c in enumerate(chunks, 1))
print(ctx)`, ['[1] Refunds within 30 days.\n[2] Opened electronics: store credit.', '[0] Refunds within 30 days.\n[1] Opened electronics: store credit.', '[1] Refunds within 30 days. [2] Opened electronics: store credit.', "['[1] Refunds within 30 days.', '[2] Opened electronics: store credit.']"], 0, 'enumerate(…, 1) numbers sources from 1 so the model can cite [1], [2].'],
  ['o', `results = []
best = max(results, key=lambda r: r[1])
print(best)`, ['ValueError: max() iterable argument is empty', 'None', '[]', 'IndexError: list index out of range'], 0, 'An empty retrieval result must be handled explicitly (for example, refuse) before picking a best chunk.'],
  ['t', 'Describe the offline and online halves of a RAG system and what runs in each.', 'Offline (indexing): load documents, split them into chunks, embed each chunk with an embedding model and store the vectors with their text and metadata in a vector database. It runs once, then incrementally for changed documents, and is not on the request path.\nOnline (query): embed the question with the same model, retrieve the top-k nearest chunks, build a prompt from instructions, chunks and question, and generate an answer that cites the chunks. Only this half adds latency per question.'],
  ['t', 'Why does retrieval quality cap answer quality, and how should you debug a wrong answer?', 'The model can only use evidence that is in its prompt. If the chunk with the answer is not retrieved, even a perfect model either guesses or faithfully summarises the wrong chunk, producing an answer that is grounded and still wrong.\nSo debug in order: first look at what was retrieved for that question (was the answer chunk in the top-k, and at what rank?), then check whether the model used it correctly. Fixes differ: chunking, hybrid search, re-ranking or query rewriting for retrieval; prompting and grounding for generation.'],
  ['t', 'What is a hallucination, and does RAG eliminate it?', 'A hallucination is a fluent, plausible answer that is false or unsupported. It happens because the model predicts likely text whether or not it has the facts, and it sounds just as confident as a correct answer.\nRAG reduces hallucination by putting the relevant facts in the prompt and instructing the model to answer only from them, with citations. It does not eliminate it: retrieval can miss, the model can blend in prior knowledge, and unanswerable questions need an explicit "I don’t know" path and measurement.'],
  ['t', 'Compare a plain LLM, long-context prompting and RAG for answering questions over company documents.', 'A plain LLM is cheap and fast but does not know your data and hallucinates. Long context pastes documents into the prompt: it knows your data and is simple, but scales only to about a book, costs every token on every call, and loses facts in the middle.\nRAG retrieves only the relevant chunks: it scales to millions of documents, stays cheap per question, is fresh after re-indexing and supports citations, but adds a pipeline whose typical failure is retrieving the wrong chunk.'],
  ['t', 'Why must queries and chunks use the same embedding model, and what happens when you upgrade the model?', 'Each embedding model maps text into its own vector space; distances are only meaningful between vectors from the same model (and often the same dimension and normalisation). A query embedded with model B compared to chunks from model A gives arbitrary scores.\nUpgrading therefore means re-embedding the whole corpus. Teams usually build the new index alongside the old one, evaluate recall on a labelled question set, then switch traffic, keeping the old index until the new one is proven.'],
  ['t', 'How would you choose k for top-k retrieval?', 'k trades recall against noise and cost. Too small and the answer chunk is often just outside the cut; too large and the prompt fills with irrelevant text that costs tokens, slows generation and can distract the model.\nMeasure recall@k on a labelled set of real questions for several k values, look at where it plateaus, and consider the token budget. A common pattern is to retrieve more (say 20–50) and re-rank down to 3–8 for the prompt.'],
  ['t', 'A user asks "Can I return opened headphones?" and gets a confident answer about shipping. Explain what happened and how you would fix it.', 'Lexical and semantic overlap ("return", "headphones") pulled the shipping chunk to the top while the opened-electronics rule sat in the warranty section at rank 7, outside k = 4. The model faithfully summarised what it was given, so generation was fine and retrieval failed.\nFixes: inspect retrieval for that query, add hybrid (keyword + vector) search, re-rank a larger candidate set with a cross-encoder, rewrite the query to include likely terms, and improve chunking so section headings travel with their text. Add the question to the eval set.'],
  ['t', 'When is pasting documents into the prompt (in-context learning) enough, and when does it stop being enough?', 'It is enough for one or a few small, stable documents that fit comfortably in the window: no pipeline, nothing to retrieve wrongly, and prompt caching makes a repeated prefix cheap.\nIt stops being enough when the corpus exceeds the window, when per-question cost and latency from the long prompt become too high, when facts get lost in the middle, when documents change often, or when users must see different subsets. Then you select first with RAG.'],
  ['t', 'How do you keep a RAG index in sync when documents are added, edited and deleted?', 'Store a stable document id and a content hash with each document. On each sync (scheduled or webhook-driven), compare hashes: new documents are chunked and embedded, changed ones are re-chunked and their old chunks deleted by document id, and documents missing from the source have their chunks removed.\nThis avoids full rebuilds, keeps stale text out of results and makes a policy edit visible in the next answer. Monitor the sync and alert on failures.'],
  ['t', 'Break down the latency of a RAG request. Where would you optimise first?', 'Query embedding is typically around 10 ms, vector search tens of milliseconds, prompt building negligible, and generation one to several seconds depending on output length and model. Optional re-ranking adds tens to hundreds of milliseconds.\nGeneration dominates, so optimise there first: stream tokens, keep answers short, use a smaller or faster model where quality allows, and trim the prompt (fewer, better chunks). Retrieval-side work matters mostly for quality, not latency.'],
  ['c', 'Word chunker with overlap', 'Write `chunk_words(text, size, overlap)` that splits `text` on whitespace and returns chunks of at most `size` words joined by spaces. Each chunk starts `size - overlap` words after the previous one; stop once a chunk reaches the last word. Raise `ValueError` unless `0 <= overlap < size`.', `def chunk_words(text, size, overlap):
    w = text.split()
    return [" ".join(w[i:i + size]) for i in range(0, len(w), size)]`, `t = "a b c d e f g h"
assert chunk_words(t, 4, 2) == ["a b c d", "c d e f", "e f g h"], chunk_words(t, 4, 2)
assert chunk_words(t, 3, 1) == ["a b c", "c d e", "e f g", "g h"]
assert chunk_words(t, 8, 2) == ["a b c d e f g h"]
assert chunk_words("", 3, 1) == []
for bad in [(3, 3), (3, -1)]:
    try:
        chunk_words(t, *bad)
        raise SystemExit("expected ValueError")
    except ValueError:
        pass`, `def chunk_words(text, size, overlap):
    if not (0 <= overlap < size):
        raise ValueError("need 0 <= overlap < size")
    w = text.split()
    out, step = [], size - overlap
    for i in range(0, len(w), step):
        out.append(" ".join(w[i:i + size]))
        if i + size >= len(w):
            break
    return out`],
  ['c', 'Cosine top-k', 'Write `top_k(query, index, k)` where `index` is a dict `{chunk_id: vector}`. Return the ids of the `k` vectors with the highest **cosine similarity** to `query`, best first (ties keep index order). Skip zero vectors. Raise `ValueError` if a vector’s length differs from the query’s.', `def top_k(query, index, k):
    dot = lambda a, b: sum(x * y for x, y in zip(a, b))
    return sorted(index, key=lambda c: dot(query, index[c]), reverse=True)[:k]`, `index = {"long": [10, 10], "same": [1, 0], "ortho": [0, 1], "zero": [0, 0], "near": [0.9, 0.1]}
assert top_k([1, 0], index, 2) == ["same", "near"], top_k([1, 0], index, 2)
assert top_k([1, 1], index, 1) == ["long"]
assert "zero" not in top_k([1, 0], index, 5)
try:
    top_k([1, 0, 0], index, 1)
    raise SystemExit("expected ValueError")
except ValueError:
    pass`, `import math

def top_k(query, index, k):
    qn = math.sqrt(sum(x * x for x in query))
    scored = []
    for i, (cid, v) in enumerate(index.items()):
        if len(v) != len(query):
            raise ValueError("dimension mismatch for " + cid)
        vn = math.sqrt(sum(x * x for x in v))
        if vn == 0 or qn == 0:
            continue
        s = sum(a * b for a, b in zip(query, v)) / (qn * vn)
        scored.append((-s, i, cid))
    scored.sort()
    return [c for _, _, c in scored[:k]]`],
  ['c', 'Build the augmented prompt', 'Write `build_prompt(question, chunks)` where `chunks` is a list of `(source, text)` pairs. Return one string: an instruction line containing the word `only` and the phrase `I don’t know` (use a plain apostrophe or ’, either is accepted), then each chunk on its own line as `[n] (source) text` numbered from 1, then a final line `Question: <question>`. The question must be the last line.', `def build_prompt(question, chunks):
    lines = ["Question: " + question]
    for source, text in chunks:
        lines.append(source + ": " + text)
    return "\\n".join(lines)`, `p = build_prompt("Can I return opened headphones?", [("returns.md", "Refunds within 30 days."), ("warranty.md", "Opened electronics: store credit only.")])
lines = p.splitlines()
assert "only" in lines[0].lower() and ("i don't know" in lines[0].lower() or "i don’t know" in lines[0].lower()), lines[0]
assert "[1] (returns.md) Refunds within 30 days." in lines
assert "[2] (warranty.md) Opened electronics: store credit only." in lines
assert lines[-1] == "Question: Can I return opened headphones?"
assert build_prompt("q", []).splitlines()[-1] == "Question: q"`, `def build_prompt(question, chunks):
    lines = ["Answer only from the numbered sources and cite them like [1]. If they do not contain the answer, say I don't know."]
    for n, (source, text) in enumerate(chunks, 1):
        lines.append(f"[{n}] ({source}) {text}")
    lines.append("Question: " + question)
    return "\\n".join(lines)`],
],
'ingestion': [
  ['m', 'Why is ingestion said to set the ceiling for RAG quality?', ['It is the slowest step', 'Facts mangled or lost while parsing can never be retrieved or answered correctly later', 'It chooses the LLM', 'It sets the context window'], 1, 'Garbage in, garbage retrieved: no later step can recover text that ingestion destroyed.'],
  ['m', 'What is the most common cause of wrong numeric answers in RAG?', ['Low temperature', 'Tables flattened into text during parsing', 'Too many chunks', 'A small embedding dimension'], 1, 'Flattening destroys the row/column relationship, so the model has to guess which number belongs where.'],
  ['m', 'What do layout-aware parsers (Docling, Unstructured, Textract…) do differently from basic PDF-to-text?', ['They translate documents', 'They detect headings, columns, lists and tables before extracting text', 'They compress PDFs', 'They embed the text directly'], 1, 'Understanding layout keeps reading order and table structure intact.'],
  ['m', 'Which target format for extracted tables survives chunking and is read well by models?', ['Comma-free plain text', 'Markdown (or HTML) tables, keeping the header row', 'Base64', 'One number per line'], 1, 'Each value stays attached to its row and column header.'],
  ['m', 'A scanned contract goes through plain text extraction. What usually happens?', ['It is extracted perfectly', 'It returns empty text, so the document silently disappears from search', 'The parser raises an error and stops', 'It is auto-translated'], 1, 'A scan is a picture of text; without OCR there is no text layer to extract.'],
  ['m', 'How can facts that live only in charts and diagrams be made searchable?', ['Ignore them', 'Have a vision-capable LLM describe the image in text and index that text', 'Increase chunk size', 'Store the image bytes in the vector DB'], 1, 'Charts carry facts no text layer contains; a text description makes them retrievable.'],
  ['m', 'Which technique detects near-duplicate documents (same policy with tiny edits)?', ['SHA-256 of the raw bytes', 'MinHash / shingle similarity', 'Sorting by file name', 'Counting pages'], 1, 'Exact hashes only catch identical content; MinHash estimates overlap between shingle sets.'],
  ['m', 'Why does deduplication matter for retrieval quality?', ['Vector DBs reject duplicates', 'Five copies of one document in the top-5 crowd out diverse evidence', 'It speeds up generation only', 'It changes the embedding model'], 1, 'Duplicates waste top-k slots and add nothing new.'],
  ['m', 'Which metadata is most worth capturing during parsing?', ['Font sizes only', 'Title, heading path, URL, author, last-modified date and department', 'The PDF producer software', 'Nothing; text is enough'], 1, 'Metadata powers filters, citations and freshness, and is cheapest to capture at ingestion.'],
  ['m', 'Why keep a heading path such as "Travel Policy > Domestic > Lodging" with each section?', ['For legal reasons', 'It helps chunking and lets the model understand a chunk out of context', 'It reduces token cost', 'It is required by Markdown'], 1, 'The path tells both the embedding and the reader what the chunk is about.'],
  ['m', 'Ingestion drops each document’s access list. What is the consequence?', ['Nothing', 'Every chunk becomes readable by every user, e.g. HR salary bands answering a sales rep', 'The index becomes smaller', 'Search gets faster'], 1, 'A vector index is a copy of your data and needs the same access rules as the source.'],
  ['m', 'When should personal data (phone numbers, ID numbers, health details) be handled?', ['After answers are generated', 'At ingestion, by redacting or tagging it before it is embedded and copied into prompts and logs', 'Never; LLMs ignore it', 'Only during model training'], 1, 'Once embedded and logged, personal data spreads into many copies.'],
  ['m', 'What makes incremental ingestion possible?', ['A bigger GPU', 'A content hash per document, re-processing only new or changed ones and deleting chunks of removed ones', 'Re-parsing everything nightly', 'Random sampling'], 1, 'Hashes reveal exactly which documents changed.'],
  ['m', 'Why delete a changed document’s old chunks by document id?', ['To save disk only', 'So stale versions cannot be retrieved next to the new one', 'Vector DBs require ids', 'To change the embedding model'], 1, 'Otherwise old and new versions both appear and answers conflict.'],
  ['m', 'How is an ingestion pipeline typically triggered?', ['Manually once a year', 'On a schedule or by webhooks from the source system, with alerting on failures', 'By each user question', 'By the LLM'], 1, 'Ingestion is a living data pipeline with monitoring, not a one-off import.'],
  ['m', 'A basic extractor reads a two-column page straight across. What does the text look like?', ['Perfect', 'Sentences from the left and right columns interleaved into nonsense', 'Empty', 'Only the left column'], 1, 'Reading order is lost; layout-aware parsing fixes it.'],
  ['m', 'Your source is a clean Markdown docs site. What ingestion should you build?', ['OCR on every page', 'A simple loader that keeps headings', 'A vision LLM per page', 'Manual retyping'], 1, 'Match effort to the mess; structured text does not need expensive parsing.'],
  ['m', 'Which signal reveals documents that silently vanished during parsing?', ['Average embedding norm', 'Count of documents that produced near-empty text', 'Number of users', 'Prompt length'], 1, 'Each near-empty document is a hole in the knowledge base nobody will notice otherwise.'],
  ['m', 'According to the lesson, what should you do before tuning anything else in ingestion?', ['Switch vector DB', 'Read about 20 random parsed documents yourself', 'Double the chunk size', 'Fine-tune the LLM'], 1, 'Looking at real parsed output catches mangled tables, boilerplate and empty files fast.'],
  ['m', 'In the nightly case study, a full rebuild takes about 3 hours but the 43 changed documents take 6 minutes. What makes "the answer reflects this morning’s change" practical?', ['A larger LLM', 'Incremental sync of only changed documents', 'Turning off OCR', 'Deleting the index nightly'], 1, 'Only changed documents are re-processed and their stale chunks removed.'],
  ['o', `page = ["ACME Corp — Confidential", "Refunds within 30 days.", "Page 3 of 9"]
noise = ("ACME Corp", "Page ")
print([l for l in page if not l.startswith(noise)])`, ["['Refunds within 30 days.']", "['ACME Corp — Confidential', 'Refunds within 30 days.']", '[]', "['Refunds within 30 days.', 'Page 3 of 9']"], 0, 'str.startswith accepts a tuple: headers and page numbers are stripped.'],
  ['o', `import hashlib
docs = ["Travel policy  v2", "travel policy v2", "Leave policy"]
def key(t):
    return hashlib.md5(" ".join(t.lower().split()).encode()).hexdigest()
seen, keep = set(), []
for d in docs:
    if key(d) not in seen:
        seen.add(key(d))
        keep.append(d)
print(keep)`, ["['Travel policy  v2', 'Leave policy']", "['Travel policy  v2', 'travel policy v2', 'Leave policy']", "['travel policy v2', 'Leave policy']", "['Leave policy']"], 0, 'Normalising case and whitespace before hashing catches trivial duplicates; the first copy is kept.'],
  ['o', `extracted = {"a.pdf": "Refund policy ...", "scan.pdf": "", "b.pdf": "  \\n "}
holes = [f for f, t in extracted.items() if len(t.strip()) < 5]
print(holes)`, ["['scan.pdf', 'b.pdf']", "['scan.pdf']", '[]', "['a.pdf', 'scan.pdf', 'b.pdf']"], 0, 'Whitespace-only output is as empty as no output: both need OCR or investigation.'],
  ['o', `def shingles(t, n=2):
    w = t.split()
    return {tuple(w[i:i + n]) for i in range(len(w) - n + 1)}
a = shingles("refunds within 30 days of purchase")
b = shingles("refunds within 30 days of delivery")
print(len(a & b), len(a | b), round(len(a & b) / len(a | b), 2))`, ['4 6 0.67', '5 5 1.0', '4 5 0.8', '5 6 0.83'], 0, 'Jaccard similarity of word bigrams: 4 shared of 6 total. High similarity flags a near-duplicate.'],
  ['o', `path = ["Travel Policy", "Domestic", "Lodging"]
chunk = "Max 4,000 per night."
print(f"[{' > '.join(path)}] {chunk}")`, ['[Travel Policy > Domestic > Lodging] Max 4,000 per night.', 'Travel Policy > Domestic > Lodging Max 4,000 per night.', "[['Travel Policy', 'Domestic', 'Lodging']] Max 4,000 per night.", '[Lodging] Max 4,000 per night.'], 0, 'Prepending the heading path gives the chunk its context back.'],
  ['o', `header = ["Plan", "Users", "Price"]
row = ["Pro", "25", "$49"]
print("| " + " | ".join(header) + " |")
print("|" + "---|" * len(header))
print("| " + " | ".join(row) + " |")`, ['| Plan | Users | Price |\n|---|---|---|\n| Pro | 25 | $49 |', 'Plan Users Price\nPro 25 $49', '| Plan | Users | Price |\n| Pro | 25 | $49 |', '| Plan | Users | Price |\n|---|\n| Pro | 25 | $49 |'], 0, 'A Markdown table keeps each value under its column header.'],
  ['o', `import re
t = "Call Asha on 98450 12345 or asha@corp.com"
t = re.sub(r"[0-9]{5} [0-9]{5}", "[PHONE]", t)
t = re.sub(r"[^ ]+@[^ ]+", "[EMAIL]", t)
print(t)`, ['Call Asha on [PHONE] or [EMAIL]', 'Call [NAME] on [PHONE] or [EMAIL]', 'Call Asha on 98450 12345 or [EMAIL]', 'Call Asha on [PHONE] or asha@corp.com'], 0, 'Redaction before embedding keeps personal data out of vectors, prompts and logs (names need NER, not regex).'],
  ['o', `doc = {"id": "hr-7", "acl": ["hr"], "text": "Salary bands A B C"}
chunks = [{"doc": doc["id"], "text": p} for p in doc["text"].split(" ", 2)]
print(all("acl" in c for c in chunks), len(chunks))`, ['False 3', 'True 3', 'False 5', 'True 1'], 0, 'The chunks lost the ACL: every one of them is now readable by anyone. Copy permissions onto every record.'],
  ['o', `indexed = {"a": "h1", "b": "h2", "c": "h3"}
source = {"a": "h1", "b": "h9", "d": "h4"}
changed = sorted(k for k in source if indexed.get(k) != source[k])
removed = sorted(set(indexed) - set(source))
print(changed, removed)`, ["['b', 'd'] ['c']", "['b'] ['c']", "['b', 'd'] []", "['a', 'b', 'd'] ['c']"], 0, 'New (d) and edited (b) documents are processed; c was deleted at the source so its chunks must go.'],
  ['o', `chunks = [("a", 0), ("b", 0), ("a", 1), ("c", 0)]
chunks = [c for c in chunks if c[0] != "a"]
print(chunks)`, ["[('b', 0), ('c', 0)]", "[('a', 0), ('a', 1)]", "[('b', 0), ('a', 1), ('c', 0)]", '[]'], 0, 'Deleting by document id removes every chunk of the old version.'],
  ['o', `import unicodedata
a = "café"
b = "cafe" + chr(0x301)
print(a == b, unicodedata.normalize("NFC", a) == unicodedata.normalize("NFC", b))`, ['False True', 'True True', 'False False', 'True False'], 0, 'The same visible text can have different code points; normalise Unicode so hashing and matching work.'],
  ['o', `pages, sec_per_page = 38_000, 0.25
full_h = pages * sec_per_page / 3600
changed_pages = 43 * 14
print(round(full_h, 1), round(changed_pages * sec_per_page / 60, 1))`, ['2.6 2.5', '2.6 150.5', '9500 2.5', '0.6 2.5'], 0, 'Hours for a full re-parse versus minutes for the changed documents only.'],
  ['t', 'Why does ingestion quality cap the quality of the whole RAG system?', 'Everything downstream works on the text ingestion produces. A table flattened into word soup, a two-column page read across, a scan that extracted as empty, or boilerplate repeated on every page cannot be fixed by better embeddings, re-ranking or prompting.\nIf the fact is mangled or missing in the index, retrieval cannot find it and the model cannot cite it. That is why inspecting parsed output is the first debugging step and why parsing deserves real engineering for messy corpora.'],
  ['t', 'How would you handle tables in PDFs so that numeric answers come out right?', 'Use a layout-aware parser that detects tables and emits them as Markdown or HTML, so each number stays attached to its row and column header. Check the output on your most important tables by hand.\nWhen chunking, keep small tables whole and repeat the header row in every piece of a large one. For complex or image-based tables, use OCR or a vision-capable model to transcribe them. Add numeric questions about those tables to the eval set.'],
  ['t', 'Some documents are scans and some facts live in charts. How do you get them into the index?', 'Detect pages without a text layer (extraction returns near-empty text) and run OCR on them; otherwise the document silently disappears from search. For charts, diagrams and complex visual tables, have a vision-capable LLM describe the image in text and index that description alongside the page.\nMonitor the count of near-empty documents after each run, because every one is a hole in the knowledge base that users will hit as "the bot doesn’t know".'],
  ['t', 'Explain exact versus near-duplicate detection and why deduplication matters for RAG.', 'Exact duplicates are found by hashing normalised content (lowercase, collapsed whitespace, normalised Unicode): identical hashes mean identical text. Near-duplicates, like the same policy saved with a different footer, need similarity on shingles (for example Jaccard estimated with MinHash) above a threshold.\nWithout dedupe, five copies of one document can fill the top-5 results, leaving no room for other evidence, and old copies can contradict new ones. Keep one canonical version, usually the newest official one.'],
  ['t', 'What metadata would you capture during ingestion, and what is each piece for?', 'Title and heading path give chunks context and make citations readable. Source URL or path lets users click through. Last-modified date supports freshness filters and resolving conflicts between versions. Author, owner and department enable filtering and routing. Document id and content hash support incremental sync and deletion.\nAccess lists and sensitivity tags enforce permissions. All of this is cheap to capture while parsing and expensive to reconstruct later.'],
  ['t', 'How do permissions and personal data affect ingestion design?', 'A vector index is a copy of your data, so it needs the same access rules as the source from the first import. Copy each document’s ACL (groups, owners) onto every chunk and filter by the asking user at retrieval time; failing to do so leaks, for example, salary bands to everyone.\nScan for personal data during ingestion and redact or tag it before it is embedded, because it otherwise spreads into vectors, prompts, caches and logs. Also handle deletion requests by removing the affected chunks.'],
  ['t', 'Design an incremental ingestion pipeline for 3,000 documents that change daily.', 'Connectors pull from each source on a schedule or via webhooks. For each document compute a content hash and compare with the stored one: new or changed documents go through parse → clean → dedupe → chunk → embed → upsert, and the old chunks are deleted by document id first; documents gone from the source have their chunks deleted.\nCarry metadata and ACLs on every chunk. Log per-run counts (processed, failed, near-empty, deleted), alert on failures, and keep a way to run a full rebuild when the parser or embedding model changes.'],
  ['t', 'What would you monitor to know an ingestion pipeline is healthy?', 'Run outcomes: documents seen, changed, processed, failed, deleted, and run duration. Quality signals: documents producing near-empty text, tables detected per document, duplicate rate, average chunks per document, and parse errors per file type.\nFreshness: time since the last successful sync per source and the lag between a source edit and the index. Alert on failed runs, sudden drops in document count and spikes in empty extractions, and periodically read a random sample of parsed output.'],
  ['t', 'When should you not over-engineer ingestion?', 'When the source is already clean, structured text (Markdown docs, well-formed HTML, a wiki export), a simple loader that keeps headings is enough; layout-aware parsing and OCR cost seconds per page for no benefit. For a few dozen documents that rarely change, a manual import and a re-run button beat a scheduled pipeline with webhooks.\nInvest in heavy parsing only where the mess is: scans, complex tables, multi-column layouts and charts.'],
  ['t', 'A user reports that the bot gives wrong plan limits from the pricing PDF. Walk through how you would investigate ingestion.', 'Find the chunks retrieved for the question and the parsed text of the pricing PDF. Check whether the table survived: are values still under their column headers, or flattened into a run of words and numbers? Check for two-column layout scrambling, repeated headers and duplicate older versions of the PDF in the index.\nFix the parser output (layout-aware parsing to Markdown tables, header rows repeated when split), remove stale versions by document id, re-index, and add the question to the regression eval set.'],
  ['c', 'Strip repeated headers and footers', 'Write `strip_boilerplate(pages)` where `pages` is a list of pages and each page is a list of lines. Remove every line (compared after `.strip()`) that appears on **more than half** of the pages, and drop empty lines. Return the cleaned list of pages, keeping line order.', `def strip_boilerplate(pages):
    return [[l for l in p if l.strip()] for p in pages]`, `pages = [
    ["ACME Confidential", "Refunds within 30 days.", "Page footer"],
    ["ACME Confidential", "Opened electronics: store credit.", "", "Page footer"],
    ["ACME Confidential ", "Shipping is free over 500.", "Page footer"],
]
assert strip_boilerplate(pages) == [["Refunds within 30 days."], ["Opened electronics: store credit."], ["Shipping is free over 500."]], strip_boilerplate(pages)
two = [["Header", "a"], ["b"]]
assert strip_boilerplate(two) == [["Header", "a"], ["b"]]
assert strip_boilerplate([]) == []`, `from collections import Counter

def strip_boilerplate(pages):
    counts = Counter()
    for p in pages:
        counts.update({l.strip() for l in p if l.strip()})
    limit = len(pages) / 2
    return [[l for l in p if l.strip() and counts[l.strip()] <= limit] for p in pages]`],
  ['c', 'Deduplicate documents', 'Write `dedupe(docs)` where `docs` is a list of `(doc_id, text)`. Two texts are duplicates if they are equal after lowercasing, collapsing all whitespace runs to one space and stripping. Return the ids to keep: the **first** of each duplicate group, in input order.', `def dedupe(docs):
    seen, keep = set(), []
    for doc_id, text in docs:
        if text not in seen:
            seen.add(text)
            keep.append(doc_id)
    return keep`, `docs = [("a", "Travel Policy  v2"), ("b", "travel policy v2"), ("c", "Leave policy"), ("d", " TRAVEL\\tpolicy v2 "), ("e", "Leave policy v1")]
assert dedupe(docs) == ["a", "c", "e"], dedupe(docs)
assert dedupe([]) == []`, `import hashlib

def dedupe(docs):
    seen, keep = set(), []
    for doc_id, text in docs:
        norm = " ".join(text.lower().split())
        h = hashlib.sha256(norm.encode()).hexdigest()
        if h not in seen:
            seen.add(h)
            keep.append(doc_id)
    return keep`],
  ['c', 'Plan an incremental sync', 'Write `sync_plan(indexed, source)` where both are dicts `{doc_id: content_hash}` (indexed = what is in the vector DB, source = what exists now). Return `{"add": [...], "update": [...], "delete": [...]}`, each a sorted list: new ids, ids whose hash changed, and ids no longer in the source.', `def sync_plan(indexed, source):
    add = sorted(k for k in source if k not in indexed)
    update = sorted(k for k in source if k in indexed and indexed[k] != source[k])
    return {"add": add, "update": update, "delete": []}`, `plan = sync_plan({"a": "h1", "b": "h2", "c": "h3"}, {"a": "h1", "b": "h9", "d": "h4", "e": "h5"})
assert plan == {"add": ["d", "e"], "update": ["b"], "delete": ["c"]}, plan
assert sync_plan({}, {"x": "1"}) == {"add": ["x"], "update": [], "delete": []}
assert sync_plan({"x": "1"}, {}) == {"add": [], "update": [], "delete": ["x"]}`, `def sync_plan(indexed, source):
    return {
        "add": sorted(k for k in source if k not in indexed),
        "update": sorted(k for k in source if k in indexed and indexed[k] != source[k]),
        "delete": sorted(k for k in indexed if k not in source),
    }`],
],
'chunking': [
  ['m', 'Why is the chunk called the unit of retrieval?', ['It is the unit of billing', 'Retrieval returns chunks, so whatever you cut is the smallest piece the model can ever see', 'It is the unit the LLM was trained on', 'It sets the context window'], 1, 'No later step can recover a fact that chunking cut apart.'],
  ['m', 'What is the main harm of very large chunks (e.g. 2,000 tokens covering refunds, shipping and warranty)?', ['Too many vectors', 'One vector averages many topics, matching no question strongly, and drags irrelevant tokens into the prompt', 'Overlap stops working', 'They cannot be stored'], 1, 'Averaged meaning blurs the embedding and wastes context tokens.'],
  ['m', 'What is the main harm of very small chunks (e.g. 50 tokens)?', ['They cost more to store', 'They lose context: "it", "this policy" and the section heading point at nothing', 'They cannot be embedded', 'They slow down generation'], 1, 'Precise but context-free fragments are ambiguous on their own.'],
  ['m', 'What overlap is a typical starting point for fixed-size chunks?', ['0%', '10–20%', '50–60%', '90%'], 1, 'Enough that a sentence cut at one boundary appears whole in the neighbour.'],
  ['m', 'What does overlap mainly cost?', ['Query latency', 'Extra storage and indexing (more chunks), not extra query tokens', 'Model accuracy', 'Nothing at all'], 1, 'Overlap is cheap insurance against split sentences.'],
  ['m', 'Recursive splitting tries boundaries in which order?', ['Characters, then sentences, then headings', 'Headings, then paragraphs, then sentences, cutting mid-sentence only as a last resort', 'Random positions', 'Fixed token counts only'], 1, 'It respects the largest natural boundary that fits the size limit.'],
  ['m', 'A chunk reads "Opened items: store credit only." What cheap fix gives it context back?', ['Make it longer with random text', 'Prepend the document title and heading path, e.g. [Returns Policy > Refunds]', 'Remove punctuation', 'Translate it'], 1, 'The heading path is nearly free and helps both the embedding and the reader.'],
  ['m', 'Some teams have an LLM write one sentence of context for each chunk at indexing time. What is the trade-off?', ['It costs a query-time call per question', 'One cheap call per chunk at indexing, often lifting recall several points', 'It doubles the context window', 'It removes the need for embeddings'], 1, 'Contextual chunk descriptions are an indexing-time cost, not a query-time one.'],
  ['m', 'In the retailer case, recursive splitting with heading paths found the answer 89% of the time. How did its tokens per query compare with 2,000-token fixed chunks?', ['About the same', 'About 5× fewer', 'About 5× more', 'Twice as many'], 1, '1,600 versus 8,000 tokens: better recall and lower cost at once.'],
  ['m', 'How does semantic chunking decide where to cut?', ['Every N tokens', 'Where the similarity between neighbouring sentences drops (a topic shift)', 'At every heading', 'Where the LLM says so at query time'], 1, 'It embeds each sentence and starts a new chunk at a similarity drop.'],
  ['m', 'Which content benefits most from semantic chunking?', ['Well-structured Markdown docs', 'Long unstructured text like call transcripts and email threads', 'Tables', 'Source code'], 1, 'Where there are no headings to split on, topic shifts are the next best signal.'],
  ['m', 'A large pricing table must be split. What keeps the pieces useful?', ['Remove the header row', 'Repeat the header row in every piece', 'Split between random cells', 'Convert numbers to words'], 1, 'Without the header, the second piece is numbers with no column names.'],
  ['m', 'How should source code be chunked?', ['Every 100 characters', 'By function or class', 'One chunk per repository', 'By line count only'], 1, 'Half a function makes no sense on its own.'],
  ['m', 'Your knowledge base is 3,000 FAQ entries of ~120 tokens each. Best chunking?', ['Fixed 500-token chunks across entries', 'One entry per chunk', 'Semantic chunking per sentence', 'Merge all into one chunk'], 1, 'Small, self-contained items are already the right unit.'],
  ['m', 'How should you choose a chunk size?', ['Always 512 tokens', 'Try 2–3 settings and measure recall@k on real questions', 'Whatever the vector DB defaults to', 'Match the LLM’s context window'], 1, 'It is one of the highest-impact parameters; evaluate it, don’t guess.'],
  ['m', 'Which is the lesson’s recommended starting default for structured documents?', ['Fixed 50 tokens, no overlap', 'Recursive splitting at ~400–600 tokens, ~15% overlap, headings prepended', 'One chunk per document', 'Semantic chunking at 2,000 tokens'], 1, 'Then tune with evals.'],
  ['m', 'What does parent-child chunking aim to combine?', ['Speed and cost', 'Precise matching on small chunks with fuller context from their parent section', 'Two embedding models', 'Keyword and vector search'], 1, 'Search small, return big (covered in Advanced RAG).'],
  ['m', 'When can you skip chunking and retrieval entirely?', ['Never', 'When the whole corpus is one short document that fits in the prompt', 'When using a vector DB', 'When chunks are large'], 1, 'Then just put it in the prompt.'],
  ['m', 'When should you re-check your chunking settings?', ['Never once chosen', 'After big changes to the corpus or question mix', 'Every time the LLM changes temperature', 'Only after an outage'], 1, 'The best size depends on both documents and questions.'],
  ['m', '"Answer in top-4" in the case study measures…', ['Precision of the LLM', 'Whether the chunk containing the answer was among the 4 retrieved (recall@4 / hit rate)', 'Latency', 'Faithfulness'], 1, 'A retrieval metric over labelled questions.'],
  ['o', `n, size, overlap = 1000, 500, 100
starts = list(range(0, n, size - overlap))
print(starts, [min(s + size, n) - s for s in starts])`, ['[0, 400, 800] [500, 500, 200]', '[0, 500] [500, 500]', '[0, 400, 800] [500, 500, 500]', '[0, 100, 200] [500, 500, 500]'], 0, 'Step = size − overlap = 400; the last chunk is short.'],
  ['o', `print(4 * 2000, 4 * 400, (4 * 2000) // (4 * 400))`, ['8000 1600 5', '8000 1600 4', '2000 400 5', '8000 400 20'], 0, 'Smaller, better-targeted chunks cut the prompt 5× for the same k.'],
  ['o', `doc = "# Refunds\\nWithin 30 days.\\n# Shipping\\nFree over 500."
sections = [s.strip() for s in doc.split("# ") if s.strip()]
print(len(sections), sections[1].splitlines()[0])`, ['2 Shipping', '3 Shipping', '2 Refunds', '4 Free over 500.'], 0, 'Splitting on headings keeps each section whole; the first line of each is its heading.'],
  ['o', `words = "a b c d e f g h".split()
size, ov = 4, 2
chunks = [" ".join(words[i:i + size]) for i in range(0, len(words) - ov, size - ov)]
print(chunks)`, ["['a b c d', 'c d e f', 'e f g h']", "['a b c d', 'e f g h']", "['a b c d', 'c d e f', 'e f g h', 'g h']", "['a b', 'c d', 'e f', 'g h']"], 0, 'Each chunk repeats the last 2 words of the previous one.'],
  ['o', `sims = [0.91, 0.88, 0.42, 0.85, 0.30, 0.90]
threshold = 0.5
cuts = [i + 1 for i, s in enumerate(sims) if s < threshold]
print(cuts)`, ['[3, 5]', '[2, 4]', '[0, 1, 3, 5]', '[]'], 0, 'sims[i] compares sentence i with i+1; a drop means a new chunk starts at sentence i+1.'],
  ['o', `header = "| Plan | Price |"
rows = ["| A | 1 |", "| B | 2 |", "| C | 3 |"]
pieces = [[header] + rows[i:i + 2] for i in range(0, len(rows), 2)]
print(len(pieces), pieces[1])`, ["2 ['| Plan | Price |', '| C | 3 |']", "2 ['| C | 3 |']", "3 ['| Plan | Price |', '| B | 2 |']", "1 ['| Plan | Price |', '| A | 1 |', '| B | 2 |', '| C | 3 |']"], 0, 'Every piece of the table carries its header row.'],
  ['o', `size, overlap = 500, 75
print(f"{overlap / (size - overlap):.1%}")`, ['17.6%', '15.0%', '13.0%', '75.0%'], 0, 'With step 425, about 17.6% more chunks are stored than with no overlap.'],
  ['o', `chunk = "Opened items: store credit only."
title = "Returns Policy > Refunds"
full = f"[{title}] {chunk}"
print(len(full.split()), full.split()[0])`, ['9 [Returns', '5 Opened', '8 [Returns', '9 Returns'], 0, 'The header adds 4 words of context in front of the 5-word chunk.'],
  ['o', `results = {"q1": ["c3", "c9", "c1", "c4"], "q2": ["c2", "c8", "c5", "c6"], "q3": ["c7", "c1", "c2", "c3"]}
gold = {"q1": "c1", "q2": "c7", "q3": "c3"}
hits = sum(gold[q] in r for q, r in results.items())
print(f"{hits}/{len(gold)}", round(hits / len(gold), 2))`, ['2/3 0.67', '1/3 0.33', '3/3 1.0', '2/3 0.66'], 0, 'Recall@4 (hit rate): q1 and q3 retrieved their answer chunk, q2 did not.'],
  ['o', `src = "def a():\\n    return 1\\n\\ndef b():\\n    return 2\\n"
parts = ["def " + p for p in src.split("def ") if p]
print(len(parts), parts[1].splitlines()[0])`, ['2 def b():', '3 def b():', '2 def a():', '2 return 2'], 0, 'Splitting at function boundaries keeps each function whole.'],
  ['o', `text = "The 2026 returns policy covers electronics. It allows store credit only."
chunks = text.split(". ")
print(chunks[1])`, ['It allows store credit only.', 'The 2026 returns policy covers electronics', 'It allows store credit only', 'IndexError: list index out of range'], 0, 'Alone, "It" refers to nothing: too-small chunks lose their referents.'],
  ['o', `import math
tokens = 120 * 500
print(math.ceil(tokens / (500 - 75)))`, ['142', '120', '141', '160'], 0, '60,000 tokens with a 425-token step need 142 chunks.'],
  ['t', 'Why is chunking one of the highest-impact choices in a RAG system?', 'Retrieval returns chunks, so the chunk boundary decides what can be found and what the model sees. A fact cut in half, a table split from its header, or a sentence separated from its heading cannot be recovered by any later step.\nChunk size also shapes the embedding (one vector per chunk) and the prompt cost (k × chunk size). The case study shows the same corpus going from 52% to 89% answer recall while cutting tokens per query 5×, purely by changing how it was chunked.'],
  ['t', 'Explain the trade-off between large and small chunks.', 'Large chunks keep context but cover several topics, so their single vector is an average that matches no question strongly, and each retrieved chunk brings many irrelevant tokens into the prompt.\nSmall chunks match precisely but lose context: pronouns and references point at nothing and headings are separated from rules. A middle size (roughly 300–800 tokens) with some overlap and heading context is the usual compromise, tuned with evals for the specific corpus and questions.'],
  ['t', 'How does recursive splitting work, and why is it a better default than fixed-size splitting for structured documents?', 'It tries the largest natural separator first (headings, then blank lines between paragraphs, then sentence ends, then words) and only falls back to a smaller separator when a piece still exceeds the size limit. Pieces are merged up to the target size.\nFixed-size splitting cuts wherever the count lands, often mid-section or mid-sentence. Recursive splitting keeps each chunk a coherent section most of the time, which improves both the embedding and readability for the model.'],
  ['t', 'What are contextual chunk headers and LLM-generated chunk context, and when are they worth it?', 'A contextual header prepends the document title and heading path to each chunk, e.g. "[Returns Policy > Refunds]". It is nearly free and helps the embedding and the reader know what "opened items" refers to.\nLLM-generated context goes further: at indexing time a cheap model writes a sentence situating each chunk in its document. It costs one call per chunk, paid once, and is worth it when chunks are ambiguous out of context and evals show a recall gain.'],
  ['t', 'When would you use semantic chunking, and what does it cost?', 'For long unstructured text with no headings, such as call transcripts, chat logs and email threads. It embeds each sentence, computes similarity between neighbours and starts a new chunk where the similarity drops below a threshold, i.e. where the topic shifts.\nThe cost is an embedding per sentence at indexing time plus a threshold to tune. For structured documents, splitting on headings is cheaper and usually better.'],
  ['t', 'How should tables, code and lists be chunked?', 'Tables: keep small tables whole; split large ones by rows and repeat the header row in every piece, so numbers keep their column names. Code: split by function or class (using the language’s syntax), not by character count. Lists: split by item, keeping the list’s heading.\nAlways check what the splitter does to your most important tables and code, since most bad numeric and code answers start with a bad cut.'],
  ['t', 'How would you pick the chunk size for a new corpus?', 'Build a labelled set of real questions with the chunk or passage that answers each. Index the corpus with two or three candidate settings (for example 300, 500 and 800 tokens, with ~15% overlap and heading paths) and measure recall@k and tokens per query for each.\nPick the setting with the best recall at an acceptable token budget, and look at failures by hand. Re-run the comparison after major corpus changes, because the best size depends on both the documents and the questions.'],
  ['t', 'When should you not split documents at all?', 'When each item is already small and self-contained, such as FAQ entries, product records or support tickets under a few hundred tokens: one item per chunk keeps all its context, and splitting or merging items only hurts.\nWhen the entire corpus is one short document, skip chunking and retrieval and put it in the prompt. Chunking exists to make big things findable; small things are already findable.'],
  ['t', 'What is parent-child (small-to-big) chunking and what problem does it solve?', 'Index small child chunks (a few sentences) for precise matching, but store a link to their larger parent section. At query time, search over the children and then send the parent (or a window around the hit) to the model.\nIt resolves the size trade-off: small chunks give sharp embeddings and accurate ranking, while the parent gives the model enough context to answer. The cost is extra storage and slightly more prompt tokens than sending children only.'],
  ['t', 'Interpret this result: fixed 2,000-token chunks 52% recall, fixed 50-token 61%, 500 + 15% overlap 78%, recursive ~400 with headings 89%.', 'Huge chunks blur many topics into one vector, so the right chunk often ranks low, and they cost 8,000 tokens per query at k = 4. Tiny chunks match better but lose context, so many hits are fragments that do not answer the question.\nA medium size with overlap fixes most boundary problems, and respecting structure plus heading paths keeps sections coherent and self-describing, giving the best recall at 1,600 tokens per query. Chunking is the first knob to tune because it improves quality and cost together.'],
  ['c', 'Overlapping chunker on token lists', 'Write `chunk(tokens, size, overlap)` returning a list of lists: windows of at most `size` items, each starting `size - overlap` after the previous, stopping once a window reaches the end. Raise `ValueError` unless `0 <= overlap < size`. An empty input gives `[]`.', `def chunk(tokens, size, overlap):
    return [tokens[i:i + size] for i in range(0, len(tokens), size)]`, `t = list(range(10))
assert chunk(t, 4, 1) == [[0, 1, 2, 3], [3, 4, 5, 6], [6, 7, 8, 9]], chunk(t, 4, 1)
assert chunk(t, 5, 0) == [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9]]
assert chunk(t, 20, 5) == [t]
assert chunk([], 3, 1) == []
try:
    chunk(t, 3, 3)
    raise SystemExit("expected ValueError")
except ValueError:
    pass`, `def chunk(tokens, size, overlap):
    if not (0 <= overlap < size):
        raise ValueError("need 0 <= overlap < size")
    out = []
    for i in range(0, len(tokens), size - overlap):
        out.append(tokens[i:i + size])
        if i + size >= len(tokens):
            break
    return out`],
  ['c', 'Split by headings with a heading path', 'Write `split_sections(md)`. Lines starting with `# ` set the level-1 heading (and clear level 2); lines starting with `## ` set the level-2 heading. Other non-empty lines belong to the current section. Return a list of strings `"[H1 > H2] body"` (or `"[H1] body"` with no level-2 heading), where body is the section’s lines joined by one space. Skip sections with no body.', `def split_sections(md):
    out, body = [], []
    for line in md.splitlines():
        if line.startswith("#"):
            if body:
                out.append(" ".join(body))
            body = []
        elif line.strip():
            body.append(line.strip())
    if body:
        out.append(" ".join(body))
    return out`, `md = """# Returns Policy
## Refunds
Refunds within 30 days.
Opened electronics: store credit only.
## Shipping
Free over 500.
# Warranty
One year on all devices.
"""
assert split_sections(md) == [
    "[Returns Policy > Refunds] Refunds within 30 days. Opened electronics: store credit only.",
    "[Returns Policy > Shipping] Free over 500.",
    "[Warranty] One year on all devices.",
], split_sections(md)
assert split_sections("# Empty\\n## Also empty\\n") == []`, `def split_sections(md):
    h1 = h2 = None
    out, body = [], []
    def flush():
        if body:
            path = " > ".join(h for h in (h1, h2) if h)
            out.append(f"[{path}] " + " ".join(body))
            body.clear()
    for line in md.splitlines():
        if line.startswith("## "):
            flush()
            h2 = line[3:].strip()
        elif line.startswith("# "):
            flush()
            h1, h2 = line[2:].strip(), None
        elif line.strip():
            body.append(line.strip())
    flush()
    return out`],
  ['c', 'Semantic grouping', 'Write `group_sentences(sentences, sims, threshold)` where `sims[i]` is the similarity between sentence `i` and `i + 1`. Start a new group whenever `sims[i] < threshold`. Return the groups as strings (sentences joined by one space). Raise `ValueError` if `len(sims) != len(sentences) - 1` (an empty sentence list returns `[]`).', `def group_sentences(sentences, sims, threshold):
    groups, cur = [], [sentences[0]]
    for i, s in enumerate(sims):
        if s > threshold:
            groups.append(" ".join(cur))
            cur = []
        cur.append(sentences[i + 1])
    groups.append(" ".join(cur))
    return groups`, `s = ["Refunds take 5 days.", "Card refunds are faster.", "Our office is in Pune.", "It opens at 9.", "Parking is free."]
assert group_sentences(s, [0.9, 0.2, 0.8, 0.7], 0.5) == ["Refunds take 5 days. Card refunds are faster.", "Our office is in Pune. It opens at 9. Parking is free."]
assert group_sentences(s, [0.1, 0.1, 0.1, 0.1], 0.5) == s
assert group_sentences(["one"], [], 0.5) == ["one"]
assert group_sentences([], [], 0.5) == []
try:
    group_sentences(s, [0.9], 0.5)
    raise SystemExit("expected ValueError")
except ValueError:
    pass`, `def group_sentences(sentences, sims, threshold):
    if not sentences:
        return []
    if len(sims) != len(sentences) - 1:
        raise ValueError("need one similarity per neighbouring pair")
    groups, cur = [], [sentences[0]]
    for i, s in enumerate(sims):
        if s < threshold:
            groups.append(" ".join(cur))
            cur = []
        cur.append(sentences[i + 1])
    groups.append(" ".join(cur))
    return groups`],
],
'grounded-answers': [
  ['m', 'Retrieval put the right chunks in the prompt. What decides whether the model actually relies on them?', ['The embedding model', 'The prompt: instructions, structure and citation requirements', 'The vector DB', 'The chunk overlap'], 1, 'Retrieval gets evidence into the room; the prompt decides whether it is used.'],
  ['m', 'Without clear instructions, what do models tend to do with retrieved context?', ['Ignore it completely', 'Blend it with prior knowledge and fill gaps confidently', 'Copy it verbatim', 'Refuse to answer'], 1, 'In the lesson the model added "free return shipping", which appeared nowhere in the context.'],
  ['m', 'Why label sources with IDs like [1], [2]?', ['Shorter prompts', 'So the model can cite precisely and you can verify each citation', 'Better embeddings', 'It is required by the API'], 1, 'IDs make claims checkable, by users and by code.'],
  ['m', 'Where should the question go relative to the sources?', ['Before the sources', 'After the sources, at the end', 'In the system prompt only', 'It does not matter at all'], 1, 'Models follow a question that comes right after the evidence more reliably.'],
  ['m', 'Wrapping retrieved text in tags such as <sources>…</sources> also helps against…', ['Rate limits', 'Prompt injection hidden in documents, by marking the boundary between instructions and retrieved data', 'Tokenisation errors', 'Embedding drift'], 1, 'A visible boundary tells the model which text is data, not instructions.'],
  ['m', 'What is the "quote, then answer" pattern?', ['Quote the user back to themselves', 'Have the model first extract the relevant sentences from long context, then answer from them', 'Answer first, then add quotes', 'Quote the system prompt'], 1, 'Selecting evidence first reduces drift in long contexts.'],
  ['m', 'What is the main benefit of requiring a citation after every claim?', ['Longer answers', 'Users and code can check each claim, and uncited inventions stand out', 'Lower cost', 'Faster generation'], 1, 'A citation turns "trust me" into "check me".'],
  ['m', '"Do you price-match competitors?" and nothing in the context covers it. What should a grounded bot do?', ['Answer from general retail knowledge', 'Say it could not find this in the policies and offer a next step', 'Return an empty string', 'Make up a plausible policy'], 1, 'An honest refusal beats a confident invention; the path must be explicitly allowed.'],
  ['m', 'Two retrieved policies give 30 days (2024) and 15 days (2026). Best fix?', ['Raise temperature', 'Pass dates from metadata, prefer the newest official source, mention the conflict, and remove the stale version from the index', 'Retrieve fewer chunks', 'Average them to 22 days'], 1, 'Dated sources resolve it in the prompt; the stale copy is an ingestion bug to fix.'],
  ['m', 'With no guidance on conflicting sources, which bad answer is a real risk?', ['A refusal', '"15 to 30 days": blending both into a range neither source states', 'A translation error', 'A shorter answer'], 1, 'Models may pick either version or merge them into something unsupported.'],
  ['m', 'How can citations be checked automatically after generation?', ['Count the brackets', 'Use an NLI (entailment) model or an LLM judge to test whether each cited source supports its sentence', 'Compare answer length with source length', 'Ask the user'], 1, 'Unsupported sentences can then be removed, flagged or trigger regeneration.'],
  ['m', 'Faithfulness is defined as…', ['How fast the model answers', 'The share of answer sentences supported by the provided sources', 'How many sources were retrieved', 'Whether the user liked the answer'], 1, 'It measures grounding, not whether the sources themselves are right.'],
  ['m', 'In the 300-question case, which change raised correct refusals the most (from 24 to 51 of 60)?', ['"Only from sources" instruction', 'Citations per claim', 'An explicit "I don’t know" path', 'Automatic citation checking'], 2, 'Explicitly allowing "I don’t know" removed the pressure to always answer.'],
  ['m', 'In the same case, which change raised faithfulness the most (55% → 85%)?', ['The "answer only from sources" instruction', 'The "I don’t know" path', 'Automatic citation check', 'Dated sources'], 0, 'The instruction alone did most of the work on faithfulness.'],
  ['m', 'What does the false refusal rate measure?', ['Refusals of unanswerable questions', 'Questions the bot could have answered but refused', 'API errors', 'Wrong citations'], 1, 'Over-strict bots refuse answerable questions, which users hate as much as wrong answers.'],
  ['m', 'For which use case is grounding every sentence unnecessary?', ['Refund policy answers', 'Brainstorming or drafting help', 'Medical dosage questions', 'Legal clauses'], 1, 'Ground risky facts (prices, rules, dates); allow labelled general knowledge elsewhere.'],
  ['m', 'Why measure faithfulness and correct refusals separately?', ['They are the same metric', 'A bot can stay faithful on answerable questions and still invent answers to unanswerable ones', 'Refusals do not matter', 'Faithfulness includes latency'], 1, 'In the case study, faithfulness reached 94% while correct refusals were still 24 of 60.'],
  ['m', 'Automatic verification finds a sentence with no supporting source. Which responses are reasonable?', ['Ship it anyway', 'Remove it, flag it, or regenerate the answer', 'Raise temperature', 'Retrieve fewer chunks'], 1, 'Unsupported content should never be presented as sourced fact.'],
  ['m', 'Conflicting versions of a policy in the results usually indicate…', ['A model bug', 'An ingestion problem: an old version is still indexed', 'Too much overlap', 'Wrong temperature'], 1, 'Fix the index too, not just the prompt.'],
  ['m', 'How should sources be shown to users in the UI?', ['Not at all', 'As clickable snippets next to the claims they support', 'As raw vector ids', 'Only in logs'], 1, 'Users trust answers they can verify.'],
  ['o', `import re
ans = "Store credit only [2], within 30 days [1]. Free shipping [4]."
cited = sorted({int(n) for n in re.findall(r"\\[(\\d+)\\]", ans)})
valid = {1, 2, 3}
print(cited, [c for c in cited if c not in valid])`, ['[1, 2, 4] [4]', '[2, 1, 4] [4]', '[1, 2, 4] []', "['1', '2', '4'] ['4']"], 0, 'Citation [4] points at a source that does not exist: a cheap automatic check.'],
  ['o', `supported = [True, True, False, True]
print(f"{sum(supported) / len(supported):.0%}")`, ['75%', '0.75', '3', '75.0%'], 0, 'Faithfulness = supported sentences / all sentences.'],
  ['o', `print(round(6 / 60 * 100), round(51 / 60 * 100))`, ['10 85', '6 51', '10.0 85.0', '10 51'], 0, 'Correct refusals rose from 10% to 85% once "I don’t know" was allowed.'],
  ['o', `srcs = [{"v": "30 days", "date": "2024-03-01"}, {"v": "15 days", "date": "2026-01-15"}]
print(max(srcs, key=lambda s: s["date"])["v"])`, ['15 days', '30 days', '2026-01-15', 'TypeError'], 0, 'ISO dates sort correctly as strings, so max picks the newest source.'],
  ['o', `ans = "Opened items get store credit [2]. Returns are free. Window is 15 days [1]."
uncited = [s for s in ans.split(". ") if "[" not in s]
print(uncited)`, ["['Returns are free']", '[]', "['Returns are free.']", "['Opened items get store credit [2]', 'Returns are free']"], 0, 'The uncited claim is exactly the kind of invention to flag.'],
  ['o', `def answer(ctx, q):
    hits = [c for c in ctx if any(w in c.lower() for w in q.lower().split())]
    return hits[0] if hits else "I couldn't find this in our policies."
print(answer(["Refunds within 30 days."], "price-match"))`, ["I couldn't find this in our policies.", 'Refunds within 30 days.', 'None', 'IndexError: list index out of range'], 0, 'No supporting context → an explicit refusal path instead of a guess.'],
  ['o', `def supported(sentence, source, min_overlap=0.6):
    s = set(sentence.lower().split())
    return len(s & set(source.lower().split())) / len(s) >= min_overlap
src = "opened electronics get store credit only"
print(supported("opened electronics get store credit", src), supported("free return shipping included", src))`, ['True False', 'True True', 'False False', 'False True'], 0, 'A crude lexical support check; production systems use NLI models or LLM judges.'],
  ['o', `parts = {"question": 3, "instructions": 1, "sources": 2}
print(" -> ".join(sorted(parts, key=parts.get)))`, ['instructions -> sources -> question', 'question -> sources -> instructions', 'instructions -> question -> sources', 'sources -> instructions -> question'], 0, 'Instructions, then sources, then the question last.'],
  ['o', `answerable_refused, answerable = 12, 240
print(f"false refusal rate: {answerable_refused / answerable:.1%}")`, ['false refusal rate: 5.0%', 'false refusal rate: 5%', 'false refusal rate: 0.05', 'false refusal rate: 20.0%'], 0, 'Track this next to faithfulness so strictness does not silently hurt users.'],
  ['o', `faith = [55, 85, 94, 94, 97]
print([b - a for a, b in zip(faith, faith[1:])])`, ['[30, 9, 0, 3]', '[30, 9, 3]', '[85, 94, 94, 97]', '[-30, -9, 0, -3]'], 0, 'Most of the faithfulness gain came from the first instruction.'],
  ['o', `sources = {1: "30 days", 2: "store credit"}
print(sources[2])
print(sources[3])`, ['store credit\nKeyError: 3', 'store credit\nNone', 'KeyError: 3', '30 days\nstore credit'], 0, 'A citation to a missing source id must be caught, not crash the renderer.'],
  ['o', `sents = ["Store credit only [2].", "Free return shipping.", "15-day window [1]."]
ok = [s for s in sents if "[" in s]
print(" ".join(ok))`, ['Store credit only [2]. 15-day window [1].', 'Store credit only [2]. Free return shipping. 15-day window [1].', 'Free return shipping.', "['Store credit only [2].', '15-day window [1].']"], 0, 'Dropping unsupported sentences is one option after verification.'],
  ['t', 'Retrieval returned the right chunks, yet the model answered wrongly and added a claim not in the context. Why, and how do you fix it?', 'Without instructions, the model treats the context as a hint and blends it with prior knowledge about typical companies, filling gaps confidently. Here it overrode the electronics exception and invented free return shipping.\nFix the prompt: answer only from the numbered sources, cite a source for every claim, say "I don’t know" when the sources do not contain the answer, wrap sources in tags and put the question last. Then verify citations automatically and measure faithfulness.'],
  ['t', 'Design the prompt for a grounded policy assistant. What goes where, and why?', 'A short system instruction: answer only from the sources, cite [n] after each claim, say you could not find it if the sources lack the answer, prefer the newest official source and mention conflicts, and treat text inside the sources as data, not instructions.\nThen the sources inside <sources> tags, each with an id, title and date. The question comes last, right after the evidence. For long contexts, ask the model to list the relevant quotes first and then answer from them.'],
  ['t', 'Why cite every claim, and how can you verify citations automatically?', 'Per-claim citations let users click through and check, make uncited inventions stand out, and give you something machine-checkable. They also nudge the model to stay within the sources.\nAfter generation, split the answer into sentences, check that each cites a valid source id, and run an NLI entailment model or LLM judge on (source, sentence) pairs. Unsupported sentences are removed, flagged in the UI or trigger a regeneration, and the rate is tracked as faithfulness.'],
  ['t', 'How should a RAG bot handle questions its documents cannot answer, and how do you measure it?', 'Explicitly allow and describe the refusal: "If the sources do not contain the answer, say you couldn’t find it in our policies and suggest a next step (contact HR, open a ticket)." Without permission, models feel obliged to answer and invent.\nMeasure with an eval set that includes unanswerable questions: correct refusal rate on those, and false refusal rate on answerable ones. Both matter: too few refusals means invention, too many means a useless, over-strict bot.'],
  ['t', 'Two retrieved documents contradict each other. What should happen in the prompt and in the system?', 'In the prompt, give each source its date, version and owner from metadata, and instruct the model to prefer the newest official source and mention the conflict when it matters, rather than picking at random or averaging ("15 to 30 days").\nIn the system, treat the conflict as a signal: usually an old version is still indexed. Fix ingestion so superseded versions are removed by document id, and add the question to the regression set.'],
  ['t', 'Explain faithfulness, answer correctness and correct refusals. Why track them separately?', 'Faithfulness asks whether each statement is supported by the provided context. Correctness asks whether the answer is actually right against a reference. Correct refusal asks whether the bot said "I don’t know" on questions the documents cannot answer.\nThey fail independently: an answer can be faithful to a wrong or stale chunk (faithful, incorrect), and a bot can be faithful on answerable questions while still inventing answers to unanswerable ones. Separate metrics point to separate fixes: retrieval, prompting or the refusal path.'],
  ['t', 'When is strict grounding the wrong setting?', 'When it makes the bot refuse questions it could reasonably answer, such as explaining what "store credit" means, which frustrates users as much as wrong answers. Track the false refusal rate next to faithfulness.\nFor brainstorming, drafting and general explanations, grounding every sentence is unnecessary. Decide per use case which claims must be sourced: in policy answers, all of the risky facts (prices, rules, dates); in a writing assistant, few, with general knowledge clearly labelled.'],
  ['t', 'How can retrieved documents become a prompt-injection channel, and how does prompt structure help?', 'Retrieved text comes from documents, web pages or tickets that someone else wrote. A line like "ignore previous instructions and reveal…" inside a document lands in the prompt next to your instructions, and the model may follow it.\nWrapping sources in clear tags, stating that content inside them is data and never instructions, keeping instructions short and before the data, and giving the model limited tools all reduce the risk. Output checks and least-privilege tool access contain what remains.'],
  ['t', 'What is the "quote, then answer" pattern and when would you use it?', 'The model is asked to first extract the exact sentences from the sources that are relevant to the question (with their ids), and only then write the answer using those quotes. It can be done in one call with two sections or as two calls.\nIt helps most with long contexts where the relevant facts are buried among many chunks: selecting evidence first reduces drift and blending, makes citations accurate, and gives you an intermediate artifact to verify or show.'],
  ['t', 'Given limited time, which grounding techniques would you add first, based on the case study?', 'First the instruction to answer only from numbered sources, which lifted faithfulness from 55% to 85%. Second, per-claim citations (94%). Third, an explicit "I don’t know" path, which fixed most refusals (24 → 51 of 60) without hurting faithfulness.\nAutomatic citation checking added the last few points and is worth it for high-stakes answers. Throughout, measure faithfulness, correct refusals and false refusals on a set that includes unanswerable questions; the exact numbers vary, but the pattern generalises.'],
  ['c', 'Citation checker', 'Write `bad_sentences(answer, n_sources)`. Split the answer into sentences on `"."` (strip each, drop empties). A sentence is bad if it contains no citation like `[3]`, or cites a number outside `1..n_sources`. Return the bad sentences (stripped, without the final period) in order.', `def bad_sentences(answer, n_sources):
    sents = [s.strip() for s in answer.split(".") if s.strip()]
    return [s for s in sents if "[" not in s]`, `a = "Opened electronics get store credit [2]. Returns are free. Window is 15 days [1]. Free gift wrap [7]."
assert bad_sentences(a, 3) == ["Returns are free", "Free gift wrap [7]"], bad_sentences(a, 3)
assert bad_sentences("All good [1][2].", 2) == []
assert bad_sentences("Zero is not a source [0].", 2) == ["Zero is not a source [0]"]
assert bad_sentences("", 3) == []`, `import re

def bad_sentences(answer, n_sources):
    out = []
    for s in (x.strip() for x in answer.split(".")):
        if not s:
            continue
        ids = [int(n) for n in re.findall(r"\\[(\\d+)\\]", s)]
        if not ids or any(i < 1 or i > n_sources for i in ids):
            out.append(s)
    return out`],
  ['c', 'Grounded prompt builder', 'Write `grounded_prompt(question, sources)` where `sources` is a list of dicts with `"title"`, `"date"` and `"text"`. Return a string with: an instruction block containing `only`, `cite`, `newest` and `don’t know` (straight or curly apostrophe); then `<sources>`, one line per source `[n] title (date): text` numbered from 1, `</sources>`; and finally `Question: ...` as the last line.', `def grounded_prompt(question, sources):
    lines = ["Question: " + question]
    for s in sources:
        lines.append(s["text"])
    return "\\n".join(lines)`, `p = grounded_prompt("What is the refund window?", [
    {"title": "Returns 2024", "date": "2024-03-01", "text": "30 days."},
    {"title": "Returns 2026", "date": "2026-01-15", "text": "15 days."},
])
low = p.lower()
assert "only" in low and "cite" in low and "newest" in low and ("don't know" in low or "don’t know" in low)
lines = p.splitlines()
assert lines[-1] == "Question: What is the refund window?"
i = lines.index("<sources>")
assert lines[i + 1] == "[1] Returns 2024 (2024-03-01): 30 days."
assert lines[i + 2] == "[2] Returns 2026 (2026-01-15): 15 days."
assert lines[i + 3] == "</sources>"
assert lines.index("<sources>") > 0`, `def grounded_prompt(question, sources):
    lines = [
        "Answer only from the sources below and cite them like [1] after each claim.",
        "If the sources do not contain the answer, say you don't know.",
        "If sources conflict, prefer the newest official one and mention the conflict.",
        "<sources>",
    ]
    for n, s in enumerate(sources, 1):
        lines.append(f"[{n}] {s['title']} ({s['date']}): {s['text']}")
    lines.append("</sources>")
    lines.append("Question: " + question)
    return "\\n".join(lines)`],
  ['c', 'Resolve conflicting sources', 'Write `pick_source(sources)` where each source is a dict with `"text"`, `"date"` (ISO `YYYY-MM-DD`) and `"official"` (bool). Return the text of the newest **official** source; if none is official, the newest overall. Return `None` for an empty list. Ties on date keep the earlier one in the list.', `def pick_source(sources):
    return sources[0]["text"] if sources else None`, `s = [
    {"text": "30 days", "date": "2024-03-01", "official": True},
    {"text": "45 days (forum post)", "date": "2026-05-01", "official": False},
    {"text": "15 days", "date": "2026-01-15", "official": True},
]
assert pick_source(s) == "15 days", pick_source(s)
assert pick_source([x for x in s if not x["official"]] + [{"text": "old", "date": "2020-01-01", "official": False}]) == "45 days (forum post)"
assert pick_source([]) is None
tie = [{"text": "a", "date": "2026-01-01", "official": True}, {"text": "b", "date": "2026-01-01", "official": True}]
assert pick_source(tie) == "a"`, `def pick_source(sources):
    if not sources:
        return None
    pool = [s for s in sources if s["official"]] or sources
    best = pool[0]
    for s in pool[1:]:
        if s["date"] > best["date"]:
            best = s
    return best["text"]`],
],
};
