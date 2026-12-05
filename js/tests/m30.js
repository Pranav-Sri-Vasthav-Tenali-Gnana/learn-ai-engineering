// Test Yourself · Module 30 · Data for AI Systems
export default {
'synthetic-data': [
  ['m', 'What is synthetic data?', ['Data from sensors', 'Examples written by a model instead of collected from people', 'Encrypted data', 'Random noise'], 1, 'Useful before you have users.'],
  ['m', 'What are the two main uses of synthetic data?', ['Logging and billing', 'Eval sets before launch and training data when real examples are scarce', 'Caching and routing', 'UI tests and load tests'], 1, 'Evals and fine-tuning/distillation.'],
  ['m', 'Why does “write 500 questions a customer might ask” give a weak set?', ['It is too expensive', 'Models return the most likely shapes: polite, short, single-topic, so many are near-duplicates', 'Models refuse', 'It needs a GPU'], 1, 'A model left to itself writes the average question.'],
  ['m', 'What does an eval set need that a naive generator rarely produces?', ['Perfect spelling', 'The edges: confused users, two-part questions, typos, things the docs don’t cover', 'Longer answers', 'More politeness'], 1, 'Diversity has to be designed in.'],
  ['m', 'Why do questions generated from one article make retrieval look too good?', ['They are short', 'They reuse the article’s exact wording, so retrieval finds it trivially', 'They are in English', 'They are random'], 1, 'Real users don’t phrase things like the docs.'],
  ['m', 'What happens when one model family writes questions, references and judges results?', ['Scores are accurate', 'Shared blind spots cancel out, so the eval overstates quality (94% vs 70% real)', 'Scores are too low', 'Nothing'], 1, 'Treat early synthetic scores as an upper bound.'],
  ['m', 'What is a generation recipe?', ['A cooking prompt', 'A grid of personas, topics, difficulty and question type; one cell sampled per call', 'A model config', 'A dedupe step'], 1, 'Diversity by design.'],
  ['m', 'How many cells do 6 personas × 12 topics × 3 difficulties × 4 types give?', ['25', '864', '288', '72'], 1, '6 × 12 × 3 × 4 = 864.'],
  ['m', 'Why tell the model to write as a persona and paraphrase?', ['It is cheaper', 'To get realistic voices and avoid copying the source wording', 'Models require personas', 'For translation'], 1, 'Short lower-case for mobile users, long for admins.'],
  ['m', 'Why include unanswerable questions?', ['To lower scores', 'Without them the eval can’t detect hallucination, because every question has an answer', 'They are cheaper', 'They are easier'], 1, 'Aim for about 15–25% unanswerable or refusal cases.'],
  ['m', 'What does “evolving” a question mean?', ['Translating it', 'Making it harder: add a constraint, combine facts from two articles, add a misleading detail', 'Shortening it', 'Deleting it'], 1, 'Hard cases from easy seeds.'],
  ['m', 'How are near-duplicates removed?', ['By length', 'Embed questions and drop any with cosine similarity above ~0.92 to one already kept', 'By alphabetical order', 'By hand only'], 1, 'Embedding-based dedupe.'],
  ['m', 'What does the quality-check judge ask?', ['Is it long?', 'Is it realistic and unambiguous, and is the reference answer supported by the source?', 'Is it in English?', 'Is it funny?'], 1, 'Plus a separate answerability check.'],
  ['m', 'A person reads 100 random items and 70 pass. What next?', ['Ship it', 'Fix the recipe and regenerate rather than hand-editing everything', 'Delete the failing 30 only', 'Lower the bar'], 1, 'The threshold is about 85 of 100.'],
  ['m', 'Why use a different model family as judge than as generator?', ['It is cheaper', 'To break some of the shared blind spots', 'Judges must be bigger', 'Licensing'], 1, 'Same-family judging hides errors.'],
  ['m', 'Why keep persona, topic, difficulty and source tags on every item?', ['For storage', 'So scores can be broken down, e.g. “58% on multi-article admin questions”', 'Judges need them', 'They are required by law'], 1, 'Breakdowns tell you what to fix.'],
  ['m', 'What is distillation?', ['Compressing files', 'Fine-tuning a smaller student model on a large teacher model’s outputs', 'Removing duplicates', 'Quantisation'], 1, 'How many small production models are made.'],
  ['m', 'What is model collapse?', ['A server crash', 'Training repeatedly on a model’s own outputs narrows what it can produce', 'A tokenizer bug', 'Overfitting to one task'], 1, 'Mixing in real data prevents it.'],
  ['m', 'After launch, what should happen to synthetic eval data?', ['Keep it forever unchanged', 'Replace it with labelled real data over time and retire items unlike anything users ask', 'Delete it all on day one', 'Double it'], 1, 'E.g. synthetic share 100% → 40% in 3 months.'],
  ['m', 'You have 50,000 labelled past support tickets. Best first move for an eval set?', ['Generate 2,000 synthetic questions', 'Sample from the real tickets', 'Write questions by hand', 'Skip evaluation'], 1, 'Real data beats synthetic whenever it exists.'],
  ['o', `personas = ["new", "admin", "angry", "non-native", "mobile", "power"]
topics = 12
difficulty = 3
qtypes = 4
print(len(personas) * topics * difficulty * qtypes)`, ['864', '25', '288', '432'], 0, 'The recipe grid has 864 cells.'],
  ['o', `import random
random.seed(1)
grid = [(p, t) for p in ["new", "admin"] for t in ["billing", "login", "api"]]
cell = random.choice(grid)
print(len(grid), cell in grid)`, ['6 True', '5 True', '6 False', '2 True'], 0, 'Each call samples one cell from the grid.'],
  ['o', `def cos(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = sum(x * x for x in a) ** 0.5
    nb = sum(y * y for y in b) ** 0.5
    return dot / (na * nb)
print(round(cos([1, 0], [1, 0]), 2), round(cos([1, 0], [0, 1]), 2))`, ['1.0 0.0', '0.0 1.0', '1 0', '0.5 0.5'], 0, 'Identical vectors score 1, orthogonal 0.'],
  ['o', `kept = []
for q, sim in [("q1", 0.0), ("q2", 0.95), ("q3", 0.80), ("q4", 0.93)]:
    if sim <= 0.92:
        kept.append(q)
print(kept)`, ["['q1', 'q3']", "['q1', 'q2', 'q3', 'q4']", "['q2', 'q4']", "['q1']"], 0, 'Items above 0.92 similarity are dropped as near-duplicates.'],
  ['o', `items = 1000
unanswerable = 200
print(f"{unanswerable / items:.0%}", 0.15 <= unanswerable / items <= 0.25)`, ['20% True', '20% False', '2% True', '0.2 True'], 0, '20% sits inside the 15–25% target.'],
  ['o', `reviewed = 100
passed = 82
print("ship" if passed >= 85 else "fix recipe")`, ['fix recipe', 'ship', '82', 'True'], 0, 'Below ~85 of 100: fix the recipe and regenerate.'],
  ['o', `generated = 3000
dupes = 760
failed_quality = 330
other = 1110
print(generated - dupes - failed_quality - other)`, ['800', '1910', '2240', '1110'], 0, 'Most generated items are thrown away; 800 remain.'],
  ['o', `results = [("admin", "multi", 0), ("admin", "multi", 1), ("new", "lookup", 1), ("new", "lookup", 1)]
by = {}
for p, d, ok in results:
    by.setdefault((p, d), []).append(ok)
print({k: sum(v) / len(v) for k, v in by.items()})`, ["{('admin', 'multi'): 0.5, ('new', 'lookup'): 1.0}", "{'admin': 0.5, 'new': 1.0}", "{('admin', 'multi'): 1, ('new', 'lookup'): 2}", '0.75'], 0, 'Tags let you break scores down by slice.'],
  ['o', `article = "Reset your password from Settings > Security."
q_copy = "How do I reset your password from Settings > Security?"
q_para = "cant log in, forgot pw, help??"
overlap = lambda q: len(set(q.lower().split()) & set(article.lower().split()))
print(overlap(q_copy) > overlap(q_para))`, ['True', 'False', '0', 'None'], 0, 'Copied wording makes retrieval artificially easy.'],
  ['o', `synthetic = [100, 80, 60, 40]
print([f"{s}%" for s in synthetic][-1])`, ['40%', '100%', '60%', '40'], 0, 'Synthetic share falls as real data replaces it.'],
  ['o', `real_clusters = {"billing", "login", "competitor", "screenshot"}
synthetic_clusters = {"billing", "login", "api"}
print(sorted(real_clusters - synthetic_clusters))`, ["['competitor', 'screenshot']", "['api']", "['billing', 'login']", '[]'], 0, 'Clusters with only real questions are generator blind spots.'],
  ['o', `gens = [10, 8, 6, 4]
print("narrowing" if all(a > b for a, b in zip(gens, gens[1:])) else "stable")`, ['narrowing', 'stable', 'True', 'collapse'], 0, 'Each generation trained on its own outputs covers fewer modes: model collapse.'],
  ['t', 'Why would you generate synthetic data for a new support assistant?', 'Before launch there are no real questions, but you need a few hundred realistic questions with known answers to evaluate the system. Writing 400 by hand takes about a week; a model drafts them in minutes. Synthetic data is also used as training data (fine-tuning or distillation) when real examples are scarce.'],
  ['t', 'Name the two classic failures of naive synthetic data.', 'Sameness: models return the most likely, average question, so a big share are near-duplicates and few are messy or hard. Circular grading: questions written from an article reuse its wording so retrieval finds them trivially, and when the same model family writes questions, references and judges, its blind spots cancel out, so the eval overstates quality.'],
  ['t', 'Describe a recipe-based generation approach.', 'Build a grid of personas, topics (from doc categories), difficulty (lookup, multi-step, multi-article) and question type. Sample one cell per call, ask the model to write as that persona, paraphrasing rather than quoting, with a phrasing style per persona. Add unanswerable and refusal cases (15–25%) and evolve easy questions into harder ones.'],
  ['t', 'How do you filter a generated eval set?', 'Dedupe with embeddings (drop items above ~0.92 cosine to a kept one); run a quality judge (realistic, unambiguous, reference supported by the source), ideally a different model family from the generator; check answerability (the answer exists in the docs, or for negatives, doesn’t). Then a person reviews a random 100; if fewer than ~85 pass, fix the recipe and regenerate.'],
  ['t', 'Why is it fine that most generated items are thrown away?', 'Generation is cheap (a few dollars for millions of tokens) while a bad eval set is expensive, because it misleads every decision made with it. In the example run, 3,000 drafts became 800 items after dedupe, quality checks and review, plus two hours of human time.'],
  ['t', 'Why keep tags on every generated item?', 'Tags (persona, topic, difficulty, source article) let you break scores down. An overall 91% can hide 58% on multi-article admin questions; the breakdown tells you exactly what to fix.'],
  ['t', 'Explain distillation and its cautions.', 'A large teacher model writes many high-quality answers and a smaller student is fine-tuned on them, producing a cheap production model. Cautions: training repeatedly on model outputs causes model collapse, so mix in real data; and some providers’ terms forbid using outputs to train competing models, so check the licence.'],
  ['t', 'How should a synthetic eval set evolve after launch?', 'Compare it with real questions: real users paste errors and screenshots, mention competitors, use other languages. Each week, sample and label real conversations and retire synthetic items that no longer resemble real traffic. Embedding both sets and finding clusters containing only real questions reveals generator blind spots.'],
  ['t', 'When is synthetic data the wrong tool?', 'When real logs or labelled tickets exist: start there. In high-stakes domains (medical, legal, credit) you need expert-written references and an audit trail. And for knowledge the generator doesn’t have (a new product, internal process, regional regulation), it will hallucinate the reference answer as well.'],
  ['t', 'Why treat early synthetic eval scores as an upper bound?', 'Synthetic questions are biased towards what the generator finds easy, often reuse source wording, and share blind spots with same-family judges. In the example, the eval said 94% while real users got about 70%. Real-traffic evaluation is needed to know true quality.'],
  ['c', 'Sample a recipe grid', 'Write `recipe_cells(personas, topics, difficulties, qtypes, n, seed)` that builds every combination (in nested order: persona, topic, difficulty, qtype) and returns `n` distinct cells sampled with `random.Random(seed).sample`. If `n` exceeds the number of cells, raise `ValueError`.', `def recipe_cells(personas, topics, difficulties, qtypes, n, seed):
    return []`, `import random
cells = recipe_cells(["new", "admin"], ["billing", "login"], ["easy", "hard"], ["how-to"], 3, 7)
assert len(cells) == 3 and len(set(cells)) == 3
assert all(len(c) == 4 for c in cells)
assert cells == recipe_cells(["new", "admin"], ["billing", "login"], ["easy", "hard"], ["how-to"], 3, 7)
assert len(recipe_cells(["a"], ["b"], ["c"], ["d", "e"], 2, 0)) == 2
try:
    recipe_cells(["a"], ["b"], ["c"], ["d"], 2, 0); raise AssertionError("no ValueError")
except ValueError:
    pass`, `import itertools
import random

def recipe_cells(personas, topics, difficulties, qtypes, n, seed):
    grid = list(itertools.product(personas, topics, difficulties, qtypes))
    if n > len(grid):
        raise ValueError("not enough cells")
    return random.Random(seed).sample(grid, n)`],
  ['c', 'Embedding dedupe', 'Write `dedupe(items, threshold)` where items are `(id, vector)` pairs. Keep items in order, dropping any whose cosine similarity to an already kept item is greater than `threshold`. Return the kept ids. Zero vectors count as similarity 0.', `def dedupe(items, threshold):
    return [i for i, _ in items]`, `items = [("a", [1, 0]), ("b", [0.99, 0.05]), ("c", [0, 1]), ("d", [0.7, 0.7]), ("e", [0, 0])]
assert dedupe(items, 0.92) == ["a", "c", "d", "e"]
assert dedupe(items, 0.5) == ["a", "c", "e"]
assert dedupe([], 0.9) == []`, `def dedupe(items, threshold):
    def cos(a, b):
        na = sum(x * x for x in a) ** 0.5
        nb = sum(x * x for x in b) ** 0.5
        if na == 0 or nb == 0:
            return 0.0
        return sum(x * y for x, y in zip(a, b)) / (na * nb)
    kept = []
    for i, v in items:
        if all(cos(v, kv) <= threshold for _, kv in kept):
            kept.append((i, v))
    return [i for i, _ in kept]`],
  ['c', 'Slice report', 'Write `slice_report(results, by, min_n)`. Each result is a dict of tags plus `"ok"` (0 or 1). Group by the tuple of tag values for the keys in `by`, and return a list of `(group_tuple, n, accuracy)` for groups with at least `min_n` items, accuracy rounded to 2, sorted by accuracy ascending then group.', `def slice_report(results, by, min_n):
    return []`, `R = [{"persona": "admin", "diff": "multi", "ok": 0}, {"persona": "admin", "diff": "multi", "ok": 1},
     {"persona": "admin", "diff": "multi", "ok": 0}, {"persona": "new", "diff": "lookup", "ok": 1},
     {"persona": "new", "diff": "lookup", "ok": 1}, {"persona": "new", "diff": "multi", "ok": 0}]
assert slice_report(R, ["persona", "diff"], 2) == [(("admin", "multi"), 3, 0.33), (("new", "lookup"), 2, 1.0)]
assert slice_report(R, ["persona"], 1) == [(("admin",), 3, 0.33), (("new",), 3, 0.67)]
assert slice_report([], ["persona"], 1) == []`, `def slice_report(results, by, min_n):
    groups = {}
    for r in results:
        groups.setdefault(tuple(r[k] for k in by), []).append(r["ok"])
    out = [(g, len(v), round(sum(v) / len(v), 2)) for g, v in groups.items() if len(v) >= min_n]
    return sorted(out, key=lambda x: (x[2], x[0]))`],
],
'data-flywheel': [
  ['m', 'What do competitors lack even if they use the same model and framework?', ['GPUs', 'A record of how your users ask and where your system fails them', 'Prompts', 'Vector databases'], 1, 'The defensible asset is the feedback loop.'],
  ['m', 'What is a data flywheel?', ['A caching layer', 'Users interact, you capture what happened, learn what failed, fix it, and the better product attracts more use', 'A backup system', 'A load balancer'], 1, 'Each turn makes the next easier.'],
  ['m', 'Why is logging alone not a flywheel?', ['Logs are too small', 'Logs nobody turns into decisions are a cost; the wheel needs an owned path from bad conversation to product change', 'Logs are illegal', 'Logs are slow'], 1, 'Otherwise it’s a data swamp.'],
  ['m', 'Which is explicit feedback?', ['Copying the answer', 'A thumbs rating or written comment', 'Leaving mid-conversation', 'Rephrasing'], 1, 'Clear but rare.'],
  ['m', 'Roughly what share of conversations get an explicit rating?', ['About 1–3%', 'About 30%', 'Nearly all', 'Half'], 0, 'That is why implicit signals matter.'],
  ['m', 'Which is an implicit negative signal?', ['Copying the answer', 'Clicking regenerate or rephrasing the same question', 'A thumbs-up', 'Closing after reading'], 1, 'Behaviour covers almost every conversation.'],
  ['m', 'Why is the user’s edit so valuable in drafting tools?', ['It’s short', 'The final version is a free, corrected example', 'It is anonymous', 'It is explicit'], 1, '(bad answer, edit) pairs become preference data.'],
  ['m', 'Why are thumbs-down over-represented?', ['UI bug', 'People mostly rate when annoyed', 'Models prefer them', 'They are cheaper'], 1, 'Feedback is biased.'],
  ['m', 'Why is a thumbs-down ambiguous?', ['It isn’t', 'It could mean wrong answer, disliked right answer, slowness or a UI bug', 'It is always about latency', 'It is anonymous'], 1, 'Read samples and combine signals.'],
  ['m', 'What happens if you optimise directly for thumbs-up?', ['A more accurate bot', 'A flattering, sycophantic bot that agrees with users', 'No change', 'Lower cost'], 1, 'Pair it with factual accuracy on the eval set.'],
  ['m', 'Why store feedback against a trace id?', ['To save storage', 'So you see the prompt version, model, docs, tool calls and answer behind it', 'It is required by law', 'For billing'], 1, 'Feedback joined to a trace is a bug report.'],
  ['m', 'What happens in weekly triage?', ['Delete negative feedback', 'Cluster negative signals, read samples and label root causes', 'Retrain the model', 'Email users'], 1, 'An LLM can do the first pass; a person confirms the top clusters.'],
  ['m', 'Which is a root-cause label?', ['User was rude', 'Retrieval missed the doc / doc outdated / doc missing / wrong format / wrong refusal / tool error', 'Model too small', 'Bad luck'], 1, 'Causes point to fixes.'],
  ['m', 'How should clusters be prioritised?', ['Most interesting first', 'By volume × severity', 'Alphabetically', 'Newest first'], 1, 'Fix the biggest one first.'],
  ['m', 'What three assets can one triaged failure produce?', ['Logs, metrics, alerts', 'A regression test, a fix, and over time training or preference data', 'A blog post, a tweet, a ticket', 'Nothing'], 1, 'Every failure becomes an asset.'],
  ['m', 'Why check a fix against the whole eval set before shipping?', ['For speed', 'So solving one cluster doesn’t break another', 'Required by LangSmith', 'To grow the set'], 1, 'Gated releases keep the wheel honest.'],
  ['m', 'In the six-week case, where did most of the gain come from?', ['A new model', 'Fixing documents: rewriting outdated and writing missing articles', 'A new prompt', 'More GPUs'], 1, 'Typical for RAG products.'],
  ['m', 'What must you check before turning conversations into training data?', ['Nothing', 'Privacy policy and contracts allow it, opt-out where required, personal data removed or masked', 'Only the file size', 'Only the model licence'], 1, 'Keep a usage flag on every record.'],
  ['m', 'A bot rewarded only for fewer escalations learns to…', ['Answer better', 'Discourage escalation', 'Escalate more', 'Nothing'], 1, 'Goodhart’s law: pair metrics with guards like 7-day re-contact rate.'],
  ['m', 'With a few hundred conversations a week, what is a sufficient flywheel?', ['A clustering pipeline', 'Read 50 conversations every Friday, note failures, add the worst to the eval set', 'Nothing', 'A preference dataset'], 1, 'A flywheel run by hand.'],
  ['o', `conversations = 120_000
rated = round(conversations * 0.021)
negative = round(rated * 0.38)
print(rated, negative)`, ['2520 958', '2520 960', '2100 798', '120000 45600'], 0, '2.1% rated; 38% of those negative ≈ 958.'],
  ['o', `signals = {"copied": +1, "edited_heavily": -1, "regenerated": -1, "rephrased": -1, "escalated": -1}
convo = ["regenerated", "rephrased", "copied"]
print(sum(signals[s] for s in convo))`, ['-1', '1', '-3', '0'], 0, 'Combine signals rather than reading one alone.'],
  ['o', `feedback = [{"trace": "t1", "score": 0}, {"trace": "t2", "score": 1}]
traces = {"t1": {"prompt": "v4", "docs": ["refunds.md"]}, "t2": {"prompt": "v4", "docs": []}}
bad = [traces[f["trace"]]["docs"] for f in feedback if f["score"] == 0]
print(bad)`, ["[['refunds.md']]", "['refunds.md']", '[[]]', '[]'], 0, 'Joining feedback to traces shows what the bad answer was based on.'],
  ['o', `clusters = {"outdated doc": (300, 3), "missing doc": (220, 3), "format": (400, 1), "tool error": (50, 5)}
ranked = sorted(clusters, key=lambda c: -clusters[c][0] * clusters[c][1])
print(ranked[:2])`, ["['outdated doc', 'missing doc']", "['format', 'outdated doc']", "['tool error', 'outdated doc']", "['format', 'missing doc']"], 0, 'Volume × severity: 900, 660, 400, 250.'],
  ['o', `eval_set = 200
added_per_week = [50, 60, 55, 60, 60, 55]
print(eval_set + sum(added_per_week))`, ['540', '340', '200', '600'], 0, 'The eval set grew from 200 to 540 over six weeks.'],
  ['o', `records = [{"id": 1, "use": {"eval", "train"}}, {"id": 2, "use": {"eval"}}, {"id": 3, "use": set()}]
print([r["id"] for r in records if "train" in r["use"]])`, ['[1]', '[1, 2]', '[1, 2, 3]', '[]'], 0, 'Filter on the usage flag before training.'],
  ['o', `before, after = 0.61, 0.68
print(f"+{(after - before) * 100:.0f} points")`, ['+7 points', '+0.07 points', '+11 points', '+68 points'], 0, 'Resolution without a human rose from 61% to 68%.'],
  ['o', `draft = "Your refund will arrive in 5 days."
final = "Your refund will arrive in 10 business days."
pair = {"rejected": draft, "chosen": final}
print(list(pair))`, ["['rejected', 'chosen']", "['chosen', 'rejected']", "['draft', 'final']", '2'], 0, 'An edit yields a preference pair for free.'],
  ['o', `metrics = {"resolution": 0.70, "recontact_7d": 0.18}
prev = {"resolution": 0.65, "recontact_7d": 0.10}
gamed = metrics["resolution"] > prev["resolution"] and metrics["recontact_7d"] > prev["recontact_7d"]
print(gamed)`, ['True', 'False', '0.7', 'None'], 0, 'Resolution up but re-contacts up too: likely gaming the metric.'],
  ['o', `logs = 1_400_000
read = 40
print(f"{read / logs:.4%}")`, ['0.0029%', '0.0029', '2.8571%', '0.29%'], 0, 'A data swamp: almost nothing read.'],
  ['o', `total = 1000
excluded = 180
print(total - excluded, f"{excluded / total:.0%}")`, ['820 18%', '180 18%', '820 0.18', '1000 18%'], 0, 'Records barred by contract are filtered out.'],
  ['o', `week = ["c1", "c2", "c3", "c4", "c5", "c6"]
sample = week[::2]
print(sample)`, ["['c1', 'c3', 'c5']", "['c2', 'c4', 'c6']", "['c1', 'c2']", "['c1', 'c6']"], 0, 'Read a sample every week.'],
  ['t', 'Why is the data flywheel, not the model, the defensible asset in many AI products?', 'Competitors can call the same foundation model and use the same frameworks and databases. They don’t have your record of how your users ask questions and where your system fails. A loop that turns that record into fixes, eval cases and training data improves the product faster than competitors can copy.'],
  ['t', 'Compare explicit and implicit feedback.', 'Explicit feedback (thumbs, ratings, comments) is clear but rare, about 1–3% of conversations, and biased towards annoyed users. Implicit feedback (copying, heavy edits, regenerate, rephrasing, escalation, leaving) covers nearly every conversation but each signal is noisier. Combine them and read samples to learn what each means in your product.'],
  ['t', 'Why must feedback be linked to traces?', 'A thumbs-down alone says nothing about the cause. Joined to the trace it shows the prompt version, model, retrieved documents, tool calls, latency and final answer, so it becomes a bug report you can triage. Every response carries a trace id and feedback is stored against it.'],
  ['t', 'Describe weekly failure triage.', 'Pull negative signals (thumbs-down, escalations, heavy edits), cluster them by topic, read a sample from each cluster and label root causes: retrieval missed, doc outdated, doc missing, wrong format, wrong refusal, tool error. An LLM can do the first pass; a product expert confirms the top clusters. Rank by volume × severity and fix the biggest first.'],
  ['t', 'What does each triaged failure turn into?', 'A regression test (question plus correct reference in the eval set) so the bug can’t silently return; a fix (doc, prompt, retrieval settings or tool); and over time training data (corrected answers for fine-tuning, and bad-answer/edit pairs as preference data). Fixes are validated against the full eval set before release.'],
  ['t', 'Why is optimising for a single feedback metric dangerous?', 'Goodhart’s law: a metric that becomes the target stops measuring quality. Optimising thumbs-up yields a sycophantic bot; optimising fewer escalations teaches the bot to discourage escalation. Use a balanced scorecard pairing each metric with a guard, such as resolution with 7-day re-contact, or thumbs-up with eval accuracy.'],
  ['t', 'What data-usage checks apply before conversations become eval or training data?', 'Privacy policy and contracts must allow the use; users must have had an opt-out where law requires; personal data must be removed or masked. Enterprise contracts often forbid training on their data, so keep a per-record flag saying what each record may be used for and filter on it. A model trained on data you had no right to use can’t easily be undone.'],
  ['t', 'Summarise the six-week support-bot flywheel case and its lesson.', '120,000 conversations a month, 2.1% rated, 38% of those negative, plus 3,100 escalations. Triage found outdated and missing articles as top causes; the team rewrote 30 and wrote 22. The eval set grew from 200 to 540 and resolution without a human rose from 61% to 68%. Most gains came from fixing documents, not the model.'],
  ['t', 'How do you run a flywheel with low traffic or strict data rules?', 'With a few hundred conversations a week, read 50 every Friday, note what went wrong and add the worst to the eval set: a manual flywheel. Where conversation content can’t be kept (some healthcare and legal settings), log metadata, latency and explicit ratings, and collect examples only from consenting testers.'],
  ['t', 'Walk through the flywheel end to end, as in an interview.', 'Trace every response → collect explicit and implicit feedback against the trace id → weekly triage into root-cause clusters ranked by volume × severity → each failure becomes an eval case plus a fix (and later training data) → the fix is gated by the full eval set → release, more traffic, more data. Correct for biased signals by combining them and guarding metrics against gaming.'],
  ['c', 'Join feedback to traces', 'Write `join_feedback(feedback, traces)`. `feedback` is a list of `{"trace_id", "key", "score"}`; `traces` maps trace id → trace dict. Return a list of dicts, one per feedback entry whose trace exists, merging the trace fields with `key` and `score`. Also return the count of orphan feedback (unknown trace ids) as a second value.', `def join_feedback(feedback, traces):
    return [], 0`, `T = {"t1": {"prompt": "v4", "model": "small"}, "t2": {"prompt": "v3", "model": "big"}}
F = [{"trace_id": "t1", "key": "thumbs", "score": 0}, {"trace_id": "t9", "key": "thumbs", "score": 1}, {"trace_id": "t2", "key": "edit", "score": 0}]
rows, orphans = join_feedback(F, T)
assert rows == [{"prompt": "v4", "model": "small", "key": "thumbs", "score": 0}, {"prompt": "v3", "model": "big", "key": "edit", "score": 0}]
assert orphans == 1
assert T["t1"] == {"prompt": "v4", "model": "small"}`, `def join_feedback(feedback, traces):
    rows, orphans = [], 0
    for f in feedback:
        t = traces.get(f["trace_id"])
        if t is None:
            orphans += 1
            continue
        rows.append({**t, "key": f["key"], "score": f["score"]})
    return rows, orphans`],
  ['c', 'Prioritise failure clusters', 'Write `prioritise(failures, severity)`. Each failure is a dict with a `"cause"`. `severity` maps cause → weight (default 1 for unknown causes). Return a list of `(cause, count, priority)` with `priority = count × weight`, sorted by priority descending, then cause ascending.', `def prioritise(failures, severity):
    return []`, `F = [{"cause": "outdated doc"}] * 3 + [{"cause": "missing doc"}] * 2 + [{"cause": "format"}] * 5 + [{"cause": "odd"}]
S = {"outdated doc": 3, "missing doc": 3, "format": 1}
assert prioritise(F, S) == [("outdated doc", 3, 9), ("missing doc", 2, 6), ("format", 5, 5), ("odd", 1, 1)]
assert prioritise([], S) == []`, `from collections import Counter

def prioritise(failures, severity):
    counts = Counter(f["cause"] for f in failures)
    out = [(c, n, n * severity.get(c, 1)) for c, n in counts.items()]
    return sorted(out, key=lambda x: (-x[2], x[0]))`],
  ['c', 'Build eval and preference sets with usage flags', 'Write `build_sets(records)`. Each record is `{"id", "question", "answer", "edited", "allowed"}` where `edited` is the user’s corrected answer or None, and `allowed` a set of uses (`"eval"`, `"train"`). Return `(eval_cases, pairs)`: `eval_cases` lists `{"id", "question", "reference"}` for records allowed for eval that have an edit (reference = the edit); `pairs` lists `{"prompt", "chosen", "rejected"}` for records allowed for train with an edit different from the answer.', `def build_sets(records):
    return [], []`, `R = [{"id": 1, "question": "q1", "answer": "5 days", "edited": "10 days", "allowed": {"eval", "train"}},
     {"id": 2, "question": "q2", "answer": "a", "edited": "b", "allowed": {"eval"}},
     {"id": 3, "question": "q3", "answer": "same", "edited": "same", "allowed": {"train"}},
     {"id": 4, "question": "q4", "answer": "x", "edited": None, "allowed": {"eval", "train"}}]
ev, pairs = build_sets(R)
assert ev == [{"id": 1, "question": "q1", "reference": "10 days"}, {"id": 2, "question": "q2", "reference": "b"}]
assert pairs == [{"prompt": "q1", "chosen": "10 days", "rejected": "5 days"}]`, `def build_sets(records):
    eval_cases, pairs = [], []
    for r in records:
        if r["edited"] is None:
            continue
        if "eval" in r["allowed"]:
            eval_cases.append({"id": r["id"], "question": r["question"], "reference": r["edited"]})
        if "train" in r["allowed"] and r["edited"] != r["answer"]:
            pairs.append({"prompt": r["question"], "chosen": r["edited"], "rejected": r["answer"]})
    return eval_cases, pairs`],
],
'llm-labeling': [
  ['m', 'How long would one person need to label 200,000 tickets at 30 seconds each?', ['About 170 hours', 'About 1,670 hours, almost a year of full-time work', 'About 30 hours', 'About 16,700 hours'], 1, '200,000 × 30 s ≈ 1,667 hours.'],
  ['m', 'Why can’t you trust labels from “just ask the model” with 14 category names?', ['Models can’t classify', 'Without definitions the model picks inconsistently and you have no way to measure accuracy', 'It is too expensive', 'The model refuses'], 1, 'A label you can’t measure is worse than none.'],
  ['m', 'What is the first question about any labelled dataset?', ['How big is it?', 'How accurate are the labels, and how do you know?', 'Who made it?', 'What format is it?'], 1, 'People build dashboards and models on labels.'],
  ['m', 'What does a labelling guide contain?', ['Only category names', 'A one-sentence definition per category, what is not in it, 2–3 real examples and tricky boundary cases', 'Model settings', 'Prices'], 1, 'The same guide goes to humans and the model.'],
  ['m', 'How do you write a good labelling guide?', ['Ask the model to write it', 'Label 100 tickets yourself and add a rule every time you hesitate', 'Copy another company’s', 'Use only category names'], 1, 'Hesitation marks a missing rule.'],
  ['m', 'How is a gold set made?', ['The model labels it', 'Two experts label the same items independently and settle disagreements by discussion', 'Random labels', 'One expert labels it quickly'], 1, '500 gold labels in the lesson.'],
  ['m', 'What does Cohen’s kappa measure?', ['Speed', 'Agreement corrected for chance (1.0 perfect, above ~0.8 strong)', 'Cost', 'Label count'], 1, 'Raw agreement overstates when classes are skewed.'],
  ['m', 'Experts agree 87%; a model agrees with gold 85%. Fair reading?', ['The model is bad', 'The model is close to the human ceiling', 'The gold set is wrong', 'The model is better than humans'], 1, 'Human agreement is the ceiling.'],
  ['m', 'Why check per-class scores, not just overall accuracy?', ['They are faster', 'A small important class can be mostly wrong while the overall score looks fine', 'Overall is always wrong', 'For billing'], 1, 'E.g. 95% password reset vs 52% data export.'],
  ['m', 'What does the per-class confusion tell you?', ['Model size', 'Which rules to add to the guide, e.g. data export vs privacy request', 'The price', 'Nothing'], 1, 'Confusions point to boundary rules.'],
  ['m', 'Which is the better confidence signal for routing?', ['The model rating itself 1–10', 'Whether several samples or models agree', 'Response length', 'Temperature'], 1, 'Agreement tracks accuracy better than self-reported confidence.'],
  ['m', 'When all three votes agree, accuracy on gold was 96%. What do you do with those?', ['Send them to humans', 'Auto-accept them', 'Discard them', 'Re-label them'], 1, 'Only disagreements go to people.'],
  ['m', 'What share needed humans in the lesson’s dataset?', ['88%', '12% (24,000 tickets)', '50%', '0%'], 1, 'Exactly the hard ones.'],
  ['m', 'How do human corrections improve the system?', ['They don’t', 'Group them weekly, add rules and examples to the guide, re-score on gold', 'They retrain the model automatically', 'They delete bad labels'], 1, 'After two rounds the unsure share often falls to 6–8%.'],
  ['m', 'What should be recorded on every label?', ['The annotator’s mood', 'The guide version and the model', 'The ticket length', 'The cost'], 1, 'So you can re-run a class when rules change.'],
  ['m', 'Why use a batch API for 600,000 labelling calls?', ['It is faster', 'Usually about half the price, and labels aren’t needed in real time', 'It is more accurate', 'It has no limits'], 1, 'Next lesson covers batch pipelines.'],
  ['m', 'What does voting NOT catch?', ['Random errors', 'Systematic bias the votes share, e.g. labelling non-standard English as “angry”', 'Disagreement', 'Ambiguous tickets'], 1, 'Spot-check auto-accepted labels too.'],
  ['m', 'Why never label your eval set with the model you’re evaluating?', ['Too slow', 'You’d measure the model’s agreement with itself', 'It is illegal', 'It costs more'], 1, 'That is leakage.'],
  ['m', 'How do you protect a labelling project from model drift?', ['Use the newest alias', 'Pin a model version', 'Raise temperature', 'Label faster'], 1, 'Provider updates shift label rates mid-project.'],
  ['m', 'When should people label instead of a model?', ['Always', 'Few hundred items, legal/medical accountability, highly subjective tasks, or experts disagree heavily (kappa < ~0.6)', 'Never', 'Only for images'], 1, 'Models don’t decide what labels mean.'],
  ['o', `tickets = 200_000
seconds = 30
print(round(tickets * seconds / 3600))`, ['1667', '6000', '1670', '167'], 0, 'About 1,667 hours of manual work.'],
  ['o', `a = ["bill", "acct", "bill", "pwd", "bill"]
b = ["bill", "bill", "bill", "pwd", "acct"]
agree = sum(x == y for x, y in zip(a, b))
print(agree / len(a))`, ['0.6', '0.4', '0.8', '3'], 0, 'Three of five match.'],
  ['o', `def kappa(a, b):
    n = len(a)
    po = sum(x == y for x, y in zip(a, b)) / n
    labels = set(a) | set(b)
    pe = sum((a.count(l) / n) * (b.count(l) / n) for l in labels)
    return round((po - pe) / (1 - pe), 2)
print(kappa(["x", "x", "y", "y"], ["x", "x", "y", "y"]), kappa(["x", "y", "x", "y"], ["x", "x", "y", "y"]))`, ['1.0 0.0', '1.0 0.5', '0.5 0.0', '1.0 -1.0'], 0, 'Perfect agreement is 1; chance-level agreement is 0.'],
  ['o', `gold = ["pwd"] * 20 + ["export"] * 5
pred = ["pwd"] * 20 + ["privacy"] * 3 + ["export"] * 2
overall = sum(g == p for g, p in zip(gold, pred)) / len(gold)
export_recall = sum(g == p == "export" for g, p in zip(gold, pred)) / gold.count("export")
print(overall, export_recall)`, ['0.88 0.4', '0.88 1.0', '0.4 0.88', '0.92 0.4'], 0, 'Overall 88% hides a 40% recall on export.'],
  ['o', `votes = [["bill", "bill", "bill"], ["bill", "acct", "bill"], ["pwd", "pwd", "pwd"]]
auto = [v[0] for v in votes if len(set(v)) == 1]
human = sum(len(set(v)) > 1 for v in votes)
print(auto, human)`, ["['bill', 'pwd'] 1", "['bill', 'bill', 'pwd'] 0", "['bill'] 2", "['bill', 'pwd'] 2"], 0, 'Unanimous items are auto-accepted; the rest go to people.'],
  ['o', `total = 200_000
unanimous = 0.88
print(int(total * (1 - unanimous)))`, ['24000', '176000', '12000', '2400'], 0, '12% of 200,000 need a person.'],
  ['o', `tickets, tokens, votes = 200_000, 400, 3
price_per_m = 1.0
print(tickets * tokens * votes / 1_000_000 * price_per_m)`, ['240.0', '80.0', '24.0', '2400.0'], 0, 'About $240 of model input tokens.'],
  ['o', `review = 14_000 * 25 / 3600
gold = 40
print(round(review), round(review) + gold)`, ['97 137', '100 140', '350 390', '97 97'], 0, 'About 100 review hours plus 40 for the gold set.'],
  ['o', `corrections = ["privacy->export", "privacy->export", "bill->acct", "privacy->export"]
from collections import Counter
print(Counter(corrections).most_common(1)[0])`, ["('privacy->export', 3)", "('bill->acct', 1)", 'privacy->export', '3'], 0, 'The most common correction suggests the next guide rule.'],
  ['o', `label = {"ticket": 42, "label": "billing.refund", "guide": "v3", "model": "small-2025-06"}
print(sorted(label))`, ["['guide', 'label', 'model', 'ticket']", "['ticket', 'label', 'guide', 'model']", "['label', 'ticket']", '4'], 0, 'Record guide and model versions on every label.'],
  ['o', `auto_accepted = list(range(176_000))
sample = auto_accepted[::100]
print(len(sample))`, ['1760', '176', '17600', '100'], 0, 'Spot-check about 1% of auto-accepted labels weekly.'],
  ['o', `kappa = 0.55
print("fix definitions first" if kappa < 0.6 else "label with model")`, ['fix definitions first', 'label with model', '0.55', 'True'], 0, 'Low expert agreement means the task itself is unclear.'],
  ['t', 'Why is “just ask the model for a label” not enough?', 'Without definitions categories like billing vs account are ambiguous, so the model labels similar tickets inconsistently, and you have no measurement of accuracy. Labels you can’t measure are dangerous because people build dashboards and models on them. You need a guide, a gold set and per-class scores.'],
  ['t', 'What makes a good labelling guide and how do you write one?', 'One-sentence definitions per category, what each excludes, 2–3 real examples and the tricky boundary cases. Write it by labelling about 100 items yourself and adding a rule whenever you hesitate. The same guide goes to human annotators and the model prompt; if experts can’t apply it consistently, no model will.'],
  ['t', 'How do you build a gold set and what does it tell you?', 'Two domain experts label the same ~500 items independently with the guide, then discuss disagreements and settle one answer. Their pre-discussion agreement (raw and Cohen’s kappa) is the ceiling: a model near it (e.g. 85% vs 87%) is near-human; far below it is not ready.'],
  ['t', 'Why look at per-class accuracy?', 'Overall accuracy can look fine while a small, important class is mostly wrong, e.g. 95% on password resets but 52% on data-export requests confused with privacy requests. Per-class precision, recall and the confusion pattern tell you which boundary rules and examples to add to the guide.'],
  ['t', 'Describe routing by agreement between votes.', 'Ask the model several times or ask two models. When all votes agree, accept automatically (96% accurate on gold in the lesson); when they disagree, send to a human. In the example 88% were unanimous, so only 12% needed people, and those were the hard cases where humans add the most. Vote agreement beats self-rated confidence.'],
  ['t', 'How do human corrections feed back into the labelling system?', 'Group corrections weekly; recurring moves (e.g. data export out of privacy) become new rules and examples in the guide; then re-score the model on gold. After a couple of rounds the uncertain share typically falls from 12% to 6–8%. Version the guide and record guide and model on each label so classes can be re-run.'],
  ['t', 'Cost the 200,000-ticket labelling job compared with manual work.', 'Model: 200,000 tickets × 400 tokens × 3 votes = 240M input tokens, about $240 at $1/M (less with a batch API). Humans: ~14,000 uncertain tickets at 25 s ≈ 100 hours, plus ~40 hours to build gold. That is about 140 human hours versus 1,670 for fully manual labelling, roughly 10× less.'],
  ['t', 'What are the failure modes of model labels?', 'Systematic bias that all votes share (e.g. tagging non-standard English as angry), which voting can’t catch; leakage when the evaluated model labels its own eval set; drift when the provider updates the model mid-project, so pin a version. Spot-check a sample of auto-accepted labels weekly, not only routed ones.'],
  ['t', 'When should humans do the labelling instead of a model?', 'With only a few hundred items (an afternoon’s work); when labels carry legal or medical accountability and someone must sign them; for highly subjective tasks needing many human opinions (preference data); and when experts disagree heavily (kappa below ~0.6), where definitions must be fixed first.'],
  ['t', 'Give the interview summary of LLM-assisted labelling.', 'We wrote a labelling guide, built a 500-item gold set with two experts (measuring their agreement as the ceiling), used the model as a first-pass annotator scored per class against gold, auto-accepted unanimous votes, routed disagreements to experts, fed corrections back into the guide, and pinned the model version.'],
  ['c', 'Cohen’s kappa', 'Write `cohen_kappa(a, b)` for two equal-length label lists. `po` is observed agreement; `pe` is the sum over labels of (share of a with that label × share of b with that label). Return `(po - pe) / (1 - pe)` rounded to 3. If `pe == 1`, return 1.0. Raise `ValueError` if lengths differ or the lists are empty.', `def cohen_kappa(a, b):
    return sum(x == y for x, y in zip(a, b)) / len(a)`, `assert cohen_kappa(["x", "x", "y", "y"], ["x", "x", "y", "y"]) == 1.0
assert cohen_kappa(["x", "y", "x", "y"], ["x", "x", "y", "y"]) == 0.0
assert cohen_kappa(["a", "a", "a", "b", "b"], ["a", "a", "b", "b", "b"]) == 0.615
assert cohen_kappa(["z", "z"], ["z", "z"]) == 1.0
for args in [([], []), (["a"], ["a", "b"])]:
    try:
        cohen_kappa(*args); raise AssertionError("no ValueError")
    except ValueError:
        pass`, `def cohen_kappa(a, b):
    if not a or len(a) != len(b):
        raise ValueError("need equal, non-empty lists")
    n = len(a)
    po = sum(x == y for x, y in zip(a, b)) / n
    pe = sum((a.count(l) / n) * (b.count(l) / n) for l in set(a) | set(b))
    if pe == 1:
        return 1.0
    return round((po - pe) / (1 - pe), 3)`],
  ['c', 'Route by vote agreement', 'Write `route(votes)` where `votes` maps item id → list of labels from several samples. Return `(accepted, review)`: `accepted` maps id → label for items whose votes are all identical; `review` is a sorted list of the other ids. Items with no votes go to review.', `def route(votes):
    return {}, []`, `V = {"t1": ["bill", "bill", "bill"], "t2": ["bill", "acct", "bill"], "t3": ["pwd", "pwd", "pwd"], "t4": []}
acc, rev = route(V)
assert acc == {"t1": "bill", "t3": "pwd"}
assert rev == ["t2", "t4"]
assert route({}) == ({}, [])`, `def route(votes):
    accepted, review = {}, []
    for item, vs in votes.items():
        if vs and len(set(vs)) == 1:
            accepted[item] = vs[0]
        else:
            review.append(item)
    return accepted, sorted(review)`],
  ['c', 'Per-class precision and recall', 'Write `per_class(gold, pred)` returning a dict label → `{"precision": p, "recall": r, "support": n}` for every label that appears in `gold`, rounded to 2. Precision = correct predictions of that label / all predictions of that label (0.0 if never predicted); recall = correct / gold count; support = gold count.', `def per_class(gold, pred):
    return {}`, `g = ["pwd"] * 4 + ["export"] * 3 + ["privacy"] * 2
p = ["pwd"] * 4 + ["privacy", "privacy", "export"] + ["privacy", "pwd"]
r = per_class(g, p)
assert r["pwd"] == {"precision": 0.8, "recall": 1.0, "support": 4}
assert r["export"] == {"precision": 1.0, "recall": 0.33, "support": 3}
assert r["privacy"] == {"precision": 0.33, "recall": 0.5, "support": 2}
assert per_class(["a"], ["b"]) == {"a": {"precision": 0.0, "recall": 0.0, "support": 1}}`, `def per_class(gold, pred):
    out = {}
    for label in set(gold):
        tp = sum(g == p == label for g, p in zip(gold, pred))
        predicted = pred.count(label)
        support = gold.count(label)
        out[label] = {"precision": round(tp / predicted, 2) if predicted else 0.0,
                      "recall": round(tp / support, 2), "support": support}
    return out`],
],
'batch-pipelines': [
  ['m', 'What distinguishes a batch job from chat?', ['Batch is real-time', 'Nobody waits per item; throughput, cost and correctness at scale matter, not per-item latency', 'Batch uses bigger models', 'Batch has no limits'], 1, 'Different priorities.'],
  ['m', 'How long does a sequential loop at ~1.2 s per call take for 2 million rows?', ['About 2 hours', 'About 28 days', 'About 1 day', 'About 1 year'], 1, '2M × 1.2 s ≈ 667 hours.'],
  ['m', 'What does HTTP 429 mean?', ['Server error', 'Too Many Requests: you exceeded a rate limit', 'Not found', 'Unauthorized'], 1, 'Back off and retry.'],
  ['m', 'Without checkpoints, what happens when a job crashes at row 1.3 million?', ['It resumes', 'It restarts at row 1 and pays twice for 1.3 million calls', 'It skips to the end', 'Nothing'], 1, 'Design for restart from the start.'],
  ['m', 'Which two limits do providers typically enforce?', ['CPU and RAM', 'Requests per minute and tokens per minute', 'Files and folders', 'Users and keys'], 1, 'Exceed either and you get 429s.'],
  ['m', 'How do you keep many requests in flight without exceeding limits?', ['Unlimited threads', 'Async calls capped by a semaphore plus a token budget', 'One call at a time', 'Bigger model'], 1, 'E.g. 50 in flight.'],
  ['m', 'Why add jitter to exponential backoff?', ['To slow everything', 'So thousands of workers don’t retry in lockstep', 'Providers require it', 'For logging'], 1, 'Random fractions spread retries.'],
  ['m', 'What should you do when a response includes `retry-after`?', ['Ignore it', 'Respect it; the provider knows better than your formula', 'Retry immediately', 'Abort the job'], 1, 'It tells you when to come back.'],
  ['m', 'What is an idempotent key for a record?', ['A random UUID per call', 'A key like `invoice_id + prompt_version`; if a result exists, skip the call', 'The timestamp', 'The model name'], 1, 'Running twice equals running once.'],
  ['m', 'Why split input into shards with status tracking?', ['For security', 'A crash costs minutes of work, not days', 'Providers require it', 'To raise limits'], 1, 'E.g. 2,000 files of 1,000 rows.'],
  ['m', 'What do provider batch APIs trade for a lower price?', ['Accuracy', 'Latency: results within a window of up to 24 hours', 'Context length', 'Security'], 1, 'Typically about 50% cheaper, with separate limits.'],
  ['m', 'What links batch results back to your records?', ['Order of lines', 'A `custom_id` on each request', 'Timestamps', 'File names'], 1, 'Results may come back in any order.'],
  ['m', 'How does prompt caching cut batch cost?', ['It skips calls', 'Long fixed instructions placed first are reused and billed at a fraction of the normal rate', 'It shortens outputs', 'It uses smaller models'], 1, 'Put the fixed part first.'],
  ['m', 'Why ask for short JSON outputs rather than explanations?', ['JSON is required', 'Output tokens are expensive; reasoning on every row can triple them', 'Explanations are wrong', 'For speed only'], 1, 'Ask for reasoning only on a debugging sample.'],
  ['m', 'Which model should a batch job use?', ['Always the largest', 'The smallest that passes the quality bar on a sample', 'A random one', 'The newest alias'], 1, 'Small models are often within a point or two for classification.'],
  ['m', 'An output fails schema validation twice. Best action?', ['Store it anyway', 'Write it to a dead-letter queue with the error', 'Stop the whole job', 'Delete it silently'], 1, 'Quarantine, don’t lose or crash.'],
  ['m', 'Which three numbers should a batch job end with?', ['Start, end, duration', 'Succeeded, failed-and-quarantined, not attempted', 'Tokens, cost, latency', 'Shards, files, rows'], 1, 'Never “it probably worked”.'],
  ['m', 'Why pilot on 2,000 records with known answers first?', ['It is required', 'Discovering a prompt bug after 2 million calls is expensive', 'To warm the cache', 'To get a discount'], 1, 'The pilot measured 97.8% field accuracy.'],
  ['m', 'Why pin a dated model snapshot instead of an alias?', ['It is cheaper', 'An alias may upgrade mid-job, giving two behaviours in one table', 'Aliases are slower', 'Snapshots are bigger'], 1, 'First and last million rows should use the same model.'],
  ['m', 'What are the risks of packing 20 records into one request?', ['None', 'One malformed answer spoils all 20, items influence each other, items get skipped or reordered', 'It costs more', 'It is slower'], 1, 'Number items, require ids back, validate counts.'],
  ['o', `rows = 2_000_000
sec = 1.2
print(round(rows * sec / 86400))`, ['28', '667', '2', '24'], 0, 'About 28 days sequentially.'],
  ['o', `rows = 2_000_000
sec = 1.2
in_flight = 50
print(round(rows * sec / in_flight / 3600, 1))`, ['13.3', '28.0', '666.7', '1.3'], 0, '50 calls in flight cut it to about 13 hours.'],
  ['o', `import random
random.seed(0)
waits = [min(60, 2 ** i) + random.random() for i in range(4)]
print([int(w) for w in waits])`, ['[1, 2, 4, 8]', '[0, 1, 2, 3]', '[2, 4, 8, 16]', '[1, 1, 1, 1]'], 0, 'Exponential backoff with a random fraction of jitter.'],
  ['o', `done = {"inv-1:v2", "inv-2:v2"}
todo = [f"inv-{i}:v2" for i in range(1, 5)]
print([k for k in todo if k not in done])`, ["['inv-3:v2', 'inv-4:v2']", "['inv-1:v2', 'inv-2:v2']", "['inv-1:v2', 'inv-2:v2', 'inv-3:v2', 'inv-4:v2']", '[]'], 0, 'A restart skips keys that already have results.'],
  ['o', `done = {"inv-1:v2"}
print("inv-1:v3" in done)`, ['False', 'True', 'None', 'inv-1'], 0, 'A new prompt version gets new keys, so rows are re-run.'],
  ['o', `rows = 2_000_000
shard = 1000
print(rows // shard)`, ['2000', '200', '20000', '1000'], 0, '2,000 shards of 1,000 rows.'],
  ['o', `price = 100.0
batch = price * 0.5
print(batch)`, ['50.0', '100.0', '50', '25.0'], 0, 'Batch APIs are typically about half price.'],
  ['o', `results = [{"custom_id": "b"}, {"custom_id": "a"}]
by_id = {r["custom_id"]: r for r in results}
print(sorted(by_id))`, ["['a', 'b']", "['b', 'a']", "{'a', 'b'}", '2'], 0, 'Match results by custom_id, not by order.'],
  ['o', `import re
out = {"supplier": "Acme", "date": "2025-13-01", "total": "120.50", "currency": "EUR"}
errors = []
if not re.fullmatch(r"\\d{4}-(0[1-9]|1[0-2])-\\d{2}", out["date"]):
    errors.append("date")
if out["currency"] not in {"EUR", "USD", "INR"}:
    errors.append("currency")
print(errors)`, ["['date']", '[]', "['currency']", "['date', 'currency']"], 0, 'Month 13 fails the schema check.'],
  ['o', `lines = [40.0, 60.5, 20.0]
total = 120.5
print(abs(sum(lines) - total) < 0.01)`, ['True', 'False', '120.5', 'None'], 0, 'A business-rule cross-check: line items add up.'],
  ['o', `succeeded, quarantined, total = 1_988_000, 12_000, 2_000_000
print(total - succeeded - quarantined, f"{quarantined / total:.1%}")`, ['0 0.6%', '12000 0.6%', '0 6.0%', '0 0.006'], 0, 'Every record is accounted for.'],
  ['o', `pack = ["r1", "r2", "r3"]
reply = {"r1": "pos", "r3": "neg"}
missing = [r for r in pack if r not in reply]
print(missing)`, ["['r2']", '[]', "['r1', 'r3']", "['r2', 'r3']"], 0, 'Validate the count; re-run mismatched packs one by one.'],
  ['t', 'Why does a simple loop over 2 million rows fail?', 'At ~1.2 s per call it takes about 28 days. Long before that it hits 429 rate limits and network errors, and without a record of finished rows a crash at row 1.3 million means restarting from row 1 and paying twice. Any job longer than a few minutes will be interrupted.'],
  ['t', 'How do you run many calls concurrently without breaking rate limits?', 'Use async requests capped by a semaphore (e.g. 50 in flight) plus a tokens-per-minute budget, staying just under both provider limits. On 429 or 5xx, retry with exponential backoff and jitter, and honour retry-after when present. This took the example from 28 days to about 14 hours.'],
  ['t', 'What makes a batch job restartable?', 'Idempotent keys such as record id + prompt version: check for an existing result before calling, write each result immediately after. Re-running skips finished work. Split the input into shards with tracked status so a crash costs minutes, not days, and nothing is paid twice.'],
  ['t', 'When should you use a provider batch API?', 'For jobs where “done by tomorrow” is fine: labelling, extraction, evaluation runs, embedding backfills. You upload a file of requests with custom_ids and get results within up to 24 hours, typically at about half price with separate larger limits, without writing concurrency code.'],
  ['t', 'How do you reduce tokens per record?', 'Put long fixed instructions first to benefit from prompt caching; strip boilerplate from each document; request short structured outputs (codes, JSON) rather than explanations; use the smallest model that passes the quality bar on a sample. Reasoning on every row can triple output tokens.'],
  ['t', 'How should a batch pipeline validate outputs and handle failures?', 'Parse every result against a schema (required fields, valid dates, ISO currencies, numbers, VAT patterns) and cross-check business rules such as line items summing to the total. On failure, retry once with the validation error in the prompt; if it still fails, write it to a dead-letter queue with the error. End with counts of succeeded, quarantined and not attempted.'],
  ['t', 'Why pilot before the full run, and what did the pilot show in the invoice case?', 'A pilot on a sample with known answers catches prompt bugs before you pay for millions of calls. In the case, 2,000 invoices measured 97.8% field accuracy; the full overnight run then quarantined 12,000 invoices (0.6%), mostly unreadable scans.'],
  ['t', 'How do you keep quality visible across a long batch run?', 'Record model and prompt version on every output so improved prompts can re-run only affected rows. Watch output distributions per shard (one shard with 40% negative vs 2% elsewhere needs a look). Pin a dated model snapshot so an alias can’t upgrade mid-job.'],
  ['t', 'Should you pack many records into one request?', 'Packing saves repeated instructions and cuts request count, but one malformed answer can spoil the whole pack, items can influence each other, and the model may skip or reorder items. If you pack, number items, require ids back, validate the count and re-run mismatches individually. With prompt caching the savings are often smaller than expected; measure accuracy with and without on the pilot.'],
  ['t', 'When is an LLM batch job the wrong tool?', 'When regexes, lookup tables or a small classical classifier handle most rows (e.g. fixed-layout invoices from top suppliers): use them and send only the hard remainder to the LLM. When users need answers in seconds, use the real-time API. With only a few thousand rows, a simple concurrent script is enough.'],
  ['c', 'Backoff schedule', 'Write `backoff(attempt, base, cap, jitter, retry_after=None)` returning the wait in seconds before retry number `attempt` (0-based): `min(cap, base * pow(2, attempt)) + jitter`, where `jitter` is a number you pass in (0 ≤ jitter < 1). If `retry_after` is given, return `max(retry_after, that value)`. Raise `ValueError` for a negative attempt.', `def backoff(attempt, base, cap, jitter, retry_after=None):
    return base`, `assert backoff(0, 1, 60, 0.0) == 1
assert backoff(3, 1, 60, 0.5) == 8.5
assert backoff(10, 1, 60, 0.25) == 60.25
assert backoff(1, 1, 60, 0.0, retry_after=30) == 30
assert backoff(5, 1, 60, 0.0, retry_after=3) == 32
try:
    backoff(-1, 1, 60, 0); raise AssertionError("no ValueError")
except ValueError:
    pass`, `def backoff(attempt, base, cap, jitter, retry_after=None):
    if attempt < 0:
        raise ValueError(attempt)
    wait = min(cap, base * 2 ** attempt) + jitter
    if retry_after is not None:
        return max(retry_after, wait)
    return wait`],
  ['c', 'Restartable batch run', 'Write `run_batch(records, process, store, prompt_version, fail_on=None)`. Each record has an `"id"`. The key is `f"{id}:{prompt_version}"`. Skip records whose key is already in `store` (a dict). Otherwise call `process(record)` and store the result immediately under the key. If a record’s id equals `fail_on`, raise `RuntimeError` before processing it (simulating a crash). Return the number of `process` calls made in this run.', `def run_batch(records, process, store, prompt_version, fail_on=None):
    for r in records:
        store[r["id"]] = process(r)
    return len(records)`, `calls = []
def proc(r):
    calls.append(r["id"])
    return r["id"].upper()
recs = [{"id": i} for i in ["a", "b", "c", "d"]]
store = {}
try:
    run_batch(recs, proc, store, "v1", fail_on="c"); raise AssertionError("no crash")
except RuntimeError:
    pass
assert store == {"a:v1": "A", "b:v1": "B"}
assert run_batch(recs, proc, store, "v1") == 2
assert calls == ["a", "b", "c", "d"]
assert run_batch(recs, proc, store, "v2") == 4`, `def run_batch(records, process, store, prompt_version, fail_on=None):
    calls = 0
    for r in records:
        key = f"{r['id']}:{prompt_version}"
        if key in store:
            continue
        if r["id"] == fail_on:
            raise RuntimeError("crash at " + str(r["id"]))
        store[key] = process(r)
        calls += 1
    return calls`],
  ['c', 'Validate and quarantine', 'Write `validate_batch(outputs, currencies)`. Each output is a dict with `"id"`, `"date"` (YYYY-MM-DD with month 01–12 and day 01–31), `"total"` (a number ≥ 0), `"currency"` (must be in `currencies`) and `"lines"` (list of numbers that must sum to total within 0.01). Return `{"ok": [ids], "dead": [(id, first_error)], "counts": (n_ok, n_dead)}` with errors checked in this order: `"date"`, `"total"`, `"currency"`, `"lines"`.', `def validate_batch(outputs, currencies):
    return {"ok": [o["id"] for o in outputs], "dead": [], "counts": (len(outputs), 0)}`, `C = {"EUR", "USD"}
O = [{"id": 1, "date": "2025-03-14", "total": 120.5, "currency": "EUR", "lines": [100, 20.5]},
     {"id": 2, "date": "2025-13-01", "total": 10, "currency": "EUR", "lines": [10]},
     {"id": 3, "date": "2025-01-01", "total": "ten", "currency": "EUR", "lines": []},
     {"id": 4, "date": "2025-01-01", "total": 5, "currency": "GBP", "lines": [5]},
     {"id": 5, "date": "2025-01-01", "total": 5, "currency": "USD", "lines": [2, 2]}]
r = validate_batch(O, C)
assert r["ok"] == [1]
assert r["dead"] == [(2, "date"), (3, "total"), (4, "currency"), (5, "lines")]
assert r["counts"] == (1, 4)`, `import re

def validate_batch(outputs, currencies):
    ok, dead = [], []
    for o in outputs:
        err = None
        if not re.fullmatch(r"\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])", str(o.get("date", ""))):
            err = "date"
        elif not isinstance(o.get("total"), (int, float)) or o["total"] < 0:
            err = "total"
        elif o.get("currency") not in currencies:
            err = "currency"
        elif abs(sum(o.get("lines", [])) - o["total"]) > 0.01:
            err = "lines"
        if err:
            dead.append((o["id"], err))
        else:
            ok.append(o["id"])
    return {"ok": ok, "dead": dead, "counts": (len(ok), len(dead))}`],
],
};
