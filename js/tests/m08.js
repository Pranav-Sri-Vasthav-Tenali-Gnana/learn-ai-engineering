// Test Yourself · Evaluation
export default {
'why-evals': [
  ['m', 'Why does "I tried a few questions, looks good" fail?', ['LLMs are deterministic', 'Outputs vary across inputs and runs, so a handful of manual checks says almost nothing', 'Manual checks are too strict', 'It only fails for code models'], 1, 'Small samples hide regressions.'],
  ['m', 'True accuracy fell from 90% to 85%. With 3 test questions, how likely is it that all 3 still pass?', ['About 15%', 'About 61%', 'About 90%', 'Exactly 85%'], 1, '0.85³ ≈ 0.61: more likely than not, you see nothing.'],
  ['m', 'Roughly what is the ±95% margin at 90% accuracy with 30 cases?', ['±1 point', '±11 points', '±40 points', '±4 points'], 1, '30 cases cannot see a 5-point drop.'],
  ['m', 'About how many cases bring the margin to roughly ±4 points?', ['30', '200', '20', '5,000'], 1, 'And around 500 for ±2.6.'],
  ['m', 'Why is every untested change a gamble?', ['Models refuse changes', 'A change improves some answers and quietly breaks others; without measurement you can’t tell net better from net worse', 'Prompts are encrypted', 'Changes always lower accuracy'], 1, 'Evals let you compare options objectively.'],
  ['m', 'Why measure retrieval and generation separately?', ['It is cheaper', 'To know which half to fix', 'It is required by RAGAS', 'Generation cannot be measured'], 1, 'A bad answer could come from either.'],
  ['m', 'Which criterion would a legal assistant weight most?', ['Latency', 'Faithfulness to sources', 'Emoji usage', 'Answer length'], 1, 'Different apps weight criteria differently.'],
  ['m', 'Which grader is exact, free and instant?', ['Human review', 'Code checks', 'LLM judges', 'User surveys'], 1, 'Valid JSON, citation IDs, numbers, latency.'],
  ['m', 'What are LLM judges for?', ['Checking JSON validity', 'Grading what code can’t, such as faithfulness, helpfulness and tone', 'Replacing humans entirely', 'Measuring latency'], 1, 'Code where possible, LLM judges where necessary.'],
  ['m', 'What role do humans play in an eval setup?', ['None', 'Ground truth and calibrating the judges', 'Running CI', 'Writing all test cases by hand forever'], 1, 'Slow and expensive, so used where they matter most.'],
  ['m', 'Which grader should you use for a criterion?', ['Always the most expensive', 'The cheapest grader that can actually judge it', 'Always humans', 'Always an LLM judge'], 1, 'Cost and reliability both matter.'],
  ['m', 'Evals are best described as…', ['Marketing metrics', 'Unit tests for behaviour', 'Load tests', 'Security scans'], 1, 'They turn opinions into data.'],
  ['m', 'Overall correctness rose 84% → 86%, but pricing fell 88% → 73%. What lesson?', ['Ship it, the average rose', 'Tag cases by category and report per-category scores; averages hide regressions', 'Remove pricing cases', 'Use fewer categories'], 1, 'The new splitter was cutting pricing tables in half.'],
  ['m', 'How should you start an eval suite?', ['Wait for 5,000 perfect cases', 'Write about 30 real questions today and grow from failures', 'Use only synthetic data', 'Buy a benchmark'], 1, 'Every bug report becomes a test case.'],
  ['m', 'Best source of new test cases?', ['Random text', 'Real failures and bug reports', 'Only synthetic data', 'Competitor websites'], 1, 'Failures show where the system is weak.'],
  ['m', 'What do online evals catch that offline evals can’t?', ['Regressions you predicted', 'Questions you never thought to test, seen in real traffic', 'Syntax errors', 'Nothing'], 1, 'Offline catches predicted regressions; online catches surprises.'],
  ['m', 'Which is an online eval signal?', ['A fixed golden set run in CI', 'Thumbs-up/down, escalations and retries on production answers', 'Unit tests on helper functions', 'Linting'], 1, 'Also sampled LLM judging and A/B tests.'],
  ['m', 'What closes the loop between online and offline evals?', ['Deleting old cases', 'Feeding online failures back into the offline suite', 'Running online evals in CI', 'Raising temperature'], 1, 'That loop keeps the suite relevant.'],
  ['m', 'A 0.97 faithfulness score while users are unhappy suggests…', ['A great product', 'A broken metric: people tuned to the score (Goodhart’s law)', 'Users are wrong', 'Too many test cases'], 1, 'Look at the outputs, not just the numbers.'],
  ['m', 'At the prototype stage, what eval effort is right?', ['A full CI harness with 5 judges', 'About 20 cases and reading outputs yourself', 'No evaluation at all', 'Hiring an annotation team'], 1, 'Match eval effort to the cost of being wrong.'],
  ['o', `p = 0.85
print(round(p ** 3, 2), round(p ** 30, 3))`, ['0.61 0.008', '0.85 0.85', '0.61 0.08', '0.39 0.992'], 0, 'With 3 cases a regression usually hides; with 30 it almost never does.'],
  ['o', `import math
p = 0.9
for n in (30, 200, 500):
    print(n, round(1.96 * math.sqrt(p * (1 - p) / n) * 100, 1))`, ['30 10.7\n200 4.2\n500 2.6', '30 1.1\n200 0.4\n500 0.3', '30 10.7\n200 4.2\n500 4.2', '30 5.4\n200 2.1\n500 1.3'], 0, 'The 95% margin of error in points at 90% accuracy.'],
  ['o', `runs = ["30 days", "30 days", "one month"]
print(len(set(runs)), runs.count("30 days"))`, ['2 2', '3 2', '1 3', '2 1'], 0, 'Same question, same model, different wording across runs.'],
  ['o', `v11 = {"policy": 0.86, "shipping": 0.80, "pricing": 0.88}
v12 = {"policy": 0.92, "shipping": 0.88, "pricing": 0.73}
print([c for c in v11 if v12[c] < v11[c]])`, ["['pricing']", "['policy', 'shipping']", '[]', "['pricing', 'shipping']"], 0, 'Per-category comparison reveals the hidden regression.'],
  ['o', `cases = {"policy": (80, 0.92), "shipping": (50, 0.88), "pricing": (40, 0.73), "refuse": (30, 0.83)}
n = sum(c for c, _ in cases.values())
print(n, round(sum(c * s for c, s in cases.values()) / n, 2))`, ['200 0.86', '200 0.84', '4 0.84', '200 0.85'], 0, 'The weighted overall of v12: 86%, hiding the pricing drop.'],
  ['o', `def check(ans, sources):
    out = []
    if not ans.get("citations"):
        out.append("no_citation")
    if any(c not in sources for c in ans.get("citations", [])):
        out.append("bad_id")
    if ans["latency_ms"] > 2000:
        out.append("slow")
    return out
print(check({"citations": [1, 7], "latency_ms": 900}, {1, 2, 3, 4}))`, ["['bad_id']", '[]', "['no_citation', 'bad_id']", "['bad_id', 'slow']"], 0, 'Code checks are exact and free: citation 7 does not exist.'],
  ['o', `graders = {"json": "code", "tone": "llm", "launch": "human"}
print(sorted(set(graders.values())))`, ["['code', 'human', 'llm']", "['code', 'llm', 'human']", "['json', 'launch', 'tone']", "{'code', 'llm', 'human'}"], 0, 'Three kinds of grader; sorted alphabetically.'],
  ['o', `suite = ["q1", "q2"]
bugs = ["refund for opened item", "price in euros"]
suite += [f"bug: {b}" for b in bugs]
print(len(suite), suite[-1])`, ['4 bug: price in euros', '2 q2', '4 price in euros', '3 bug: price in euros'], 0, 'Every bug report becomes a new test case.'],
  ['o', `scores = [0.84, 0.86]
delta = round(scores[1] - scores[0], 2)
print(delta, "ship" if delta > 0 else "hold")`, ['0.02 ship', '0.02 hold', '-0.02 hold', '2 ship'], 0, 'The overall delta alone says ship: exactly the trap from the case.'],
  ['o', `fb = [1, 1, 0, 1, None, 0, 1]
rated = [x for x in fb if x is not None]
print(len(rated), round(sum(rated) / len(rated), 2))`, ['6 0.67', '7 0.57', '6 0.57', '7 0.67'], 0, 'Online thumbs-up rate, ignoring unrated answers.'],
  ['o', `weights = {"legal": {"faithfulness": 0.6, "latency": 0.1}, "shop": {"faithfulness": 0.2, "latency": 0.5}}
print(max(weights["legal"], key=weights["legal"].get), max(weights["shop"], key=weights["shop"].get))`, ['faithfulness latency', 'latency faithfulness', 'faithfulness faithfulness', 'latency latency'], 0, 'Different apps weight criteria differently.'],
  ['o', `offline = {"q1", "q2", "q3"}
online_failures = {"q3", "q9"}
offline |= online_failures
print(sorted(offline))`, ["['q1', 'q2', 'q3', 'q9']", "['q1', 'q2', 'q3']", "['q3', 'q9']", "['q9']"], 0, 'Feed online failures back into the offline suite (set union avoids duplicates).'],
  ['t', 'Why can’t a few manual checks detect a regression, using numbers?', 'If accuracy falls from 90% to 85%, three cases all still pass with probability 0.85³, about 61%, so you usually see nothing. Even 30 cases have a margin of about ±11 points at 90% accuracy; around 200 cases give about ±4 and 500 about ±2.6. Small differences need many cases and LLM variance adds noise.'],
  ['t', 'How would you define what "good" means for a RAG app?', 'Write measurable criteria: retrieves the right document, every claim is supported by sources (faithfulness), the answer addresses the question (relevance), facts are correct, format and tone match, and latency and cost stay within budget. Weight them by use case and measure retrieval and generation separately to know which half to fix.'],
  ['t', 'Compare the three kinds of grader and when to use each.', 'Code checks are exact, free and instant, for format, IDs, numbers and latency. LLM judges handle what code cannot, such as faithfulness, helpfulness and tone, for a few dollars per thousand cases. Humans provide ground truth and calibrate judges, but take days. Use the cheapest grader that can actually judge each criterion.'],
  ['t', 'Explain the pricing case and what it teaches.', 'A new chunking version raised overall correctness from 84% to 86%, but per category pricing fell from 88% to 73% because the splitter cut pricing tables in half. Looking only at the average would have shipped the bug. Tag every case with a category and report scores per category, since averages hide regressions.'],
  ['t', 'How should a team start building an eval suite?', 'Do not wait for a perfect dataset. Write about 30 real questions today covering common questions, hard edge cases and must-never-fail cases. Turn every bug report into a new case. Over months the suite grows into the most valuable asset: a specification of how the product should behave.'],
  ['t', 'What is the difference between offline and online evals?', 'Offline evals run a fixed suite before a change ships and catch regressions you predicted. Online evals watch real traffic: sampled answers graded by an LLM judge, thumbs-up or down, escalations, retries and A/B tests. They catch questions nobody thought to test. Online failures should feed back into the offline suite.'],
  ['t', 'How does Goodhart’s law apply to LLM evals?', 'When a score becomes the goal, people tune to it until it stops measuring what matters. A faithfulness score of 0.97 with unhappy users means the metric is broken, not that the product is great. Counter it by reading real outputs regularly, pairing metrics, and checking scores against production signals.'],
  ['t', 'When is it a mistake to invest heavily in evals?', 'At the prototype stage, before you know what users ask, an elaborate harness is premature; about 20 cases and reading outputs yourself is enough. Effort should match the cost of being wrong. Heavy investment also invites tuning to the score, so keep looking at outputs rather than trusting the dashboard alone.'],
  ['t', 'Why are evals compared to unit tests for behaviour?', 'Like unit tests, they are a repeatable suite run on every change, with expected outcomes and automatic scoring. They turn opinions such as "it looks better" into numbers, let you compare two options objectively, and catch regressions before users do, which makes teams confident enough to iterate quickly.'],
  ['t', 'Why should you read real outputs even with a good dashboard?', 'Numbers can hide problems: an average conceals category drops, a judge can drift, and metrics can be gamed. Reading around 20 answers a week reveals failure patterns, tone problems and new question types the metrics do not capture, and it often suggests the next test cases to add.'],
  ['c', 'Chance a regression stays hidden', 'Write `p_all_pass(accuracy, n)` returning the probability that all `n` cases pass when each passes independently with probability `accuracy`, rounded to 3 decimals. Then write `cases_needed(accuracy, max_hidden)` returning the smallest `n ≥ 1` such that `p_all_pass(accuracy, n)` is at most `max_hidden` (use the unrounded value).', `def p_all_pass(accuracy, n):
    return round(accuracy * n, 3)

def cases_needed(accuracy, max_hidden):
    return 1`, `assert p_all_pass(0.85, 3) == 0.614, p_all_pass(0.85, 3)
assert p_all_pass(0.85, 1) == 0.85
assert p_all_pass(1.0, 50) == 1.0
assert cases_needed(0.85, 0.05) == 19, cases_needed(0.85, 0.05)
assert cases_needed(0.5, 0.5) == 1
assert cases_needed(0.9, 0.01) == 44`, `def p_all_pass(accuracy, n):
    return round(accuracy ** n, 3)

def cases_needed(accuracy, max_hidden):
    n = 1
    while accuracy ** n > max_hidden:
        n += 1
        if n > 100000:
            break
    return n`],
  ['c', 'Per-category regression report', 'Write `regressions(results_old, results_new, tol)` where each maps a case id to `(category, passed)`. Compute the pass rate per category for both versions and return a sorted list of categories whose rate dropped by more than `tol` (rates as fractions). Only consider categories present in both.', `def regressions(results_old, results_new, tol):
    old = sum(p for _, p in results_old.values()) / len(results_old)
    new = sum(p for _, p in results_new.values()) / len(results_new)
    return ["overall"] if old - new > tol else []`, `old = {1: ("pricing", True), 2: ("pricing", True), 3: ("policy", False), 4: ("policy", True), 5: ("shipping", True)}
new = {1: ("pricing", False), 2: ("pricing", True), 3: ("policy", True), 4: ("policy", True), 5: ("shipping", True), 6: ("new", False)}
assert regressions(old, new, 0.1) == ["pricing"], regressions(old, new, 0.1)
assert regressions(old, new, 0.6) == []
assert regressions(new, old, 0.1) == ["policy"]
assert regressions({}, {}, 0) == []`, `def regressions(results_old, results_new, tol):
    def rates(res):
        tot, ok = {}, {}
        for cat, passed in res.values():
            tot[cat] = tot.get(cat, 0) + 1
            ok[cat] = ok.get(cat, 0) + (1 if passed else 0)
        return {c: ok[c] / tot[c] for c in tot}
    a, b = rates(results_old), rates(results_new)
    return sorted(c for c in a if c in b and a[c] - b[c] > tol)`],
  ['c', 'Cheap code checks', 'Write `code_checks(answer, n_sources, max_ms)` where `answer` is a dict with `"text"`, `"citations"` (list of ints, 1-based source numbers) and `"latency_ms"`. Return a sorted list of failure names: `"no_citation"` if the list is empty, `"bad_citation"` if any number is outside 1..`n_sources`, `"slow"` if latency exceeds `max_ms`, `"empty"` if the stripped text is empty.', `def code_checks(answer, n_sources, max_ms):
    out = []
    if not answer["citations"]:
        out.append("no_citation")
    return out`, `assert code_checks({"text": "30 days [1]", "citations": [1], "latency_ms": 800}, 4, 2000) == []
assert code_checks({"text": "x", "citations": [1, 7], "latency_ms": 800}, 4, 2000) == ["bad_citation"]
assert code_checks({"text": " ", "citations": [], "latency_ms": 2500}, 4, 2000) == ["empty", "no_citation", "slow"], code_checks({"text": " ", "citations": [], "latency_ms": 2500}, 4, 2000)
assert code_checks({"text": "x", "citations": [0], "latency_ms": 2000}, 4, 2000) == ["bad_citation"]`, `def code_checks(answer, n_sources, max_ms):
    out = []
    cites = answer.get("citations", [])
    if not cites:
        out.append("no_citation")
    if any(not (1 <= c <= n_sources) for c in cites):
        out.append("bad_citation")
    if answer.get("latency_ms", 0) > max_ms:
        out.append("slow")
    if not answer.get("text", "").strip():
        out.append("empty")
    return sorted(out)`],
],
'retrieval-metrics': [
  ['m', 'What do retrieval metrics compare?', ['Two LLM answers', 'A ranked list against labelled relevant items', 'Latency against cost', 'Prompts against outputs'], 1, 'You need to know what should be found.'],
  ['m', '2 relevant chunks exist, top-5 contains 1. Recall@5?', ['0.2', '0.5', '1.0', '0.4'], 1, '1 of 2 relevant found.'],
  ['m', 'Primary retrieval metric for RAG?', ['Precision@k', 'Recall@k', 'BLEU', 'Perplexity'], 1, 'If it isn’t retrieved, it can’t be used.'],
  ['m', 'Both relevant chunks are in the top 5. Precision@5?', ['1.0', '0.4', '0.2', '0.5'], 1, '2 relevant ÷ 5 returned.'],
  ['m', 'What does low precision@k cost a RAG system?', ['Nothing', 'Wasted tokens and a distracted model', 'Lower recall', 'Index corruption'], 1, 'Noise chunks consume context and can mislead.'],
  ['m', 'High recall, low precision. Typical fix?', ['Use a smaller embedding model', 'Add a re-ranker and cut k', 'Raise temperature', 'Remove the index'], 1, 'Keep what was found, drop the noise.'],
  ['m', 'First relevant result at rank 4. Reciprocal rank?', ['4', '0.25', '0.4', '0.75'], 1, '1 ÷ 4.'],
  ['m', 'When does MRR suit best?', ['When every relevant item matters equally', 'When one good result is enough, e.g. FAQ lookup', 'For generation quality', 'For latency'], 1, 'It only looks at the first hit.'],
  ['m', 'What does nDCG add over recall?', ['Latency weighting', 'Credit for position and graded relevance, normalised by the ideal ordering', 'Token counts', 'Nothing'], 1, 'Range 0–1.'],
  ['m', 'When is nDCG the right metric?', ['For single-answer FAQ bots', 'When ranking quality across the whole list matters, e.g. search UIs', 'For checking JSON output', 'For refusal rates'], 1, 'It rewards good ordering everywhere in the list.'],
  ['m', 'Why look at the worst queries, not just the mean?', ['They are easier to fix', 'Zero-recall queries are your real to-do list and next test cases', 'The mean is always wrong', 'They lower cost'], 1, 'Averages hide failures.'],
  ['m', 'Recall@k: 0.88 at k=5, 0.94 at k=10, 0.96 at k=20. Sensible setup?', ['Send 20 chunks straight to the model', 'Retrieve 20 for a re-ranker, then send the re-ranked top 5', 'Retrieve 1', 'Retrieve 100 and send all'], 1, 'Where the curve flattens = candidate pool; where precision is still good = k to send.'],
  ['m', 'Why does precision@k usually fall as k grows?', ['The index degrades', 'Each extra slot is less likely to be relevant', 'Recall falls', 'Embeddings change'], 1, 'Recall climbs, precision drops.'],
  ['m', 'Recall dropped from 0.9 to 0.02 right after re-chunking. Most likely?', ['The embedding model broke', 'Gold labels still point at old chunk IDs', 'k is too small', 'The LLM changed'], 1, 'Labels tied to chunk IDs go stale.'],
  ['m', 'How should relevance labels be stored to survive re-chunking?', ['As chunk IDs', 'As (document id, character span)', 'As embedding vectors', 'As similarity scores'], 1, 'Map spans to new chunks after each re-chunk.'],
  ['m', 'Effect of incomplete labels on precision?', ['Precision looks better than it is', 'Precision looks worse than it is: unlabelled relevant chunks count as noise', 'No effect', 'Recall becomes 0'], 1, 'Missing labels penalise correct results.'],
  ['m', 'A cheap way to get many relevance labels?', ['Guess', 'Have an LLM label (query, chunk) pairs in bulk, then spot-check ~50 with a human', 'Use cosine scores as labels', 'Label only the top result'], 1, 'Also mine cited, well-rated chunks from logs.'],
  ['m', 'Perfect recall, wrong answer. What does that tell you?', ['Retrieval failed', 'The generator ignored or misread the chunk: measure generation separately', 'Labels are wrong', 'k is too big'], 1, 'Pair retrieval metrics with answer-level ones.'],
  ['m', 'For questions with no answer in the corpus, what should you measure?', ['Recall@k', 'Refusal metrics: did the system correctly say it doesn’t know?', 'MRR', 'nDCG'], 1, 'There is nothing to recall.'],
  ['m', 'Why do agentic systems need different retrieval metrics?', ['They don’t retrieve', 'They search several times, so you measure the whole trajectory, not one ranked list', 'They only use keywords', 'They cannot be evaluated'], 1, 'One ranked list doesn’t capture multi-step search.'],
  ['o', `ranked = ["c4", "c1", "c8", "c3", "c7"]
relevant = {"c1", "c7"}
hits = [c for c in ranked if c in relevant]
print(len(hits) / len(relevant), len(hits) / len(ranked))`, ['1.0 0.4', '0.4 1.0', '0.5 0.4', '1.0 0.2'], 0, 'Recall@5 and precision@5 from the lesson example.'],
  ['o', `ranked = ["c4", "c1", "c8", "c3", "c7"]
relevant = {"c1", "c7"}
rr = next((1 / i for i, c in enumerate(ranked, 1) if c in relevant), 0)
print(rr)`, ['0.5', '0.2', '1', '0.7'], 0, 'First hit at rank 2.'],
  ['o', `import math
rels = [0, 1, 0, 0, 1]
dcg = sum(r / math.log2(i + 1) for i, r in enumerate(rels, 1))
ideal = sum(r / math.log2(i + 1) for i, r in enumerate(sorted(rels, reverse=True), 1))
print(round(dcg / ideal, 2))`, ['0.62', '0.4', '1.0', '0.5'], 0, 'nDCG@5 for relevant items at ranks 2 and 5.'],
  ['o', `recalls = [1.0, 0.5, 0.0, 1.0]
rrs = [0.5, 1.0, 0.0, 1 / 3]
print(sum(recalls) / 4, round(sum(rrs) / 4, 2))`, ['0.625 0.46', '0.625 0.5', '0.5 0.46', '0.75 0.46'], 0, 'Mean recall@5 and MRR over the four-query case.'],
  ['o', `per_query = {"A": 1.0, "B": 0.5, "C": 0.0, "D": 1.0}
print([q for q, r in per_query.items() if r == 0])`, ["['C']", "['B', 'C']", '[]', "['A', 'D']"], 0, 'Keep the list of zero-recall queries: it is the to-do list.'],
  ['o', `curve = {1: 0.52, 3: 0.78, 5: 0.88, 10: 0.94, 20: 0.96}
ks = sorted(curve)
gains = {k2: round(curve[k2] - curve[k1], 2) for k1, k2 in zip(ks, ks[1:])}
print(gains)`, ['{3: 0.26, 5: 0.1, 10: 0.06, 20: 0.02}', '{1: 0.52, 3: 0.26, 5: 0.1, 10: 0.06}', '{3: 0.78, 5: 0.88, 10: 0.94, 20: 0.96}', '{3: 0.26, 5: 0.1, 10: 0.6, 20: 0.2}'], 0, 'Gains shrink as k grows: the curve flattens.'],
  ['o', `relevant = 1
for k in (1, 5, 20):
    print(k, round(relevant / k, 2))`, ['1 1.0\n5 0.2\n20 0.05', '1 1\n5 0.2\n20 0.05', '1 1.0\n5 0.2\n20 0.0', '1 1.0\n5 5.0\n20 20.0'], 0, 'With one relevant chunk found, precision falls as k grows.'],
  ['o', `gold = {"q1": "doc3#c12"}
new_chunks = ["doc3#c0", "doc3#c1", "doc3#c2"]
print(gold["q1"] in new_chunks)`, ['False', 'True', 'doc3#c12', 'KeyError'], 0, 'After re-chunking, old chunk-ID labels point at nothing: recall reads 0.'],
  ['o', `label = ("doc3", 1200, 1350)
chunks = {"c0": ("doc3", 0, 800), "c1": ("doc3", 800, 1600), "c2": ("doc3", 1600, 2400)}
print([c for c, (d, s, e) in chunks.items() if d == label[0] and s < label[2] and label[1] < e])`, ["['c1']", "['c0', 'c1']", "['c2']", '[]'], 0, 'Span labels map onto whichever new chunk overlaps them.'],
  ['o', `ranked = ["c2", "c5", "c9"]
labelled = {"c2"}
truly_relevant = {"c2", "c9"}
print(round(len(set(ranked) & labelled) / 3, 2), round(len(set(ranked) & truly_relevant) / 3, 2))`, ['0.33 0.67', '0.67 0.33', '0.33 0.33', '1.0 0.67'], 0, 'Incomplete labels make precision look worse than it is.'],
  ['o', `results = [["a", "b"], ["c", "d"], []]
gold = ["b", "x", "y"]
print(sum(g in r for g, r in zip(gold, results)) / len(gold))`, ['0.3333333333333333', '0.33', '1', '0.5'], 0, 'True division prints the full float; round when reporting.'],
  ['o', `ranked = ["x", "y", "z"]
relevant = set()
print(len(relevant) == 0 and "refusal case" or "measure recall")`, ['refusal case', 'measure recall', 'True', 'False'], 0, 'No relevant items in the corpus: measure refusals instead of recall.'],
  ['t', 'Define recall@k and precision@k with an example.', 'Recall@k is relevant items in the top k divided by all relevant items; precision@k is relevant items in the top k divided by k. If two chunks are relevant and the top 5 contains both, recall@5 is 1.0 and precision@5 is 0.4: everything was found, but three of five chunks are noise.'],
  ['t', 'Why is recall@k the headline retrieval metric for RAG?', 'The generator can only use what retrieval puts in the context. If the right chunk is not retrieved, no prompt or model can recover it, so missing items cap answer quality. Precision matters too, for tokens and distraction, but it can be fixed downstream with re-ranking and smaller k.'],
  ['t', 'Explain MRR and when you would use it.', 'Reciprocal rank is 1 divided by the rank of the first relevant result, or 0 if none; MRR averages it over all queries. It rewards putting a correct result at the very top and ignores the rest of the list, so it suits single-answer cases such as FAQ lookup where one good result is enough.'],
  ['t', 'What does nDCG measure that recall and MRR do not?', 'nDCG gives more credit for relevant items near the top using a logarithmic discount, supports graded relevance labels such as highly versus somewhat relevant, and normalises by the ideal ordering so scores range from 0 to 1. It measures ranking quality across the whole list, which suits search interfaces.'],
  ['t', 'How do you use a recall curve to choose k?', 'Measure recall at several k values on a few hundred labelled questions. Where the curve flattens, for example 0.94 at 10 and 0.96 at 20, is a good candidate pool size for a re-ranker since almost everything findable is in it. Where precision is still reasonable, such as the top 5 after re-ranking, is the number to send to the model.'],
  ['t', 'Why might recall suddenly drop to near zero after re-indexing?', 'Almost always a labelling bug: gold labels reference chunk IDs, and re-chunking changes every ID, so the old labels point at chunks that no longer exist. Store labels as document id plus character span and map those spans onto the new chunks after every re-chunk.'],
  ['t', 'How can you get relevance labels without months of manual work?', 'Mine logs for chunks that answers cited and users rated well. Have an LLM label query-chunk relevance in bulk and spot-check about 50 with a human. For new questions, have experts point to the right document and passage rather than chunk IDs. A few hundred labelled queries are enough to compare retrievers.'],
  ['t', 'How do incomplete labels distort retrieval metrics?', 'If a chunk that genuinely answers the question was never labelled, the metric counts it as noise. Precision looks worse than reality, and a retriever that finds good but unlabelled chunks can be wrongly judged worse than one that finds only the labelled chunk. Spot-check results and add missing labels.'],
  ['t', 'Why should you always pair retrieval metrics with answer-level metrics?', 'Perfect recall does not guarantee a right answer: the model can ignore or misread the chunk. Conversely a good answer can come despite noisy retrieval. Together, retrieval and generation metrics tell you which half failed, so you fix the retriever or the generator rather than guessing.'],
  ['t', 'Which situations are poorly served by standard retrieval metrics?', 'Questions with no answer in the corpus, where there is nothing to recall and refusal metrics are needed; agentic systems that search several times, which need trajectory-level metrics; and cases with incomplete or stale labels, where the numbers reflect labelling errors rather than retrieval quality.'],
  ['c', 'Retrieval metrics for one query', 'Write `metrics(ranked, relevant, k)` returning a dict with `"recall"`, `"precision"`, `"rr"` (reciprocal rank of the first relevant item anywhere in `ranked`, 0 if none) and `"ndcg"` (binary relevance, DCG = Σ rel/log2(rank+1) over the top k, divided by the ideal DCG for min(k, len(relevant)) relevant items), all rounded to 3 decimals. Recall uses `len(relevant)` as the denominator; return 0.0 for recall and ndcg if `relevant` is empty.', `def metrics(ranked, relevant, k):
    top = ranked[:k]
    hits = sum(1 for c in top if c in relevant)
    return {"recall": hits, "precision": hits, "rr": 0, "ndcg": 0}`, `m = metrics(["c4", "c1", "c8", "c3", "c7"], {"c1", "c7"}, 5)
assert m == {"recall": 1.0, "precision": 0.4, "rr": 0.5, "ndcg": 0.624}, m
m = metrics(["a", "b", "c"], {"c", "z"}, 2)
assert m == {"recall": 0.0, "precision": 0.0, "rr": 0.333, "ndcg": 0.0}, m
m = metrics(["a"], set(), 1)
assert m == {"recall": 0.0, "precision": 0.0, "rr": 0.0, "ndcg": 0.0}, m
assert metrics(["x", "y"], {"x"}, 2)["ndcg"] == 1.0`, `import math
def metrics(ranked, relevant, k):
    top = ranked[:k]
    hits = sum(1 for c in top if c in relevant)
    rr = 0.0
    for i, c in enumerate(ranked, 1):
        if c in relevant:
            rr = 1 / i
            break
    if not relevant:
        return {"recall": 0.0, "precision": round(hits / k, 3), "rr": 0.0, "ndcg": 0.0}
    dcg = sum(1 / math.log2(i + 1) for i, c in enumerate(top, 1) if c in relevant)
    ideal = sum(1 / math.log2(i + 1) for i in range(1, min(k, len(relevant)) + 1))
    return {"recall": round(hits / len(relevant), 3), "precision": round(hits / k, 3), "rr": round(rr, 3), "ndcg": round(dcg / ideal, 3)}`],
  ['c', 'Recall curve and pool size', 'Write `recall_curve(results, gold, ks)` returning a dict `{k: mean recall@k}` (rounded to 3 decimals) where `results` maps query → ranked list and `gold` maps query → set of relevant ids. Then write `pool_size(curve, min_gain)`: walking the ks in ascending order, return the first k after which the next step gains less than `min_gain`; if every step gains enough, return the largest k.', `def recall_curve(results, gold, ks):
    return {k: 1.0 for k in ks}

def pool_size(curve, min_gain):
    return max(curve)`, `res = {"a": ["x", "r1", "y", "z", "r2"], "b": ["r3", "p", "q", "s", "t"]}
gold = {"a": {"r1", "r2"}, "b": {"r3"}}
assert recall_curve(res, gold, [1, 2, 5]) == {1: 0.5, 2: 0.75, 5: 1.0}, recall_curve(res, gold, [1, 2, 5])
curve = {1: 0.52, 3: 0.78, 5: 0.88, 10: 0.94, 20: 0.96}
assert pool_size(curve, 0.05) == 10, pool_size(curve, 0.05)
assert pool_size(curve, 0.2) == 3
assert pool_size(curve, 0.01) == 20`, `def recall_curve(results, gold, ks):
    out = {}
    for k in ks:
        tot = 0.0
        for q, ranked in results.items():
            g = gold[q]
            tot += len(set(ranked[:k]) & g) / len(g)
        out[k] = round(tot / len(results), 3)
    return out

def pool_size(curve, min_gain):
    ks = sorted(curve)
    for a, b in zip(ks, ks[1:]):
        if curve[b] - curve[a] < min_gain:
            return a
    return ks[-1]`],
  ['c', 'Span labels that survive re-chunking', 'Write `relabel(spans, chunks)` where `spans` maps a query to a list of `(doc_id, start, end)` gold spans and `chunks` maps chunk id to `(doc_id, start, end)` (end exclusive). Return a dict mapping each query to the sorted list of chunk ids that overlap any of its spans (same doc and the ranges intersect).', `def relabel(spans, chunks):
    return {q: [] for q in spans}`, `chunks = {"c0": ("d1", 0, 800), "c1": ("d1", 800, 1600), "c2": ("d1", 1600, 2400), "k0": ("d2", 0, 500)}
spans = {"q1": [("d1", 1200, 1350)], "q2": [("d1", 700, 900)], "q3": [("d2", 100, 200), ("d1", 2300, 2400)], "q4": [("d3", 0, 10)]}
assert relabel(spans, chunks) == {"q1": ["c1"], "q2": ["c0", "c1"], "q3": ["c2", "k0"], "q4": []}, relabel(spans, chunks)
assert relabel({"q": [("d1", 800, 800)]}, chunks) == {"q": []}`, `def relabel(spans, chunks):
    out = {}
    for q, sp in spans.items():
        ids = set()
        for doc, s, e in sp:
            for cid, (d, cs, ce) in chunks.items():
                if d == doc and s < ce and cs < e:
                    ids.add(cid)
        out[q] = sorted(ids)
    return out`],
],
'generation-metrics': [
  ['m', 'Retrieval metrics were perfect, but the answer contradicts the context. What do you need?', ['More recall', 'Metrics on the generated answer itself', 'A bigger index', 'A lower k'], 1, 'Generation metrics ask: is the answer supported, relevant and correct?'],
  ['m', 'How is faithfulness computed?', ['Answer length ÷ context length', 'Supported claims ÷ total claims in the answer', 'Cosine similarity of answer and question', 'Number of citations'], 1, 'The hallucination metric for RAG.'],
  ['m', 'Answer adds a fact not in the context. Which metric drops?', ['Recall@k', 'Faithfulness', 'MRR', 'Context recall'], 1, 'Unsupported claims lower faithfulness.'],
  ['m', 'Low faithfulness with good retrieval. What do you fix?', ['The retriever', 'The prompt or the model', 'The labels', 'The chunk size'], 1, 'The context was right; the generator drifted.'],
  ['m', 'What is an entailment check in faithfulness scoring?', ['Checking the answer’s grammar', 'Asking whether the context implies a given claim', 'Comparing embeddings', 'Counting tokens'], 1, 'Each atomic claim is checked against the context.'],
  ['m', 'Why keep per-claim verdicts, not just the ratio?', ['They are cheaper', 'They show exactly which sentence to fix', 'Judges require it', 'The ratio is always wrong'], 1, 'Failures become debuggable.'],
  ['m', 'Faithful but evasive answer fails which metric?', ['Answer relevance', 'Context recall', 'Faithfulness', 'Precision@k'], 0, 'It doesn’t address the question.'],
  ['m', 'How is answer relevance usually measured?', ['By a regex', 'By an LLM judge, sometimes by embedding similarity between question and answer', 'By counting citations', 'By recall@5'], 1, 'How directly the answer addresses what was asked.'],
  ['m', 'What does context precision measure?', ['Whether every claim is supported', 'How much of the retrieved context was actually useful', 'Whether the answer is fluent', 'Index speed'], 1, 'Connects generation back to retrieval quality.'],
  ['m', 'What does context recall measure?', ['Whether the context contains everything needed for the reference answer', 'How many chunks were retrieved', 'Whether the answer cites sources', 'Answer length'], 0, 'It needs a reference answer, not chunk labels.'],
  ['m', 'Which frameworks implement these metrics with LLM judges?', ['NumPy and pandas', 'RAGAS, DeepEval and openevals', 'Docker and Kubernetes', 'pytest only'], 1, 'All rely on judges under the hood.'],
  ['m', 'Correctness against a reference answer compares…', ['Exact words', 'Meaning: does the answer state the same facts?', 'Length', 'Citation count'], 1, 'Most direct measure of "is it right?", but needs references.'],
  ['m', 'Retrieval returned the 2024 policy; the answer faithfully repeats it. What is true?', ['Faithfulness is low', 'Faithfulness is high but the answer can still be wrong', 'Correctness is high', 'Context recall is perfect'], 1, 'Faithful to the wrong context.'],
  ['m', 'Why pin the judge model and prompt version?', ['To save tokens', 'Scores from different judges or versions are not comparable', 'Judges cannot be updated', 'It improves recall'], 1, 'The same answer can score 0.8 one day and 0.7 the next.'],
  ['m', 'Low context recall points to which component?', ['Generation', 'Retrieval', 'Source data', 'The UI'], 1, 'Fix chunking, add hybrid search or query rewriting.'],
  ['m', 'Faithfulness is high but correctness is low. Where is the fault most likely?', ['The generator', 'The source documents (stale or wrong)', 'The re-ranker', 'The judge'], 1, 'The model faithfully repeated sources that are wrong.'],
  ['m', 'Low context precision suggests which first fix?', ['Rewrite the prompt', 'Add a re-ranker or use a smaller k', 'Change the judge', 'Remove citations'], 1, 'Too much noise in the retrieved context.'],
  ['m', 'Which check needs no judge?', ['Tone', 'Every citation ID exists in the provided sources', 'Helpfulness', 'Answer relevance'], 1, 'Free, instant and never noisy.'],
  ['m', 'A citation points at [7] when only 4 sources were given. This is…', ['A minor formatting issue', 'A guaranteed hallucination, catchable with one line of code', 'A retrieval failure', 'Fine if the answer sounds right'], 1, 'Run such checks on every answer.'],
  ['m', 'A bot refuses whenever unsure and scores perfect faithfulness. Lesson?', ['It is the ideal bot', 'Pair a "don’t say wrong things" metric with a "do answer" metric', 'Lower the faithfulness threshold', 'Remove refusals'], 1, 'Chasing 1.0 on one metric frustrates users.'],
  ['o', `verdicts = {"store credit": True, "30 days": True, "receipt": True, "free return shipping": False}
print(sum(verdicts.values()), round(sum(verdicts.values()) / len(verdicts), 2))`, ['3 0.75', '4 1.0', '3 0.33', '1 0.25'], 0, 'Faithfulness = supported ÷ total claims.'],
  ['o', `verdicts = {"store credit": True, "30 days": True, "receipt": True, "free return shipping": False}
print([c for c, ok in verdicts.items() if not ok])`, ["['free return shipping']", "['store credit', '30 days', 'receipt']", '[]', "[False]"], 0, 'Per-claim verdicts point at the sentence to fix.'],
  ['o', `context = "Returns within 30 days. Opened electronics get store credit."
claims = ["30 days", "store credit", "60 days"]
print([c in context for c in claims])`, ['[True, True, False]', '[True, True, True]', '[False, False, False]', '[True, False, False]'], 0, 'A naive substring check: fine for numbers, too crude for paraphrases.'],
  ['o', `import re
answer = "Return within 30 days, or 45 for members."
sources = "Returns are accepted within 30 days."
nums = re.findall(r"\\d+", answer)
print([n for n in nums if n not in sources])`, ["['45']", "['30', '45']", '[]', "['30']"], 0, 'Numbers in the answer that appear nowhere in the sources are suspect.'],
  ['o', `import re
answer = "Store credit only [2]. Within 30 days [1][7]."
ids = [int(x) for x in re.findall(r"\\[(\\d+)\\]", answer)]
print(ids, [i for i in ids if not 1 <= i <= 4])`, ['[2, 1, 7] [7]', '[1, 2, 7] [7]', '[2, 1, 7] []', "['2', '1', '7'] ['7']"], 0, 'Citation IDs outside the provided sources are a guaranteed hallucination.'],
  ['o', `def diagnose(ctx_recall, faith, correct):
    if ctx_recall < 0.7:
        return "retrieval"
    if faith < 0.7:
        return "generation"
    if correct < 0.7:
        return "source data"
    return "ok"
print(diagnose(0.9, 0.95, 0.4), diagnose(0.4, 0.9, 0.4), diagnose(0.9, 0.5, 0.5))`, ['source data retrieval generation', 'generation retrieval generation', 'source data source data generation', 'ok retrieval generation'], 0, 'Read the metrics together to locate the broken component.'],
  ['o', `retrieved = ["c1", "c2", "c3", "c4"]
used = {"c2", "c4"}
print(len(used) / len(retrieved))`, ['0.5', '2', '0.25', '1.0'], 0, 'Context precision: half the context was useful.'],
  ['o', `needed = {"30 days", "store credit", "receipt"}
in_context = {"30 days", "store credit"}
print(round(len(needed & in_context) / len(needed), 2))`, ['0.67', '0.33', '1.0', '0.5'], 0, 'Context recall: the receipt requirement is missing from the context.'],
  ['o', `import json
out = '{"answer": "30 days", "citations": [1]'
try:
    json.loads(out)
    print("ok")
except json.JSONDecodeError as e:
    print("invalid json")`, ['invalid json', 'ok', "{'answer': '30 days', 'citations': [1]}", 'JSONDecodeError'], 0, 'Parse checks are deterministic and free.'],
  ['o', `banned = ["as an ai", "i cannot"]
ans = "As an AI, I think 30 days."
print(any(b in ans.lower() for b in banned))`, ['True', 'False', 'as an ai', 'None'], 0, 'Banned-phrase checks need no judge.'],
  ['o', `answers = ["I don't know."] * 8 + ["30 days [1]", "store credit [2]"]
faith = 1.0
answer_rate = sum("don't know" not in a for a in answers) / len(answers)
print(faith, answer_rate)`, ['1.0 0.2', '1.0 0.8', '0.2 1.0', '1.0 2'], 0, 'Perfect faithfulness, but it answers only 20% of the time.'],
  ['o', `judge_v1 = [0.8, 0.7, 0.9]
judge_v2 = [0.7, 0.6, 0.8]
print(round(sum(judge_v1) / 3 - sum(judge_v2) / 3, 2))`, ['0.1', '0.0', '-0.1', '0.3'], 0, 'Same answers, different judge: the 0.1 gap is the judge, not the system.'],
  ['t', 'Explain how faithfulness is measured, step by step.', 'A judge splits the answer into atomic claims, then checks each claim against the retrieved context with an entailment test: does the context imply this claim? Faithfulness is supported claims divided by total claims. Keeping per-claim verdicts shows exactly which sentence was unsupported, for example an invented "free return shipping".'],
  ['t', 'What is the difference between faithfulness and answer relevance?', 'Faithfulness asks whether every claim in the answer is supported by the context. Answer relevance asks whether the answer actually addresses the question. A cautious answer like "our policies are designed to be fair" can be fully faithful yet irrelevant, so both are needed.'],
  ['t', 'Define context precision and context recall.', 'Context precision is how much of the retrieved context was useful for answering, which reflects ranking noise. Context recall is whether the context contains everything needed to produce the reference answer, which reflects retrieval coverage. Both connect answer quality back to retrieval without needing chunk-level labels.'],
  ['t', 'How can a high faithfulness score still mislead?', 'An answer can be perfectly faithful to the wrong context, for example a stale 2024 policy, and still be wrong, so correctness and context recall are needed too. LLM judge scores are noisy and drift when the judge model or prompt changes, so scores from different judges or framework versions are not comparable.'],
  ['t', 'Your RAG bot gives wrong answers. How do you use metrics to find the fault?', 'Read them together. Low context recall means retrieval missed: fix chunking, hybrid search or query rewriting. Good context with low faithfulness means the generator drifted: fix the grounding prompt, citations or model. High faithfulness with low correctness means the sources are stale or wrong: fix ingestion. Low relevance points at the prompt; low context precision at ranking.'],
  ['t', 'Which cheap deterministic checks would you run on every answer?', 'That at least one citation exists and every citation ID refers to a provided source, that numbers in the answer appear in the sources, that output parses as JSON when required, that length and latency are within budget, and that banned phrases are absent. They are free, instant and never noisy.'],
  ['t', 'When does faithfulness not apply as a metric?', 'Faithfulness needs a context to check against. For a plain chatbot or creative writing there is none, so it measures nothing. For open-ended outputs such as email drafts or summary style, rubric-based or pairwise judging fits better than claim-by-claim checks.'],
  ['t', 'Why is chasing 1.0 on every metric a mistake?', 'Metrics can be satisfied in degenerate ways. A bot that refuses whenever it is unsure scores perfect faithfulness but frustrates users by not answering. Always pair a "don’t say wrong things" metric such as faithfulness with a "do answer" metric such as relevance or answer rate.'],
  ['t', 'What does correctness against a reference answer require, and what does it give you?', 'It requires a written reference answer or the facts the answer must contain for each test case. A judge then compares meaning rather than exact words. It is the most direct measure of whether an answer is right, and it catches cases where the answer is faithful to wrong or stale sources.'],
  ['t', 'Why must LLM-judged metrics be treated with care?', 'They are noisy: the same answer can get different scores across runs, and changing the judge model or prompt shifts scores. So use enough examples to average out noise, pin the judge model and prompt version, only compare scores produced by the same judge, and validate the judge against human labels.'],
  ['c', 'Faithfulness from claim verdicts', 'Write `faithfulness(claims, context, judge)` where `claims` is a list of strings and `judge(claim, context)` returns `True` if supported. Return `(score, unsupported)`: score is supported ÷ total rounded to 2 decimals (1.0 if there are no claims), and `unsupported` is the list of failing claims in order.', `def faithfulness(claims, context, judge):
    return 1.0, []`, `ctx = "Returns within 30 days with a receipt. Opened electronics get store credit."
judge = lambda c, x: c.lower() in x.lower()
assert faithfulness(["30 days", "store credit", "receipt", "free return shipping"], ctx, judge) == (0.75, ["free return shipping"])
assert faithfulness(["60 days", "cash"], ctx, judge) == (0.0, ["60 days", "cash"]), faithfulness(["60 days", "cash"], ctx, judge)
assert faithfulness([], ctx, judge) == (1.0, [])
assert faithfulness(["Store Credit"], ctx, judge) == (1.0, [])`, `def faithfulness(claims, context, judge):
    if not claims:
        return 1.0, []
    bad = [c for c in claims if not judge(c, context)]
    return round((len(claims) - len(bad)) / len(claims), 2), bad`],
  ['c', 'Deterministic answer checks', 'Write `check_answer(answer, sources)` where `sources` is a list of source texts (cited as [1], [2], … in order). Return a sorted list of problems: `"no_citation"` if the answer contains no `[n]` marker, `"bad_citation"` if any cited n is outside 1..len(sources), and `"unsupported_number"` if any integer in the answer (outside citation brackets) appears in none of the sources.', `def check_answer(answer, sources):
    return [] if "[" in answer else ["no_citation"]`, `src = ["Returns are accepted within 30 days.", "Opened electronics get store credit."]
assert check_answer("Within 30 days [1].", src) == []
assert check_answer("Within 45 days [1][3].", src) == ["bad_citation", "unsupported_number"], check_answer("Within 45 days [1][3].", src)
assert check_answer("Within 30 days.", src) == ["no_citation"]
assert check_answer("Store credit [2].", src) == []`, `import re
def check_answer(answer, sources):
    probs = set()
    cites = [int(x) for x in re.findall(r"\\[(\\d+)\\]", answer)]
    if not cites:
        probs.add("no_citation")
    if any(not 1 <= c <= len(sources) for c in cites):
        probs.add("bad_citation")
    body = re.sub(r"\\[\\d+\\]", "", answer)
    for n in re.findall(r"\\d+", body):
        if not any(re.search(r"\\b" + n + r"\\b", s) for s in sources):
            probs.add("unsupported_number")
    return sorted(probs)`],
  ['c', 'Locate the failing component', 'Write `diagnose(m, thr=0.7)` where `m` is a dict with `"context_recall"`, `"faithfulness"`, `"correctness"`, `"answer_relevance"` and `"context_precision"`. Return the list of `(component, fix)` tuples for every metric below `thr`, in this fixed order: context_recall → `("retrieval", "chunking/hybrid/rewrite")`, faithfulness → `("generation", "grounding prompt")`, correctness (only if faithfulness ≥ thr) → `("source data", "fix ingestion")`, answer_relevance → `("prompt", "answer first")`, context_precision → `("ranking", "re-ranker")`.', `def diagnose(m, thr=0.7):
    return [("retrieval", "chunking/hybrid/rewrite")] if m["context_recall"] < thr else []`, `ok = {"context_recall": 0.9, "faithfulness": 0.9, "correctness": 0.9, "answer_relevance": 0.9, "context_precision": 0.9}
assert diagnose(ok) == []
assert diagnose(dict(ok, correctness=0.4)) == [("source data", "fix ingestion")], diagnose(dict(ok, correctness=0.4))
assert diagnose(dict(ok, faithfulness=0.5, correctness=0.4)) == [("generation", "grounding prompt")]
assert diagnose(dict(ok, context_recall=0.3, context_precision=0.2)) == [("retrieval", "chunking/hybrid/rewrite"), ("ranking", "re-ranker")]
assert diagnose(dict(ok, answer_relevance=0.75), thr=0.8) == [("prompt", "answer first")]`, `def diagnose(m, thr=0.7):
    out = []
    if m["context_recall"] < thr:
        out.append(("retrieval", "chunking/hybrid/rewrite"))
    if m["faithfulness"] < thr:
        out.append(("generation", "grounding prompt"))
    elif m["correctness"] < thr:
        out.append(("source data", "fix ingestion"))
    if m["answer_relevance"] < thr:
        out.append(("prompt", "answer first"))
    if m["context_precision"] < thr:
        out.append(("ranking", "re-ranker"))
    return out`],
],
'llm-as-judge': [
  ['m', 'What is LLM-as-judge?', ['A model that writes prompts', 'A model applying your rubric to grade outputs', 'A human reviewer', 'A code linter'], 1, 'Only as good as the rubric and its validation.'],
  ['m', 'Why does "rate 1–10" give noisy results?', ['Models can’t count', 'The scale is vague: scores cluster around 7–8 and vary between runs', 'It is too strict', 'Ten options are too few'], 1, 'Vague scales produce confident numbers with no signal.'],
  ['m', 'Most reliable judge format?', ['1–10 overall score', 'Binary per criterion, with reasoning first', 'Emoji ratings', 'A single overall verdict with no explanation'], 1, 'Specific, binary criteria are consistent.'],
  ['m', 'Why ask for reasoning before the verdict?', ['It is shorter', 'The judge reasons through the criterion before committing, which improves consistency', 'It hides the verdict', 'APIs require it'], 1, 'Reason, then verdict, as JSON.'],
  ['m', 'What is verbosity bias?', ['Judges prefer short answers', 'Longer answers score higher even when they add nothing', 'Judges write long explanations', 'Judges ignore long answers'], 1, 'Counter with criteria that penalise padding.'],
  ['m', 'What is position bias?', ['The judge prefers answers with citations', 'In A-vs-B comparisons, the first (or second) option wins more often regardless of content', 'The judge reads only the first line', 'Answers at the top of the page score better'], 1, 'Counter by running both orders.'],
  ['m', 'How to counter position bias in pairwise judging?', ['Use temperature 1', 'Run both orders and require agreement', 'Always show A first', 'Use a 1–10 scale'], 1, 'Swap and compare.'],
  ['m', 'What is self-preference bias?', ['Judges prefer their own previous verdicts', 'A judge tends to favour outputs written in its own model family’s style', 'Users prefer their own questions', 'Judges refuse to grade'], 1, 'Counter with a judge from a different model family.'],
  ['m', 'How do you counter tone/format bias?', ['Use more emojis', 'Judge facts against the context, not style', 'Prefer confident answers', 'Remove formatting from the rubric only'], 1, 'Confident and well formatted is not the same as correct.'],
  ['m', 'Why one judge per criterion?', ['It is cheaper', 'A single focused question is more consistent than scoring everything at once', 'APIs limit prompt length', 'Judges can only answer yes'], 1, 'One judge per criterion beats one judge scoring everything.'],
  ['m', 'Which examples should you add to the judge prompt?', ['Only easy passes', 'Borderline cases, especially where judge and humans disagreed', 'Random examples', 'None'], 1, 'That is where the rubric was unclear.'],
  ['m', 'Which settings make a judge more repeatable?', ['Temperature 1 and the latest model alias', 'Temperature 0, a pinned model version and structured JSON output', 'A longer rubric only', 'Streaming output'], 1, 'Results parse reliably and drift less.'],
  ['m', 'How do you validate a judge?', ['Trust it', 'Have humans label ~100 examples and measure the judge’s agreement (accuracy, Cohen’s kappa)', 'Run it twice', 'Ask it if it is accurate'], 1, 'An unvalidated judge is an opinion generator.'],
  ['m', 'Judge and humans agree 89%, but both say PASS most of the time. Which number tells you more?', ['Raw accuracy', 'Cohen’s kappa, which corrects for chance agreement', 'The judge’s average score', 'The number of cases'], 1, 'When one label dominates, raw agreement is inflated.'],
  ['m', 'Which judge errors are the dangerous ones?', ['False alarms (judge FAIL, human PASS)', 'Missed failures (judge PASS, human FAIL)', 'Both are equally harmless', 'Ties'], 1, 'Missing real failures lets bugs ship.'],
  ['m', 'In pairwise judging, when do you count a win?', ['Whenever the judge picks the new version once', 'Only if the judge prefers the same answer in both orders; otherwise a tie', 'Never; always a tie', 'When the answer is longer'], 1, 'Agreement across orders cancels position bias.'],
  ['m', 'How many judge calls does 300 cases × 3 criteria need per run?', ['300', '900', '3', '90'], 1, 'At ~1,500 tokens each, about 1.4M tokens per run.'],
  ['m', 'Why not judge with the same model and prompt you are testing?', ['It is too slow', 'Self-preference inflates scores', 'It is not allowed by APIs', 'It lowers recall'], 1, 'Use a different family where possible.'],
  ['m', 'When should you not use an LLM judge?', ['For tone', 'When code can check it, such as valid JSON or a citation ID that exists', 'For faithfulness', 'For helpfulness'], 1, 'Code is exact and free.'],
  ['m', 'You can’t get decent agreement with humans after several rubric iterations. What does it suggest?', ['Use a 1–10 scale', 'The criterion is probably too vague to automate', 'Fire the humans', 'Increase temperature'], 1, 'Then keep humans in the loop or sharpen the criterion.'],
  ['o', `tp, fn_judge_pass, fp_judge_fail, tn = 58, 4, 7, 31
n = tp + fn_judge_pass + fp_judge_fail + tn
print(n, (tp + tn) / n)`, ['100 0.89', '100 0.58', '89 1.0', '100 0.11'], 0, 'Raw agreement: 89 of 100.'],
  ['o', `jp, jf = 58 + 4, 7 + 31
hp, hf = 58 + 7, 4 + 31
pe = (jp / 100) * (hp / 100) + (jf / 100) * (hf / 100)
print(round(pe, 2))`, ['0.54', '0.89', '0.4', '0.62'], 0, 'Agreement expected by chance, given how often each says PASS.'],
  ['o', `po, pe = 0.89, 0.536
print(round((po - pe) / (1 - pe), 2))`, ['0.76', '0.89', '0.35', '0.54'], 0, 'Cohen’s kappa corrects raw agreement for chance.'],
  ['o', `def pairwise(judge, a, b):
    first = judge(a, b)
    second = judge(b, a)
    if first == "A" and second == "B":
        return "a"
    if first == "B" and second == "A":
        return "b"
    return "tie"
always_first = lambda x, y: "A"
print(pairwise(always_first, "short", "long"))`, ['tie', 'a', 'b', 'A'], 0, 'A judge with pure position bias produces only ties when both orders are run.'],
  ['o', `def pairwise(judge, a, b):
    first = judge(a, b)
    second = judge(b, a)
    if first == "A" and second == "B":
        return "a"
    if first == "B" and second == "A":
        return "b"
    return "tie"
prefers_longer = lambda x, y: "A" if len(x) >= len(y) else "B"
print(pairwise(prefers_longer, "30 days, store credit [1]", "30 days"))`, ['a', 'b', 'tie', 'A'], 0, 'A consistent preference survives the swap, but this one is verbosity bias: check what it rewards.'],
  ['o', `import json
raw = '{"reason": "60 days not in context", "verdict": "FAIL"}'
r = json.loads(raw)
print(r["verdict"], r["verdict"] in {"PASS", "FAIL"})`, ['FAIL True', 'PASS True', 'FAIL False', '60 days not in context True'], 0, 'Structured output parses reliably and can be validated.'],
  ['o', `cases, criteria, tokens = 300, 3, 1500
calls = cases * criteria
print(calls, calls * tokens / 1e6)`, ['900 1.35', '900 1.4', '300 0.45', '900 1350'], 0, 'About 1.4M tokens per full judge run.'],
  ['o', `scores = [7, 8, 7, 8, 7, 7, 8, 8]
print(min(scores), max(scores), sum(scores) / len(scores))`, ['7 8 7.5', '1 10 5.5', '7 8 7', '7 8 7.0'], 0, '1–10 scores cluster around 7–8: little signal.'],
  ['o', `wins = ["new", "tie", "new", "old", "new", "tie"]
decided = [w for w in wins if w != "tie"]
print(len(decided), round(decided.count("new") / len(decided), 2))`, ['4 0.75', '6 0.5', '4 0.5', '6 0.75'], 0, 'Win rate of the new version over decided comparisons.'],
  ['o', `pairs = [("PASS", "PASS"), ("PASS", "FAIL"), ("FAIL", "FAIL"), ("FAIL", "PASS"), ("PASS", "FAIL")]
missed = sum(j == "PASS" and h == "FAIL" for j, h in pairs)
false_alarm = sum(j == "FAIL" and h == "PASS" for j, h in pairs)
print(missed, false_alarm)`, ['2 1', '1 2', '2 2', '3 1'], 0, '(judge, human) pairs: missed failures are the dangerous errors.'],
  ['o', `answer = "Our returns policy, which is designed to be fair and customer-friendly, " * 3
print(len(answer.split()) > 30, "padding" if len(set(answer.split())) < len(answer.split()) / 2 else "ok")`, ['True padding', 'False ok', 'True ok', 'False padding'], 0, 'A crude padding signal; a rubric should penalise repetition rather than reward length.'],
  ['o', `def route(criterion):
    code = {"valid_json", "citation_ids", "latency"}
    return "code" if criterion in code else "llm judge"
print([route(c) for c in ["valid_json", "tone", "citation_ids"]])`, ["['code', 'llm judge', 'code']", "['llm judge', 'llm judge', 'llm judge']", "['code', 'code', 'code']", "['code', 'llm judge', 'llm judge']"], 0, 'Code first, LLM judge where code can’t.'],
  ['t', 'Why are 1–10 rating scales a poor choice for LLM judges?', 'Nobody, including the judge, can define the difference between a 6 and a 7. Scores cluster around 7 to 8 and vary between runs, so a score that moves by 2 points when nothing changed cannot detect a real 2-point regression. Binary or 3-point criteria with clear definitions are far more consistent.'],
  ['t', 'Describe four judge biases and a counter for each.', 'Verbosity: longer answers win; penalise padding and compare length-matched pairs. Position: the first option wins; run both orders and require agreement. Self-preference: the judge favours its own family’s style; use a different model family. Tone and format: confident answers look correct; judge facts against the context rather than style.'],
  ['t', 'How would you write a good judge prompt?', 'Ask one criterion at a time with a precise definition, for example "Is every factual claim supported by the context? Answer PASS or FAIL." Ask for reasoning before the verdict, return JSON with reason and verdict, include 3 to 5 labelled borderline examples, set temperature to 0 and pin the judge model version.'],
  ['t', 'How do you validate an LLM judge against humans?', 'Have humans label about 100 examples for the criterion, run the judge on the same set and measure agreement with accuracy and Cohen’s kappa. Inspect the disagreements, especially missed failures, add them as rubric examples and iterate until agreement is high. Re-check whenever the judge model or prompt changes.'],
  ['t', 'Why is Cohen’s kappa more informative than raw agreement?', 'When one label dominates, such as most answers passing, two raters agree often just by chance. In the example 89% raw agreement corresponds to about 54% chance agreement, giving a kappa of 0.76. Kappa corrects for chance, so it shows how much real signal the judge adds beyond always saying PASS.'],
  ['t', 'Which judge errors matter most, and why?', 'Missed failures, where the judge says PASS and humans say FAIL, are the dangerous ones because they let bad answers through and hide regressions. False alarms only cost review time. Read every missed failure, understand why the rubric allowed it, and add it as a borderline example in the judge prompt.'],
  ['t', 'How does pairwise judging work, and when is it useful?', 'Instead of absolute scores the judge picks which of two answers is better. Run it twice with the order swapped; count a win only if both orders prefer the same answer, otherwise a tie. It suits subjective qualities and comparing two prompt versions, where you report the new version’s win rate.'],
  ['t', 'How would you choose and budget a judge model?', 'Use a strong model for validation and hard criteria like faithfulness and a cheaper model for simple checks, re-measuring agreement whenever you switch. Estimate cost as cases × criteria × tokens: 300 cases with 3 criteria is 900 calls, about 1.4M tokens, a few dollars per run with a mid-size model. Avoid judging with the model under test.'],
  ['t', 'When should you not use an LLM judge?', 'When code can check the criterion exactly, such as valid JSON, a correct number, a citation ID that exists or a required phrase. For high-stakes decisions in medicine, law or launches, use the judge only to triage and let humans decide. If agreement with humans stays low after rubric iterations, the criterion is too vague to automate.'],
  ['t', 'Why should the judge come from a different model family than the system under test?', 'Judges show self-preference: they favour outputs in their own family’s style and phrasing. Judging a system with the same model and prompt inflates its scores and can hide regressions. A judge from a different family, validated against human labels, gives a more honest measurement.'],
  ['c', 'Agreement and Cohen’s kappa', 'Write `agreement(judge, human)` where both are equal-length lists of `"PASS"`/`"FAIL"`. Return a dict with `"accuracy"`, `"kappa"` (rounded to 2 decimals), `"missed"` (judge PASS, human FAIL) and `"false_alarm"` (judge FAIL, human PASS). If chance agreement is 1, kappa is 1.0.', `def agreement(judge, human):
    acc = sum(j == h for j, h in zip(judge, human)) / len(judge)
    return {"accuracy": round(acc, 2), "kappa": round(acc, 2), "missed": 0, "false_alarm": 0}`, `j = ["PASS"] * 58 + ["PASS"] * 4 + ["FAIL"] * 7 + ["FAIL"] * 31
h = ["PASS"] * 58 + ["FAIL"] * 4 + ["PASS"] * 7 + ["FAIL"] * 31
assert agreement(j, h) == {"accuracy": 0.89, "kappa": 0.76, "missed": 4, "false_alarm": 7}, agreement(j, h)
assert agreement(["PASS"] * 3, ["PASS"] * 3) == {"accuracy": 1.0, "kappa": 1.0, "missed": 0, "false_alarm": 0}
assert agreement(["PASS", "FAIL"], ["FAIL", "PASS"])["kappa"] == -1.0`, `def agreement(judge, human):
    n = len(judge)
    acc = sum(j == h for j, h in zip(judge, human)) / n
    jp = judge.count("PASS") / n
    hp = human.count("PASS") / n
    pe = jp * hp + (1 - jp) * (1 - hp)
    kappa = 1.0 if pe == 1 else (acc - pe) / (1 - pe)
    missed = sum(j == "PASS" and h == "FAIL" for j, h in zip(judge, human))
    fa = sum(j == "FAIL" and h == "PASS" for j, h in zip(judge, human))
    return {"accuracy": round(acc, 2), "kappa": round(kappa, 2), "missed": missed, "false_alarm": fa}`],
  ['c', 'Position-debiased pairwise win rate', 'Write `win_rate(pairs, judge)` where `pairs` is a list of `(new, old)` answers and `judge(a, b)` returns `"A"` or `"B"`. For each pair, ask in both orders; count `"new"` only if new wins both times, `"old"` if old wins both, otherwise a tie. Return `(new_wins, old_wins, ties, rate)` where rate = new_wins ÷ (new_wins + old_wins), rounded to 2 decimals, or `None` if nothing was decided.', `def win_rate(pairs, judge):
    new = sum(judge(n, o) == "A" for n, o in pairs)
    return new, len(pairs) - new, 0, round(new / len(pairs), 2)`, `first = lambda a, b: "A"
assert win_rate([("x", "y"), ("p", "q")], first) == (0, 0, 2, None), win_rate([("x", "y"), ("p", "q")], first)
longer = lambda a, b: "A" if len(a) > len(b) else "B"
pairs = [("long answer", "short"), ("a", "bbb"), ("same", "size")]
assert win_rate(pairs, longer) == (1, 1, 1, 0.5), win_rate(pairs, longer)
assert win_rate([("good", "bad")], lambda a, b: "A" if a == "good" else "B") == (1, 0, 0, 1.0)`, `def win_rate(pairs, judge):
    new = old = tie = 0
    for n, o in pairs:
        r1 = judge(n, o)
        r2 = judge(o, n)
        if r1 == "A" and r2 == "B":
            new += 1
        elif r1 == "B" and r2 == "A":
            old += 1
        else:
            tie += 1
    decided = new + old
    return new, old, tie, (round(new / decided, 2) if decided else None)`],
  ['c', 'Parse and validate judge output', 'Write `parse_verdicts(raw_outputs)` that takes a list of raw judge strings expected to be JSON objects with `"reason"` (non-empty string) and `"verdict"` (`"PASS"` or `"FAIL"`). Return `(verdicts, errors)`: `verdicts` is the list of verdicts for valid outputs in order; `errors` is the list of indexes whose output is not valid JSON or fails those rules.', `def parse_verdicts(raw_outputs):
    import json
    return [json.loads(r)["verdict"] for r in raw_outputs], []`, `outs = ['{"reason": "all supported", "verdict": "PASS"}', 'PASS', '{"reason": "", "verdict": "FAIL"}', '{"reason": "60 days unsupported", "verdict": "FAIL"}', '{"reason": "ok", "verdict": "pass"}', '[1, 2]']
assert parse_verdicts(outs) == (["PASS", "FAIL"], [1, 2, 4, 5]), parse_verdicts(outs)
assert parse_verdicts([]) == ([], [])`, `import json
def parse_verdicts(raw_outputs):
    verdicts, errors = [], []
    for i, raw in enumerate(raw_outputs):
        try:
            obj = json.loads(raw)
        except (json.JSONDecodeError, TypeError):
            errors.append(i)
            continue
        if (isinstance(obj, dict) and isinstance(obj.get("reason"), str) and obj["reason"].strip()
                and obj.get("verdict") in ("PASS", "FAIL")):
            verdicts.append(obj["verdict"])
        else:
            errors.append(i)
    return verdicts, errors`],
],
'golden-datasets': [
  ['m', 'What is a golden dataset?', ['Any log of production traffic', 'A versioned, trusted set of inputs with expected outputs, reviewed by someone who knows the domain', 'The training data of the model', 'A list of prompts'], 1, 'The yardstick for every change.'],
  ['m', 'Which is better?', ['5,000 random cases', '200 well-chosen, reviewed cases', '20 synthetic cases only', 'Whatever is fastest to collect'], 1, 'Quality over quantity.'],
  ['m', 'What do expected sources in a case let you score?', ['Tone', 'Retrieval', 'Latency', 'Cost'], 1, 'Expected facts score correctness; tags let you slice.'],
  ['m', 'What is a must-pass flag?', ['A case that is always skipped', 'A case that must never fail, such as legal wording, prices or safety', 'A case for latency only', 'A case without expected answers'], 1, 'Any failure blocks the change.'],
  ['m', 'Where should golden cases be stored?', ['In a spreadsheet emailed around', 'As JSON or YAML in the repo, reviewed like code', 'Only in the eval tool’s UI', 'In the prompt'], 1, 'Versioned and reviewed.'],
  ['m', 'Why include "the answer isn’t in the docs" cases?', ['To lower scores', 'Correct refusals matter and must be tested', 'They are easy to write', 'They improve recall'], 1, 'Out-of-scope questions should be refused.'],
  ['m', 'Why deliberately over-represent hard and risky categories?', ['To make scores look worse', 'A purely random sample is mostly easy questions and hides the hard ones', 'Because they are cheaper', 'Because users ask them most'], 1, 'A regression there should move the score visibly.'],
  ['m', 'Where did the 15 adversarial / injection cases come from in the case study?', ['Random logs', 'The red team', 'Synthetic generation only', 'Legal'], 1, 'Must-pass came from product and legal.'],
  ['m', 'Risk of purely synthetic test sets?', ['Too hard', 'Too easy, inflating scores', 'Too expensive', 'Too few'], 1, 'Generated questions reuse the document’s own wording.'],
  ['m', 'How should synthetic cases be used?', ['Ship them unreviewed', 'Have humans review and edit them, rewrite some in users’ words, and mix with real traffic', 'Use them only for training', 'Never'], 1, 'Synthetic data bootstraps coverage; review keeps it honest.'],
  ['m', 'Golden score rose 82% → 96% over many prompt tweaks; users noticed nothing. Best check?', ['Add more cases from the same source', 'Score a held-out set never used while tuning', 'Lower the CI threshold', 'Switch judges'], 1, 'A held-out set reveals overfitting.'],
  ['m', 'Why never copy golden cases into few-shot examples?', ['They are too long', 'The model then sees the test answers, so scores no longer measure generalisation', 'Few-shot examples must be synthetic', 'It is slower'], 1, 'That is tuning to the test.'],
  ['m', 'What makes evals a guardrail?', ['Dashboards', 'CI thresholds that fail the build', 'More metrics', 'Monthly reports'], 1, 'Blocking regressions changes behaviour.'],
  ['m', 'What should fail a PR in an eval CI gate?', ['Any score change at all', 'A metric dropping beyond a threshold, or any must-pass case failing', 'Only latency changes', 'Nothing; evals are informational'], 1, 'And the comparison is posted as a PR comment.'],
  ['m', 'Why does a gate set exactly at the previous score fail?', ['Scores never change', 'LLM randomness moves scores ±1–2 points, so it fails about half of PRs by chance and people ignore it', 'CI cannot run LLMs', 'Thresholds must be integers'], 1, 'Gate on a tolerance.'],
  ['m', 'Which settings reduce run-to-run noise in evals?', ['Higher temperature', 'Temperature 0 where possible and pinned model versions', 'More criteria', 'Shorter prompts'], 1, 'Then gate on a tolerance, with must-pass strict.'],
  ['m', 'How should you keep a golden dataset fresh?', ['Never change it', 'Review periodically, add production failures, retire outdated cases, and version it', 'Regenerate it synthetically each week', 'Delete failing cases'], 1, 'Expected answers go stale as products change.'],
  ['m', 'Why record which dataset version produced which score?', ['For billing', 'So old and new numbers are never compared by mistake', 'It is required by CI', 'To speed up runs'], 1, 'Scores on different datasets are not comparable.'],
  ['m', 'What runs on each PR in an affordable setup?', ['The full suite with all judges', 'A smoke subset: must-pass plus ~40 sampled cases; full suite nightly and before releases', 'Nothing', 'Only unit tests'], 1, 'Slow CI gets skipped.'],
  ['m', 'How do you avoid re-running unchanged cases?', ['Skip evals entirely', 'Cache outputs per (case, prompt version, model)', 'Run cases in random order', 'Use fewer cases'], 1, 'Only changed inputs need new outputs.'],
  ['o', `case = {"id": "pricing-017", "input": "Price of Pro yearly?", "expected_facts": ["$240"], "expected_sources": ["pricing.md"], "tags": ["pricing"], "must_pass": True}
print(sorted(k for k in case if k.startswith("expected")), case["must_pass"])`, ["['expected_facts', 'expected_sources'] True", "['expected_sources', 'expected_facts'] True", "['expected_facts'] True", "['expected_facts', 'expected_sources'] False"], 0, 'Expected facts score correctness; expected sources score retrieval.'],
  ['o', `mix = {"common": 150, "edge": 60, "multi": 30, "refuse": 40, "adversarial": 15, "must_pass": 25}
total = sum(mix.values())
print(total, round(mix["common"] / total * 100))`, ['320 47', '320 50', '300 50', '320 46'], 0, 'Fewer than half the cases are common questions, by design.'],
  ['o', `def gate(old, new, tol, must_pass_failed):
    if must_pass_failed:
        return "fail: must-pass"
    drops = [m for m in old if old[m] - new[m] > tol]
    return "fail: " + ",".join(drops) if drops else "pass"
print(gate({"faith": 0.91, "correct": 0.86}, {"faith": 0.90, "correct": 0.83}, 0.02, False))`, ['fail: correct', 'pass', 'fail: faith,correct', 'fail: must-pass'], 0, 'A 1-point drop is within tolerance; a 3-point drop is not.'],
  ['o', `def gate(old, new, tol, must_pass_failed):
    if must_pass_failed:
        return "fail: must-pass"
    drops = [m for m in old if old[m] - new[m] > tol]
    return "fail: " + ",".join(drops) if drops else "pass"
print(gate({"faith": 0.91}, {"faith": 0.95}, 0.02, True))`, ['fail: must-pass', 'pass', 'fail: faith', 'None'], 0, 'Must-pass cases stay strict, even when metrics improve.'],
  ['o', `import random
random.seed(0)
base = 0.90
runs = [round(base + random.uniform(-0.02, 0.02), 3) for _ in range(6)]
strict = sum(r < base for r in runs)
print(len(runs), strict > 0)`, ['6 True', '6 False', '0 True', '6 None'], 0, 'Noise alone pushes some runs below the old score: a zero-tolerance gate fails by chance.'],
  ['o', `golden, held_out = 0.96, 0.81
print(round(golden - held_out, 2), "overfit?" if golden - held_out > 0.05 else "ok")`, ['0.15 overfit?', '0.15 ok', '-0.15 ok', '0.96 overfit?'], 0, 'A large gap between golden and held-out scores suggests tuning to the test.'],
  ['o', `results = {("v12", "golden-v3"): 0.86, ("v11", "golden-v2"): 0.84}
print(len({d for _, d in results}) > 1 and "not comparable" or "compare")`, ['not comparable', 'compare', 'True', '0.02'], 0, 'Scores on different dataset versions must not be compared.'],
  ['o', `cases = [{"id": i, "must_pass": i % 8 == 0} for i in range(320)]
must = [c for c in cases if c["must_pass"]]
print(len(must))`, ['40', '25', '8', '320'], 0, 'Every 8th case here: 0, 8, …, 312.'],
  ['o', `import random
cases = list(range(320))
must = set(range(25))
random.seed(1)
others = random.sample([c for c in cases if c not in must], 40)
smoke = sorted(must) + sorted(others)
print(len(smoke), len(set(smoke)))`, ['65 65', '40 40', '25 25', '65 40'], 0, 'Smoke subset = all must-pass cases plus 40 sampled ones, no duplicates.'],
  ['o', `cache = {}
def run(case, prompt_v, model):
    key = (case, prompt_v, model)
    if key not in cache:
        cache[key] = f"out-{case}-{prompt_v}"
        return "computed"
    return "cached"
print(run(1, "p3", "m"), run(1, "p3", "m"), run(1, "p4", "m"))`, ['computed cached computed', 'computed computed computed', 'cached cached cached', 'computed cached cached'], 0, 'Changing the prompt version invalidates the cache key.'],
  ['o', `changed = ["docs/README.md", "css/site.css"]
affects = any(p.startswith(("prompts/", "retrieval/", "models/")) for p in changed)
print("run evals" if affects else "skip evals")`, ['skip evals', 'run evals', 'True', 'False'], 0, 'Skip evals for changes that cannot affect behaviour.'],
  ['o', `dataset = {"v3": 320}
new_failures = ["q-901", "q-902"]
retired = 5
dataset["v4"] = dataset["v3"] + len(new_failures) - retired
print(dataset)`, ["{'v3': 320, 'v4': 317}", "{'v4': 317}", "{'v3': 320, 'v4': 327}", "{'v3': 317, 'v4': 320}"], 0, 'A refresh adds failures and retires stale cases, as a new version.'],
  ['t', 'What should a single golden case contain, and why?', 'An id, the input (question and chat history if relevant), the expected answer or facts it must contain, the expected sources, tags such as category and difficulty, and a must-pass flag. Expected sources let you score retrieval, expected facts score correctness, tags let you slice results, and the flag marks cases that block a release.'],
  ['t', 'How would you plan the mix of a golden dataset?', 'Sample common questions from real logs by frequency for the bulk, then deliberately over-represent hard and risky categories: edge cases such as negation and ambiguity, multi-part questions, out-of-scope questions that must be refused, adversarial and injection inputs from a red team, and must-pass cases from product and legal. A random sample would hide the hard cases.'],
  ['t', 'What are the risks of synthetic test cases, and how do you mitigate them?', 'LLM-generated questions are often too clean and reuse the document’s wording, which makes retrieval look better than it is and inflates scores. Mitigate by having humans review and edit them, rewriting some in users’ own words, and mixing them with real production questions.'],
  ['t', 'How do you detect and prevent overfitting to a golden set?', 'Keep a held-out set that is never looked at while tuning and score it alongside the golden set; a widening gap, or golden gains without production improvement, signals overfitting. Never copy golden cases into few-shot examples, and refresh the set with new production questions.'],
  ['t', 'How do you set up evals as a CI gate?', 'On every pull request touching prompts, retrieval or models, run the suite, compare with main, post the comparison as a PR comment, and fail the build if any must-pass case fails or a metric drops by more than a tolerance. That turns evals from reports into guardrails that block real regressions.'],
  ['t', 'Why do eval gates become ignored, and how do you prevent it?', 'LLM randomness moves scores by one or two points between identical runs, so a gate set exactly at the previous score fails about half of PRs by chance, and people learn to ignore it. Use temperature 0 where possible, pin model versions, gate on a tolerance such as no drop over 2 points, and keep must-pass cases strict.'],
  ['t', 'How do you keep a golden dataset valid over time?', 'Docs and products change, so expected answers go stale. Review the set periodically, add cases from production failures, sample new real questions monthly, retire outdated cases, and version the dataset. Record which dataset version produced each score so numbers from different versions are never compared.'],
  ['t', 'How do you keep eval runs fast and affordable?', 'Run a smoke subset of all must-pass cases plus about 40 sampled ones on each PR, and the full suite with LLM judges nightly and before releases. Skip evals for changes that cannot affect behaviour, such as docs or styling, and cache outputs per case, prompt version and model so unchanged cases are not re-run.'],
  ['t', 'Why can 200 curated cases beat 5,000 random ones?', 'Curated cases are reviewed by someone who knows the domain, have trusted expected answers and sources, and cover the categories and edge cases that matter in planned proportions. Random cases are mostly easy, may have wrong expectations, and dilute regressions in the hard areas, while costing far more to run.'],
  ['t', 'Why treat the golden dataset like code?', 'It is the specification of how the product should behave. Storing it as JSON or YAML in the repo gives version history, code review for changes to expected answers, and a clear link between dataset versions and scores. Bad edits to expectations are as harmful as bad code, so they deserve the same review.'],
  ['c', 'CI gate with tolerance', 'Write `ci_gate(old, new, tol, must_pass_ids, failed_ids)` where `old` and `new` map metric names to scores. Return `(ok, reasons)`. Add `"must-pass:<id>"` for each failed id that is in `must_pass_ids` (sorted by id), then `"drop:<metric>"` for each metric (sorted by name) whose score fell by more than `tol`. `ok` is True when there are no reasons. Metrics missing from `new` count as a drop.', `def ci_gate(old, new, tol, must_pass_ids, failed_ids):
    reasons = ["drop:" + m for m in old if new.get(m, 0) < old[m]]
    return not reasons, reasons`, `old = {"faith": 0.91, "correct": 0.86, "relevance": 0.88}
assert ci_gate(old, {"faith": 0.90, "correct": 0.85, "relevance": 0.88}, 0.02, {"p1"}, set()) == (True, []), ci_gate(old, {"faith": 0.90, "correct": 0.85, "relevance": 0.88}, 0.02, {"p1"}, set())
assert ci_gate(old, {"faith": 0.95, "correct": 0.83, "relevance": 0.88}, 0.02, {"p1", "p2"}, {"p2", "x9"}) == (False, ["must-pass:p2", "drop:correct"])
assert ci_gate(old, {"faith": 0.91, "correct": 0.86}, 0.02, set(), set()) == (False, ["drop:relevance"])`, `def ci_gate(old, new, tol, must_pass_ids, failed_ids):
    reasons = ["must-pass:" + i for i in sorted(set(failed_ids) & set(must_pass_ids))]
    for m in sorted(old):
        if m not in new or old[m] - new[m] > tol + 1e-9:
            reasons.append("drop:" + m)
    return not reasons, reasons`],
  ['c', 'Smoke subset', 'Write `smoke_subset(cases, n_sample, seed)` where `cases` is a list of dicts with `"id"` and `"must_pass"`. Return a list of ids: every must-pass id (in original order), followed by `n_sample` ids drawn with `random.Random(seed).sample` from the remaining ids in original order (or all of them if fewer remain). The same seed must give the same subset.', `def smoke_subset(cases, n_sample, seed):
    return [c["id"] for c in cases[:n_sample]]`, `cases = [{"id": f"c{i}", "must_pass": i < 3} for i in range(50)]
s1 = smoke_subset(cases, 10, 7)
s2 = smoke_subset(cases, 10, 7)
assert s1 == s2
assert s1[:3] == ["c0", "c1", "c2"], s1[:3]
assert len(s1) == 13 and len(set(s1)) == 13
assert all(x not in ("c0", "c1", "c2") for x in s1[3:])
assert len(smoke_subset(cases, 100, 1)) == 50
assert smoke_subset(cases[:3], 5, 1) == ["c0", "c1", "c2"]`, `import random
def smoke_subset(cases, n_sample, seed):
    must = [c["id"] for c in cases if c["must_pass"]]
    rest = [c["id"] for c in cases if not c["must_pass"]]
    k = min(n_sample, len(rest))
    return must + random.Random(seed).sample(rest, k)`],
  ['c', 'Overfitting check', 'Write `overfit_report(history, gap_tol)` where `history` is a list of `(version, golden_score, held_out_score)` in order. Return a list of versions where the golden score improved over the previous version while the held-out score did not improve (stayed equal or fell), plus, as the last element, `"gap"` if the final golden minus held-out exceeds `gap_tol`. Return `[]` for fewer than 2 rows unless the gap rule applies.', `def overfit_report(history, gap_tol):
    return []`, `h = [("v1", 0.82, 0.80), ("v2", 0.86, 0.83), ("v3", 0.90, 0.83), ("v4", 0.96, 0.81)]
assert overfit_report(h, 0.05) == ["v3", "v4", "gap"], overfit_report(h, 0.05)
assert overfit_report(h, 0.2) == ["v3", "v4"]
assert overfit_report([("v1", 0.9, 0.7)], 0.1) == ["gap"]
assert overfit_report([("v1", 0.8, 0.8), ("v2", 0.85, 0.84)], 0.05) == []`, `def overfit_report(history, gap_tol):
    out = []
    for (pv, pg, ph), (v, g, hld) in zip(history, history[1:]):
        if g > pg and hld <= ph:
            out.append(v)
    if history:
        _, g, hld = history[-1]
        if g - hld > gap_tol:
            out.append("gap")
    return out`],
],
};
