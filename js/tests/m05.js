// Test Yourself · Advanced RAG
export default {
'query-transformation': [
  ['m', 'Why does embedding "and what about for contractors?" as-is retrieve poorly?', ['It is too long', 'It only makes sense with the previous turn (leave policy), so it searches for contractors in general', 'Embeddings cannot handle questions', 'Question marks break the vector'], 1, 'Follow-ups are missing the context that tells retrieval what the topic is.'],
  ['m', 'A user asks about "time off"; the policy says "leave entitlement". What is this problem called?', ['Context overflow', 'Vocabulary mismatch', 'Lost in the middle', 'Prompt injection'], 1, 'Users and documents use different words; embeddings bridge only part of the gap.'],
  ['m', 'What does query rewriting with chat history produce?', ['A longer answer', 'A standalone query such as "leave policy for contractors 2026"', 'A new embedding model', 'A list of filters only'], 1, 'A small LLM call folds the conversation into a self-contained search query.'],
  ['m', 'Which model is usually right for query rewriting?', ['The largest available model', 'A fast, cheap model: it is a short task', 'An embedding model', 'A cross-encoder'], 1, 'Rewriting sits on the latency path of every turn, so keep it small.'],
  ['m', 'What does multi-query retrieval do?', ['Retrieves once with a longer query', 'Generates 3–5 paraphrases, retrieves for each and merges the lists', 'Queries multiple LLMs', 'Splits the corpus into shards'], 1, 'Different phrasings hit different chunks, raising recall.'],
  ['m', 'Why merge multi-query results by rank instead of by score?', ['Ranks are faster to compute', 'Scores from different queries (or retrievers) are not comparable, but ranks are', 'Scores are always zero', 'LangChain requires it'], 1, 'Rank-based fusion avoids normalising incompatible score scales.'],
  ['m', 'In reciprocal rank fusion, what does a chunk receive for each list it appears in?', ['Its raw similarity', '1 / (60 + rank)', 'rank / 60', '60 − rank'], 1, 'Scores are summed across lists; k = 60 is the usual constant.'],
  ['m', 'Under RRF, which chunk wins: one ranked 2nd, 1st and 3rd in three lists, or one ranked 1st in a single list?', ['The single first place', 'The one appearing in three lists', 'They tie', 'It depends on the embedding model'], 1, 'Agreement across phrasings is strong evidence: ~0.048 versus ~0.016.'],
  ['m', 'Why is RRF the default for multi-query and hybrid search?', ['It uses an LLM', 'It needs no tuning and no score normalisation', 'It is the only exact method', 'It reduces index size'], 1, 'Simple, robust and parameter-light.'],
  ['m', 'What does HyDE embed and search with?', ['The question', 'A hypothetical answer written by an LLM', 'The chat history', 'The document titles'], 1, 'Answers look like documents, so they match documents better than questions do.'],
  ['m', 'What is the main risk of HyDE?', ['It shows fake answers to users', 'The model’s guess can drift off-domain and pull the wrong documents', 'It cannot be cached', 'It requires fine-tuning'], 1, 'The fake answer is never shown, but a wrong guess searches in the wrong place. Test it on your data.'],
  ['m', '"Compare leave for contractors vs interns in Pune and Berlin." Which transform fits?', ['HyDE', 'Decomposition into sub-queries, retrieving for each', 'Nothing; one embedding is enough', 'Lower temperature'], 1, 'Four sub-questions need four retrievals; one vector cannot match them all.'],
  ['m', 'What does a self-query step extract from "Leave rules for Berlin updated since 2025"?', ['A HyDE answer', 'A search string plus structured filters (city = Berlin, updated ≥ 2025)', 'A list of paraphrases', 'A re-ranking score'], 1, 'Similarity search is bad at exact constraints; metadata filters are perfect at them.'],
  ['m', 'What safeguard should accompany LLM-generated filters?', ['None', 'Give the LLM the allowed fields and values, and validate its output before running the query', 'Run them without checking for speed', 'Convert them to embeddings'], 1, 'Invalid or invented filter values can silently return nothing.'],
  ['m', 'In the HR case study, which transform did the team run on every turn?', ['HyDE', 'Multi-query', 'Query rewriting', 'Decomposition'], 2, 'Rewriting helped every follow-up for one cheap call; multi-query ran only when first-pass scores were low.'],
  ['m', 'Raw question recall@5 was 42% and rewriting lifted it to 71%. What did rewriting cost?', ['Nothing', 'One extra LLM call and about 0.3 s', 'Four extra searches', 'A re-index'], 1, 'p50 latency went from 0.3 s to 0.6 s with one extra call.'],
  ['m', 'Which failure-mode → transform pairing is right?', ['Follow-ups → HyDE', 'Constraints in the text → self-query filters', 'Exact SKU lookup → multi-query', 'Compound questions → rewriting only'], 1, 'Follow-ups → rewrite; vocabulary mismatch → multi-query/HyDE; compound → decompose; constraints → filters.'],
  ['m', 'When should you search with the raw question?', ['Always', 'For exact lookups like an order number or error code, well-formed single-turn queries, or latency-critical paths', 'Only for follow-ups', 'Never'], 1, 'Rewriting can only damage an exact key term.'],
  ['m', 'What is a cheap way to decide when a transform is worth its call?', ['Always run all transforms', 'A small classifier (is this a follow-up? compound?) or low first-pass scores', 'Random sampling', 'Ask the user'], 1, 'Conditional transforms keep latency low on easy queries.'],
  ['m', 'What happens if you stack every transform on every request?', ['Recall always reaches 100%', 'A 1-second answer can become 5 seconds, with extra cost, for gains you have not measured', 'Nothing changes', 'Embeddings get smaller'], 1, 'Measure each transform’s recall gain before making it default.'],
  ['o', `def rrf(lists, k=60):
    s = {}
    for lst in lists:
        for r, d in enumerate(lst, 1):
            s[d] = s.get(d, 0) + 1 / (k + r)
    return s
s = rrf([["a", "b"], ["b", "c"], ["b"]])
print(max(s, key=s.get), round(s["b"], 4))`, ['b 0.0489', 'a 0.0164', 'b 0.0484', 'b 3'], 0, 'b appears in all three lists (ranks 2, 1, 1): 1/62 + 1/61 + 1/61.'],
  ['o', `print(round(1 / (60 + 1), 3), round(1 / 62 + 1 / 61 + 1 / 63, 3))`, ['0.016 0.048', '0.017 0.05', '0.016 0.016', '1.0 3.0'], 0, 'A single first place is worth far less than three good placements.'],
  ['o', `lists = [["c1", "c2"], ["c2", "c3"], ["c1", "c4"]]
merged = list(dict.fromkeys(c for l in lists for c in l))
print(merged)`, ["['c1', 'c2', 'c3', 'c4']", "['c1', 'c2', 'c2', 'c3', 'c1', 'c4']", "['c4', 'c3', 'c2', 'c1']", "{'c1', 'c2', 'c3', 'c4'}"], 0, 'dict.fromkeys deduplicates while keeping first-seen order.'],
  ['o', `docs = [{"city": "Berlin", "year": 2024}, {"city": "Berlin", "year": 2025}, {"city": "Pune", "year": 2026}]
f = {"city": "Berlin", "min_year": 2025}
print(sum(d["city"] == f["city"] and d["year"] >= f["min_year"] for d in docs))`, ['1', '2', '3', '0'], 0, 'Exact filters apply both constraints precisely, something similarity search cannot guarantee.'],
  ['o', `allowed = {"city": {"Berlin", "Pune"}}
llm = {"city": "Munich"}
bad = [k for k, v in llm.items() if v not in allowed.get(k, set())]
print(bad or "ok")`, ["['city']", 'ok', "['Munich']", '[]'], 0, 'Validate LLM-extracted filters against allowed values before querying.'],
  ['o', `steps = {"retrieve+generate": 0.3, "rewrite": 0.3, "hyde": 0.5}
print(round(sum(steps.values()), 1))`, ['1.1', '0.3', '0.8', '1.0'], 0, 'Every transform adds its call to the latency budget.'],
  ['o', `groups = ["contractors", "interns"]
cities = ["Pune", "Berlin"]
subs = [f"leave for {g} in {c}" for g in groups for c in cities]
print(len(subs), subs[1])`, ['4 leave for contractors in Berlin', '4 leave for interns in Pune', '2 leave for contractors in Berlin', '4 leave for contractors in Pune'], 0, 'Decomposition: one sub-query per combination, each retrieved separately.'],
  ['o', `import re
def needs_rewrite(q):
    return not re.fullmatch(r"[A-Z]{2,4}-[0-9]+", q.strip())
print(needs_rewrite("ORD-55812"), needs_rewrite("and for interns?"))`, ['False True', 'True True', 'True False', 'False False'], 0, 'Exact identifiers skip rewriting; follow-ups get it.'],
  ['o', `raw, rewrite = 0.42, 0.71
print(f"+{(rewrite - raw) * 100:.0f} points")`, ['+29 points', '+28 points', '+29.0 points', '+0.29 points'], 0, 'The format spec rounds 28.999… to 29.'],
  ['o', `a = {"x": 0.82, "y": 0.80}
b = {"y": 12.1, "z": 3.4}
merged = {**a, **b}
print(max(merged, key=merged.get))`, ['y', 'x', 'z', 'KeyError'], 0, 'Naively merging scores lets the list with the bigger scale (here BM25-like) dominate. Fuse by rank instead.'],
  ['o', `def plan(top_score, threshold=0.5):
    return ["rewrite"] + (["multi-query"] if top_score < threshold else [])
print(plan(0.72), plan(0.31))`, ["['rewrite'] ['rewrite', 'multi-query']", "['rewrite', 'multi-query'] ['rewrite']", "['rewrite'] ['rewrite']", "[] ['multi-query']"], 0, 'One transform always, one conditionally: the pattern from the case study.'],
  ['o', `history = ["What is the leave policy?"]
topic = history[-1].replace("What is the ", "").rstrip("?")
print(f"{topic} for contractors")`, ['leave policy for contractors', 'What is the leave policy? for contractors', 'leave policy? for contractors', 'for contractors'], 0, 'A toy rewrite: carry the topic from history into the follow-up. Real systems use a small LLM.'],
  ['t', 'Why do raw user questions often retrieve poorly in a chatbot?', 'Users write short, vague follow-ups full of pronouns ("and for interns?") that only make sense with the previous turns, so embedding them as-is searches for the wrong thing. They also use different words from the documents ("time off" versus "leave entitlement"), and embeddings bridge only part of that gap, especially for jargon and abbreviations.\nCompound questions and embedded constraints (a city, a date) are further problems one similarity search cannot handle. Query transformation fixes each of these before retrieval.'],
  ['t', 'Explain reciprocal rank fusion and why it is preferred for merging result lists.', 'For each result list, a document at rank r gets 1 / (k + r), with k usually 60, and its scores are summed across lists. Documents that appear high in several lists rise to the top; one first place in a single list is worth less than consistent good placements.\nIt is preferred because scores from different queries or retrievers (cosine, BM25) are on incomparable scales, and RRF uses only ranks, so it needs no normalisation or tuning and is robust.'],
  ['t', 'What is HyDE, when does it help and when can it hurt?', 'Hypothetical Document Embeddings: an LLM writes a plausible answer to the question, and that fake answer is embedded and used for search. Because answers look like documents, they land closer to relevant documents than short questions do. The fake answer is never shown to users.\nIt helps most for short or abstract queries with vocabulary mismatch. It can hurt when the model’s guess is off-domain or wrong in specifics, pulling unrelated documents, and it adds an LLM call of latency. Evaluate it on your data.'],
  ['t', 'How would you handle "Compare leave for contractors vs interns in Pune and Berlin"?', 'Decompose it: an LLM (or rules) splits it into sub-queries, one per combination, such as "leave policy contractors Pune". Retrieve for each separately, collect the evidence with sources, and have the model answer the comparison from the combined set, ideally as a table.\nCity could also become a metadata filter instead of search text. Decomposition costs one LLM call plus N searches, so run it only for compound questions, detected by a classifier or the rewriter.'],
  ['t', 'What is a self-query retriever and what makes it safe to use?', 'An LLM splits the user’s question into a semantic search string and structured filters on metadata fields, for example "leave rules" plus city = Berlin and updated ≥ 2025. The vector search then runs only over documents matching the filters, which handles exact constraints that similarity search is bad at.\nTo make it safe, give the LLM the list of filterable fields and allowed values, parse its output into a schema, validate types and values, drop or reject invalid filters, and fall back to unfiltered search if the filter returns nothing.'],
  ['t', 'Given limited latency budget, how would you decide which query transforms to use?', 'Pick by failure mode, measured on a logged eval set. Follow-ups → rewrite with history, which is cheap and usually worth running on every chatbot turn. Vocabulary mismatch → multi-query with RRF or HyDE. Compound questions → decomposition. Constraints in the text → self-query filters.\nMeasure each transform’s recall gain and latency on its own, then make the best cheap one default and others conditional, for example multi-query only when first-pass scores are low, or decomposition only when a classifier flags a compound question.'],
  ['t', 'When should you not transform the query at all?', 'For exact lookups such as order numbers, error codes or SKUs, where rewriting can only damage the key term (keyword search is better there). For well-formed single-turn queries from a search box, where recall is already high. And where every 100 ms matters, like autocomplete or voice, unless the eval shows a large gain.\nA cheap classifier or a regex for identifiers can route those queries straight to retrieval.'],
  ['t', 'Walk through the HR case study results and the pipeline the team chose.', 'On 300 logged questions (40% follow-ups), raw recall@5 was 42%. Rewriting lifted it to 71% for one cheap call and +0.3 s. Adding multi-query reached 82% but quadrupled searches; HyDE reached 78% with two calls and helped short questions while hurting a few specific ones; decomposition on compound questions reached 88%.\nThe team kept rewrite on every turn and triggered multi-query only when the first retrieval’s scores were low, balancing recall against latency.'],
  ['t', 'How do you implement multi-query retrieval well?', 'One LLM call generates 3–5 diverse paraphrases of the (rewritten) question, possibly including domain terms. Run retrieval for each in parallel, fuse the lists with reciprocal rank fusion, deduplicate, and keep the final top-k small (optionally re-rank).\nWatch cost and latency: N searches plus one call. Cache paraphrases for repeated questions, and evaluate recall@k against the single-query baseline to confirm the gain justifies it.'],
  ['t', 'What does a query rewriter prompt need, and how would you test it?', 'It needs the recent conversation turns (a few, not the whole history), the latest user message, and an instruction to output one standalone search query that resolves pronouns and references, keeps exact identifiers unchanged, and adds no facts. A small, fast model with a few examples is enough.\nTest it on logged follow-ups: compare recall@k for raw versus rewritten queries, inspect rewrites for dropped entities or invented constraints, and make sure non-follow-ups pass through essentially unchanged.'],
  ['c', 'Reciprocal rank fusion', 'Write `rrf(lists, k=60)` that fuses ranked lists of ids. Each id gets `1 / (k + rank)` (rank starts at 1) for every list it appears in. Return the ids sorted by total score, highest first; break ties by first appearance across the lists (list by list, left to right).', `def rrf(lists, k=60):
    out = []
    for lst in lists:
        for d in lst:
            if d not in out:
                out.append(d)
    return out`, `lists = [["timesheet", "s6", "s2"], ["s6", "s2"], ["s2", "s6"]]
assert rrf(lists) == ["s6", "s2", "timesheet"], rrf(lists)
assert rrf([["a"], ["b"]]) == ["a", "b"]
assert rrf([["a", "b"], ["b", "a"]]) == ["a", "b"]
assert rrf([["x", "y", "z"], ["z"]], k=0) == ["z", "x", "y"]
assert rrf([]) == []`, `def rrf(lists, k=60):
    score, first = {}, {}
    for lst in lists:
        for rank, d in enumerate(lst, 1):
            score[d] = score.get(d, 0) + 1 / (k + rank)
            first.setdefault(d, len(first))
    return sorted(score, key=lambda d: (-score[d], first[d]))`],
  ['c', 'Self-query filter extraction', 'Write `self_query(question, cities)` returning `(text, filters)`. If a city from `cities` appears in the question (case-insensitive, whole word), set `filters["city"]` to its canonical spelling and remove it from the text. If the question contains `since YYYY`, set `filters["min_year"] = YYYY` (int) and remove that phrase. Return the remaining text with extra spaces collapsed and a trailing `?` removed.', `def self_query(question, cities):
    return question, {}`, `t, f = self_query("Leave rules for berlin since 2025?", ["Berlin", "Pune"])
assert f == {"city": "Berlin", "min_year": 2025}, f
assert t == "Leave rules for", t
t, f = self_query("Hotel cap in Pune", ["Berlin", "Pune"])
assert (t, f) == ("Hotel cap in", {"city": "Pune"}), (t, f)
t, f = self_query("Punekar office hours?", ["Pune"])
assert (t, f) == ("Punekar office hours", {}), (t, f)`, `import re

def self_query(question, cities):
    text, filters = question, {}
    for c in cities:
        pat = re.compile(r"\\b" + re.escape(c) + r"\\b", re.IGNORECASE)
        if pat.search(text):
            filters["city"] = c
            text = pat.sub(" ", text)
            break
    m = re.search(r"\\bsince (\\d{4})\\b", text)
    if m:
        filters["min_year"] = int(m.group(1))
        text = text[:m.start()] + " " + text[m.end():]
    text = " ".join(text.split()).rstrip("?").strip()
    return text, filters`],
  ['c', 'Validate LLM-extracted filters', 'Write `clean_filters(raw, schema)`. `schema` maps a field to a set of allowed values, or to the type `int`. Keep only fields in the schema whose value is allowed: for a set, the value must be in it; for `int`, the value must be an int or a digit string (convert it). Return the cleaned dict; also return the list of rejected field names (sorted) as a second value.', `def clean_filters(raw, schema):
    return dict(raw), []`, `schema = {"city": {"Berlin", "Pune"}, "min_year": int, "dept": {"HR", "IT"}}
ok, bad = clean_filters({"city": "Berlin", "min_year": "2025", "colour": "red", "dept": "Sales"}, schema)
assert ok == {"city": "Berlin", "min_year": 2025}, ok
assert bad == ["colour", "dept"], bad
ok, bad = clean_filters({"min_year": "last year"}, schema)
assert ok == {} and bad == ["min_year"]
ok, bad = clean_filters({"min_year": 2024, "city": "Pune"}, schema)
assert ok == {"min_year": 2024, "city": "Pune"} and bad == []`, `def clean_filters(raw, schema):
    ok, bad = {}, []
    for field, value in raw.items():
        rule = schema.get(field)
        if rule is int:
            if isinstance(value, int) and not isinstance(value, bool):
                ok[field] = value
            elif isinstance(value, str) and value.isdigit():
                ok[field] = int(value)
            else:
                bad.append(field)
        elif isinstance(rule, set) and value in rule:
            ok[field] = value
        else:
            bad.append(field)
    return ok, sorted(bad)`],
],
'reranking': [
  ['m', 'Why is first-stage vector retrieval called "fast and fuzzy"?', ['It uses random sampling', 'Query and document are embedded separately and never "see" each other, so fine-grained interactions are lost', 'It only reads titles', 'It runs on CPUs'], 1, 'Great for scanning millions; rough at ordering the top 50.'],
  ['m', 'The right chunk is at rank 7 and k = 4. What is the classic name for this gap?', ['Low recall@50', 'High recall@50 with low precision@4', 'Embedding drift', 'Context overflow'], 1, 'Retrieval "found" it, but it never reaches the model. Re-ranking closes this gap.'],
  ['m', 'What is a bi-encoder?', ['A model that reads query and chunk together', 'A model that turns query and chunk into vectors independently', 'Two LLMs voting', 'A keyword index'], 1, 'Chunk vectors are pre-computed at indexing, so search is one cheap comparison per chunk.'],
  ['m', 'What is a cross-encoder?', ['A model that embeds each text separately', 'A model that reads the query and one chunk together and outputs a relevance score', 'A translation model', 'A vector database'], 1, 'Joint reading captures interactions such as "opened" next to "electronics" next to "return".'],
  ['m', 'Why can’t a cross-encoder search millions of chunks directly?', ['It has no GPU support', 'Nothing can be pre-computed: every candidate needs its own forward pass with the query', 'It only accepts 10 tokens', 'It is not accurate enough'], 1, '50 candidates means 50 model passes per query; millions would be impossible.'],
  ['m', 'What is the standard two-stage pattern?', ['Re-rank millions, then retrieve 4', 'Retrieve wide (~50) with a fast model, re-rank narrow (~4) with a precise one', 'Skip retrieval and re-rank everything', 'Retrieve 4 and re-rank 4'], 1, 'Cheap wide recall, then precise narrow ranking.'],
  ['m', 'In the 400-question case, recall@50 was 94% before and after adding the re-ranker. Why unchanged?', ['The re-ranker failed', 'A re-ranker only reorders the same candidate pool, so it cannot change what is in the top 50', 'Recall cannot be measured', 'The corpus changed'], 1, 'It improved precision@4 (50% → 88%) and MRR, not recall@50.'],
  ['m', 'What does recall@50 tell you before adding a re-ranker?', ['Nothing useful', 'Whether re-ranking can help: if the right chunk is rarely in the pool, fix retrieval first', 'The latency of re-ranking', 'The cost of the LLM'], 1, 'A re-ranker can only promote what is already a candidate.'],
  ['m', 'Recall@50 is 60%. Will a re-ranker fix your answers?', ['Yes, it finds missing chunks', 'Mostly not: it only reorders candidates, so fix retrieval first', 'Only an LLM re-ranker would', 'Yes, if you use more GPUs'], 1, '40% of questions have no right chunk in the pool for the re-ranker to promote.'],
  ['m', 'Which are examples of open-source cross-encoder re-rankers?', ['GPT-4 and Claude', 'bge-reranker and ms-marco MiniLM cross-encoders', 'FAISS and HNSW', 'BM25 and TF-IDF'], 1, 'They run on a CPU or small GPU; hosted options include Cohere, Voyage and Jina.'],
  ['m', 'When is LLM-based re-ranking worth its cost?', ['Always', 'When relevance needs reasoning, with a small candidate pool (10–20)', 'For millions of documents', 'For autocomplete'], 1, 'LLM re-rankers are slowest and most flexible; they can add seconds.'],
  ['m', 'How should you choose how many candidates to re-rank?', ['Always 1,000', 'Plot precision against candidate count on your eval set; gains usually flatten between 30 and 100', 'Equal to k', 'Whatever the vendor suggests'], 1, 'More candidates cost linear latency for diminishing returns.'],
  ['m', 'In the candidate-count table, going from 100 to 200 candidates…', ['Doubled precision', 'Added ~350 ms for no precision gain (89% → 89%)', 'Reduced latency', 'Lowered recall'], 1, 'Past the plateau you only pay latency.'],
  ['m', 'Why use a re-ranker score threshold?', ['To speed up embeddings', 'To drop irrelevant chunks; if nothing passes, it is a strong "I don’t know" signal', 'To increase k', 'To avoid citations'], 1, 'Re-ranker scores are better calibrated than raw vector similarity.'],
  ['m', 'A re-ranker trained on web search data is used on legal clauses. What can happen?', ['It always improves ranking', 'Domain mismatch: it may rank worse than the retriever', 'It refuses to run', 'It translates the clauses'], 1, 'Always compare with and without re-ranking on your own eval set.'],
  ['m', 'A 1,200-token chunk has its key sentence at the end, and the re-ranker’s input limit is 512 tokens. What happens?', ['The re-ranker reads it all', 'The input is truncated, so the key sentence is never seen', 'The chunk is split automatically into two scores', 'The API errors'], 1, 'Keep chunks within the re-ranker’s limit or score windows.'],
  ['m', 'When should you skip re-ranking?', ['When precision@4 is already high, latency is tight, or the problem is recall', 'Never', 'Whenever you use a vector DB', 'When chunks are small'], 0, 'Then spend effort on chunking, hybrid search or query rewriting.'],
  ['m', 'Low recall@50 points to which fix?', ['Add a re-ranker', 'Fix retrieval: chunking, hybrid search, query rewriting', 'Raise temperature', 'Lower k'], 1, 'Diagnose first: low recall → retrieval; high recall, low precision@4 → re-ranker.'],
  ['m', 'What did the re-ranker cost in the case study?', ['Nothing', 'About 180 ms more per query and roughly $2 per 1,000 searches', '5 seconds per query', 'A full re-index'], 1, 'p50 latency went from 40 ms to 220 ms for a large accuracy gain (71% → 86%).'],
  ['m', 'MRR measures…', ['The average of the reciprocal rank of the first relevant result', 'The number of relevant results in the top k', 'The mean latency', 'The share of answer sentences supported'], 0, 'MRR rewards putting the right chunk near the top: rank 1 → 1, rank 2 → 0.5, missing → 0.'],
  ['o', `ranked = ["c9", "c3", "c5", "c8", "c2", "c1", "c7"]
gold = "c7"
print(ranked.index(gold) + 1, gold in ranked[:4], gold in ranked[:50])`, ['7 False True', '6 False True', '7 True True', '7 False False'], 0, 'In the pool (recall@50) but outside the top 4 (precision@4): re-ranking territory.'],
  ['o', `cands = ["shipping", "returns", "warranty-opened"]
ce = {"shipping": 0.12, "returns": 0.55, "warranty-opened": 0.93}
print(sorted(cands, key=ce.get, reverse=True)[:2])`, ["['warranty-opened', 'returns']", "['shipping', 'returns']", "['returns', 'warranty-opened']", "[0.93, 0.55]"], 0, 'Cross-encoder scores reorder the candidates; the opened-electronics chunk jumps to first.'],
  ['o', `ranks = [1, 2, None, 5]
print(round(sum(1 / r for r in ranks if r) / len(ranks), 3))`, ['0.425', '0.567', '1.7', '0.34'], 0, '(1 + 0.5 + 0 + 0.2) / 4; a miss contributes 0 but still counts in the denominator.'],
  ['o', `scores = {"a": 0.91, "b": 0.42, "c": 0.08}
keep = [c for c, s in scores.items() if s >= 0.3]
print(keep, "I don't know" if not keep else "answer")`, ["['a', 'b'] answer", "['a'] answer", "[] I don't know", "['a', 'b', 'c'] answer"], 0, 'A threshold drops junk; an empty list would trigger "I don’t know".'],
  ['o', `queries, candidates = 1_000, 50
print(queries * candidates)`, ['50000', '1050', '1000', '50'], 0, 'A cross-encoder runs one forward pass per (query, candidate) pair.'],
  ['o', `searches_per_day, price_per_1k = 30_000, 2
print(searches_per_day / 1000 * price_per_1k)`, ['60.0', '60', '2.0', '15000.0'], 0, 'About $60 a day at that list price; true division returns a float.'],
  ['o', `chunk = ["w"] * 700 + ["KEY"]
limit = 512
print("KEY" in chunk[:limit], len(chunk))`, ['False 701', 'True 701', 'False 512', 'True 512'], 0, 'Truncation at the model’s limit hides the key sentence from the re-ranker.'],
  ['o', `before, after = 40, 220
print(after - before, round(after / before, 1))`, ['180 5.5', '180 5.0', '260 5.5', '180 0.2'], 0, '+180 ms, 5.5× the retrieval latency, still small next to generation.'],
  ['o', `p = {20: 81, 50: 88, 100: 89, 200: 89}
ks = sorted(p)
print([p[b] - p[a] for a, b in zip(ks, ks[1:])])`, ['[7, 1, 0]', '[81, 88, 89, 89]', '[7, 8, 8]', '[0, 1, 7]'], 0, 'Marginal precision gains flatten fast: pick the knee of the curve.'],
  ['o', `def diagnose(recall50, prec4):
    if recall50 < 0.8:
        return "fix retrieval"
    return "add re-ranker" if prec4 < 0.7 else "fine"
print(diagnose(0.6, 0.4), diagnose(0.94, 0.5), diagnose(0.95, 0.9))`, ['fix retrieval add re-ranker fine', 'add re-ranker add re-ranker fine', 'fix retrieval fix retrieval fine', 'fix retrieval add re-ranker add re-ranker'], 0, 'Low recall → retrieval; good recall but poor precision → re-ranker.'],
  ['o', `queries = 10_000
print(queries * 1, queries * 50)`, ['10000 500000', '10000 10000', '500000 10000', '50 10000'], 0, 'Bi-encoder: one query embedding each. Cross-encoder over 50 candidates: 50 passes each.'],
  ['o', `pool = ["a", "b", "c"]
scores = {"a": 0.2, "b": 0.9, "c": 0.5, "gold": 0.99}
print(sorted(pool, key=scores.get, reverse=True)[0])`, ['b', 'gold', 'a', 'c'], 0, 'The best possible chunk was never in the pool, so the re-ranker cannot surface it.'],
  ['t', 'Compare bi-encoders and cross-encoders. Why do RAG systems use both?', 'A bi-encoder embeds the query and each chunk independently. Chunk vectors are computed once at indexing, so search over millions is one embedding plus an approximate nearest-neighbour lookup, but the model never sees query and chunk together, so ranking is coarse.\nA cross-encoder reads the query and a chunk together in one pass and outputs a relevance score, capturing fine interactions, but nothing can be pre-computed, so it costs one pass per candidate. Systems use the bi-encoder for wide recall (top ~50) and the cross-encoder to re-rank those to the top few.'],
  ['t', 'How would you decide whether adding a re-ranker is worth it?', 'Measure on a labelled eval set: recall@50 (is the right chunk in the candidate pool?) and precision@k or MRR (is it near the top?). If recall@50 is low, a re-ranker cannot help; fix chunking, hybrid search or query rewriting first.\nIf recall@50 is high but precision@4 is low, try a re-ranker and compare answer accuracy, precision@4 and latency with and without it. Keep it if the gain justifies the added latency and cost; in the lesson’s case precision@4 went from 50% to 88% for ~180 ms.'],
  ['t', 'Walk through the retrieve-wide, re-rank-narrow pipeline and the knobs you would tune.', 'A fast retriever (vector, BM25 or hybrid) returns N candidates, typically 30–100. A cross-encoder scores each (query, chunk) pair; candidates are sorted by that score, those under a threshold are dropped, and the top k (3–8) go into the prompt.\nKnobs: N (plot precision against N and stop at the plateau), k (prompt budget), the score threshold (fewer, better chunks; nothing passing means "I don’t know"), the re-ranker model (domain fit, input length), and batching for latency.'],
  ['t', 'What are the main ways a re-ranker can fail or disappoint?', 'Domain mismatch: many re-rankers were trained on web search data and can rank worse than the retriever on legal text, code or non-English content. Truncation: inputs beyond the model’s limit (often 512 tokens) are cut, so a long chunk’s key sentence may never be read. The recall ceiling: it only reorders candidates, so a missing chunk stays missing.\nAlso latency and cost grow linearly with candidates, and LLM re-rankers can add seconds. Always evaluate with and without it on your own data.'],
  ['t', 'Explain precision@k, recall@k and MRR in the context of re-ranking.', 'Recall@k asks whether the relevant chunk appears anywhere in the top k; recall@50 measures the candidate pool a re-ranker works with. Precision@k is the share of the top k that are relevant; with one gold chunk per question, precision@4 is often reported as "right chunk in the top 4".\nMRR averages 1/rank of the first relevant result (0 if missing), rewarding putting it first. Re-ranking leaves recall@N unchanged and should raise precision@k and MRR.'],
  ['t', 'How would you choose the number of re-ranking candidates?', 'Run the eval set at several pool sizes (20, 50, 100, 200) and record whether the right chunk is in the pool, precision@k after re-ranking, and added latency. Precision rises quickly and then flattens, usually between 30 and 100, while latency keeps growing linearly.\nPick the knee of the curve within the latency budget. For LLM re-rankers keep the pool small (10–20) because each candidate is expensive.'],
  ['t', 'How can re-ranker scores be used beyond ordering?', 'Cross-encoder scores are better calibrated than raw vector similarity, so a threshold can drop irrelevant chunks: fewer, better chunks reduce tokens and distraction. If nothing passes the threshold, that is a strong signal to answer "I don’t know" or ask a clarifying question instead of guessing.\nScores can also drive routing (escalate to a human or a heavier pipeline when the top score is low) and monitoring (falling average top scores signal drift in questions or corpus).'],
  ['t', 'When would you not add a re-ranker?', 'When the right chunk is already in the top k almost always (small, clean corpora), when the latency budget is very tight (autocomplete, voice), or when the measured problem is recall rather than ranking.\nIn those cases the effort is better spent on chunking, hybrid search or query rewriting. And if your domain is far from the re-ranker’s training data, it may make ranking worse, which the eval will show.'],
  ['t', 'Hosted versus self-hosted re-rankers: what would you weigh?', 'Hosted (Cohere, Voyage, Jina) gives strong quality with no infrastructure and pay-per-search pricing, but adds a network hop, per-request cost at scale and sends your text to a third party.\nSelf-hosted cross-encoders (bge-reranker, MiniLM) run on a CPU or small GPU, keep data in-house and have predictable cost, but need deployment, batching and monitoring. Decide on quality on your eval set, latency, data residency and volume.'],
  ['t', 'Interpret the case study: precision@4 50% → 88%, MRR 0.41 → 0.79, latency 40 → 220 ms, accuracy 71% → 86%.', 'Recall@50 was already 94%, so the right chunk was usually a candidate but often ranked below 4. The re-ranker moved it to the top much more often (precision@4 and MRR nearly doubled), and that translated into a 15-point gain in answer accuracy.\nThe cost was ~180 ms per query and a small per-search fee, small next to generation time. It is a textbook case for re-ranking: high recall, low precision at the prompt cut-off.'],
  ['c', 'Re-rank with a threshold', 'Write `rerank(query, candidates, scorer, top_n, min_score)` where `candidates` is a list of `(id, text)` and `scorer(query, text)` returns a float. Return the ids of the best `top_n` candidates whose score is at least `min_score`, best first; ties keep the original order.', `def rerank(query, candidates, scorer, top_n, min_score):
    return [cid for cid, _ in candidates[:top_n]]`, `def overlap(q, t):
    q, t = set(q.lower().split()), set(t.lower().split())
    return len(q & t) / len(q)
cands = [("ship", "free shipping over 500"), ("ret", "return within 30 days"), ("warr", "opened electronics return store credit"), ("jobs", "careers page")]
assert rerank("return opened electronics", cands, overlap, 2, 0.1) == ["warr", "ret"], rerank("return opened electronics", cands, overlap, 2, 0.1)
assert rerank("return opened electronics", cands, overlap, 4, 0.5) == ["warr"]
assert rerank("quantum physics", cands, overlap, 3, 0.1) == []
assert rerank("x", [("a", "x"), ("b", "x")], overlap, 2, 0) == ["a", "b"]`, `def rerank(query, candidates, scorer, top_n, min_score):
    scored = []
    for i, (cid, text) in enumerate(candidates):
        s = scorer(query, text)
        if s >= min_score:
            scored.append((-s, i, cid))
    scored.sort()
    return [cid for _, _, cid in scored[:top_n]]`],
  ['c', 'Ranking metrics', 'Write `ranking_metrics(results, gold, k)` where `results` maps a question id to its ranked list of chunk ids and `gold` maps it to the one relevant chunk id. Return `(hit_rate_at_k, mrr)`, both rounded to 3 decimals. MRR uses the full list: 1/rank of the gold chunk, or 0 if absent.', `def ranking_metrics(results, gold, k):
    hits = sum(gold[q] in r[:k] for q, r in results.items())
    ranks = [r.index(gold[q]) + 1 for q, r in results.items() if gold[q] in r]
    return round(hits / len(results), 3), round(sum(ranks) / len(results), 3)`, `results = {"q1": ["a", "b", "c"], "q2": ["c", "a", "b"], "q3": ["b", "c", "d"], "q4": ["d", "e", "f"]}
gold = {"q1": "a", "q2": "a", "q3": "d", "q4": "x"}
assert ranking_metrics(results, gold, 2) == (0.5, 0.458), ranking_metrics(results, gold, 2)
assert ranking_metrics(results, gold, 3) == (0.75, 0.458)
assert ranking_metrics({"q": ["g"]}, {"q": "g"}, 1) == (1.0, 1.0)`, `def ranking_metrics(results, gold, k):
    n = len(results)
    hits = sum(gold[q] in r[:k] for q, r in results.items())
    rr = sum(1 / (r.index(gold[q]) + 1) for q, r in results.items() if gold[q] in r)
    return round(hits / n, 3), round(rr / n, 3)`],
  ['c', 'Pick the candidate pool size', 'Write `pick_pool(rows, max_ms, tol)` where `rows` is a list of `(candidates, precision, latency_ms)`. Among rows within the latency budget, find the best precision; return the **smallest** candidate count whose precision is within `tol` of that best. Return `None` if no row fits the budget.', `def pick_pool(rows, max_ms, tol):
    return max(rows, key=lambda r: r[1])[0]`, `rows = [(20, 81, 80), (50, 88, 180), (100, 89, 350), (200, 89, 700)]
assert pick_pool(rows, 1000, 1) == 50, pick_pool(rows, 1000, 1)
assert pick_pool(rows, 1000, 0) == 100
assert pick_pool(rows, 200, 0) == 50
assert pick_pool(rows, 100, 5) == 20
assert pick_pool(rows, 50, 5) is None`, `def pick_pool(rows, max_ms, tol):
    ok = [r for r in rows if r[2] <= max_ms]
    if not ok:
        return None
    best = max(r[1] for r in ok)
    return min(r[0] for r in ok if r[1] >= best - tol)`],
],
'smarter-chunks': [
  ['m', 'What is the key idea behind "smarter chunks"?', ['Use bigger embedding models', 'The best unit to search is often smaller than the best unit to read, so decouple them', 'Always use 2,000-token chunks', 'Remove overlap'], 1, 'Match on precise small units; send fuller context to the model.'],
  ['m', 'Why does a 3,000-token section match "APAC revenue" only weakly?', ['It is too short', 'Its vector averages revenue, margins, hiring and logistics together', 'Sections cannot be embedded', 'It lacks overlap'], 1, 'One vector for many topics matches none of them strongly.'],
  ['m', 'Parent-child retrieval searches over…', ['Parents', 'Small child chunks, then returns their parent sections', 'Whole documents', 'Sentences only'], 1, 'Precision from the children, context from the parents.'],
  ['m', 'Which LangChain component implements parent-child retrieval?', ['MultiQueryRetriever', 'ParentDocumentRetriever (vector store + document store)', 'SelfQueryRetriever', 'EnsembleRetriever'], 1, 'Children go in the vector store; parents live in a document store keyed by id.'],
  ['m', 'After switching to parent-child, cost per query tripled. Likely cause?', ['Children are too small', 'Many hits map to big or duplicate parents sent separately', 'The re-ranker is slow', 'Embeddings got larger'], 1, 'Deduplicate parents and cap how many and how big you send.'],
  ['m', 'Top-4 children come from 4 different 3,000-token parents. Tokens sent?', ['3,000', '12,000', '1,600', '4,000'], 1, 'Without caps, parent-child can easily triple your prompt size.'],
  ['m', 'Which measures keep parent-child affordable?', ['Raise k', 'Deduplicate parents, cap parent size (split huge sections) and send fewer parents than children retrieved', 'Use HyDE', 'Disable caching'], 1, 'In the case study, dedupe + a cap of 3 halved tokens with no accuracy loss.'],
  ['m', 'In the 900-page case, what did parent-child with dedupe and a cap of 3 achieve versus plain 2,000-token chunks?', ['Lower accuracy, fewer tokens', '84% vs 68% accuracy at about 6,000 vs 8,000 tokens per query', 'Same accuracy, more tokens', 'Fewer vectors'], 1, 'More, sharper vectors for matching and bounded context for reading.'],
  ['m', 'When does parent-child win most?', ['Tiny FAQ entries', 'Specific questions whose answers need surrounding context: reports, manuals, policies', 'Code autocomplete', 'Image search'], 1, 'That is the gap between search unit and reading unit.'],
  ['m', 'What is sentence-window retrieval?', ['Embedding whole documents', 'Embedding single sentences and returning the hit plus N sentences before and after', 'Searching only titles', 'A re-ranking method'], 1, 'Useful in dense prose where parents would be too big.'],
  ['m', 'Why is the chunk "It grew 12% year over year" hard to retrieve?', ['It is too long', 'It never says what grew, where or when, so it cannot match "APAC Q3 revenue"', 'Percent signs break embeddings', 'It has no overlap'], 1, 'A chunk that only makes sense with its neighbours is invisible to search.'],
  ['m', 'What does contextual retrieval add?', ['A re-ranker', 'A short LLM-generated context line prepended to each chunk before indexing', 'More overlap', 'A bigger top-k'], 1, 'Chunks become self-describing: "From Acme Q3 2026 report, APAC section: …".'],
  ['m', 'Which indexes should receive the contextualised chunk text?', ['Only the vector index', 'Both the vector index and the keyword (BM25) index', 'Only BM25', 'Neither; it is for display only'], 1, 'Both retrievers benefit from the added terms.'],
  ['m', 'Roughly how much did Anthropic report contextual retrieval reduced failed retrievals with embeddings, hybrid search and re-ranking respectively?', ['5%, 10%, 15%', 'About a third, about half, about two thirds', '90% in all cases', 'No change'], 1, 'Each added stage compounded the gain.'],
  ['m', 'When is the context line generated?', ['Per query', 'Once per chunk at indexing time (plus for changed documents)', 'Every hour', 'Only for failed queries'], 1, 'A one-time build cost, not a query-time cost.'],
  ['m', 'Why is contextual retrieval expensive to build without caching?', ['Outputs are huge', 'Each chunk’s context call reads the whole document: 10,000 chunks × 8,000 tokens = 80M input tokens', 'It needs a GPU cluster', 'It re-embeds every query'], 1, 'Input tokens dominate; outputs are only ~50 tokens per chunk.'],
  ['m', 'How does prompt caching cut that cost?', ['By shortening the chunks', 'Each document is cached once and the other calls for that document read it at about a tenth of the price', 'By skipping documents', 'By using smaller embeddings'], 1, '~80M token-equivalents drop to ~12M, a 6–7× saving.'],
  ['m', 'How should chunks be ordered when generating contexts with caching?', ['Randomly', 'Grouped by document and processed back to back, while the cache is warm', 'Alphabetically by chunk text', 'Longest first across all documents'], 1, 'Caches expire; interleaving documents throws the savings away.'],
  ['m', 'Which pairing of document type and technique is right?', ['FAQ entries → parent-child', 'Narrative prose → sentence windows; long reports → parent-child', 'Product records → contextual retrieval always', 'Code → sentence windows'], 1, 'Techniques combine; choose by how the documents are written.'],
  ['m', 'When should you skip these techniques?', ['Never', 'When chunks are already small and self-contained, like FAQ entries or product records', 'When using a vector DB', 'When answers are long'], 1, 'Each technique adds indexing complexity; plain chunks work for self-contained items.'],
  ['o', `child_to_parent = {"c1": "P1", "c2": "P1", "c3": "P2", "c4": "P1"}
hits = ["c1", "c2", "c3", "c4"]
parents = list(dict.fromkeys(child_to_parent[c] for c in hits))
print(parents)`, ["['P1', 'P2']", "['P1', 'P1', 'P2', 'P1']", "['P2', 'P1']", "{'P1', 'P2'}"], 0, 'Deduplicating parents in hit order avoids sending P1 three times.'],
  ['o', `parent_tokens = {"P1": 2000, "P2": 2000, "P3": 2000, "P4": 2000}
hits = ["P1", "P1", "P2", "P3", "P4", "P2"]
naive = sum(parent_tokens[p] for p in hits)
capped = sum(parent_tokens[p] for p in list(dict.fromkeys(hits))[:3])
print(naive, capped)`, ['12000 6000', '12000 8000', '8000 6000', '6000 6000'], 0, 'Dedupe plus a cap of 3 parents halves the prompt.'],
  ['o', `sents = ["s0", "s1", "s2", "s3", "s4", "s5"]
hit, n = 1, 2
print(sents[max(0, hit - n):hit + n + 1])`, ["['s0', 's1', 's2', 's3']", "['s1', 's2', 's3']", "['s0', 's1', 's2']", "['s5', 's0', 's1', 's2', 's3']"], 0, 'The window is clamped at the start of the document.'],
  ['o', `sents = ["s0", "s1", "s2", "s3"]
hit, n = 0, 1
print(sents[hit - n:hit + n + 1])`, ['[]', "['s0', 's1']", "['s3', 's0', 's1']", 'IndexError: list index out of range'], 0, 'hit − n = −1 means "from the last item", so the slice is empty. Clamp with max(0, …).'],
  ['o', `chunks, doc_tokens = 10_000, 8_000
print(chunks * doc_tokens // 1_000_000, "M")`, ['80 M', '8 M', '800 M', '80.0 M'], 0, 'Every context call reads the whole document: 80M input tokens without caching.'],
  ['o', `docs, per_doc, doc_tokens = 500, 20, 8_000
writes = docs * doc_tokens
reads = docs * (per_doc - 1) * doc_tokens * 0.1
print(round((writes + reads) / 1e6, 1))`, ['11.6', '80.0', '4.0', '7.6'], 0, 'One full-price read per document plus cached reads at a tenth: about 12M token-equivalents.'],
  ['o', `base = 60
print([round(base * (1 - r)) for r in (1 / 3, 1 / 2, 2 / 3)])`, ['[40, 30, 20]', '[20, 30, 40]', '[40.0, 30.0, 20.0]', '[60, 60, 60]'], 0, 'Failed retrievals per 1,000 queries after cutting a third, a half and two thirds.'],
  ['o', `ctx = "From Acme Q3 2026 report, APAC section:"
chunk = "It grew 12% year over year."
q = {"apac", "q3", "revenue"}
for text in (chunk, ctx + " " + chunk):
    print(len(q & set(text.lower().replace(",", "").replace(":", "").split())))`, ['0\n2', '0\n3', '2\n2', '1\n2'], 0, 'The bare chunk shares no terms with the query; the context line adds "apac" and "q3".'],
  ['o', `section = 7_000
cap = 2_000
parts = -(-section // cap)
print(parts, section // parts)`, ['4 1750', '3 2333', '4 2000', '3 1750'], 0, '-(-a // b) is ceiling division: split the huge section into 4 parents of ~1,750 tokens.'],
  ['o', `print(84 - 68, round(6000 / 8000, 2))`, ['16 0.75', '16 1.33', '-16 0.75', '16 0.8'], 0, '+16 accuracy points at 75% of the tokens per query.'],
  ['o', `chunks = [("d2", 1), ("d1", 1), ("d2", 2), ("d1", 2)]
print(sorted(chunks))`, ["[('d1', 1), ('d1', 2), ('d2', 1), ('d2', 2)]", "[('d2', 1), ('d1', 1), ('d2', 2), ('d1', 2)]", "[('d1', 1), ('d2', 1), ('d1', 2), ('d2', 2)]", "[('d2', 2), ('d2', 1), ('d1', 2), ('d1', 1)]"], 0, 'Sorting groups chunks by document so the cached document is reused back to back.'],
  ['o', `plain_vectors, child_vectors = 9_000, 45_000
print(child_vectors // plain_vectors)`, ['5', '4', '0', '36000'], 0, '400-token children give 5× more (sharper) vectors than 2,000-token chunks.'],
  ['t', 'Why do searching and reading want different chunk sizes?', 'Search works best on small, focused units: a short chunk has a sharp embedding that matches a specific question strongly. Reading needs context: the model must know which region, quarter or policy a sentence belongs to, which the small chunk alone does not say.\nA single chunk size forces a compromise: big chunks blur embeddings and get outranked, small ones arrive without context. Parent-child and sentence-window retrieval decouple the unit you match from the unit you send.'],
  ['t', 'Explain parent-child retrieval and how you would keep its cost under control.', 'Index small child chunks (a few hundred tokens) in the vector store, each linked to its parent section held in a document store. At query time, retrieve the top children, map them to their parents, and send the parents to the LLM.\nCost control: deduplicate parents (several children often share one), cap the number of parents sent (fewer than children retrieved), and cap parent size by splitting huge sections. Track tokens per query; without these, it is easy to triple the bill.'],
  ['t', 'Compare parent-child retrieval and sentence-window retrieval.', 'Both search small and return bigger. Parent-child uses the document’s structure: the returned context is the section the child belongs to, ideal for reports, manuals and policies with clear sections.\nSentence windows embed single sentences and return a fixed number of neighbouring sentences (e.g. ±2), ideal for long narrative prose where sections are too big to send. Sentence windows create many more vectors; parent-child depends on decent section boundaries and needs caps on parent size.'],
  ['t', 'What is contextual retrieval, and why does it work?', 'Before indexing, an LLM reads the whole document and writes a one-sentence context for each chunk ("From Acme’s Q3 2026 report, APAC section: …"), which is prepended to the chunk for both the vector and BM25 indexes.\nReal chunks are full of pronouns and implicit references ("It grew 12%"), so they cannot match questions that name the entity, region or period. The context line puts those terms back. Anthropic reported failed retrievals dropping by about a third with embeddings, half with hybrid search and two thirds with re-ranking added.'],
  ['t', 'Estimate and reduce the build cost of contextual retrieval for 500 documents of 8,000 tokens split into 10,000 chunks.', 'Each context call must read the whole document plus the chunk, so without caching it is about 10,000 × 8,000 = 80M input tokens, plus ~50 output tokens per chunk (~0.5M).\nWith prompt caching, each document is written to the cache once and the other ~19 calls for it read the cached prefix at roughly a tenth of the price, about 12M token-equivalents, a 6–7× saving. Process chunks grouped by document, back to back, so the cache stays warm, use a cheap model, and only redo changed documents.'],
  ['t', 'A team switched to parent-child retrieval and accuracy rose but cost per query tripled. What would you check?', 'Look at tokens per query and the parent list per question: several top children probably map to the same parent (sent repeatedly), or to very large parents of several thousand tokens each.\nFix it by deduplicating parents, capping how many parents are sent (for example 3) and splitting huge sections into smaller parents. Re-run the eval: in the lesson’s case these changes halved tokens with no accuracy loss.'],
  ['t', 'How would you choose between plain chunks, parent-child, sentence windows and contextual retrieval for a mixed corpus?', 'Choose by document type and failure mode. Long structured reports and manuals, where specific questions need surrounding context: parent-child. Long narrative prose without useful sections: sentence windows. Documents full of implicit references (financial reports, contracts): contextual retrieval, which combines with either.\nSelf-contained small items (FAQs, product records, tickets): plain chunks, one item per chunk. Evaluate each choice on real questions, watching tokens per query and build cost, not just accuracy.'],
  ['t', 'What are the operational costs of these smarter-chunking techniques?', 'Parent-child needs a second store for parents, id links kept consistent on updates and deletes, and bounds on prompt tokens. Sentence windows multiply the number of vectors (index size, memory, cost) and need neighbour lookups at query time.\nContextual retrieval adds an LLM call per chunk at indexing time, which must be repeated for changed documents and when the prompt or model changes. Each also adds parameters to tune and evaluate.'],
  ['t', 'Explain why prompt caching makes such a difference when generating per-chunk context.', 'Every context call for a document shares the same large prefix: the full document text. Without caching, that prefix is billed and processed in full for every chunk, so cost scales with chunks × document length.\nWith caching, the first call writes the prefix to the cache and later calls with the identical prefix read it at a fraction of the price and with lower latency. To benefit, keep the document as an identical prefix, put the chunk after it, and process a document’s chunks consecutively before the cache expires.'],
  ['t', 'Interpret the 900-page case table: plain 2,000-token chunks 68%, plain 400-token 71%, parent-child 83% at 12,000 tokens, with dedupe and cap 84% at 6,000.', 'Big chunks are cheap in vectors but blurry, so accuracy is lowest. Small chunks match better but lack context, so accuracy barely improves. Parent-child combines sharp matching with full sections and jumps to 83%, but naive parent sending costs 12,000 tokens.\nDeduplicating and capping parents keeps the accuracy (84%) while halving tokens to below the original 8,000. The lesson: decouple search and reading units, then bound what you send.'],
  ['c', 'Small-to-big parent lookup', 'Write `small_to_big(hits, parent_of, parents, max_parents)` where `hits` is a ranked list of child ids, `parent_of` maps child → parent id and `parents` maps parent id → text. Return the parent texts in order of first hit, without duplicates, at most `max_parents`. Skip children with no parent.', `def small_to_big(hits, parent_of, parents, max_parents):
    return [parents[parent_of[c]] for c in hits][:max_parents]`, `parent_of = {"c1": "P1", "c2": "P1", "c3": "P2", "c4": "P3", "c5": "P1"}
parents = {"P1": "Revenue section", "P2": "Margins section", "P3": "Hiring section"}
assert small_to_big(["c1", "c2", "c3", "c5", "c4"], parent_of, parents, 3) == ["Revenue section", "Margins section", "Hiring section"]
assert small_to_big(["c2", "c1", "c3"], parent_of, parents, 1) == ["Revenue section"]
assert small_to_big(["zz", "c3"], parent_of, parents, 3) == ["Margins section"]
assert small_to_big([], parent_of, parents, 3) == []`, `def small_to_big(hits, parent_of, parents, max_parents):
    out, seen = [], set()
    for c in hits:
        p = parent_of.get(c)
        if p is None or p in seen:
            continue
        seen.add(p)
        out.append(parents[p])
        if len(out) == max_parents:
            break
    return out`],
  ['c', 'Merged sentence windows', 'Write `windows(sentences, hits, n)` returning the text for each hit’s window of ±`n` sentences (clamped to the document), with overlapping or touching windows **merged**. Return a list of strings (sentences joined by one space) in document order.', `def windows(sentences, hits, n):
    return [" ".join(sentences[h - n:h + n + 1]) for h in hits]`, `s = ["s0", "s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9"]
assert windows(s, [0], 1) == ["s0 s1"], windows(s, [0], 1)
assert windows(s, [2, 3], 1) == ["s1 s2 s3 s4"]
assert windows(s, [8, 1], 1) == ["s0 s1 s2", "s7 s8 s9"]
assert windows(s, [1, 4], 1) == ["s0 s1 s2 s3 s4 s5"]
assert windows(s, [], 2) == []`, `def windows(sentences, hits, n):
    spans = sorted((max(0, h - n), min(len(sentences) - 1, h + n)) for h in hits)
    merged = []
    for a, b in spans:
        if merged and a <= merged[-1][1] + 1:
            merged[-1][1] = max(merged[-1][1], b)
        else:
            merged.append([a, b])
    return [" ".join(sentences[a:b + 1]) for a, b in merged]`],
  ['c', 'Price contextual retrieval', 'Write `context_cost(docs, cached_ratio=0.1, write_ratio=1.25)` where `docs` is a list of `(doc_tokens, n_chunks)`. Each chunk’s context call reads the whole document. Return `(no_cache, with_cache)` input token-equivalents: without caching every call pays `doc_tokens`; with caching the first call per document pays `doc_tokens * write_ratio` and the rest pay `doc_tokens * cached_ratio`. Round both to integers.', `def context_cost(docs, cached_ratio=0.1, write_ratio=1.25):
    total = sum(t * n for t, n in docs)
    return total, round(total * cached_ratio)`, `assert context_cost([(8000, 20)] * 500) == (80_000_000, 12_600_000), context_cost([(8000, 20)] * 500)
assert context_cost([(1000, 1)]) == (1000, 1250)
assert context_cost([(1000, 0)]) == (0, 0)
assert context_cost([]) == (0, 0)`, `def context_cost(docs, cached_ratio=0.1, write_ratio=1.25):
    no_cache = with_cache = 0
    for t, n in docs:
        no_cache += t * n
        if n:
            with_cache += t * write_ratio + t * cached_ratio * (n - 1)
    return round(no_cache), round(with_cache)`],
],
'graphrag': [
  ['m', 'Which question needs GraphRAG most?', ['What is our refund window?', 'Which suppliers are linked to a strike-hit port?', 'Summarise this PDF', 'What does clause 4 say?'], 1, 'The answer requires hops across facts stored in different documents.'],
  ['m', 'Why can’t raising k from 5 to 50 fix a multi-hop question?', ['Vector DBs cap k at 10', 'The missing links use different words from the question, so they are not merely ranked a bit lower', 'Larger k slows the LLM', 'It always fixes it'], 1, 'The contract chunk mentions neither the port nor the strike, so similarity never surfaces it.'],
  ['m', 'How do multi-hop questions typically fail in plain RAG?', ['With an error', 'Silently: the model answers from the one hop it saw', 'By refusing', 'By timing out'], 1, 'The answer looks fine but misses the connected facts.'],
  ['m', 'What does GraphRAG extract at indexing time?', ['Only keywords', 'Entities and relationships from each chunk, stored as nodes and edges linked to their source chunks', 'Summaries of every sentence', 'Embeddings only'], 1, 'Provenance links let answers cite the original documents.'],
  ['m', 'What is a triple?', ['Three chunks', '(subject, relation, object), e.g. (Kaveri Steel, SHIPS_VIA, BlueSea)', 'Three embeddings', 'A query, a chunk and a score'], 1, 'The basic unit of a knowledge graph, plus the source chunk id.'],
  ['m', 'Why define a narrow schema (5–10 relation types) for extraction?', ['To save storage', 'Without one, the LLM invents many names for the same relation, fragmenting the graph', 'Graph databases require exactly 10 types', 'It speeds up embeddings'], 1, '"transported_by", "uses_shipper" and "ships with" should all be SHIPS_VIA.'],
  ['m', 'What is entity resolution?', ['Resolving merge conflicts in git', 'Merging different names for the same real entity ("BlueSea Ltd", "Blue Sea Shipping", "BSL") into one node', 'Choosing a graph database', 'Raising image resolution'], 1, 'Normalise names, compare name/description embeddings, keep an alias table.'],
  ['m', 'A graph query returns nothing though the facts are in the documents. Likely cause?', ['Too few community summaries', 'The same entity was extracted under different names, breaking the path', 'The embedding model is too small', 'The LLM temperature is too low'], 1, 'Unresolved duplicates are the most common reason graph queries come back empty.'],
  ['m', 'How is "which suppliers are affected by the Chennai port strike?" answered with a graph?', ['Top-k similarity on the question', 'Find Chennai port, walk edges port ← shipper ← suppliers, then give the source chunks to the LLM', 'Read every document', 'Fine-tune on contracts'], 1, 'Traversal follows the chain; the LLM writes the answer citing all three documents.'],
  ['m', 'What is the "fixed pattern" approach to graph querying?', ['The LLM writes arbitrary Cypher', 'You write queries for common question shapes and the LLM only fills in parameters', 'Queries are random walks', 'Only full-graph scans'], 1, 'Safe and reliable; text-to-query covers the long tail.'],
  ['m', 'Which safeguards apply when an LLM writes graph queries (text-to-Cypher)?', ['None needed', 'Give it the schema; run read-only with a row limit and a timeout; validate the query', 'Run with admin rights', 'Only check the output length'], 1, 'Generated queries can be wrong, slow or destructive.'],
  ['m', 'What are community summaries in Microsoft’s GraphRAG?', ['Summaries of each document', 'Pre-written summaries of tightly connected clusters of entities, used for global questions', 'User reviews', 'Chunk headers'], 1, 'Global questions are answered map-reduce style over the community summaries.'],
  ['m', '"What are the main supply-chain risks across all reports?" Which GraphRAG mode fits?', ['Local traversal from one entity', 'Community summaries with map-reduce', 'Top-5 vector search', 'Keyword search'], 1, 'Corpus-wide themes need summaries, not a handful of passages.'],
  ['m', 'Roughly how many tokens does extraction over 20,000 chunks take at ~1,000 input and ~300 output tokens per call?', ['2M + 0.6M', '20M input + 6M output', '200M + 60M', '20,000 tokens'], 1, 'One LLM call per chunk, before resolution and community summaries.'],
  ['m', 'Compared with plain vector indexing of the same corpus, the graph build is roughly…', ['The same cost', 'A 100× investment', 'Cheaper', 'Free'], 1, 'Vector indexing is under a dollar; extraction is tens to hundreds of dollars and repeats when documents change.'],
  ['m', 'When documents change, what does the graph require?', ['Nothing', 'Re-extraction for the changed documents (and updated edges, resolution and summaries)', 'A new embedding model', 'Deleting the graph'], 1, 'Graph maintenance is an ongoing indexing cost.'],
  ['m', 'The "relationships" you need (orders → customers) already live in a relational database. What should you do?', ['Extract a graph from text', 'Query the database instead', 'Use HyDE', 'Use community summaries'], 1, 'Do not rebuild structured data from text.'],
  ['m', 'Which domains benefit most from GraphRAG?', ['FAQ bots', 'Supply chains, fraud and investigations, research literature, org knowledge', 'Spell checking', 'Single-document Q&A'], 1, 'Genuinely relational questions where links live in unstructured text.'],
  ['m', 'What is the recommended architecture when you have both single-hop and relational questions?', ['Graph only', 'Vector/hybrid RAG as default, routing only relational questions to the graph', 'Vector only', 'Two separate chatbots'], 1, 'Most questions are single-hop and cheaper with vectors.'],
  ['m', 'Where can a small corpus’s graph be stored?', ['Only in Neo4j', 'In a graph DB like Neo4j, or a lightweight in-memory graph', 'Only in the vector DB', 'In the LLM weights'], 1, 'Small graphs do not need a database server.'],
  ['o', `triples = [("BlueSea", "USES_PORT", "Chennai"), ("Kaveri Steel", "SHIPS_VIA", "BlueSea"), ("Nila Parts", "SHIPS_VIA", "BlueSea"), ("Orca", "USES_PORT", "Mumbai")]
shippers = {s for s, r, o in triples if r == "USES_PORT" and o == "Chennai"}
suppliers = sorted(s for s, r, o in triples if r == "SHIPS_VIA" and o in shippers)
print(suppliers)`, ["['Kaveri Steel', 'Nila Parts']", "['BlueSea']", '[]', "['Kaveri Steel', 'Nila Parts', 'Orca']"], 0, 'Two hops: port → shipper → suppliers.'],
  ['o', `aliases = {"blue sea shipping": "BlueSea", "bsl": "BlueSea", "bluesea ltd": "BlueSea"}
names = ["BlueSea Ltd", "Blue Sea Shipping", "BSL", "Orca"]
print(sorted({aliases.get(n.lower(), n) for n in names}))`, ["['BlueSea', 'Orca']", "['BSL', 'Blue Sea Shipping', 'BlueSea Ltd', 'Orca']", "['BlueSea']", "['Orca']"], 0, 'An alias table merges three names into one node.'],
  ['o', `edges = {("Kaveri Steel", "BlueSea Ltd"), ("Blue Sea Shipping", "Chennai")}
port_users = {a for a, b in edges if b == "Chennai"}
print([a for a, b in edges if b in port_users])`, ['[]', "['Kaveri Steel']", "['Blue Sea Shipping']", "['Kaveri Steel', 'Blue Sea Shipping']"], 0, 'Without entity resolution the path is broken: "BlueSea Ltd" ≠ "Blue Sea Shipping".'],
  ['o', `chunks = 20_000
inp, out = 1_000, 300
print(chunks * inp / 1e6, chunks * out / 1e6)`, ['20.0 6.0', '20 6', '2.0 0.6', '20000000 6000000'], 0, '20M input and 6M output tokens for extraction alone.'],
  ['o', `print(round(20 * 0.15 + 6 * 0.60, 2))`, ['6.6', '3.0', '3.6', '26.0'], 0, 'Output tokens often cost more per token, so they matter despite being fewer.'],
  ['o', `schema = {"SHIPS_VIA", "USES_PORT", "SUPPLIES"}
synonyms = {"transported_by": "SHIPS_VIA", "ships with": "SHIPS_VIA"}
raw = ["transported_by", "SUPPLIES", "owns", "ships with"]
print([synonyms.get(r, r) for r in raw if synonyms.get(r, r) in schema])`, ["['SHIPS_VIA', 'SUPPLIES', 'SHIPS_VIA']", "['transported_by', 'SUPPLIES', 'owns', 'ships with']", "['SUPPLIES']", "['SHIPS_VIA', 'SUPPLIES', 'owns', 'SHIPS_VIA']"], 0, 'Mapping synonyms to the schema and dropping unknown relations keeps the graph clean.'],
  ['o', `from collections import deque
g = {"Chennai": ["BlueSea"], "BlueSea": ["Kaveri", "Nila"], "Kaveri": ["Acme"], "Nila": [], "Acme": []}
dist = {"Chennai": 0}
q = deque(["Chennai"])
while q:
    n = q.popleft()
    for m in g[n]:
        if m not in dist:
            dist[m] = dist[n] + 1
            q.append(m)
print(dist["Acme"], len(dist))`, ['3 5', '2 5', '3 4', '1 5'], 0, 'Breadth-first traversal counts hops: Chennai → BlueSea → Kaveri → Acme.'],
  ['o', `def safe(cypher):
    banned = ("CREATE", "DELETE", "MERGE", "SET ", "DROP")
    return not any(b in cypher.upper() for b in banned)
print(safe("MATCH (s)-[:SHIPS_VIA]->(b) RETURN s LIMIT 50"), safe("MATCH (n) DETACH DELETE n"))`, ['True False', 'True True', 'False False', 'False True'], 0, 'A crude guard; real systems also use read-only database users, timeouts and row limits.'],
  ['o', `communities = {"ports": "strike risk", "steel": "price risk", "parts": "strike risk"}
print(sorted(set(communities.values())))`, ["['price risk', 'strike risk']", "['strike risk', 'price risk', 'strike risk']", "['ports', 'steel', 'parts']", "['strike risk']"], 0, 'Map: one partial answer per community; reduce: combine and deduplicate themes.'],
  ['o', `graph_cost, vector_cost = 50, 0.5
print(round(graph_cost / vector_cost))`, ['100', '25', '0', '50'], 0, 'The graph is roughly a 100× indexing investment.'],
  ['o', `def route(q):
    ql = q.lower()
    if any(w in ql for w in ("connected", "linked", "affected")):
        return "graph"
    if any(w in ql for w in ("main themes", "across all")):
        return "communities"
    return "vector"
print([route(q) for q in ["What is the refund window?", "Which suppliers are affected by the strike?", "Main themes across all reports?"]])`, ["['vector', 'graph', 'communities']", "['graph', 'graph', 'communities']", "['vector', 'vector', 'vector']", "['vector', 'communities', 'graph']"], 0, 'Route by question type: single-hop → vectors, relational → graph, global → summaries.'],
  ['o', `path = [("Chennai", "BlueSea", "logistics#4"), ("BlueSea", "Kaveri Steel", "contract#12"), ("strike", "Chennai", "news#7")]
print(sorted({c for _, _, c in path}))`, ["['contract#12', 'logistics#4', 'news#7']", "['logistics#4', 'contract#12', 'news#7']", "['news#7']", '3'], 0, 'Each edge keeps its source chunk, so the answer can cite all three documents.'],
  ['t', 'Why does plain top-k RAG fail on multi-hop questions, and how does GraphRAG help?', 'Top-k similarity returns passages that look like the question. In a multi-hop question the links live in documents using different words: the contract saying "Kaveri Steel ships via BlueSea" mentions neither the port nor the strike, so it never ranks high, and raising k barely helps. The model then answers from the one hop it saw.\nGraphRAG extracts entities and relationships into a graph at indexing time, so the system can find the entity in the question and walk edges (port ← shipper ← suppliers), then pass the source chunks of those facts to the LLM.'],
  ['t', 'Describe how you would build a knowledge graph from unstructured documents.', 'Define a narrow schema of entity and relation types for the domain. Run an LLM extraction prompt over each chunk that outputs triples (subject, relation, object) with the source chunk id, validated against the schema and with synonyms mapped to canonical relations.\nThen resolve entities (normalise names, alias tables, embedding similarity of names and descriptions), load nodes and edges into a graph store with provenance, optionally cluster into communities and summarise them, and keep it in sync as documents change.'],
  ['t', 'What is entity resolution and why is it critical for GraphRAG?', 'Documents refer to the same real-world entity in different ways: "BlueSea Ltd", "Blue Sea Shipping", "BSL". Naive extraction creates a separate node for each, so a chain like port → shipper → supplier breaks and graph queries return nothing.\nEntity resolution merges them: normalise strings (case, punctuation, legal suffixes), compare embeddings of names and descriptions, use known identifiers, and maintain an alias table, with human review for uncertain merges. Unresolved duplicates are the most common reason graph queries fail.'],
  ['t', 'Compare fixed query patterns and text-to-Cypher for answering questions over a graph.', 'Fixed patterns are hand-written, tested graph queries for common question shapes ("suppliers affected by an event at place X"); the LLM only extracts parameters. They are reliable, fast and safe, but cover only anticipated questions.\nText-to-Cypher lets the LLM write the query from the schema, covering the long tail, but it can produce wrong, slow or unsafe queries. Production systems usually start with patterns and add text-to-query with the schema in the prompt, read-only execution, row limits, timeouts and validation.'],
  ['t', 'How do community summaries answer global questions?', 'The graph is clustered into communities of tightly connected entities, and an LLM pre-writes a summary for each at indexing time. A global question like "what are the main supply-chain risks?" is answered map-reduce style: the model answers from each relevant community summary, then a final call combines the partial answers.\nThis covers the whole corpus without retrieving thousands of chunks, at the cost of the summary build and some loss of detail. Specific entity questions use local traversal instead.'],
  ['t', 'Estimate the cost of building a graph over 20,000 chunks and compare it with vector indexing.', 'Extraction is one LLM call per chunk with about 1,000 input tokens (instructions, schema, chunk) and 300 output tokens: 20M input and 6M output tokens, plus entity resolution embeddings and community summaries. With a cheap model that is tens of dollars and hours of processing; with a frontier model, hundreds.\nVector indexing the same corpus is 20,000 embeddings, around 8M tokens and well under a dollar. The graph is roughly a 100× investment that also recurs on document changes, so the questions must need it.'],
  ['t', 'When is GraphRAG overkill?', 'When most questions are single-hop lookups ("what is our refund window?"): vector or hybrid RAG answers them better and much cheaper. When the relationships already live in a database (orders, customers, accounts): query the database instead of extracting a graph from text.\nAlso when the corpus changes so fast that re-extraction cost is prohibitive, or when nobody can maintain the schema and entity resolution. Use it where questions are genuinely relational and the links are buried in unstructured text.'],
  ['t', 'Design a system that answers both "what does policy X say?" and "which suppliers are exposed to event Y?".', 'Keep a vector/hybrid RAG index as the default path and build a knowledge graph for the relational domain (suppliers, shippers, ports, events) with provenance to source chunks. A router (classifier or LLM tool choice) sends single-hop questions to RAG and relational ones to graph queries, ideally fixed patterns with parameters extracted by the LLM.\nGraph results are expanded into their source chunks so the LLM writes a cited answer. Evaluate both paths separately and monitor empty graph results as a sign of resolution problems.'],
  ['t', 'Why should every node and edge keep a link to its source chunk?', 'The graph is an LLM-extracted summary of text and can contain extraction errors. Provenance lets you pass the original passages to the answering model so it reads the real wording, and lets the answer cite the documents behind each hop.\nIt also supports updates and deletions (remove edges when a document changes or is deleted), access control (hide edges from documents a user cannot see), and debugging wrong edges back to the chunk and prompt that produced them.'],
  ['t', 'How would you evaluate a GraphRAG system?', 'Build a question set with known answers, including multi-hop and global questions, and compare against plain vector RAG. Measure answer correctness and citation coverage (are all hops cited?), plus graph-specific metrics: extraction precision and recall on a hand-labelled sample of chunks, entity-resolution accuracy, and the rate of empty query results.\nAlso track build cost and time, query latency and the share of questions routed to the graph, to confirm the investment pays off.'],
  ['c', 'Two-hop supplier query', 'Write `affected_suppliers(triples, port)` where `triples` are `(subject, relation, object)`. Shippers are subjects of `USES_PORT` edges to `port`; suppliers are subjects of `SHIPS_VIA` edges to any of those shippers. Return the suppliers sorted and without duplicates.', `def affected_suppliers(triples, port):
    return sorted({s for s, r, o in triples if o == port})`, `t = [("BlueSea", "USES_PORT", "Chennai"), ("Kaveri Steel", "SHIPS_VIA", "BlueSea"), ("Nila Parts", "SHIPS_VIA", "BlueSea"),
     ("Orca", "USES_PORT", "Mumbai"), ("Delta Wire", "SHIPS_VIA", "Orca"), ("Kaveri Steel", "SHIPS_VIA", "Orca"),
     ("Coastline", "USES_PORT", "Chennai"), ("Zen Bolts", "SHIPS_VIA", "Coastline"), ("Nila Parts", "SUPPLIES", "Chennai")]
assert affected_suppliers(t, "Chennai") == ["Kaveri Steel", "Nila Parts", "Zen Bolts"], affected_suppliers(t, "Chennai")
assert affected_suppliers(t, "Mumbai") == ["Delta Wire", "Kaveri Steel"]
assert affected_suppliers(t, "Kochi") == []`, `def affected_suppliers(triples, port):
    shippers = {s for s, r, o in triples if r == "USES_PORT" and o == port}
    return sorted({s for s, r, o in triples if r == "SHIPS_VIA" and o in shippers})`],
  ['c', 'Entity resolution', 'Write `resolve(names, aliases)` returning a dict mapping each name to its canonical name. Normalise a name by lowercasing, keeping only letters and digits, and removing a trailing `ltd`, `inc` or `llc`. If the normalised key is in `aliases` (whose keys are already normalised), use that value; otherwise the canonical name is the **first** input name seen with that key.', `def resolve(names, aliases):
    return {n: aliases.get(n, n) for n in names}`, `aliases = {"bsl": "BlueSea Ltd"}
r = resolve(["BlueSea Ltd", "Blue Sea", "BSL", "blue-sea inc", "Orca", "ORCA LLC"], aliases)
assert r == {"BlueSea Ltd": "BlueSea Ltd", "Blue Sea": "BlueSea Ltd", "BSL": "BlueSea Ltd", "blue-sea inc": "BlueSea Ltd", "Orca": "Orca", "ORCA LLC": "Orca"}, r
assert resolve([], aliases) == {}`, `import re

def resolve(names, aliases):
    def key(n):
        k = re.sub(r"[^a-z0-9]", "", n.lower())
        for suffix in ("ltd", "inc", "llc"):
            if k.endswith(suffix) and len(k) > len(suffix):
                k = k[: -len(suffix)]
                break
        return k
    first, out = {}, {}
    for n in names:
        k = key(n)
        if k in aliases:
            out[n] = aliases[k]
        else:
            out[n] = first.setdefault(k, n)
    return out`],
  ['c', 'Multi-hop neighbourhood', 'Write `within_hops(edges, start, max_hops)` where `edges` is a list of `(a, b)` pairs treated as **undirected**. Return a dict `{node: hops}` for every node reachable from `start` in at most `max_hops` hops (including `start` with 0), using the shortest hop count.', `def within_hops(edges, start, max_hops):
    out = {start: 0}
    for a, b in edges:
        if a == start:
            out[b] = 1
    return out`, `e = [("strike", "Chennai"), ("BlueSea", "Chennai"), ("Kaveri", "BlueSea"), ("Nila", "BlueSea"), ("Kaveri", "Acme"), ("Orca", "Mumbai")]
assert within_hops(e, "strike", 2) == {"strike": 0, "Chennai": 1, "BlueSea": 2}, within_hops(e, "strike", 2)
assert within_hops(e, "Chennai", 2) == {"Chennai": 0, "strike": 1, "BlueSea": 1, "Kaveri": 2, "Nila": 2}
assert within_hops(e, "Acme", 0) == {"Acme": 0}
assert within_hops(e, "Mumbai", 5) == {"Mumbai": 0, "Orca": 1}`, `from collections import deque

def within_hops(edges, start, max_hops):
    adj = {}
    for a, b in edges:
        adj.setdefault(a, []).append(b)
        adj.setdefault(b, []).append(a)
    dist = {start: 0}
    q = deque([start])
    while q:
        n = q.popleft()
        if dist[n] == max_hops:
            continue
        for m in adj.get(n, []):
            if m not in dist:
                dist[m] = dist[n] + 1
                q.append(m)
    return dist`],
],
'agentic-rag': [
  ['m', 'What makes RAG "agentic"?', ['A bigger model', 'The model decides when and where to retrieve, using retrieval as a tool', 'More chunks per query', 'A graph database'], 1, 'Retrieval becomes a tool it can call, skip, repeat or route.'],
  ['m', 'What does a fixed RAG pipeline do for the message "thanks!"?', ['Replies directly', 'Searches anyway and passes four random chunks to the model', 'Raises an error', 'Calls the orders database'], 1, 'A fixed pipeline cannot skip retrieval.'],
  ['m', 'Which three abilities does a fixed pipeline lack?', ['Speed, cost, accuracy', 'Skipping retrieval, choosing a source, noticing that retrieval failed', 'Embedding, chunking, indexing', 'Streaming, caching, logging'], 1, 'One index, one search, no checking.'],
  ['m', 'In agentic RAG, what acts as the routing logic between tools?', ['A random choice', 'The tool descriptions: when to use each and what it returns', 'The vector DB', 'The temperature'], 1, 'Precise descriptions are how the model chooses correctly.'],
  ['m', '"Where is order #4411 and can I still return it?" needs which sources?', ['Policy docs only', 'The orders database (status, date) and the policy docs (return window)', 'The web', 'Nothing; the LLM knows'], 1, 'Structured facts belong in SQL/APIs exposed as tools.'],
  ['m', 'What is the Corrective RAG (CRAG) pattern?', ['Fine-tune after each mistake', 'Grade retrieved chunks; if poor, rewrite the query or try another source before answering', 'Retrieve twice always', 'Ask the user to correct the answer'], 1, 'It catches the wrong-chunk failure before it becomes a wrong answer.'],
  ['m', 'Which sequence describes Self-RAG / CRAG?', ['Generate → retrieve → stop', 'Retrieve → grade → (rewrite → retrieve) → generate → check grounding', 'Embed → store → generate', 'Plan → act → stop without checks'], 1, 'Checks before and after generation.'],
  ['m', 'In the traced example, what made the agent rewrite its search?', ['A timeout', 'The grader found the first policy chunks were about shipping, not opened electronics', 'The user asked twice', 'The orders tool failed'], 1, 'Grading caught irrelevant evidence and triggered a better query.'],
  ['m', 'The traced agent took 3.4 s and 4 LLM calls; the fixed pipeline took 1.5 s and 1 call. What else differed?', ['Nothing', 'The fixed pipeline answered wrongly', 'The agent answered wrongly', 'Both refused'], 1, 'Autonomy bought correctness at a latency and cost price.'],
  ['m', 'Searching the web for an internal policy is which agent failure?', ['Loop', 'Wrong tool', 'Over-retrieval', 'Tool error'], 1, 'Tool choice must be evaluated, not assumed.'],
  ['m', 'Calling every tool "to be safe" on each question is…', ['Best practice', 'Over-retrieval: extra latency, cost and noise', 'A loop', 'Grading'], 1, 'Each extra call costs time and can distract the model.'],
  ['m', 'A SQL timeout becomes "your order doesn’t exist". What should change?', ['Remove the SQL tool', 'Tools return clear error messages, and the agent is told what to do when a tool fails', 'Raise temperature', 'Retry forever'], 1, 'Bad error handling turns infrastructure failures into wrong answers.'],
  ['m', 'What is the essential safeguard against runaway agents?', ['Lower temperature', 'A cap on steps or retrievals, with a graceful fallback', 'No grading', 'Bigger context window'], 1, 'Unbounded agents are unbounded bills.'],
  ['m', 'When the step cap is hit, what should the agent do?', ['Crash', 'Answer with what it has, or say it couldn’t find the answer', 'Start over', 'Call every tool once more'], 1, 'Fall back gracefully and log the trajectory.'],
  ['m', 'Accuracy is unchanged after a prompt edit, but cost per question doubled. What revealed it?', ['The final-answer score', 'Trajectory metrics: steps and tokens per question', 'User thumbs-up rate', 'Nothing could'], 1, 'Agent regressions often show up in the path, not the answer.'],
  ['m', 'Which metrics belong in an agentic RAG eval besides answer accuracy?', ['Only latency', 'Tool-choice accuracy, steps per question, tokens/cost per question, whether it stopped', 'Embedding dimension', 'Number of documents'], 1, 'Evaluate the path, not only the answer.'],
  ['m', 'When is a fixed pipeline the better choice?', ['Many sources and complex questions', 'One source, predictable questions, strict latency or a need for predictable cost', 'Always', 'Never'], 1, 'It is easier to test and debug.'],
  ['m', 'What is a router in this context?', ['An open-ended agent loop', 'One cheap classification call that picks a fixed pipeline per question type, with no loop', 'A network device', 'A re-ranker'], 1, 'A middle ground between fixed and agentic RAG.'],
  ['m', 'Which framework does the lesson associate with building agentic RAG loops?', ['Pandas', 'LangGraph', 'FAISS', 'pytest'], 1, 'Graphs of steps with loops and conditional edges.'],
  ['m', 'What is the lesson’s guiding principle for choosing an architecture?', ['Maximum autonomy always', 'Pick the least autonomy that answers your questions well', 'Always use agents', 'Always use one index'], 1, 'Start fixed; move to agentic when questions need routing, multiple sources or self-correction.'],
  ['o', `trace = [("plan", "llm", 0.6), ("tools", "tool", 0.2), ("grade", "llm", 0.5), ("search", "tool", 0.2), ("answer", "llm", 1.6)]
llm_time = sum(t for _, kind, t in trace if kind == "llm")
print(round(llm_time, 1), max(trace, key=lambda s: s[2])[0])`, ['2.7 answer', '3.1 answer', '2.7 plan', '0.4 search'], 0, 'LLM steps dominate the trace; tools are fast.'],
  ['o', `def agent(max_steps):
    steps = 0
    while True:
        steps += 1
        good = False
        if good or steps >= max_steps:
            return steps, good
print(agent(3))`, ['(3, False)', '(1, False)', '(3, True)', 'RecursionError'], 0, 'The cap ends a loop that would otherwise never find good results.'],
  ['o', `tools = {"order_status": ["order", "#"], "search_policies": ["return", "refund", "policy"]}
q = "where is order #4411 and can i return it?"
print([t for t, kws in tools.items() if any(k in q for k in kws)])`, ["['order_status', 'search_policies']", "['order_status']", "['search_policies']", '[]'], 0, 'A compound question needs two sources.'],
  ['o', `def needs_retrieval(msg):
    return msg.lower().strip("!. ") not in {"thanks", "hi", "ok", "bye"}
print(needs_retrieval("Thanks!"), needs_retrieval("Refund window?"))`, ['False True', 'True True', 'True False', 'False False'], 0, 'Skip retrieval for small talk; search for real questions.'],
  ['o', `def grade(chunks, terms):
    return any(all(t in c for t in terms) for c in chunks)
print(grade(["free shipping over 500", "shipping takes 3 days"], ["opened", "electronics"]))
print(grade(["opened electronics: store credit only"], ["opened", "electronics"]))`, ['False\nTrue', 'True\nTrue', 'False\nFalse', 'True\nFalse'], 0, 'A failing grade triggers a rewrite; the second search passes.'],
  ['o', `print(round(3.4 / 1.5, 1), 4 // 1)`, ['2.3 4', '2.2 4', '2.3 1', '1.9 4'], 0, 'About 2.3× the latency and 4× the LLM calls of the fixed pipeline.'],
  ['o', `def order_status(order_id):
    raise TimeoutError("orders DB timed out")
try:
    result = order_status("4411")
except TimeoutError as e:
    result = f"TOOL_ERROR: {e}. Tell the user to retry; do not say the order is missing."
print(result.split(".")[0])`, ['TOOL_ERROR: orders DB timed out', 'TimeoutError: orders DB timed out', 'Order 4411 does not exist', 'TOOL_ERROR'], 0, 'A clear error message stops the agent from inventing "order not found".'],
  ['o', `queries = ["return policy", "return policy headphones", "return policy"]
print(len(queries) != len(set(queries)))`, ['True', 'False', '2', '3'], 0, 'A repeated query is a cheap loop signal.'],
  ['o', `before = {"accuracy": 0.86, "steps": 2.1}
after = {"accuracy": 0.86, "steps": 4.3}
print(after["accuracy"] == before["accuracy"], round(after["steps"] / before["steps"], 1))`, ['True 2.0', 'False 2.0', 'True 2.1', 'True 0.5'], 0, 'Flat accuracy hides a doubling of steps: a regression only trajectory metrics catch.'],
  ['o', `expected = ["orders", "policies", "none", "policies"]
chosen = ["orders", "web", "none", "policies"]
print(sum(e == c for e, c in zip(expected, chosen)) / len(expected))`, ['0.75', '3', '0.5', '75'], 0, 'Tool-choice accuracy: one wrong tool out of four.'],
  ['o', `tool_times = [0.2, 0.15]
print(max(tool_times), round(sum(tool_times), 2))`, ['0.2 0.35', '0.35 0.2', '0.2 0.2', '0.15 0.35'], 0, 'Parallel tool calls cost the slowest one, not the sum.'],
  ['o', `ROUTES = {"order": "sql_pipeline", "policy": "rag_pipeline"}
def router(label):
    return ROUTES.get(label, "fallback")
print(router("policy"), router("weather"))`, ['rag_pipeline fallback', 'rag_pipeline None', 'sql_pipeline fallback', "KeyError: 'weather'"], 0, 'A router picks one fixed pipeline per question type, with a default.'],
  ['t', 'Contrast a fixed RAG pipeline with agentic RAG.', 'A fixed pipeline retrieves top-k from one index for every message, once, and passes whatever it gets to the model. It is predictable, cheap and easy to test, but cannot skip retrieval for small talk, cannot choose between sources and cannot notice that retrieval returned the wrong chunks.\nAgentic RAG exposes retrieval (and SQL, APIs, web search) as tools the model calls when needed, possibly several times, grading results and retrying. It handles varied, multi-source questions better at the cost of variable latency and cost, new failure modes and harder evaluation.'],
  ['t', 'Explain the Corrective RAG pattern and what failure it addresses.', 'After retrieval, a grader (an LLM call, a small classifier or the agent itself) judges whether the chunks are relevant to the question. If they are not, the system rewrites the query, tries a different source (another index, web search) and retrieves again, up to a limit, before generating. Optionally the answer is checked for grounding afterwards.\nIt addresses the silent wrong-chunk failure: in a fixed pipeline irrelevant chunks are answered from anyway, producing grounded but wrong answers.'],
  ['t', 'Walk through the traced agentic answer for "Can I still return order #4411, a pair of opened headphones?".', 'The agent plans and calls order_status and search_policies in parallel (0.6 s plan, 0.2 s tools). The order is delivered 12 days ago, but the policy search returns shipping chunks. A grading step marks them irrelevant and rewrites the query to "opened electronics return", which finds §4. The final call answers citing the order and §4.\nTotal about 3.4 s with 4 LLM calls versus 1.5 s and 1 call for the fixed pipeline, which answered wrongly. The trace shows where time went and where the mistake was caught.'],
  ['t', 'What new failure modes do agents introduce in RAG, and how do you mitigate them?', 'Wrong tool (searching the web for an internal policy), loops (search, grade, rewrite, search the same thing), over-retrieval (calling every tool to be safe) and mishandled tool errors (a timeout reported as "order not found").\nMitigations: precise tool descriptions, step and retrieval caps with graceful fallbacks, loop detection on repeated queries, tools that return clear error messages with instructions, logging every step, and evaluating tool choice and steps per question, not only final answers.'],
  ['t', 'Why must agent loops be capped, and what should happen at the cap?', 'Every decision is an LLM call, and a grader that keeps rejecting results can drive search → grade → rewrite → search indefinitely. Latency goes from 1.5 s to 8 s and cost multiplies, and in the worst case the bill is unbounded.\nSet a maximum number of steps or retrievals (for example 3), log every step, and at the cap fall back gracefully: answer from the best evidence found, clearly hedged, or say the answer could not be found and offer a next step.'],
  ['t', 'How do you evaluate an agentic RAG system?', 'Score each test question on the final answer and on the trajectory: did it choose the expected tools, how many steps and tokens did it use, did it stop within the cap, did it handle tool errors correctly? Track tool-choice accuracy, steps per question, cost per question and latency alongside answer correctness and faithfulness.\nCompare releases on all of them: a change that keeps accuracy flat but doubles steps is a regression. Keep traces for failures so you can see where the path went wrong.'],
  ['t', 'When would you choose a router over a full agent?', 'When question types are known and few (orders, policies, account questions) and each type has a reliable fixed pipeline. One cheap classification call picks the pipeline; there is no open-ended loop, so latency and cost stay predictable and testing stays simple.\nMove to a full agent when questions need several sources in one answer, multi-step reasoning, or self-correction that a single routing decision cannot provide.'],
  ['t', 'How should tools for an agentic RAG system be designed?', 'Each tool does one clear job with a precise description of when to use it and what it returns, typed arguments, and bounded, structured output (top-k chunks with sources, a few rows). Structured facts (order status) live behind SQL or API tools rather than being embedded as text.\nTools enforce permissions themselves, have timeouts, and return explicit error messages telling the agent what to do. Read-only by default; side-effecting tools need confirmation.'],
  ['t', 'What is the trade-off between autonomy and predictability in RAG architectures?', 'Fixed pipelines have predictable latency and cost and are easy to test, but handle only one source and cannot recover from bad retrieval. Routers add source choice at the cost of one classification call. Agents add retrieval on demand, multiple sources and self-correction, but latency and cost vary per question and failures are harder to diagnose.\nPick the least autonomy that answers your questions well, cap what you grant, and measure both answers and trajectories.'],
  ['t', 'An agentic RAG bot sometimes says customers’ orders don’t exist. How would you debug it?', 'Pull the traces for those questions and look at the tool calls: did order_status run, with what arguments, and what did it return? A common cause is a timeout or error being returned as an empty result, which the model interprets as "no such order", or the agent choosing the policy search instead of the orders tool.\nFix tool errors to return explicit messages ("orders DB timed out, ask the user to retry"), tighten tool descriptions, add those questions to the eval set and track tool-choice accuracy.'],
  ['c', 'Capped agent loop', 'Write `run_agent(question, llm, tools, max_steps=3)`. History starts as `[question]`. Each step calls `llm(history)`, which returns `{"answer": text}` or `{"tool": name, "args": {...}}`. Return the answer when one arrives. Otherwise call the tool and append its result (as a string) to history; if the tool raises, append `"ERROR: <message>"` instead. Call the LLM at most `max_steps` times; if no answer by then, return `"I couldn\'t find this."`', `def run_agent(question, llm, tools, max_steps=3):
    history = [question]
    for _ in range(100):
        d = llm(history)
        if "answer" in d:
            return d["answer"]
        history.append(str(tools[d["tool"]](**d["args"])))
    return "I couldn't find this."`, `class FakeLLM:
    def __init__(self, script):
        self.script, self.calls, self.seen = list(script), 0, []
    def __call__(self, history):
        self.calls += 1
        self.seen.append(list(history))
        return self.script.pop(0) if self.script else {"tool": "search", "args": {"q": "again"}}

def search(q):
    return "chunks for " + q
def orders(order_id):
    raise TimeoutError("orders DB timed out")
tools = {"search": search, "orders": orders}

llm = FakeLLM([{"tool": "search", "args": {"q": "refund"}}, {"answer": "30 days [1]"}])
assert run_agent("refund?", llm, tools) == "30 days [1]"
assert llm.seen[1] == ["refund?", "chunks for refund"]

loop = FakeLLM([])
assert run_agent("x", loop, tools, max_steps=3) == "I couldn't find this."
assert loop.calls == 3, loop.calls

err = FakeLLM([{"tool": "orders", "args": {"order_id": "4411"}}, {"answer": "Please retry later."}])
assert run_agent("where is 4411?", err, tools) == "Please retry later."
assert err.seen[1][-1] == "ERROR: orders DB timed out", err.seen[1]`, `def run_agent(question, llm, tools, max_steps=3):
    history = [question]
    for _ in range(max_steps):
        d = llm(history)
        if "answer" in d:
            return d["answer"]
        try:
            history.append(str(tools[d["tool"]](**d["args"])))
        except Exception as e:
            history.append(f"ERROR: {e}")
    return "I couldn't find this."`],
  ['c', 'Corrective retrieval', 'Write `corrective_retrieve(query, search, grade, rewrite, max_tries=3)`. Search with the query; if `grade(query, chunks)` is true, return `(chunks, tries)`. Otherwise set `query = rewrite(query)` and try again, up to `max_tries` searches in total. If no search passes, return `([], max_tries)`.', `def corrective_retrieve(query, search, grade, rewrite, max_tries=3):
    return search(query), 1`, `index = {"return headphones": ["shipping chunk"], "opened electronics return": ["§4 opened electronics: store credit"]}
search = lambda q: index.get(q, [])
grade = lambda q, ch: any("opened" in c for c in ch)
rewrites = {"return headphones": "opened electronics return"}
rewrite = lambda q: rewrites.get(q, q + " policy")
assert corrective_retrieve("return headphones", search, grade, rewrite) == (["§4 opened electronics: store credit"], 2)
assert corrective_retrieve("opened electronics return", search, grade, rewrite) == (["§4 opened electronics: store credit"], 1)
calls = []
def counting_search(q):
    calls.append(q)
    return []
assert corrective_retrieve("visa", counting_search, grade, rewrite, max_tries=2) == ([], 2)
assert calls == ["visa", "visa policy"], calls`, `def corrective_retrieve(query, search, grade, rewrite, max_tries=3):
    for attempt in range(1, max_tries + 1):
        chunks = search(query)
        if grade(query, chunks):
            return chunks, attempt
        if attempt < max_tries:
            query = rewrite(query)
    return [], max_tries`],
  ['c', 'Trajectory report', 'Write `trajectory_report(runs)` where each run is a dict with `"correct"` (bool), `"expected_tools"` and `"tools"` (lists of tool names) and `"steps"` (int). Return `{"accuracy", "tool_choice", "avg_steps"}`, each rounded to 2 decimals. `tool_choice` counts a run as right when the **set** of tools used equals the expected set.', `def trajectory_report(runs):
    n = len(runs)
    return {"accuracy": round(sum(r["correct"] for r in runs) / n, 2), "tool_choice": 1.0, "avg_steps": 0}`, `runs = [
    {"correct": True, "expected_tools": ["orders", "policies"], "tools": ["policies", "orders"], "steps": 4},
    {"correct": True, "expected_tools": ["policies"], "tools": ["policies", "web"], "steps": 5},
    {"correct": False, "expected_tools": [], "tools": [], "steps": 1},
    {"correct": True, "expected_tools": ["policies"], "tools": ["policies", "policies"], "steps": 3},
]
assert trajectory_report(runs) == {"accuracy": 0.75, "tool_choice": 0.75, "avg_steps": 3.25}, trajectory_report(runs)`, `def trajectory_report(runs):
    n = len(runs)
    return {
        "accuracy": round(sum(r["correct"] for r in runs) / n, 2),
        "tool_choice": round(sum(set(r["tools"]) == set(r["expected_tools"]) for r in runs) / n, 2),
        "avg_steps": round(sum(r["steps"] for r in runs) / n, 2),
    }`],
],
'long-context-vs-rag': [
  ['m', 'How should you think about long context and RAG?', ['RAG is obsolete now that windows exceed 1M tokens', 'They are complementary tools, each best for different situations', 'Long context is only for code', 'RAG always gives better answers'], 1, 'Long context replaced RAG for small corpora; retrieval still decides what the model reads for large, changing, permissioned ones.'],
  ['m', 'Which task suits long context best?', ['Answering questions over 10 million support tickets', 'Finding contradictions between sections of one contract that fits in the window', 'A wiki where each user may see different pages', 'A news feed that changes every minute'], 1, 'Whole-document reasoning needs everything at once, and the document fits.'],
  ['m', 'Which failure mode does long context remove completely?', ['Hallucination', 'The answer being missed because the right chunk was never retrieved', 'High latency', 'Token cost'], 1, 'With everything in the prompt, nothing can be "not retrieved". It still costs tokens and can still misread.'],
  ['m', 'Why not use long context for every query?', ['It cannot read PDFs', 'Every input token is billed and processed on every call, so cost and latency grow with context length', 'It always lowers accuracy', 'It needs a vector database'], 1, '180k tokens per question is slow and expensive, call after call.'],
  ['m', 'At $3 per million input tokens, what does one 180,000-token question cost?', ['$0.054', '$0.54', '$5.40', '$0.009'], 1, '180,000 × 3 / 1,000,000 = 0.54.'],
  ['m', 'At 10,000 questions a day, roughly how much does a 3,000-token RAG prompt cost per day at $3/M?', ['$9', '$90', '$900', '$5,400'], 1, '3,000 × $3/M = $0.009 per question; × 10,000 = $90.'],
  ['m', 'Why does a 180k-token prompt take many seconds before the first output token?', ['The model downloads the document first', 'The model must process every input token before it can produce the first output token', 'Output tokens are generated in parallel', 'The API queues long prompts on purpose'], 1, 'Time to first token grows with input length.'],
  ['m', 'Which statement about very long prompts is supported by evaluations?', ['Accuracy is constant at any length', 'Facts in the middle of a long prompt are found less reliably than facts near the start or end', 'Models read the middle best', 'Longer prompts always improve accuracy'], 1, 'Often called "lost in the middle"; irrelevant text can also distract the model.'],
  ['m', 'Why do single-needle benchmarks overstate real long-context performance?', ['They use tiny models', 'Finding one planted sentence is easier than questions that need several scattered facts combined', 'They are run without a prompt', 'They only test code'], 1, 'Test on your own documents and question types, especially past ~100k tokens.'],
  ['m', 'Many users ask questions about the same 150k-token manual. What is the cheapest good option?', ['Re-send the full manual uncached on every call', 'Long context with prompt caching, document first and question last', 'Fine-tune a model on the manual', 'Split it into 1,000 tiny chunks and send them all'], 1, 'A stable shared prefix is read from the cache at a fraction of the normal input price.'],
  ['m', 'Why put the stable document first and the changing question last when caching?', ['Models read the end first', 'Caching matches an identical prefix, so the changing part must come after the stable part', 'It reduces output tokens', 'The API requires it for all prompts'], 1, 'If the question came first, every prefix would differ and nothing would be reused.'],
  ['m', 'When does prompt caching NOT help?', ['One big stable document asked about often', 'A corpus too big to fit in the window at all', 'Repeated questions within the cache lifetime', 'A long system prompt reused on every call'], 1, 'Caching reduces the price of what fits; it cannot make 5,000 documents fit.'],
  ['m', 'What is the "retrieve, then read generously" pattern?', ['Retrieve 50 tiny chunks and send all of them', 'Use retrieval to pick the relevant documents or sections, then pass them in full to a long-context model', 'Skip retrieval and send the whole corpus', 'Retrieve one sentence only'], 1, 'Retrieval narrows which docs; long context reads them deeply. Scale and rich context together.'],
  ['m', 'Why does a single shared long prompt struggle with per-user permissions?', ['It is encrypted', 'It is the same for every user, so it can only contain what everyone may read', 'It cannot contain names', 'Permissions only work with fine-tuning'], 1, 'RAG can filter by the user’s access at retrieval time.'],
  ['m', 'The corpus changes many times a day. Why does that favour RAG?', ['RAG never needs updates', 'RAG re-indexes one changed document, while the giant prompt must be rebuilt and loses its cache on each change', 'Long context cannot contain dates', 'Changes make embeddings faster'], 1, 'Freshness and permissions are often the deciding factors, not cost.'],
  ['m', 'When is skipping RAG the right call?', ['Large, growing corpus with high volume', 'One document that fits comfortably, questions need all of it, volume is low, and everyone may read it', 'Per-user permissioned data', 'Strict sub-second latency at high volume'], 1, 'Building a pipeline would be wasted effort there.'],
  ['m', 'In an interview, "Is RAG dead?" Best short answer?', ['Yes, windows are big enough now', 'No: long context replaced RAG for small corpora, but for large, changing or permissioned ones retrieval still decides what the model reads', 'Yes, fine-tuning replaced it', 'No, long context does not work at all'], 1, 'Show you know where each one wins.'],
  ['m', 'Which four questions decide between long context and RAG?', ['Model size, temperature, top-p, seed', 'Does it fit, is it affordable at my volume, is it fast enough, may everyone see it?', 'Which cloud, which region, which SDK, which language?', 'How many GPUs, how much RAM, which OS, which disk?'], 1, 'If any answer is no, retrieve.'],
  ['m', 'In the cost table, sending 3 full retrieved sections (25k tokens) cost about $0.075 per question. Why might a team choose it over 5 chunks at $0.009?', ['It is always cheaper', 'Big documents where answers need surrounding context: accuracy matters more than the extra cost', 'It avoids the retrieval step', 'It removes the need for evaluation'], 1, 'The "RAG → long sections" row: still far cheaper than the full 180k prompt.'],
  ['m', 'A cache read is often priced at around a tenth of normal input. What else improves?', ['Output quality always doubles', 'Time to first token, because the cached prefix does not have to be fully reprocessed', 'The window size grows', 'Permissions are enforced'], 1, 'Cheaper and faster starts, as long as calls land within the cache lifetime.'],
  ['o', `tokens, price_per_m = 180_000, 3
print(tokens * price_per_m / 1_000_000)`, ['0.54', '540000', '0.054', '5.4'], 0, 'Cost per long-context question at $3 per million input tokens.'],
  ['o', `per_q = 3_000 * 3 / 1_000_000
print(round(per_q * 10_000, 2))`, ['90.0', '9.0', '900.0', '0.009'], 0, 'RAG with 5 chunks: $0.009 per question, $90 a day at 10k questions.'],
  ['o', `long_ctx, rag = 5400, 90
print(long_ctx // rag, long_ctx - rag)`, ['60 5310', '60.0 5310', '59 5310', '60 5490'], 0, 'Floor division of two ints gives an int: long context is 60× the daily cost here.'],
  ['o', `window = 200_000
docs = [40_000] * 5000
print(sum(docs) <= window, sum(docs) // window)`, ['False 1000', 'True 1000', 'False 200', 'False 1000.0'], 0, '5,000 documents are 200M tokens: a thousand windows. No window holds them.'],
  ['o', `prompt = 150_000
normal, cached = 3.0, 0.3
first = prompt * normal / 1e6
later = prompt * cached / 1e6
print(round(first, 2), round(later, 3))`, ['0.45 0.045', '0.45 0.45', '0.045 0.45', '4.5 0.45'], 0, 'With cache reads at a tenth of the price, follow-up questions on the same manual cost a tenth.'],
  ['o', `def prompt(doc, q):
    return doc + "\\n\\nQ: " + q
a = prompt("MANUAL", "How do I reset?")
b = prompt("MANUAL", "Where is the fuse?")
i = 0
while a[i] == b[i]:
    i += 1
print(a[:i].endswith("Q: "), i)`, ['True 11', 'False 11', 'True 9', 'False 6'], 0, 'Document first, question last: the shared prefix runs through "Q: " and can be cached.'],
  ['o', `def prompt(doc, q):
    return "Q: " + q + "\\n\\n" + doc
a = prompt("MANUAL", "How do I reset?")
b = prompt("MANUAL", "Where is the fuse?")
i = 0
while a[i] == b[i]:
    i += 1
print(i)`, ['3', '0', '6', '11'], 0, 'Question first: the prefixes diverge right after "Q: ", so the big document is never reused.'],
  ['o', `ctx = {"fits": True, "affordable": True, "fast": True, "shared": False}
print("retrieve" if not all(ctx.values()) else "long context")`, ['retrieve', 'long context', 'True', 'False'], 0, 'One "no" (per-user access) is enough to choose retrieval.'],
  ['o', `pos_accuracy = {"start": 0.93, "middle": 0.71, "end": 0.9}
print(min(pos_accuracy, key=pos_accuracy.get))`, ['middle', 'start', 'end', '0.71'], 0, 'min with key returns the dict key with the lowest value: the "lost in the middle" position.'],
  ['o', `rows = [("long", 180_000), ("rag5", 3_000), ("sections", 25_000)]
print([n for n, t in sorted(rows, key=lambda r: r[1])])`, ["['rag5', 'sections', 'long']", "['long', 'sections', 'rag5']", "['rag5', 'long', 'sections']", "[3000, 25000, 180000]"], 0, 'Ordered by input tokens, which is also the order of cost and latency.'],
  ['o', `user_groups = {"alice": {"hr"}, "bob": {"eng"}}
docs = {"pay.pdf": "hr", "api.md": "eng", "faq.md": "all"}
def visible(u):
    return sorted(d for d, g in docs.items() if g == "all" or g in user_groups[u])
print(visible("bob"))`, ["['api.md', 'faq.md']", "['api.md']", "['faq.md', 'pay.pdf']", "['api.md', 'faq.md', 'pay.pdf']"], 0, 'Per-user filtering at retrieval time: something one shared long prompt cannot do.'],
  ['o', `window = 200_000
docs = {"contract": 120_000}
need = docs["contract"] + 4_000
print(need <= window, window - need)`, ['True 76000', 'False 76000', 'True 80000', 'True -76000'], 0, 'The contract plus instructions and answer room fits, so long context is a candidate.'],
  ['t', 'Give two kinds of task where long context beats RAG, and say why.', 'Whole-document reasoning such as summarising a contract or finding contradictions between its sections, and explaining a whole module of code. These need everything at once, and long context avoids retrieval misses, chunking and an index to maintain, as long as the document fits.'],
  ['t', 'Walk through the daily cost of 10,000 questions with long context (180k tokens) versus RAG (3k tokens) at $3 per million.', 'Long context: 180,000 × $3/M = $0.54 per question, × 10,000 = $5,400 a day. RAG: 3,000 × $3/M = $0.009, × 10,000 = $90 a day. Always multiply by volume: a small per-call cost decides the architecture at scale.'],
  ['t', 'What is "lost in the middle", and what should a team do about it?', 'Models find facts near the start and end of long prompts more reliably than facts buried in the middle, and irrelevant text can distract them. Benchmarks with one planted needle overstate this. The team should test long-context accuracy on its own documents and multi-fact questions before trusting it, especially past ~100k tokens.'],
  ['t', 'How does prompt caching change the long-context decision, and what are its limits?', 'When many questions hit the same large, stable document, caching the prefix makes later calls read it at a fraction of the normal price and start faster. Put the document first and the question last so the prefix is identical. It does not help a corpus too big to fit, and changes to the document invalidate the cache.'],
  ['t', 'Describe the "retrieve, then read generously" pattern and why it is the modern default for big documents.', 'Retrieval picks the relevant documents or whole sections, and then those are passed in full, tens of thousands of tokens, to a long-context model instead of a few tiny chunks. Retrieval gives scale over a large corpus; long context gives the surrounding detail that tiny chunks lose. Stable documents can be cached too.'],
  ['t', 'Why are permissions often the deciding factor against one big shared prompt?', 'A single shared prompt is the same for every user, so it can only contain what everyone is allowed to read. With different access per user, you would need a separate prompt per permission set. RAG applies the user’s access filter at retrieval time, so each user only ever sees documents they may read.'],
  ['t', 'Why does a fast-changing corpus favour RAG over long context?', 'With long context, every change means rebuilding the giant prompt, and the cached prefix is lost, so the next calls pay full price again. With RAG, only the changed document is re-chunked and re-indexed while everything else stays as it is, so freshness is cheap and quick.'],
  ['t', 'List the conditions under which you would skip building a RAG pipeline.', 'Skip RAG when the knowledge is one document that fits comfortably in the window, questions need the whole thing, volume is low enough that per-call cost and latency are acceptable, and every user may read all of it. Then long context, possibly with caching, is simpler and has no retrieval misses.'],
  ['t', 'How would you answer "Is RAG dead now that models have 1M-token windows?" in an interview?', 'No. Long context replaced RAG for small corpora where one document fits and volume is low. For large or growing corpora, high volume, tight latency, per-user permissions or fast-changing data, retrieval still decides what the model reads. The modern answer combines both: retrieve documents, then read them generously.'],
  ['t', 'Explain why latency grows with prompt length, using the numbers from the lesson.', 'The model has to process every input token before producing the first output token. A 180k-token prompt took around 20 seconds, a 3k-token RAG prompt around 1.5 seconds, and 25k tokens of full sections around 4 seconds. Time to first token therefore tracks input size, which matters for interactive products.'],
  ['c', 'Daily cost at volume', 'Write `daily_cost(tokens_per_q, price_per_m, questions_per_day, cached_tokens=0, cache_ratio=0.1)` that returns the cost per day, rounded to 2 decimals. `cached_tokens` of each prompt are billed at `price_per_m * cache_ratio`; the rest at `price_per_m`. Prices are per million tokens.', `def daily_cost(tokens_per_q, price_per_m, questions_per_day, cached_tokens=0, cache_ratio=0.1):
    return round(tokens_per_q * price_per_m * questions_per_day, 2)`, `assert daily_cost(180_000, 3, 10_000) == 5400.0, daily_cost(180_000, 3, 10_000)
assert daily_cost(3_000, 3, 10_000) == 90.0
assert daily_cost(25_000, 3, 10_000) == 750.0
assert daily_cost(150_000, 3, 1_000, cached_tokens=150_000) == 45.0, daily_cost(150_000, 3, 1_000, cached_tokens=150_000)
assert daily_cost(100_000, 2, 100, cached_tokens=80_000, cache_ratio=0.25) == 8.0
assert daily_cost(0, 3, 10) == 0`, `def daily_cost(tokens_per_q, price_per_m, questions_per_day, cached_tokens=0, cache_ratio=0.1):
    full = tokens_per_q - cached_tokens
    per_q = (full * price_per_m + cached_tokens * price_per_m * cache_ratio) / 1_000_000
    return round(per_q * questions_per_day, 2)`],
  ['c', 'Choose the approach', 'Write `choose(corpus_tokens, window, per_user_access, changes_per_day, daily_budget, cost_per_day_long)` returning `"long context"` or `"rag"`. Choose long context only if the corpus fits the window (`<=`), access is shared (`per_user_access` is False), the corpus changes at most once a day, and `cost_per_day_long` is within `daily_budget`. Otherwise return `"rag"`.', `def choose(corpus_tokens, window, per_user_access, changes_per_day, daily_budget, cost_per_day_long):
    return "long context" if corpus_tokens <= window else "rag"`, `assert choose(120_000, 200_000, False, 0, 100, 50) == "long context"
assert choose(120_000, 200_000, True, 0, 100, 50) == "rag"
assert choose(120_000, 200_000, False, 24, 100, 50) == "rag"
assert choose(120_000, 200_000, False, 1, 100, 100) == "long context"
assert choose(120_000, 200_000, False, 1, 100, 5400) == "rag"
assert choose(300_000, 200_000, False, 0, 10_000, 1) == "rag"`, `def choose(corpus_tokens, window, per_user_access, changes_per_day, daily_budget, cost_per_day_long):
    if corpus_tokens > window:
        return "rag"
    if per_user_access:
        return "rag"
    if changes_per_day > 1:
        return "rag"
    if cost_per_day_long > daily_budget:
        return "rag"
    return "long context"`],
  ['c', 'Retrieve, then read generously', 'Write `pack_sections(sections, scores, budget)` where `sections` maps a section id to its token count and `scores` maps a section id to its relevance. Take sections in order of score (highest first; ties by id ascending) and include each whole section if it still fits in `budget` tokens; skip ones that do not fit and keep going. Return the chosen ids in the order taken.', `def pack_sections(sections, scores, budget):
    return sorted(scores, key=scores.get, reverse=True)[:3]`, `secs = {"intro": 2_000, "refunds": 9_000, "shipping": 12_000, "warranty": 15_000, "legal": 40_000}
sc = {"intro": 0.2, "refunds": 0.9, "shipping": 0.4, "warranty": 0.8, "legal": 0.7}
assert pack_sections(secs, sc, 25_000) == ["refunds", "warranty"], pack_sections(secs, sc, 25_000)
assert pack_sections(secs, sc, 30_000) == ["refunds", "warranty", "intro"], pack_sections(secs, sc, 30_000)
assert pack_sections(secs, sc, 1_000) == []
assert pack_sections({"b": 5, "a": 5}, {"b": 1.0, "a": 1.0}, 5) == ["a"]
assert pack_sections(secs, sc, 100_000) == ["refunds", "warranty", "legal", "shipping", "intro"]`, `def pack_sections(sections, scores, budget):
    order = sorted(scores, key=lambda s: (-scores[s], s))
    chosen, used = [], 0
    for sid in order:
        t = sections[sid]
        if used + t <= budget:
            chosen.append(sid)
            used += t
    return chosen`],
],
};
