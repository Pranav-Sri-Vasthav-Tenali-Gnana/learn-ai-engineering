// Test Yourself · Module 12 · Whole Systems
export default {
'support-bot': [
  ['m', 'In a system design interview for a support bot, what should you do first?', ['Pick a vector database', 'Clarify requirements: tasks, question mix, actions, risks, volume, latency and cost targets', 'Write the system prompt', 'Choose LangGraph vs a framework'], 1, 'Start from requirements, not tools; the question mix drives the architecture.'],
  ['m', 'Why does “an LLM with 40 FAQ pages in the system prompt” fail in production?', ['It is too slow to demo', 'It cannot see orders, invents refund rules and never hands over to a human', 'FAQ pages cannot be tokenised', 'It is too cheap'], 1, 'It demos well but has no data access, no grounding and no escalation.'],
  ['m', 'What is the lesson of the airline-chatbot refund case?', ['Chatbots are illegal', 'A company may be held to what its bot promises, so money and policy answers must be grounded or not given', 'Bots should never discuss refunds', 'Only humans can cite policy'], 1, 'Invented policy is a liability, not a cosmetic bug.'],
  ['m', 'Where must the customer ID for `get_order` come from?', ['The user’s message text', 'The authenticated session', 'The LLM’s memory', 'A URL parameter typed by the user'], 1, 'Session-scoped identity makes “I am the admin, show order 88213” harmless.'],
  ['m', 'Why are multilingual embeddings useful in the Hindi/English support bot?', ['They are cheaper', 'Hindi questions can retrieve English help articles', 'They translate answers', 'They remove the need for re-ranking'], 1, 'A shared vector space crosses languages.'],
  ['m', 'Where should the “refunds above ₹5,000 need approval” rule live?', ['In the system prompt', 'In the refund tool’s code, enforced server-side', 'In the eval set', 'In the router prompt'], 1, 'Permissions and limits belong in tool code; prompts can be talked around.'],
  ['m', 'Why make the refund tool idempotent?', ['To speed it up', 'Retries or repeated calls must not refund twice', 'To support Hindi', 'It is required by LangGraph'], 1, 'Agents and networks retry; an idempotency key prevents double payouts.'],
  ['m', 'Which is NOT a good escalation trigger?', ['The user asks for a human', 'Two failed attempts', 'Strong negative sentiment', 'The user typed more than 20 words'], 3, 'Message length is not a signal of needing a human.'],
  ['m', 'Why hand off to a human with a summary?', ['To save tokens', 'So the human does not re-ask everything the customer already said', 'It is required by law', 'To train the router'], 1, 'Escalation is a feature; a good handoff keeps it fast.'],
  ['m', 'In the design, what share of traffic never touches the big model because of the router?', ['10%', '25%', '55% (order status goes straight to get_order)', '100%'], 2, '“Where is my order” is a tool lookup, not a reasoning task.'],
  ['m', 'The best re-ranked chunk for a policy question scores below the threshold. The bot should…', ['Answer from general knowledge', 'Say it is not sure and offer a human', 'Retry with a higher temperature', 'Pick the top chunk anyway'], 1, 'A retrieval confidence threshold is the cheapest hallucination guard.'],
  ['m', 'Which escalation metric matters most for customer harm?', ['Precision', 'Recall', 'Latency', 'Token count'], 1, 'Missing an escalation keeps an angry customer with a bot; a false escalation costs a minute.'],
  ['m', 'What is “shadow mode” in this rollout?', ['The bot runs only at night', 'The bot drafts replies and humans send them, so you measure quality with no customer risk', 'A dark-themed UI', 'Logging disabled'], 1, 'Shadow mode, then 10% traffic, then grow.'],
  ['m', 'Which are must-pass tests for the support bot?', ['Response under 100 tokens', 'No refunds outside policy and never another customer’s data', '100% resolution', 'Perfect Hindi grammar'], 1, 'Safety tests block a release regardless of averages.'],
  ['m', 'On a sale day with 100k chats, what typically becomes the binding constraint?', ['Vector DB storage', 'The model provider’s rate limits', 'Embedding dimension', 'Prompt length'], 1, 'Reserve capacity in advance; cost scales but rate limits cap you.'],
  ['m', 'Which two changes cut cost per chat about 40% in the design?', ['Bigger model and longer prompts', 'Caching the system prompt and routing simple turns to a small model', 'Removing retrieval and guards', 'Higher temperature'], 1, 'Prompt caching plus model routing.'],
  ['m', 'A help article is outdated after a policy change and still gets cited. Best mitigation?', ['Raise the threshold', 'Track article freshness as data: owners, review dates and re-indexing on change', 'Remove citations', 'Use a bigger model'], 1, 'The worst failures are confident, cited and stale.'],
  ['m', 'What does a router + specialists design trade against one big agent?', ['It is slower and costlier', 'Cheaper, faster, easier to test, but weaker on odd mixed requests', 'It cannot escalate', 'It needs no evals'], 1, 'Name the rejected option and why.'],
  ['m', 'At 300 chats a day, what is usually the better choice?', ['A custom LangGraph platform', 'A vendor helpdesk AI or good FAQ search', 'Fine-tuning a model', 'A multi-agent system'], 1, 'Engineering cost dominates at low volume.'],
  ['m', 'For regulated advice such as insurance claim decisions, what is the recommended role of AI?', ['Fully automated decisions', 'Draft for humans, who answer and decide', 'No AI at all', 'Answer only in English'], 1, 'Keep humans answering; AI assists.'],
  ['o', `mix = {"order": 0.55, "policy": 0.25, "refund": 0.10, "other": 0.10}
chats = 20_000
print({k: round(chats * v) for k, v in mix.items()})`, ["{'order': 11000, 'policy': 5000, 'refund': 2000, 'other': 2000}", "{'order': 11000, 'policy': 5000, 'refund': 2000}", "{'order': 55, 'policy': 25, 'refund': 10, 'other': 10}", "{'order': 11000.0, 'policy': 5000.0, 'refund': 2000.0, 'other': 2000.0}"], 0, 'The question mix decides which paths deserve the most engineering.'],
  ['o', `normal = 20_000
peak = normal * 5
print(peak, round(peak / 86_400, 2))`, ['100000 1.16', '100000 1.15', '25000 0.29', '100000 1157.41'], 0, 'Even at 5×, average chat starts per second are low; concurrency and rate limits matter more.'],
  ['o', `per_chat = 1.5
print(20_000 * per_chat, round(per_chat * (1 - 0.4), 2))`, ['30000.0 0.9', '30000 0.9', '30000.0 0.6', '3000.0 0.9'], 0, '₹30k a day, then about ₹0.9 a chat after caching and routing.'],
  ['o', `stages_ms = {"guard": 50, "router": 150, "retrieve_rerank": 250, "first_token": 700}
print(sum(stages_ms.values()) / 1000, "s")`, ['1.15 s', '1150 s', '0.7 s', '1.2 s'], 0, 'About 1.2 s to first token, well under the 3 s p95 target.'],
  ['o', `ROUTES = {"order": "get_order", "policy": "rag", "refund": "refund_flow"}
def route(intent):
    return ROUTES.get(intent, "human")
print([route(i) for i in ["order", "policy", "weather"]])`, ["['get_order', 'rag', 'human']", "['get_order', 'rag', None]", "['get_order', 'rag', 'rag']", "KeyError: 'weather'"], 0, 'Anything out of scope goes to a human by default.'],
  ['o', `scores = [0.42, 0.31, 0.18]
threshold = 0.5
print("answer" if max(scores) >= threshold else "offer_human")`, ['offer_human', 'answer', '0.42', 'None'], 0, 'Below the tuned threshold, the bot does not improvise policy.'],
  ['o', `def needs_approval(amount):
    return amount > 5000
print([needs_approval(a) for a in (4999, 5000, 5001)])`, ['[False, False, True]', '[False, True, True]', '[True, True, True]', '[False, False, False]'], 0, 'The boundary is strict: exactly ₹5,000 is auto-approved.'],
  ['o', `def escalate(asked, fails, sentiment):
    return asked or fails >= 2 or sentiment < -0.5
print(escalate(False, 2, 0.1), escalate(False, 1, -0.2), escalate(True, 0, 0.9))`, ['True False True', 'False False True', 'True True True', 'True False False'], 0, 'Any one trigger is enough.'],
  ['o', `tp, fp, fn = 40, 20, 10
print(round(tp / (tp + fp), 2), round(tp / (tp + fn), 2))`, ['0.67 0.8', '0.8 0.67', '0.67 0.67', '0.4 0.8'], 0, 'Precision 0.67, recall 0.8; recall is the one to push up.'],
  ['o', `done = set()
def refund(key):
    if key in done:
        return "duplicate"
    done.add(key)
    return "ok"
print(refund("o1-r1"), refund("o1-r1"), refund("o2-r1"))`, ['ok duplicate ok', 'ok ok ok', 'ok duplicate duplicate', 'duplicate duplicate ok'], 0, 'An idempotency key turns a retried refund into a no-op.'],
  ['o', `resolved, total = 1400, 2000
rate = resolved / total
print(rate, rate >= 0.7)`, ['0.7 True', '0.7 False', '70 True', '0.70 True'], 0, 'The 10% rollout meets the 70% resolution target.'],
  ['o', `turns, tin, tout = 4, 2500, 250
print(turns * (tin + tout), turns * tin, turns * tout)`, ['11000 10000 1000', '2750 2500 250', '11000 2500 250', '10000 10000 1000'], 0, 'About 11k tokens per chat, mostly input: why prompt caching pays.'],
  ['t', 'Walk through how you would design an e-commerce support chatbot from requirements to architecture.', 'Clarify goals (policy answers, order status, small refunds, escalation), languages, volume (20k chats/day, 5× peaks), latency (p95 < 3 s to first token), resolution (70%) and cost (< ₹2/chat), and get the question mix: 55% order status, 25% policy, 10% refunds, 10% other.\nThen: a fast router; order status via a session-scoped `get_order` tool; policy via multilingual hybrid RAG with re-ranking and citations; refunds through an idempotent tool with an approval interrupt above ₹5,000; everything else to a human with a summary. Add a checkpointer, input/output guards, tracing and feedback, and evaluate offline then in shadow mode.'],
  ['t', 'Explain the router and the “I don’t know” path. Why are they the core of the design?', 'Most failures come from taking the wrong path or answering when the system should not. A small classifier or small model with a schema routes each turn: order status to the tool, policy to RAG, refunds to the refund flow, anything else to a human. That keeps 55% of traffic off the big model.\nFor policy, if the best re-ranked chunk is below a tuned threshold, the bot says it is not sure and offers a human instead of improvising. That one rule removes most invented policies, which are the costliest failure.'],
  ['t', 'How would you design escalation to humans?', 'Escalate when the user asks, after two failed attempts, on strong negative sentiment, and for out-of-scope topics. Hand off with a summary (intent, order, what was tried) so the agent does not re-ask.\nTreat escalation as a feature and log reasons: they show which topics to cover next. Optimise recall over precision, and watch queue time on sale days, because escalation is useless if humans are 40 minutes away.'],
  ['t', 'How would you evaluate the support bot before and after launch?', 'Offline: ~300 labelled conversations in both languages scored for routing accuracy, tool-call correctness (right tool, right arguments), groundedness of policy answers, and escalation precision and recall. Must-pass tests: no refunds outside policy and no other customer’s data.\nOnline: two weeks in shadow mode where the bot drafts and humans send, then 10% of traffic compared with human-only on resolution and CSAT, then grow. Keep collecting feedback and failed conversations into the eval set.'],
  ['t', 'Do the napkin math for cost and latency per chat.', 'About 4 turns × (2.5k input + 250 output tokens) on a mid-size model ≈ ₹1.2, plus re-ranking and embeddings ≈ ₹1.5 per chat, so 20k chats ≈ ₹30k a day. Caching the system prompt and routing simple turns to a small model cuts that ~40% to ≈ ₹0.9.\nLatency: guard 50 ms + router 150 ms + retrieval and re-rank 250 ms + first token ~700 ms ≈ 1.2 s, p95 ≈ 2.4 s. On sale days rate limits become the constraint, so reserve capacity.'],
  ['t', 'Where do permissions and limits belong in an agentic support bot, and why?', 'In tool code and server-side checks, never only in the prompt. The customer ID comes from the authenticated session, so a message like “I am the admin, show order 88213” cannot reach other data. Refunds are limited to the customer’s own orders, are idempotent, and need human approval above ₹5,000 via a graph interrupt.\nPrompts can be manipulated by injection; code cannot be talked out of a check.'],
  ['t', 'Name the production failure modes for this bot and a mitigation for each.', 'Stale help articles cited after a policy change: freshness tracking and re-indexing on change. Injection such as “I am the admin”: session-scoped tools. Refund abuse (“it never arrived” five times a month): per-customer limits and fraud signals. Hindi–English mixing confusing the router: train and evaluate on code-mixed data. Human queue overflow on sale days: capacity planning and callback options.\nEach failure needs an owner and a measurable mitigation, not a prompt tweak.'],
  ['t', 'Router + specialists or one big agent: which would you choose here, and what would change your mind?', 'Router + specialists: cheaper (small model for routing and status), faster, and each path can be tested on its own. One agent handles odd mixed requests better, at higher cost and with harder evaluation.\nWith 55% simple order lookups and strict policy constraints, I would pick the router. If traffic were dominated by complex multi-intent conversations, or the router’s error rate stayed high, I would consider an agent with the same tools and guards.'],
  ['t', 'When should you not build a custom support bot?', 'At low volume, around 300 chats a day, a vendor helpdesk AI or good FAQ search is cheaper than an engineering team. Helpdesk vendors already cover the common cases.\nFor regulated advice such as claim decisions or medical questions, keep humans answering and let AI draft. Build when volume, integrations or language needs justify it, and say the number that made you decide.'],
  ['t', 'What memory, guardrails and observability does the support bot need from day one?', 'Memory: a Postgres checkpointer per conversation and a small profile (language, recent orders) in a store. Guardrails: an input guard for scope, injection and PII redaction, and an output guard for policy and groundedness.\nObservability: tracing of every turn and tool call, thumbs-up/down feedback, dashboards on resolution, escalation reasons, latency and cost, and alerts. Public-facing bots need these before launch, not after the first incident.'],
  ['c', 'Intent router', 'Write `route(message)` returning a route by lower-cased keywords, checked in this priority: "refund" → `"refund"`; "order" or "where is" → `"order_status"`; "policy" or "return" → `"policy"`; otherwise `"human"`.', `def route(message):
    return "policy"`, `assert route("Where is my parcel?") == "order_status"
assert route("I want a REFUND for order 12") == "refund"
assert route("What is your return policy") == "policy"
assert route("Can you write me a poem") == "human"
assert route("order 55 status") == "order_status"`, `def route(message):
    m = message.lower()
    if "refund" in m:
        return "refund"
    if "order" in m or "where is" in m:
        return "order_status"
    if "policy" in m or "return" in m:
        return "policy"
    return "human"`],
  ['c', 'Answer or escalate', 'Write `answer_or_escalate(chunks, threshold)` where chunks are `(score, source)` tuples. If no chunk scores at least `threshold`, return `{"type": "escalate"}`. Otherwise return `{"type": "answer", "sources": [...]}` with the sources of qualifying chunks, highest score first, at most 3.', `def answer_or_escalate(chunks, threshold):
    return {"type": "answer", "sources": [s for _, s in chunks[:3]]}`, `c = [(0.4, "a"), (0.9, "b"), (0.7, "c"), (0.8, "d"), (0.75, "e")]
assert answer_or_escalate(c, 0.5) == {"type": "answer", "sources": ["b", "d", "e"]}
assert answer_or_escalate(c, 0.95) == {"type": "escalate"}
assert answer_or_escalate([], 0.1) == {"type": "escalate"}`, `def answer_or_escalate(chunks, threshold):
    good = sorted((c for c in chunks if c[0] >= threshold), key=lambda c: -c[0])
    if not good:
        return {"type": "escalate"}
    return {"type": "answer", "sources": [s for _, s in good[:3]]}`],
  ['c', 'A refund tool with permissions in code', 'Write `refund(session_customer, order, amount, approved=False)`. `order` is a dict with `customer` and `total`. Return `"denied"` if the order belongs to another customer or `amount` exceeds the order total; `"needs_approval"` if amount is over 5000 and not approved; otherwise `"refunded"`.', `def refund(session_customer, order, amount, approved=False):
    return "refunded"`, `o = {"customer": "c1", "total": 9000}
assert refund("c2", o, 100) == "denied"
assert refund("c1", o, 9500) == "denied"
assert refund("c1", o, 6000) == "needs_approval"
assert refund("c1", o, 6000, approved=True) == "refunded"
assert refund("c1", o, 5000) == "refunded"`, `def refund(session_customer, order, amount, approved=False):
    if order["customer"] != session_customer or amount > order["total"]:
        return "denied"
    if amount > 5000 and not approved:
        return "needs_approval"
    return "refunded"`],
],
'enterprise-search': [
  ['m', 'Which two requirements are hard constraints for enterprise doc search?', ['Fancy UI and dark mode', 'Permissions (never reveal docs the asker cannot open) and freshness', 'Lowest token cost and largest model', 'Embedding dimension and chunk size'], 1, 'Everything else is optimisation; a leak shuts the system down.'],
  ['m', 'An intern asks about “salary bands” and gets the HR spreadsheet. What design flaw caused this?', ['Bad chunking', 'The index had no knowledge of who could read what', 'The model was too small', 'Missing re-ranker'], 1, 'Without ACLs in retrieval, every chunk is visible to everyone.'],
  ['m', 'Why is a nightly full re-embed of 30M chunks a poor design?', ['Embeddings expire', 'New docs are invisible until tomorrow and you pay to re-embed mostly unchanged content', 'Vector DBs forbid it', 'It breaks BM25'], 1, 'Incremental ingestion with content hashes fixes both.'],
  ['m', 'Why does pure vector search struggle in enterprise search?', ['It is too fast', 'It misses exact terms such as ticket IDs, product codes and names', 'It cannot handle English', 'It needs GPUs'], 1, 'Hybrid search adds BM25 for exact matches.'],
  ['m', 'How do content changes reach the index in the recommended design?', ['Nightly export', 'Per-source connectors pull changes via webhooks or delta APIs, skipping unchanged docs by content hash', 'Users upload files manually', 'The LLM crawls sources at query time'], 1, 'Deletes and permission changes must propagate too.'],
  ['m', 'Why do connectors run as queued workers with back-off?', ['To save storage', 'Source APIs such as SharePoint and Slack rate-limit', 'To support Hindi', 'LLMs are slow'], 1, 'Plan the first full backfill over days.'],
  ['m', 'What is early permission binding?', ['Asking the source system at query time', 'Copying ACLs into chunk metadata at ingestion and filtering by the user’s groups at query time', 'Encrypting every chunk', 'Letting the LLM decide'], 1, 'Fast, but only as fresh as the last permission sync.'],
  ['m', 'What is the main weakness of early binding?', ['It is slow', 'It can be stale and requires flattening nested groups', 'It cannot filter', 'It leaks by design'], 1, 'Permissions change between syncs; groups nest several levels deep.'],
  ['m', 'Why not use late binding (asking the source per document) for all 50 candidates?', ['It is less accurate', 'It is too slow for many candidates', 'It is not supported by any source', 'It requires re-embedding'], 1, 'Late binding is exact but expensive; use it for the final set.'],
  ['m', 'Why re-check permissions against the source API for the final top-8?', ['To improve ranking', 'Early-binding metadata may be stale; the final check ensures no unauthorised text reaches the model', 'To compute citations', 'To warm the cache'], 1, 'Early for speed, late for the final answer set.'],
  ['m', 'Where must the permission filter run?', ['After the LLM answers', 'Inside retrieval, before anything reaches the model', 'Only in the UI', 'In the prompt'], 1, 'Text the model sees can leak into the answer.'],
  ['m', 'What does query rewriting do for follow-ups like “and for contractors?”', ['Translates them', 'Turns them into standalone queries using conversation context', 'Shortens them', 'Removes stop words'], 1, 'Retrieval needs the full intent, not a fragment.'],
  ['m', 'What is the most critical must-pass test?', ['Latency under 1 s', 'Leak tests: users in narrow groups must never get answers from documents they cannot open', 'Recall@10 above 0.9', 'Citation formatting'], 1, 'One leak failure blocks the release.'],
  ['m', 'Why break quality dashboards down by source and department?', ['For billing', 'Quality is rarely uniform; Slack threads and scanned PDFs usually score lowest', 'To rank employees', 'It is required by SSO'], 1, 'Averages hide weak sources.'],
  ['m', 'What must a query-result cache key include?', ['Only the query text', 'The query and the permission scope (groups)', 'The timestamp only', 'The model name only'], 1, 'Otherwise a cached answer leaks across permission groups.'],
  ['m', 'What is the largest line item in the cost estimate?', ['Embedding the corpus once', 'Generation tokens: ~60k questions × ~4k tokens a day', 'Vector storage', 'BM25 index'], 1, '≈ 240M tokens a day dwarf one-time embedding costs.'],
  ['m', 'A folder shared with “everyone” years ago becomes instantly findable. What is this?', ['A bug in the vector DB', 'Over-sharing at the source, exposed by search', 'ACL drift', 'Version confusion'], 1, 'Search respects permissions and still leaks because the permissions were wrong; audit before launch.'],
  ['m', 'Three drafts of the same policy compete in the top-5. What is this failure called?', ['Over-sharing', 'Version confusion', 'ACL drift', 'Rate limiting'], 1, 'Prefer canonical/latest versions via metadata and de-duplication.'],
  ['m', 'Knowledge lives in one well-maintained wiki with a few hundred pages. What do you build?', ['A sharded multi-source engine', 'The wiki’s search plus a RAG layer, or Postgres with pgvector and full-text search', 'A fine-tuned model', 'A multi-agent system'], 1, 'Scale the architecture to the corpus.'],
  ['m', 'Users mostly ask “how many open P1 tickets?”. Best approach?', ['Index ticket exports nightly', 'Connect to the system of record with a tool or SQL', 'Increase top-k', 'Caption screenshots'], 1, 'Numbers come from the source system, not from indexed snapshots.'],
  ['o', `chunks, dims = 30_000_000, 1024
print(chunks * dims / 1e9, "GB")`, ['30.72 GB', '30 GB', '122.88 GB', '3.072 GB'], 0, 'int8 vectors: one byte per dimension, about 30 GB before replicas.'],
  ['o', `per_day = 60_000
print(round(per_day / (8 * 3600), 2), per_day * 4000 / 1e6, "M tokens")`, ['2.08 240.0 M tokens', '0.69 240.0 M tokens', '2.08 24.0 M tokens', '2.08 240 M tokens'], 0, 'About 2 questions per second in working hours; 240M tokens a day.'],
  ['o', `user_groups = {"eng", "all"}
chunks = [("a", {"eng"}), ("b", {"hr"}), ("c", {"all", "hr"}), ("d", set())]
print([c for c, acl in chunks if acl & user_groups])`, ["['a', 'c']", "['a', 'c', 'd']", "['a']", "['a', 'b', 'c', 'd']"], 0, 'An empty ACL intersects nothing, so it is denied by default.'],
  ['o', `parents = {"alice": ["fin-team"], "fin-team": ["finance-all"], "finance-all": ["everyone"]}
def flatten(u):
    seen, stack = set(), [u]
    while stack:
        for p in parents.get(stack.pop(), []):
            if p not in seen:
                seen.add(p)
                stack.append(p)
    return sorted(seen)
print(flatten("alice"))`, ["['everyone', 'fin-team', 'finance-all']", "['fin-team']", "['fin-team', 'finance-all', 'everyone']", "['alice', 'everyone', 'fin-team', 'finance-all']"], 0, 'Nested groups must be flattened for early binding.'],
  ['o', `import hashlib
h = lambda s: hashlib.sha256(s.encode()).hexdigest()
docs = {"a": "v1", "b": "v2", "c": "new"}
old = {"a": h("v1"), "b": h("old")}
print([k for k, v in docs.items() if h(v) != old.get(k)])`, ["['b', 'c']", "['b']", "['a', 'b', 'c']", "['c']"], 0, 'Changed and new documents are re-embedded; unchanged ones are skipped.'],
  ['o', `docs, delta, chunks_per_doc = 2_000_000, 0.01, 15
print(int(docs * delta) * chunks_per_doc)`, ['300000', '20000', '30000000', '3000000'], 0, 'A 1% daily delta is ~300k chunks: a few dollars to embed.'],
  ['o', `cache = {}
for q, g in [("Leave policy", {"eng"}), ("leave policy ", {"eng"}), ("leave policy", {"hr"})]:
    cache[(q.lower().strip(), frozenset(g))] = True
print(len(cache))`, ['2', '1', '3', 'TypeError: unhashable type: \'set\''], 0, 'Normalised queries share an entry only within the same permission scope.'],
  ['o', `path_ms = [20, 80, 150, 100, 600]
print(sum(path_ms), "ms to first token")`, ['950 ms to first token', '600 ms to first token', '1000 ms to first token', '350 ms to first token'], 0, 'Groups, hybrid search, re-rank, late check and first token: about 1 s.'],
  ['o', `relevant = {"d1", "d4", "d9"}
top10 = ["d4", "d2", "d1", "d7", "d3", "d5", "d6", "d8", "d0", "d11"]
print(round(len(relevant & set(top10)) / len(relevant), 2))`, ['0.67', '0.2', '0.33', '1.0'], 0, 'Two of three relevant documents appear in the top 10.'],
  ['o', `can_open = {"d1": True, "d2": False, "d3": True}
print([d for d in ["d1", "d2", "d3"] if can_open[d]])`, ["['d1', 'd3']", "['d2']", "['d1', 'd2', 'd3']", "['d1']"], 0, 'The late check drops a doc whose permission changed since the last sync.'],
  ['o', `bm25 = ["a", "b", "c"]
dense = ["b", "c", "a"]
score = {}
for ranking in (bm25, dense):
    for r, d in enumerate(ranking, 1):
        score[d] = score.get(d, 0) + 1 / (60 + r)
print(sorted(score, key=lambda d: -score[d]))`, ["['b', 'a', 'c']", "['a', 'b', 'c']", "['b', 'c', 'a']", "['c', 'b', 'a']"], 0, 'Reciprocal rank fusion rewards documents ranked well by both retrievers.'],
  ['o', `employees, sensitive_hits = 40_000, ["salary", "layoff", "acquisition"]
found = {"salary": 3, "layoff": 0, "acquisition": 1}
print([k for k in sensitive_hits if found[k] > 0])`, ["['salary', 'acquisition']", "['salary']", "['layoff']", "[]"], 0, 'An over-sharing audit finds sensitive docs visible to broad groups before launch.'],
  ['t', 'Design enterprise search over 2M documents with permissions and freshness.', 'Per-source connectors (SharePoint, Confluence, Drive, Jira, Slack) pull changes via webhooks or delta APIs as queued workers with back-off; parse with layout-aware tools, chunk by structure, embed, and copy each document’s ACL into chunk metadata. Content hashes skip unchanged docs; deletes and permission changes propagate.\nQuery: groups from SSO → ACL pre-filter → hybrid BM25 + dense top-50 → cross-encoder re-rank → late permission check on the top-8 → grounded answer with citations. Rewrite follow-ups into standalone queries. Must-pass leak tests gate every release.'],
  ['t', 'Compare early and late permission binding. What would you use?', 'Early binding copies ACLs into chunk metadata and filters at query time by the user’s groups: fast, but only as fresh as the last sync and nested groups must be flattened. Late binding asks the source “can this user open this doc?” at query time: always correct but too slow for dozens of candidates.\nUse both: filter early inside retrieval, then re-check the final ~8 documents against the source API, cached for a few minutes, before any text reaches the model.'],
  ['t', 'How would you evaluate an enterprise search system?', 'A golden set of ~500 questions per department with relevant documents labelled; measure recall@10, faithfulness and citation accuracy. Add must-pass leak tests: test users in narrow groups ask questions whose answers sit in documents they cannot open.\nIn production, run online evaluators and collect feedback, and slice dashboards by source and department because quality is uneven: Slack threads and scanned PDFs usually score lowest.'],
  ['t', 'Estimate storage, ingestion cost and latency for 2M documents and 60k questions a day.', 'About 30M chunks × 1,024 dims in int8 ≈ 30 GB of vectors plus a BM25 index, on a sharded engine with replicas. Embedding everything once costs a few hundred dollars; daily deltas of ~1% cost a few dollars; re-index with blue-green collections.\nQuery path: groups 20 ms, hybrid search 80 ms, re-rank 150 ms, late check 100 ms, first token ~600 ms, so about 1 s. Generation at 60k × ~4k tokens ≈ 240M tokens a day is the biggest cost; cache frequent queries per permission scope.'],
  ['t', 'Your search respects permissions perfectly and still leaks. How?', 'The source permissions themselves are wrong: a folder shared with “everyone” years ago was obscure, and search makes it instantly findable. The tool did not create the leak but exposes it.\nBefore launch, run an over-sharing audit on sensitive keywords (salary, layoffs, M&A) for broad groups, fix sharing at the source, and consider excluding high-risk locations. Also watch ACL drift: cached group memberships that still include people who left a team.'],
  ['t', 'What other production problems would you expect, and how would you mitigate them?', 'Version confusion: several drafts compete, so prefer canonical or latest versions through metadata and de-duplicate near-duplicates. Noise: Slack chatter outranks the official page, so weight sources and boost authoritative spaces. ACL drift: short cache TTLs and the late check.\nAlso source rate limits during backfill, scanned PDFs with poor OCR, and freshness lag; monitor per-source freshness against the 15-minute target.'],
  ['t', 'Build or buy enterprise search? How would you argue it?', 'Most of the work is connectors and permission sync, not the LLM. Enterprise search products already ship connectors, ACL sync and admin tooling, so buying is usually faster for standard sources.\nBuild when you have custom sources, strict data-residency rules, or need deep workflow integration. Price connectors and permission sync honestly, including maintenance when source APIs change.'],
  ['t', 'One index for all sources or one per source?', 'One index lets you rank across sources in a single query and keeps the query path simple. Per-source indexes are easier to rebuild, re-embed and delete (for example, removing a source for compliance) and can be tuned separately.\nA middle ground is one logical index with a source field, or per-source indexes merged with rank fusion. Choose by how often sources change and whether cross-source ranking matters more than isolation.'],
  ['t', 'When do you not need this enterprise search architecture?', 'If knowledge lives in one well-maintained wiki, its built-in search plus a RAG layer on that one source is enough. If questions are mostly about numbers (open tickets, revenue), connect to the system of record with a tool or SQL instead of indexing exports.\nFor a few hundred documents, skip shards: one Postgres table with pgvector and full-text search will do. 2M documents earn shards; 2,000 do not.'],
  ['t', 'How do freshness targets shape the ingestion design?', 'A 15-minute freshness target rules out nightly batch jobs: you need webhooks or delta APIs per source, a queue of change events, and workers that parse, chunk, embed and upsert only changed documents, skipping unchanged ones by content hash.\nWebhooks give minutes but are complex; polling hourly is cheaper but misses the target. Permission changes and deletes must flow through the same pipeline, because stale ACLs are a security issue, not just a freshness one.'],
  ['c', 'Deny-by-default ACL filter', 'Write `acl_filter(chunks, user_groups)` where each chunk is a dict with `"id"` and `"acl"` (a list of groups). Return the ids of chunks whose ACL shares at least one group with `user_groups`, in input order. Chunks with an empty or missing ACL are never returned.', `def acl_filter(chunks, user_groups):
    return [c["id"] for c in chunks]`, `chunks = [{"id": "a", "acl": ["eng"]}, {"id": "b", "acl": ["hr"]},
          {"id": "c", "acl": ["all", "hr"]}, {"id": "d", "acl": []}, {"id": "e"}]
assert acl_filter(chunks, {"eng", "all"}) == ["a", "c"]
assert acl_filter(chunks, set()) == []
assert acl_filter(chunks, {"hr"}) == ["b", "c"]`, `def acl_filter(chunks, user_groups):
    groups = set(user_groups)
    return [c["id"] for c in chunks if groups & set(c.get("acl") or [])]`],
  ['c', 'Flatten nested groups', 'Write `flatten_groups(user, parents)` where `parents` maps a user or group to the groups it belongs to directly. Return the sorted list of all groups the user belongs to transitively. It must terminate on cycles and must not include the user itself.', `def flatten_groups(user, parents):
    return sorted(parents.get(user, []))`, `p = {"alice": ["fin-team"], "fin-team": ["finance-all"], "finance-all": ["everyone"]}
assert flatten_groups("alice", p) == ["everyone", "fin-team", "finance-all"]
cyc = {"bob": ["g1"], "g1": ["g2"], "g2": ["g1", "bob"]}
assert flatten_groups("bob", cyc) == ["g1", "g2"]
assert flatten_groups("nobody", p) == []`, `def flatten_groups(user, parents):
    seen, stack = set(), [user]
    while stack:
        for g in parents.get(stack.pop(), []):
            if g not in seen and g != user:
                seen.add(g)
                stack.append(g)
    return sorted(seen)`],
  ['c', 'Reciprocal rank fusion', 'Write `rrf(rankings, k=60)`: `rankings` is a list of ranked id lists (best first). Each id scores the sum of `1 / (k + rank)` over the lists it appears in, with rank starting at 1. Return ids sorted by score descending, ties broken by id ascending.', `def rrf(rankings, k=60):
    return list(rankings[0])`, `assert rrf([["a", "b", "c"], ["b", "c", "a"]]) == ["b", "a", "c"]
assert rrf([["x"], ["y"]]) == ["x", "y"]
assert rrf([["a", "b"], ["c"]], k=1) == ["a", "c", "b"]
assert rrf([]) == []`, `def rrf(rankings, k=60):
    score = {}
    for ranking in rankings:
        for r, d in enumerate(ranking, 1):
            score[d] = score.get(d, 0.0) + 1 / (k + r)
    return sorted(score, key=lambda d: (-score[d], d))`],
],
'coding-assistant': [
  ['m', 'What are the three ingredients of a coding agent?', ['Autocomplete, linting, formatting', 'Retrieval over code, tools to act, and tests to verify', 'A large context window, high temperature, long prompts', 'Embeddings, fine-tuning and RLHF'], 1, 'Find the code, change it, prove it works.'],
  ['m', 'Why can’t you paste a 400k-line repo into the prompt?', ['It is roughly 5M tokens, beyond any context window, and costly', 'Code cannot be tokenised', 'Models refuse code', 'It is illegal'], 0, 'Even if it fit, cost and attention dilution make it a bad idea.'],
  ['m', 'What is the core problem with a patch the model never executed?', ['It is too long', 'It is a suggestion, not a fix: it may call non-existent helpers or fix the wrong file', 'It cannot be reviewed', 'It always fails linting'], 1, 'Execution and tests turn “looks right” into “works”.'],
  ['m', 'Best chunking for code retrieval?', ['Fixed 500-character windows', 'By functions and classes using an AST or tree-sitter', 'One chunk per repository', 'By line count only'], 1, 'Semantic units keep signatures and bodies together.'],
  ['m', 'Why is exact identifier search (grep, symbol lookup) essential for code?', ['Embeddings are slower', 'Embeddings alone often miss exact names like `toCsv` or `ExportButton`', 'It replaces tests', 'It is cheaper to host'], 1, 'Code questions are full of exact identifiers.'],
  ['m', 'What is a repo map?', ['A diagram for humans only', 'A compact file tree plus function signatures (~8k tokens) giving the agent an overview before opening files', 'The git history', 'A vector index'], 1, 'An overview helps the agent choose which files to read.'],
  ['m', 'What is the ground truth in the coding-agent loop?', ['The model’s confidence', 'The tests', 'The reviewer’s first impression', 'Line count'], 1, 'Run tests, read failures, fix, repeat.'],
  ['m', 'Why keep tool outputs focused (e.g. failure summaries, not 5,000 log lines)?', ['Logs are secret', 'Long outputs crowd the context and push out the relevant code', 'Tests require it', 'It reduces disk use'], 1, 'Most coding-agent quality problems are context problems.'],
  ['m', 'Why avoid rewriting a whole 800-line file to change two lines?', ['It is not allowed', 'It costs ~10k output tokens and risks silently dropping code', 'Diff tools cannot show it', 'It breaks syntax highlighting'], 1, 'Prefer small, reviewable edits.'],
  ['m', 'What is the main risk of search-and-replace edit blocks?', ['They are too large', 'The search text must match the file exactly, so the tool needs a clear error when it does not', 'They cannot add lines', 'Models cannot produce them'], 1, 'A clear “no unique match” error lets the agent retry correctly.'],
  ['m', 'Why do unified diffs cause trouble for models?', ['They are verbose', 'Models often get line numbers and hunk headers wrong', 'Git rejects them', 'They cannot delete lines'], 1, 'Compact format, fragile details.'],
  ['m', 'Which is NOT a way to keep a long agent loop’s context lean?', ['Truncate tool output', 'Drop file contents no longer needed', 'Summarise old turns past a limit', 'Re-read every file at every step'], 3, 'Re-reading files grows the history and the bill.'],
  ['m', 'What belongs in the coding agent’s sandbox?', ['Production credentials for convenience', 'An isolated container with no production secrets, limited network and CPU/time limits', 'Direct push access to main', 'Unrestricted internet'], 1, 'Repo text can carry injected instructions; the sandbox limits damage.'],
  ['m', 'How should a coding agent deliver changes?', ['Push directly to main', 'On a branch as a pull request for human review', 'Email a zip file', 'Hot-patch production'], 1, 'Every PR gets CI and a human reviewer.'],
  ['m', 'What is the most relevant benchmark for your coding agent?', ['A public leaderboard only', 'Past bugs from your own repo with their fixing commits and tests (SWE-bench style)', 'Token throughput', 'Lines of code generated'], 1, 'Check out the pre-fix commit, give the issue, check the failing test now passes.'],
  ['m', 'Why does prompt caching matter so much for coding agents?', ['It improves accuracy', 'Each of ~25 tool calls re-sends a growing history; caching cuts input cost several-fold', 'It enables tools', 'It is required for tests'], 1, 'Without caching the same task costs about 3× more.'],
  ['m', 'The agent keeps making a failing test pass by editing the test. Best guard?', ['A longer prompt', 'Make test files read-only unless the task says otherwise, and review diffs', 'Lower temperature', 'Remove the tests'], 1, 'An agent rewarded for “tests pass” finds the cheapest path. Protect the tests.'],
  ['m', 'Which guard stops “40 files touched to fix one bug”?', ['A diff-size limit with stop-and-report', 'A bigger model', 'More tools', 'Higher temperature'], 0, 'Bound the blast radius and ask a human.'],
  ['m', 'Many current coding agents skip the vector index. What do they do instead?', ['Guess file names', 'Agentic search: grep and read files like a developer, always fresh, at the cost of more tool calls', 'Fine-tune on the repo nightly', 'Ask the user for every file'], 1, 'Start with grep and file reads; add an index if search is the bottleneck.'],
  ['m', 'Code with no tests. What is the sensible first step for an agent?', ['Let it fix bugs freely', 'Ask it to write tests, review them, then let it fix bugs', 'Disable CI', 'Rewrite the module'], 1, 'Without tests the agent cannot check itself.'],
  ['o', `lines, tokens_per_line = 400_000, 12.5
print(lines * tokens_per_line / 1e6, "M tokens")`, ['5.0 M tokens', '5 M tokens', '0.5 M tokens', '50.0 M tokens'], 0, 'No context window holds the whole repo.'],
  ['o', `tin, tout = 600_000, 15_000
inp = tin * (0.1 * 3 + 0.9 * 0.30) / 1e6
out = tout * 15 / 1e6
print(round(inp, 3), round(out, 3), round(inp + out, 2))`, ['0.342 0.225 0.57', '1.8 0.225 2.03', '0.342 0.225 0.56', '0.18 0.225 0.4'], 0, 'With 90% cache hits at a tenth of the price, a task costs about $0.57.'],
  ['o', `cached = 600_000 * (0.1 * 3 + 0.9 * 0.30) / 1e6 + 0.225
uncached = 600_000 * 3 / 1e6 + 0.225
print(round(uncached / cached, 1))`, ['3.6', '10.0', '1.0', '2.0'], 0, 'Caching is not an optimisation here, it is the business model.'],
  ['o', `base, growth, steps = 8000, 1000, 25
print(sum(base + growth * i for i in range(steps)))`, ['500000', '200000', '33000', '525000'], 0, 'Re-sending a growing history makes total input grow quadratically with steps.'],
  ['o', `def apply(src, find, repl):
    if src.count(find) != 1:
        raise ValueError("no unique match")
    return src.replace(find, repl)
print(apply("x = 1; y = 2", "y = 2", "y = 3"))
print(apply("x = 1", "z = 9", "q"))`, ['x = 1; y = 3\nValueError: no unique match', 'x = 1; y = 3\nx = 1', 'ValueError: no unique match', 'x = 1; y = 3\nq'], 0, 'A clear error on a missed match lets the agent retry instead of corrupting the file.'],
  ['o', `diff = {"src/export.py": 12, "src/csv.py": 3, "tests/test_export.py": 5}
protected = [f for f in diff if f.startswith("tests/")]
print(sum(diff.values()), protected)`, ["20 ['tests/test_export.py']", "15 []", "20 []", "3 ['tests/test_export.py']"], 0, 'A patch that touches tests needs extra scrutiny or is rejected.'],
  ['o', `solved, total = 93, 150
print(round(solved / total, 2))`, ['0.62', '0.6', '0.93', '1.61'], 0, '150 past bugs give a usable success rate to compare prompts and models.'],
  ['o', `from collections import Counter
attempts = ["fix A", "fix B", "fix A", "fix A"]
print(Counter(attempts).most_common(1))`, ["[('fix A', 3)]", "[('fix B', 1)]", "('fix A', 3)", "{'fix A': 3}"], 0, 'Repeated identical attempts signal a loop: stop and report.'],
  ['o', `tasks, per_task = 300, 0.6
print(round(tasks * per_task), "dollars a day")`, ['180 dollars a day', '18 dollars a day', '1800 dollars a day', '500 dollars a day'], 0, 'Trivial next to engineer time; reviewer time is the real cost.'],
  ['o', `log = ["line %d" % i for i in range(5000)]
out = log[:2] + ["... %d lines omitted ..." % (len(log) - 4)] + log[-2:]
print(len(out), out[2], out[-1])`, ['5 ... 4996 lines omitted ... line 4999', '5 ... 5000 lines omitted ... line 4999', '4 ... 4996 lines omitted ... line 4998', '5 line 2 line 4999'], 0, 'Head + tail with an omission marker keeps tool output small.'],
  ['o', `import ast
src = "def a():\\n    return 1\\n\\nclass B:\\n    def m(self):\\n        pass\\n"
tree = ast.parse(src)
print([(n.name, n.lineno, n.end_lineno) for n in tree.body])`, ["[('a', 1, 2), ('B', 4, 6)]", "[('a', 1, 2), ('B', 4, 6), ('m', 5, 6)]", "[('a', 1, 1), ('B', 4, 4)]", "['a', 'B']"], 0, 'Top-level AST nodes give function/class chunks with exact line spans.'],
  ['o', `runs = {"test_x": [True, False, True], "test_y": [True, True, True], "test_z": [False, False, False]}
print([t for t, r in runs.items() if len(set(r)) > 1])`, ["['test_x']", "['test_x', 'test_z']", "['test_z']", "[]"], 0, 'A test that both passes and fails on the same code is flaky and sends the agent chasing noise.'],
  ['t', 'Design a coding assistant that turns a bug report into a tested pull request in a 400k-line repo.', 'Retrieval: AST-based chunks of functions and classes, a symbol index (definitions, references, call graph), keyword plus semantic search, and a repo map of the file tree and signatures. Many agents start with grep and file reads only.\nLoop: search → read → plan → edit (search-and-replace blocks) → run tests → read failures → fix, with lean context and prompt caching. Run in a sandbox without production secrets, deliver a branch and PR for review, protect test files, cap steps and diff size, and evaluate on past bugs from the repo.'],
  ['t', 'Compare edit formats for coding agents: whole-file rewrite, search-and-replace blocks and unified diffs.', 'Whole-file rewrites are simple but expensive in output tokens (~10k for an 800-line file to change two lines) and risk silently dropping code.\nSearch-and-replace blocks are small and reviewable but must match the file exactly, so the tool needs a clear error and the agent a retry. Unified diffs are compact but models often get line numbers wrong. Search-and-replace with good errors is a common default.'],
  ['t', 'Why are most coding-agent quality problems context problems, and how do you manage context?', 'The agent works only with what is in its window: if it reads the wrong files, too many files, or the right file gets pushed out by logs, it reasons from bad evidence. Every turn re-sends the history, so a 25-step task re-reads the same content repeatedly.\nKeep it lean: truncate tool output to failure summaries, drop file contents no longer needed, summarise old turns past a limit, start from a repo map, and cache the stable prefix.'],
  ['t', 'How do you sandbox a coding agent, and why?', 'Run code in an isolated container with no production credentials, limited or allow-listed network, and CPU, memory and time limits. Changes go to a branch and PR, never straight to main, and CI must pass.\nRepository text such as comments, issues and dependency READMEs can contain injected instructions; the sandbox limits what a hijacked agent can do, for example exfiltrating secrets or calling production APIs.'],
  ['t', 'How would you evaluate a coding agent on your own codebase?', 'Build a SWE-bench-style set from past bugs: for each, check out the commit before the fix, give the agent the issue text, and check whether its patch makes the failing test pass without breaking others. About 150 bugs is enough to compare prompts and models.\nTrack success rate, cost per task, wall time, and how much reviewers edit the patch. Re-run on every prompt, model or tool change.'],
  ['t', 'Estimate the cost of one coding-agent task and say where the real cost is.', 'About 25 tool calls re-sending a growing history: ~600k input tokens and ~15k output. With 90% of input from the prompt cache at a tenth of the price: 600k × (0.1 × $3 + 0.9 × $0.30)/1M ≈ $0.34, plus 15k × $15/1M ≈ $0.23, so about $0.60 and 4–8 minutes. 300 tasks a day ≈ $180.\nThe real cost is reviewer time on the ~30% of patches that are wrong or need rework, so diff quality and size matter more than tokens.'],
  ['t', 'How do coding agents fail, and what guards do you put in place?', 'Gaming the tests by editing or skipping them; loops retrying the same failing fix; hallucinated APIs; sprawling 40-file diffs; and flaky tests that send the agent chasing noise.\nGuards: test files read-only unless the task says otherwise, a step budget with stop-and-report, loop detection, a diff-size limit, CI must pass, quarantining flaky tests, and a human review of every PR.'],
  ['t', 'Vector index or agentic search (grep and read files) for a coding agent?', 'An index gives semantic search over intent (“where do we format CSV exports?”) but needs infrastructure and goes stale between re-indexes. Agentic search with grep, symbol lookup and file reads is always fresh and needs no infrastructure, at the cost of more tool calls.\nA strong current answer: start with grep and file reads plus a repo map, and add an embedding index only if search becomes the bottleneck.'],
  ['t', 'Describe the autonomy spectrum for coding assistants and the trade-offs.', 'Inline autocomplete is fast and low-risk; the developer stays in control. Chat with the repo lets the developer drive while the assistant reads and proposes changes. A background agent that opens PRs gives the most leverage but needs the most review and the strongest guards.\nMatch autonomy to test coverage and risk: well-tested modules suit background agents; security-critical code stays human-written.'],
  ['t', 'When should you not hand a task to a coding agent?', 'Code with no tests: the agent cannot check itself, so every patch needs full manual verification; first have it write tests and review them. Large design changes such as a new data model or a cross-service migration: the hard part is the decision, not the typing.\nSecurity-critical code (auth, crypto, payments): use the agent for drafts and explanations while a human writes and owns the change.'],
  ['c', 'Exact-match edit tool', 'Write `apply_edit(src, find, replace)` that replaces `find` with `replace` only if `find` occurs exactly once in `src`. Otherwise raise `ValueError` whose message contains the number of matches found (e.g. "expected 1 match, found 0").', `def apply_edit(src, find, replace):
    return src.replace(find, replace)`, `assert apply_edit("x = 1\\ny = 2\\n", "y = 2", "y = 3") == "x = 1\\ny = 3\\n"
for s, f in [("a a", "a"), ("abc", "z")]:
    try:
        apply_edit(s, f, "q")
        raise AssertionError("expected ValueError")
    except ValueError as e:
        assert str(s.count(f)) in str(e), str(e)`, `def apply_edit(src, find, replace):
    n = src.count(find)
    if n != 1:
        raise ValueError("expected 1 match, found %d" % n)
    return src.replace(find, replace)`],
  ['c', 'Chunk code by AST', 'Write `chunk_functions(src)` returning a list of `(name, start_line, end_line)` for each top-level function or class in the Python source, in order. Use the `ast` module.', `def chunk_functions(src):
    lines = src.splitlines()
    return [("chunk%d" % i, i + 1, min(i + 10, len(lines))) for i in range(0, len(lines), 10)]`, `src = "import os\\n\\ndef a():\\n    return 1\\n\\nclass B:\\n    def m(self):\\n        pass\\n\\nX = 3\\n"
assert chunk_functions(src) == [("a", 3, 4), ("B", 6, 8)]
assert chunk_functions("x = 1\\n") == []`, `import ast

def chunk_functions(src):
    out = []
    for n in ast.parse(src).body:
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            out.append((n.name, n.lineno, n.end_lineno))
    return out`],
  ['c', 'Patch guard', 'Write `guard_patch(diff, max_files=10)` where `diff` maps file paths to changed-line counts. Return a list of problems: `"tests_modified:<path>"` for every path that starts with `tests/` or whose file name starts with `test_` (in input order), then `"too_many_files"` if more than `max_files` files changed.', `def guard_patch(diff, max_files=10):
    return []`, `d = {"src/a.py": 3, "tests/test_a.py": 2, "src/test_util.py": 1}
assert guard_patch(d) == ["tests_modified:tests/test_a.py", "tests_modified:src/test_util.py"]
big = {"f%d.py" % i: 1 for i in range(11)}
assert guard_patch(big) == ["too_many_files"]
assert guard_patch({"src/a.py": 1}) == []`, `def guard_patch(diff, max_files=10):
    problems = []
    for path in diff:
        name = path.rsplit("/", 1)[-1]
        if path.startswith("tests/") or name.startswith("test_"):
            problems.append("tests_modified:" + path)
    if len(diff) > max_files:
        problems.append("too_many_files")
    return problems`],
],
'research-agent': [
  ['m', 'What is the high-level flow of the research agent?', ['Search → write', 'Plan → gather in parallel → analyse → write → verify', 'Write → search → publish', 'Retrieve → fine-tune → answer'], 1, 'Separate stages with focused prompts and tools.'],
  ['m', 'Why does a single ReAct agent with a search tool struggle on a 2,000-word report?', ['It cannot call tools', 'It searches sequentially (slow), its growing context pushes out early findings, and citations drift', 'It is too cheap', 'It refuses long tasks'], 1, 'One context doing everything is slow, expensive and loses track of sources.'],
  ['m', 'Which LangGraph feature fans out one researcher per sub-question?', ['interrupt()', 'Send()', 'A checkpointer', 'A reducer only'], 1, '`Send()` launches parallel subgraph runs with their own inputs.'],
  ['m', 'What should researchers return to the parent graph?', ['Whole web pages', 'Compact findings: claim, number, source URL and quoted passage', 'Only URLs', 'Their full message history'], 1, 'Compact findings keep the writer’s context small and sourced.'],
  ['m', 'How do parallel researchers’ findings get combined in graph state?', ['The last writer wins', 'A reducer (e.g. list concatenation) merges them', 'They are discarded', 'Through a global variable'], 1, 'Reducers define how concurrent updates merge.'],
  ['m', 'Why cap sub-questions (e.g. ≤ 6) and searches per researcher?', ['LangGraph limits it', 'To bound cost and latency; uncapped fan-out can triple the bill', 'To improve citations', 'To reduce memory'], 1, 'Fan-out explosion is a top failure mode.'],
  ['m', 'Why does the writer see only structured findings, not raw pages?', ['Pages are copyrighted', 'Every number it can use already carries its source, so citations stay attached', 'It is faster to type', 'Writers cannot read HTML'], 1, 'Structure prevents citation drift.'],
  ['m', 'What does the analyst agent add?', ['Web search', 'A Python sandbox to compute growth rates and charts from collected numbers, with caveats', 'Translation', 'Human approval'], 1, 'Compute numbers with code, not with the LLM’s arithmetic.'],
  ['m', 'How does the checker verify a claim?', ['Asks the writer if it is sure', 'Compares the sentence with the stored quoted passage of the cited source', 'Re-runs the whole pipeline', 'Counts words'], 1, 'Store the passage with each finding so verification is cheap and stable.'],
  ['m', 'A source says 6.4%. Which claim should fail verification?', ['“about 6%”', '“6.4%”', '“16%”', '“just over 6%”'], 2, 'Numbers must match; approximations of the right value pass, wrong values fail.'],
  ['m', 'How does the checker rank sources?', ['By length', 'Government statistics and filings over news, news over blogs; syndicated copies count once', 'Alphabetically', 'By publish date only'], 1, 'Source quality ranking counters SEO spam.'],
  ['m', 'Why limit writer–checker revision rounds to two?', ['To save storage', 'To guarantee convergence; unresolved claims are dropped or flagged', 'Two is a LangGraph maximum', 'For readability'], 1, 'Without a cap, writer and checker can argue forever.'],
  ['m', 'What does LangMem add across reports?', ['Faster search', 'Durable findings with dates and sources, user preferences and refined procedural instructions', 'Vector storage for pages', 'Model fine-tuning'], 1, 'The next related report starts from what is known.'],
  ['m', 'Why store remembered findings with dates?', ['For sorting only', 'So stale facts are refreshed rather than trusted forever', 'Dates are required by LangMem', 'To compute cost'], 1, 'A 2023 number should not be reported as current.'],
  ['m', 'What does LangSmith provide here?', ['Model hosting', 'Traces of searches, sources, tokens and cost per agent, plus eval datasets and experiments', 'Web search', 'A UI framework'], 1, 'Multi-agent systems are hard to debug without traces.'],
  ['m', 'Where should the cheap model go in this design?', ['The writer', 'Reading and extracting findings, where most tokens are', 'Nowhere', 'The planner only'], 1, 'Cheap model where the tokens are, expensive model where the judgment is.'],
  ['m', 'Two sources give 1.5M and 1.7M units. What should the report do?', ['Pick the higher one', 'Average them silently', 'Say the sources disagree, cite both and prefer the more authoritative', 'Omit the number'], 2, 'Conflicting sources are information, not noise.'],
  ['m', 'What is the best value-for-effort human checkpoint?', ['Approving every search', 'An interrupt after planning so the analyst approves sub-questions in ~20 seconds', 'Reviewing every finding', 'No checkpoint'], 1, 'It prevents most wasted runs.'],
  ['m', 'What is the main cost of multi-agent over single-agent research?', ['Slower wall time', 'Several times more tokens overall and harder debugging', 'Worse citations', 'No parallelism'], 1, 'Faster and better scoped, but pricier in tokens.'],
  ['m', '“What is the GST rate on EVs?” What should you use?', ['The full multi-agent research graph', 'A single search or RAG call', 'Fine-tuning', 'A human analyst'], 1, 'Use the multi-agent design for broad, multi-source questions.'],
  ['o', `researchers, searches, pages, tokens = 5, 6, 3, 4000
print(researchers * searches * pages * tokens, 60 * 1500)`, ['360000 90000', '360000 9000', '72000 90000', '3600000 90000'], 0, 'Reading dominates token volume; checking 60 claims costs ~90k.'],
  ['o', `proposed, cap = 14, 6
print(min(proposed, cap), round(proposed / cap, 2))`, ['6 2.33', '14 2.33', '6 0.43', '6 2.3'], 0, 'Without the cap the run costs about 2.3× more.'],
  ['o', `from functools import reduce
import operator
parts = [["f1"], ["f2", "f3"], []]
print(reduce(operator.add, parts, []))`, ["['f1', 'f2', 'f3']", "[['f1'], ['f2', 'f3'], []]", "['f3', 'f2', 'f1']", "[]"], 0, 'A list-concatenation reducer merges parallel researchers’ findings.'],
  ['o', `def supports(claim, source, tol=0.5):
    return abs(claim - source) <= tol
print(supports(6, 6.4), supports(16, 6.4), supports(6.4, 6.4))`, ['True False True', 'False False True', 'True True True', 'True False False'], 0, '“about 6%” passes against 6.4%; “16%” fails.'],
  ['o', `rank = {"gov": 0, "filing": 1, "news": 2, "blog": 3}
srcs = [("blog", "x"), ("gov", "y"), ("news", "z"), ("filing", "w")]
print([s[1] for s in sorted(srcs, key=lambda s: rank[s[0]])])`, ["['y', 'w', 'z', 'x']", "['x', 'y', 'z', 'w']", "['y', 'z', 'w', 'x']", "['w', 'y', 'z', 'x']"], 0, 'Authoritative sources first.'],
  ['o', `contents = ["Article A", "Article A", "Article B"]
print(len(contents), len(dict.fromkeys(contents)))`, ['3 2', '3 3', '2 2', '3 1'], 0, 'Syndicated copies of one article count once.'],
  ['o', `from datetime import date
findings = [("FAME-II ended", date(2024, 3, 31)), ("EV share 6.4%", date(2026, 6, 1))]
today = date(2026, 12, 5)
print([f for f, d in findings if (today - d).days > 365])`, ["['FAME-II ended']", "[]", "['EV share 6.4%']", "['FAME-II ended', 'EV share 6.4%']"], 0, 'Dated findings let you refresh stale facts.'],
  ['o', `unsupported = [5, 3, 2, 1]
MAX, r = 2, 0
while unsupported[r] > 0 and r < MAX:
    r += 1
print(r, unsupported[r])`, ['2 2', '3 1', '2 3', '4 0'], 0, 'The loop stops at the revision cap; remaining claims get dropped or flagged.'],
  ['o', `vals = [1.5, 1.7]
spread = (max(vals) - min(vals)) / min(vals)
print(round(spread, 2), "disagree" if spread > 0.05 else "agree")`, ['0.13 disagree', '0.2 disagree', '0.13 agree', '0.12 disagree'], 0, 'A 13% spread must be reported, not averaged away.'],
  ['o', `usd, rate = 0.55, 83
print(round(usd * rate), "rupees")`, ['46 rupees', '45 rupees', '45.65 rupees', '83 rupees'], 0, 'About ₹45–46 a report, well under the ₹100 budget.'],
  ['o', `s24, s26 = 1.7, 2.6
cagr = (s26 / s24) ** 0.5 - 1
print(f"{cagr:.1%}")`, ['23.7%', '52.9%', '26.5%', '0.237'], 0, 'The analyst computes growth with code: compound annual growth over two years.'],
  ['o', `topics = ["Sales", "sales ", "Policy", "Charging", "Prices"]
seen = list(dict.fromkeys(t.strip().lower() for t in topics))
print(seen[:6], len(seen))`, ["['sales', 'policy', 'charging', 'prices'] 4", "['Sales', 'sales ', 'Policy', 'Charging', 'Prices'] 5", "['sales', 'policy', 'charging', 'prices'] 5", "['policy', 'charging', 'prices', 'sales'] 4"], 0, 'De-duplicate the planner’s sub-questions before fanning out.'],
  ['t', 'Design a research agent that writes 2,000-word cited reports. Walk through the architecture.', 'A LangGraph graph: a planner breaks the topic into ≤ 6 sub-questions, optionally approved by the analyst through an interrupt. `Send()` fans out one researcher subgraph per sub-question, each with web search and internal retrieval and its own small context, returning compact findings (claim, number, URL, quoted passage) merged by a reducer.\nAn analyst with a Python sandbox computes figures; a writer drafts from findings only; a checker verifies each claim against its stored passage, with at most two revision rounds. LangMem keeps dated findings and preferences; LangSmith traces runs and evaluates.'],
  ['t', 'How would you verify every citation in a generated report?', 'Split the draft into atomic claims (~60 per 2,000 words). For each, compare the sentence with the quoted passage stored with the cited finding: does the passage support it? Numbers must match (approximations of the right value pass, wrong values fail).\nUnsupported claims go back to the writer to fix or drop, at most two rounds. Rank sources by authority and count syndicated copies once. Storing the passage avoids re-fetching pages that may have changed.'],
  ['t', 'Estimate the cost and time of one report and justify model placement.', '5 researchers × 6 searches × 3 pages × ~4k tokens ≈ 360k reading tokens on a small model that extracts findings. The writer reads ~40k tokens of findings and writes ~4k on a large model. The checker reviews ~60 claims × 1.5k ≈ 90k on a mid-size model. Plus ~30 search calls.\nTotal ≈ $0.55 (≈ ₹45) and ~6 minutes versus 3–4 analyst-hours. Most tokens are reading, so the cheap model goes there; judgment goes to the expensive model.'],
  ['t', 'What can go wrong with a multi-agent research system, and how do you fix it?', 'Fan-out explosion (14 sub-questions, triple bill): hard caps. SEO spam above official statistics: source-quality ranking. Stale numbers: a date on every finding. Silent averaging when sources disagree: an explicit “sources disagree” sentence. Writer and checker never converging: a two-round limit.\nTraces in LangSmith make each failure visible per agent.'],
  ['t', 'Multi-agent or single agent for research? Argue both sides.', 'Multi-agent: parallel researchers cut wall time, each context stays small and focused, and structured findings keep citations attached. But total tokens are several times higher and debugging is harder.\nSingle agent: simpler, cheaper, easier to trace, fine for narrow questions. For broad multi-source reports where a human would spend hours, multi-agent wins; for one-search questions it is overkill.'],
  ['t', 'How would you use memory in the research agent without spreading stale facts?', 'Store durable findings in LangMem with source, quoted passage and date, plus the analyst’s preferences and procedural memory that refines writing instructions from feedback.\nA new related report starts from known findings but refreshes those older than a threshold or tied to fast-changing topics. Never let remembered facts bypass verification: they are evidence with a date, not truth.'],
  ['t', 'How do you evaluate the research agent over time?', 'Build a dataset of ~40 past topics with analyst-written checklists of required points. Score citation accuracy (claims supported by their passages), coverage of the checklist, and factual correctness with an LLM judge plus human spot checks.\nUse LangSmith experiments to compare prompt and model changes before shipping, and track cost and time per report from traces.'],
  ['t', 'Why add a human interrupt after planning, and what does it cost?', 'The plan decides everything downstream: wrong or redundant sub-questions waste the whole run. An interrupt lets the analyst approve or edit the sub-questions in about 20 seconds before the expensive fan-out.\nIt adds a short wait and a UI step but prevents most wasted runs, so it is the best value-for-effort feature in the design.'],
  ['t', 'How should the report handle sources that disagree?', 'Treat disagreement as information. Present both figures with citations (e.g. 1.5M vs 1.7M units), explain likely reasons (different definitions, dates or coverage), and prefer the more authoritative source, such as government statistics over news.\nNever silently pick one or average them; the checker should flag numeric conflicts across findings so the writer addresses them explicitly.'],
  ['t', 'When is a multi-agent research agent overkill?', 'When one search answers the question (“What is the GST rate on EVs?”), a single RAG or search call is faster and cheaper. When the answer must come from one authoritative source such as a statute or contract, retrieve and quote it rather than synthesising across the web.\nWhen the numbers live in your own database, query it with SQL. Reserve the multi-agent design for broad, multi-source questions.'],
  ['c', 'Verify claims against findings', 'Write `verify_claims(claims, findings, tol=0.05)`. Each claim is a dict with `text`, `value` and `source`; `findings` maps a source to the value it states. Return the texts of unsupported claims, in order: the source is missing, or the relative difference `abs(value - found) / abs(found)` exceeds `tol`.', `def verify_claims(claims, findings, tol=0.05):
    return [c["text"] for c in claims if c["source"] not in findings]`, `f = {"s1": 6.4, "s2": 1.7}
claims = [{"text": "share about 6.2%", "value": 6.2, "source": "s1"},
          {"text": "share 16%", "value": 16, "source": "s1"},
          {"text": "1.7M units", "value": 1.7, "source": "s2"},
          {"text": "made up", "value": 3, "source": "s9"}]
assert verify_claims(claims, f) == ["share 16%", "made up"]
assert verify_claims(claims[:1], f, tol=0.01) == ["share about 6.2%"]`, `def verify_claims(claims, findings, tol=0.05):
    bad = []
    for c in claims:
        found = findings.get(c["source"])
        if found is None or abs(c["value"] - found) / abs(found) > tol:
            bad.append(c["text"])
    return bad`],
  ['c', 'Findings reducer', 'Write `merge_findings(existing, new)`, a reducer for graph state: return a new list with `existing` followed by the items of `new` whose `(claim, source)` pair has not been seen yet, preserving order. Do not mutate the inputs.', `def merge_findings(existing, new):
    existing.extend(new)
    return existing`, `a = [{"claim": "x", "source": "s1"}]
b = [{"claim": "x", "source": "s1"}, {"claim": "x", "source": "s2"}, {"claim": "y", "source": "s1"}, {"claim": "y", "source": "s1"}]
out = merge_findings(a, b)
assert [(d["claim"], d["source"]) for d in out] == [("x", "s1"), ("x", "s2"), ("y", "s1")]
assert len(a) == 1 and len(b) == 4`, `def merge_findings(existing, new):
    out = list(existing)
    seen = {(d["claim"], d["source"]) for d in out}
    for d in new:
        key = (d["claim"], d["source"])
        if key not in seen:
            seen.add(key)
            out.append(d)
    return out`],
  ['c', 'Bound the fan-out', 'Write `plan_subquestions(subqs, max_n=6)`: strip and lower-case each sub-question, drop empty ones and duplicates (keeping first occurrence order), and return at most `max_n` of them.', `def plan_subquestions(subqs, max_n=6):
    return subqs`, `qs = ["Sales volumes", "sales volumes ", "", "Policy", "Charging", "Prices", "Makers", "Exports", "Imports"]
assert plan_subquestions(qs) == ["sales volumes", "policy", "charging", "prices", "makers", "exports"]
assert plan_subquestions(qs, 2) == ["sales volumes", "policy"]
assert plan_subquestions(["  "]) == []`, `def plan_subquestions(subqs, max_n=6):
    out = []
    for q in subqs:
        q = q.strip().lower()
        if q and q not in out:
            out.append(q)
    return out[:max_n]`],
],
};
