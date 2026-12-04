// Module 08 · Evaluation
export default {
'why-evals': {
  min: 11,
  learn: ['See why vibe-checking fails, with the statistics', 'Define what "good" means for your app', 'Choose between code checks, LLM judges and humans', 'Build the eval loop into development, offline and online', 'Start small, grow from failures, and avoid over-investing early'],
  met: ['Test cases', 'Known quality', 'Regressions caught', 'Confidence'],
  nodes: {
    dev: { x: 140, y: 140, l: 'Developer', i: 'user', sub: 'tries 3 questions', w: 180 },
    app: { x: 460, y: 140, l: 'RAG app', i: 'layers', w: 160 },
    vibe: { k: 'text', x: 800, y: 140, w: 300, l: 'VERDICT', t: '"Looks good to me!"' },
    suite: { k: 'db', x: 460, y: 360, l: 'Eval suite', i: 'db', sub: '200 cases + metrics', w: 200, h: 76 },
    score: { k: 'text', x: 800, y: 360, w: 300, l: 'SCORES', t: '—' },
    types: { k: 'chips', x: 150, y: 360, w: 220, l: 'GRADERS', c: ['code checks', 'LLM judge', 'human review'] },
  },
  steps: [
    { tag: 'SETUP', n: 'Vibe check', h: '"I tried a few questions, looks good"',
      p: ['You change the chunk size, ask three questions, and the answers look fine. You ship.', 'Next week, support tickets reveal that answers about pricing are now wrong.'],
      c: ['key', 'LLM outputs vary across inputs and runs. A handful of manual checks says almost nothing.'],
      show: ['dev', 'app', 'vibe'], f: [['dev', 'app', 'good'], ['app', 'vibe', 'good']], m: ['3', '!unknown', '!0', '!false'] },
    { tag: 'PROBLEM', n: 'Too few samples', h: 'Three questions can’t see a 5-point drop',
      p: ['Suppose the true accuracy fell from 90% to 85%. With 3 test questions, the chance that all 3 still pass is about 61%: more likely than not, you see nothing.', 'Even 30 cases give a margin of error of roughly ±11 points. Around 200 cases bring it to about ±4. Small differences need many cases to be real.'],
      c: ['warn', 'Same question, same model, three runs can give three different answers. Variance hides regressions in small samples.'],
      o: { vibe: { t: '3 / 3 pass… (true accuracy fell to 85%)' }, dev: { sub: '3 samples' } },
      table: [['Test cases', '±95% margin at 90% accuracy', 'Can it see a 5-point drop?'], ['3', 'meaningless', 'No'], ['30', '±11 points', 'No'], ['200', '±4 points', 'Barely'], ['500', '±2.6 points', 'Yes']], m: ['3', '!±50%', '!0', '!false'] },
    { tag: 'PROBLEM', n: 'Silent regressions', h: 'Every change can break something elsewhere',
      p: ['A new prompt, model version, chunk size or re-ranker improves some answers and quietly breaks others. Without measurement you can’t tell net better from net worse.', 'And you can’t compare two options objectively.'],
      c: ['warn', 'If you can’t measure quality, every change is a gamble.'], o: { vibe: { s: 'bad', t: 'Pricing answers broke (found by users)' }, app: { s: 'bad', badge: 'v12' } }, f: [['dev', 'app', 'good', 'new chunking'], ['app', 'vibe', 'bad']] },
    { tag: 'SOLUTION', n: 'Define good', h: 'Define what "good" means',
      p: ['Write down measurable criteria: retrieves the right document (retrieval), answer is supported by sources (faithfulness), answers the question (relevance), correct facts (correctness), format and tone, latency and cost.', 'Different apps weight these differently: a legal assistant cares most about faithfulness, a shopping bot about latency.'],
      c: ['tip', 'Measure retrieval and generation separately so you know *which* half to fix.'],
      o: { app: { s: '', badge: null }, vibe: { s: '', l: 'CRITERIA', t: 'retrieval · faithfulness · relevance\ncorrectness · format · latency · cost' } }, f: [['dev', 'app', 'good'], ['app', 'vibe', 'acc2', 'define']] },
    { tag: 'CONCEPT', n: 'Graders', h: 'Three kinds of grader',
      p: ['**Code checks** are exact, free and instant: valid JSON, citation IDs exist, the answer contains the right number, latency under 2 s. **LLM judges** grade what code can’t: faithfulness, helpfulness, tone. **Humans** are the ground truth, slow and expensive.', 'Use the cheapest grader that can actually judge the criterion.'],
      c: ['key', 'Code where possible, LLM judges where necessary, humans to calibrate the judges.'],
      add: ['types'],
      table: [['Grader', 'Good for', 'Cost / 1,000 cases', 'Speed'], ['Code checks', 'Format, IDs, numbers, latency', '~$0', 'seconds'], ['LLM judge', 'Faithfulness, relevance, tone', 'a few $', 'minutes'], ['Human review', 'Ground truth, judge calibration', 'hours of expert time', 'days']] },
    { tag: 'SOLUTION', n: 'Eval suite', h: 'Build an eval suite and run it on every change',
      p: ['Collect representative questions with expected answers and sources. Score each run automatically with code checks and LLM judges. Compare against the previous version.', 'Now changes come with numbers.'],
      c: ['key', 'Evals are unit tests for behaviour. They turn opinions into data.'],
      add: ['suite', 'score'], o: { score: { s: 'good', t: 'v12: recall@5 0.91 · faithfulness 0.93\nv11: recall@5 0.88 · faithfulness 0.94' } }, f: [['types', 'suite', 'acc2'], ['suite', 'app', 'acc2', '200 cases'], ['app', 'score', 'good']], d: ['+ 200-case suite'], m: ['+200', '+measured', '+yes', '+high'] },
    { tag: 'CASE', n: 'Per category', h: 'Case: the average went up, pricing went down',
      p: ['The new chunking (v12) raised overall correctness from 84% to 86%. Broken down by category, policy and shipping questions improved, but **pricing fell from 88% to 73%**: the new splitter was cutting pricing tables in half.', 'The overall number alone would have shipped the bug.'],
      c: ['key', 'Tag every case with a category and report scores per category. Averages hide regressions.'],
      o: { score: { s: 'bad', l: 'BY CATEGORY', t: 'overall 84% → 86%\npricing 88% → 73% ✗' }, app: { s: 'bad', badge: 'v12' } }, f: [['suite', 'app', 'acc2'], ['app', 'score', 'bad', 'pricing ✗']],
      table: [['Category', 'Cases', 'v11', 'v12'], ['Policy', '80', '86%', '92%'], ['Shipping', '50', '80%', '88%'], ['Pricing', '40', '88%', '73%'], ['Out of scope (refuse)', '30', '80%', '83%'], ['Overall', '200', '84%', '86%']] },
    { tag: 'SOLUTION', n: 'Start small', h: 'Start with 30 cases, grow from failures',
      p: ['Don’t wait for a perfect dataset. Write 30 real questions today. Every bug report becomes a new test case.', 'Over months the suite becomes your most valuable asset: the spec of how your product should behave.'],
      c: ['tip', 'Cover the common questions, the hard edge cases, and the "must never fail" cases.'],
      o: { app: { s: '', badge: null }, suite: { sub: '30 → 200 → 400 cases' }, score: { s: '', l: 'GROWTH', t: 'week 1: 30 cases\n+ every bug report → new case' } }, f: [['vibe', 'suite', 'acc2', 'bug → case'], ['suite', 'app', 'acc2'], ['app', 'score', 'good']] },
    { tag: 'CONCEPT', n: 'Offline & online', h: 'Offline evals before shipping, online evals after',
      p: ['**Offline** evals run your fixed suite before a change ships. **Online** evals watch real traffic: sample production answers for an LLM judge, track thumbs-up/down, escalations and retries, and A/B test risky changes.', 'Offline catches regressions you predicted; online catches the questions you never thought to test.'],
      c: ['tip', 'Feed online failures back into the offline suite. That loop is how the suite stays relevant.'],
      o: { dev: { l: 'Production traffic', i: 'globe', sub: '5% sampled' }, vibe: { s: 'good', l: 'ONLINE', t: '👍 82% · escalations 4% · judge on 5% sample' } }, f: [['dev', 'app', 'good'], ['app', 'vibe', 'good', 'sample'], ['vibe', 'suite', 'acc2', 'new cases'], ['suite', 'app', 'acc2']] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to over-invest in evals',
      p: ['At the prototype stage, before you know what users ask, an elaborate harness is premature: 20 cases and reading outputs yourself is enough. And when a score becomes the goal, people tune to it (**Goodhart’s law**): a 0.97 faithfulness score with users who are unhappy is a broken metric, not a great product.', 'Match eval effort to the cost of being wrong.'],
      c: ['tip', 'Look at the outputs, not just the numbers. Read 20 answers every week, whatever the dashboard says.'],
      o: { dev: { l: 'Developer', i: 'user', sub: 'reads 20 answers' }, suite: { sub: '20 cases (prototype)' }, score: { l: 'RIGHT-SIZED', t: 'prototype: 20 cases + reading\nproduction: 200+ cases + CI' } }, f: [['dev', 'app', 'good'], ['suite', 'app', 'acc2'], ['app', 'score', 'good']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: why evals',
      table: [['Without evals', 'With evals'], ['"Looks good"', 'Scores per metric and category'], ['3 samples', '200+ cases, known margin'], ['Users find bugs', 'CI finds bugs'], ['Guess between options', 'Compare objectively'], ['Fear of changes', 'Confident iteration']],
      c: ['tip', 'The teams that ship the best LLM apps aren’t the ones with the best prompts. They’re the ones with the best evals.'],
      o: { dev: { l: 'Developer', i: 'user', sub: 'runs the suite' }, suite: { sub: '200 cases + metrics' }, vibe: { s: 'good', l: 'VERDICT', t: 'v13: +2 overall, no category down' }, score: { s: 'good', l: 'SCORES', t: 'recall@5 0.91 · faithfulness 0.94\npricing 90% ✓' } }, f: [['dev', 'app', 'good'], ['suite', 'app', 'acc2'], ['app', 'score', 'good'], ['app', 'vibe', 'good']], m: ['+200', '+measured', '+yes', '+high'] },
  ],
  code: { title: 'MINIMAL EVAL LOOP', src: `import json, statistics

def run_suite(app, cases, graders):
    rows = []
    for case in cases:                              # {"id", "question", "expected", "tags"}
        out = app(case["question"])
        scores = {name: g(case, out) for name, g in graders.items()}   # each returns 0 or 1
        rows.append({"id": case["id"], "tags": case["tags"], **scores})
    return rows

def by_tag(rows, metric):
    tags = {t for r in rows for t in r["tags"]}
    return {t: statistics.mean(r[metric] for r in rows if t in r["tags"]) for t in tags}

graders = {"cites_source": lambda c, o: int("[" in o),            # code check
           "correct": llm_judge_correctness}                       # LLM judge
print(json.dumps(by_tag(run_suite(app, cases, graders), "correct"), indent=2))` },
  quiz: [
    ['Why measure retrieval and generation separately?', ['It’s cheaper', 'To know which half to fix', 'Required by RAGAS'], 1, 'A bad answer could be either.'],
    ['Best source of new test cases?', ['Random text', 'Real failures and bug reports', 'Only synthetic data'], 1, 'Failures show where the system is weak.'],
    ['Overall accuracy rose 2 points after a change. What should you still check?', ['Nothing, it improved', 'Scores per category, since one area may have dropped', 'The embedding dimension'], 1, 'Averages hide category-level regressions like broken pricing answers.'],
  ],
},

'retrieval-metrics': {
  min: 11,
  learn: ['Compute recall@k and precision@k', 'Use MRR for rank of the first hit', 'Understand nDCG for graded relevance', 'Average over a query set and pick k from a recall curve', 'Avoid labelling pitfalls, and know when retrieval metrics mislead'],
  met: ['Recall@5', 'Precision@5', 'MRR', 'nDCG@5'],
  nodes: {
    q: { k: 'text', x: 180, y: 110, w: 300, l: 'QUERY + GOLD', t: 'Q: refund for opened electronics?\nRelevant: warranty §2, returns §3' },
    res: { k: 'chips', x: 640, y: 110, w: 440, l: 'RETRIEVED TOP-5', c: ['1 shipping §1', '2 returns §3 ✓', '3 careers', '4 refunds §1', '5 warranty §2 ✓'], hl: [1, 4], bad: [0, 2] },
    calc: { k: 'text', x: 500, y: 340, w: 620, l: 'CALCULATION', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Gold labels', h: 'You need to know what should be found',
      p: ['For each test question, label which chunks (or documents) are relevant. Then compare with what the retriever returned.', 'Here: 2 relevant chunks; the retriever returned 5, including both, at ranks 2 and 5.'],
      c: ['key', 'Retrieval metrics compare a ranked list against labelled relevant items.'],
      show: ['q', 'res'], m: ['?', '?', '?', '?'] },
    { tag: 'SOLUTION', n: 'Recall@k', h: 'Recall@k: did we find them?',
      p: ['Recall@5 = relevant items in the top 5 ÷ all relevant items = 2 ÷ 2 = **1.0**.', 'For RAG, recall matters most: if the right chunk isn’t retrieved, the LLM can’t use it.'],
      c: ['key', 'Recall@k is the headline RAG retrieval metric. Track it first.'],
      add: ['calc'], o: { calc: { t: 'recall@5 = |relevant ∩ top5| / |relevant| = 2 / 2 = 1.0' } }, m: ['+1.0', '?', '?', '?'] },
    { tag: 'SOLUTION', n: 'Precision@k', h: 'Precision@k: how much is noise?',
      p: ['Precision@5 = relevant items in top 5 ÷ 5 = 2 ÷ 5 = **0.4**. Three of five chunks are noise, wasting tokens and distracting the model.', 'Re-ranking and thresholds raise precision.'],
      c: ['tip', 'High recall + low precision → add a re-ranker and cut k.'],
      o: { calc: { t: 'precision@5 = 2 / 5 = 0.4' } }, m: ['1.0', '!0.4', '?', '?'] },
    { tag: 'SOLUTION', n: 'MRR', h: 'MRR: how high is the first hit?',
      p: ['Reciprocal rank = 1 ÷ rank of the first relevant result. First hit at rank 2 → 0.5. **Mean** reciprocal rank averages this over all questions.', 'Rewards putting a correct answer at the top.'],
      c: ['tip', 'MRR suits cases where one good result is enough (e.g. FAQ lookup).'],
      o: { calc: { t: 'first relevant at rank 2 → RR = 1/2 = 0.5\nMRR = mean over all queries' }, res: { hl: [1], dim: [4] } }, m: ['1.0', '0.4', '0.5', '?'] },
    { tag: 'SOLUTION', n: 'nDCG', h: 'nDCG: graded relevance and position',
      p: ['nDCG gives more credit for relevant items near the top, supports graded labels (highly vs somewhat relevant), and normalises by the ideal ordering. Range 0–1.', 'Here relevant items at ranks 2 and 5 give nDCG@5 ≈ 0.62.'],
      c: ['tip', 'Use nDCG when ranking quality matters across the whole list, e.g. search UIs.'],
      o: { calc: { t: 'DCG = 1/log2(3) + 1/log2(6) ≈ 0.63 + 0.39 = 1.02\nIDCG = 1 + 0.63 = 1.63 → nDCG ≈ 0.62' }, res: { hl: [1, 4], dim: [] } }, m: ['1.0', '0.4', '0.5', '0.62'] },
    { tag: 'CASE', n: 'Over a set', h: 'Case: averaging over four questions',
      p: ['One query tells you little; metrics are averaged over the whole eval set. The table shows four questions. Query C found nothing in its top 5, which drags recall and MRR down even though the other three look fine.', 'Always look at the **worst** queries too: they are your next test cases and fixes.'],
      c: ['key', 'Report the mean, and keep the list of zero-recall queries. That list is the real to-do list.'],
      o: { q: { t: '4 eval queries: A, B, C, D' }, res: { c: ['A: recall 1.0', 'B: recall 0.5', 'C: recall 0.0', 'D: recall 1.0'], hl: [0, 3], bad: [2], dim: [] }, calc: { t: 'mean recall@5 = (1 + 0.5 + 0 + 1) / 4 = 0.625\nMRR = (0.5 + 1 + 0 + 0.33) / 4 ≈ 0.46' } },
      table: [['Query', 'Relevant', 'Found in top-5', 'Recall@5', 'First hit rank', 'RR'], ['A', '2', '2', '1.0', '2', '0.50'], ['B', '2', '1', '0.5', '1', '1.00'], ['C', '1', '0', '0.0', '–', '0.00'], ['D', '1', '1', '1.0', '3', '0.33'], ['Mean', '', '', '0.625', '', '0.46']], m: ['0.63', '0.30', '0.46', '0.55'] },
    { tag: 'CASE', n: 'Choose k', h: 'Case: reading a recall curve to choose k',
      p: ['Measure recall at several k on 300 questions. Recall climbs fast to k = 5, then slowly: 0.52 at k = 1, 0.88 at k = 5, 0.94 at k = 10, 0.96 at k = 20.', 'So retrieve 20 for a re-ranker (almost everything findable is in the pool) and send the model the re-ranked top 5.'],
      c: ['tip', 'Where the curve flattens is the candidate count for re-ranking. Where precision is still good is the k to send.'],
      o: { q: { t: '300 eval queries, k = 1 … 20' }, res: { c: ['k=1: 0.52', 'k=3: 0.78', 'k=5: 0.88', 'k=10: 0.94', 'k=20: 0.96'], hl: [2, 4], bad: [], dim: [0] }, calc: { t: 'retrieve k=20 for re-ranking (0.96)\nsend top-5 after re-ranking' } },
      table: [['k', 'Recall@k', 'Precision@k'], ['1', '0.52', '0.52'], ['3', '0.78', '0.34'], ['5', '0.88', '0.24'], ['10', '0.94', '0.13'], ['20', '0.96', '0.07']], m: ['0.88', '0.24', '0.71', '0.74'] },
    { tag: 'PROBLEM', n: 'Label pitfalls', h: 'When the labels lie',
      p: ['**Incomplete labels:** an unlabelled chunk that does answer the question counts as noise, so precision looks worse than it is. **Chunk-ID drift:** re-chunking changes every chunk ID, and old labels point at nothing, so recall suddenly reads 0.', 'Label at the **document** or **text-span** level, and map spans to the new chunks after each re-chunk.'],
      c: ['warn', 'A sudden drop to near zero after re-indexing is almost always a labelling bug, not a retrieval bug.'],
      o: { q: { t: 'Q: refund for opened electronics?\nRelevant: chunk_0412, chunk_0977 (old IDs)' }, res: { c: ['1 c_10023', '2 c_10871', '3 c_11002', '4 c_11549', '5 c_12001'], hl: [], bad: [0, 1, 2, 3, 4] }, calc: { s: 'bad', l: 'AFTER RE-CHUNKING', t: 'recall@5 = 0 / 2 = 0.0 (labels point at deleted IDs)' } }, d: ['- Labels tied to old chunk IDs'], m: ['!0.0', '!0.0', '!0.0', '!0.0'] },
    { tag: 'SOLUTION', n: 'Cheap labels', h: 'Getting relevance labels without months of work',
      p: ['Mine logs: chunks the answer cited and users rated well are likely relevant. Have an LLM label (query, chunk) relevance in bulk, then spot-check 50 with a human. For new questions, have experts point to the right **document and passage**, not chunk IDs.', 'A few hundred labelled queries are enough to compare retrievers.'],
      c: ['tip', 'Keep labels as (doc id, character span). They survive re-chunking and model changes.'],
      o: { q: { t: 'Q: refund for opened electronics?\nRelevant: warranty.pdf p.2 ¶3, returns.pdf §3' }, res: { c: ['1 shipping §1', '2 returns §3 ✓', '3 careers', '4 refunds §1', '5 warranty §2 ✓'], hl: [1, 4], bad: [0, 2] }, calc: { s: '', l: 'LABELS', t: 'logs + LLM labels + 50 human spot-checks\nstored as doc + span' } }, m: ['1.0', '0.4', '0.5', '0.62'] },
    { tag: 'CONCEPT', n: 'When they mislead', h: 'When retrieval metrics don’t tell the story',
      p: ['Perfect recall doesn’t mean a right answer: the model can still ignore or misread the chunk (that is what generation metrics are for). And for questions with no answer in the corpus, there is nothing to recall: you need refusal metrics instead.', 'Agentic systems that search several times need metrics on the whole trajectory, not one ranked list.'],
      c: ['tip', 'Pair every retrieval metric with an answer-level metric. Together they tell you which half failed.'],
      o: { calc: { l: 'RECALL 1.0, ANSWER WRONG', t: 'right chunks retrieved → model misread them\n→ check faithfulness (next lesson)' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: retrieval metrics',
      table: [['Metric', 'Asks', 'Use for'], ['Recall@k', 'Found all relevant?', 'RAG (primary)'], ['Precision@k', 'How much noise?', 'Token waste, re-ranking'], ['MRR', 'First hit high?', 'Single-answer lookup'], ['nDCG@k', 'Good ordering overall?', 'Search ranking'], ['Recall curve', 'How many to retrieve?', 'Choosing k']],
      c: ['tip', 'Report recall@k for several k (3, 5, 10, 20). It tells you what to retrieve and what to send.'],
      o: { calc: { s: 'good', l: 'CALCULATION', t: 'recall@5 1.0 · precision@5 0.4 · RR 0.5 · nDCG@5 0.62' } } },
  ],
  code: { title: 'PYTHON', src: `import math, statistics

def recall_at_k(ret, rel, k): return len(set(ret[:k]) & rel) / len(rel)
def precision_at_k(ret, rel, k): return len(set(ret[:k]) & rel) / k
def rr(ret, rel): return next((1 / (i + 1) for i, d in enumerate(ret) if d in rel), 0.0)
def ndcg_at_k(ret, rel, k):
    dcg = sum(1 / math.log2(i + 2) for i, d in enumerate(ret[:k]) if d in rel)
    idcg = sum(1 / math.log2(i + 2) for i in range(min(len(rel), k)))
    return dcg / idcg

def evaluate(runs, k=5):          # runs: list of (retrieved_ids, relevant_id_set)
    return {"recall": statistics.mean(recall_at_k(r, g, k) for r, g in runs),
            "mrr": statistics.mean(rr(r, g) for r, g in runs),
            "zero_recall": [i for i, (r, g) in enumerate(runs) if recall_at_k(r, g, k) == 0]}` },
  quiz: [
    ['2 relevant chunks exist, top-5 contains 1. Recall@5?', ['0.2', '0.5', '1.0'], 1, '1 of 2 relevant found.'],
    ['Primary retrieval metric for RAG?', ['Precision@k', 'Recall@k', 'BLEU'], 1, 'If it isn’t retrieved, it can’t be used.'],
    ['Recall dropped from 0.9 to 0.02 right after re-chunking. Most likely?', ['The embedding model broke', 'Gold labels still point at old chunk IDs', 'k is too small'], 1, 'Labels tied to chunk IDs go stale on re-chunking; label by document and span.'],
  ],
},

'generation-metrics': {
  min: 11,
  learn: ['Measure faithfulness claim by claim', 'Measure answer relevance and correctness', 'Measure context precision and recall', 'Combine metrics to locate the failing component', 'Add cheap code checks, and know where these metrics don’t apply'],
  met: ['Faithfulness', 'Answer relevance', 'Context precision', 'Correctness'],
  nodes: {
    ctx: { k: 'text', x: 190, y: 120, w: 320, l: 'CONTEXT', t: '[1] Refunds within 30 days with receipt.\n[2] Opened electronics: store credit only.' },
    ans: { k: 'text', x: 190, y: 340, w: 320, l: 'ANSWER', t: 'You get a full cash refund within 60 days. [1]' },
    judge: { x: 560, y: 230, l: 'Judge', i: 'check', sub: 'claims vs context', w: 170 },
    out: { k: 'text', x: 860, y: 230, w: 260, l: 'SCORES', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Beyond retrieval', h: 'Right context, wrong answer',
      p: ['Retrieval metrics were perfect, yet the answer says "60 days, cash" while the context says "30 days" and "store credit".', 'We need metrics for the generated answer itself.'],
      c: ['key', 'Generation metrics ask: is the answer supported, relevant and correct?'],
      show: ['ctx', 'ans'], o: { ans: { s: 'bad' } }, m: ['?', '?', '?', '?'] },
    { tag: 'SOLUTION', n: 'Faithfulness', h: 'Faithfulness: is every claim supported?',
      p: ['Split the answer into claims; check each against the context. "60 days" (unsupported) and "cash refund" (contradicted) fail. Faithfulness = supported ÷ total claims = **0 / 2**.', 'This is the hallucination metric for RAG.'],
      c: ['key', 'Low faithfulness with good retrieval → fix the prompt or model, not the retriever.'],
      add: ['judge', 'out'], o: { out: { s: 'bad', t: 'faithfulness 0.0 (0 of 2 claims supported)' } }, f: [['ctx', 'judge', 'good'], ['ans', 'judge', 'bad'], ['judge', 'out', 'bad']], m: ['!0.0', '?', '?', '?'] },
    { tag: 'CASE', n: 'Claim by claim', h: 'Case: scoring a longer answer',
      p: ['A judge first splits the answer into atomic claims, then checks each one against the context (an entailment check: does the context imply this claim?).', 'Here 3 of 4 claims are supported, so faithfulness = **0.75**. The table also tells you exactly which sentence to fix: the invented free-return-shipping claim.'],
      c: ['tip', 'Keep the per-claim verdicts, not just the ratio. They make failures debuggable.'],
      o: { ans: { s: 'hot', t: 'Opened headphones get store credit [2], within 30 days [1], with a receipt [1], and return shipping is free.' }, out: { s: 'hot', t: 'faithfulness 0.75 (3 of 4 claims supported)' } }, f: [['ctx', 'judge', 'good'], ['ans', 'judge', 'acc2', '4 claims'], ['judge', 'out', 'acc2']],
      table: [['Claim', 'Verdict', 'Evidence'], ['Opened headphones get store credit', 'Supported', '[2]'], ['Within 30 days', 'Supported', '[1]'], ['Receipt required', 'Supported', '[1]'], ['Return shipping is free', 'Not supported', '—']], m: ['0.75', '?', '?', '?'] },
    { tag: 'SOLUTION', n: 'Relevance', h: 'Answer relevance: does it answer the question?',
      p: ['A faithful answer can still dodge the question ("Our policies are designed to be fair"). Answer relevance scores how directly the answer addresses what was asked.', 'Usually judged by an LLM, sometimes by embedding similarity between question and answer.'],
      c: ['tip', 'Faithful + irrelevant is a common failure of over-cautious prompts.'],
      o: { ans: { s: 'good', t: 'Opened electronics get store credit only, within 30 days. [1][2]' }, out: { s: 'good', t: 'faithfulness 1.0 · relevance 0.95' } }, f: [['ctx', 'judge', 'good'], ['ans', 'judge', 'good'], ['judge', 'out', 'good']], m: ['+1.0', '+0.95', '?', '?'] },
    { tag: 'SOLUTION', n: 'Context metrics', h: 'Context precision and recall',
      p: ['**Context precision**: how much of the retrieved context was actually useful? **Context recall**: does the context contain everything needed for the reference answer?', 'These connect generation back to retrieval quality, without chunk-level labels.'],
      c: ['tip', 'Frameworks like RAGAS, DeepEval and openevals implement these with LLM judges.'],
      o: { ctx: { t: '[1] Refunds within 30 days with receipt.\n[2] Opened electronics: store credit only.\n[3] Careers page (unused)' }, out: { t: 'context precision 0.67 (2 of 3 useful)\ncontext recall 1.0' } }, m: ['1.0', '0.95', '0.67', '?'] },
    { tag: 'SOLUTION', n: 'Correctness', h: 'Correctness against a reference answer',
      p: ['When you have a reference answer, a judge compares meaning (not exact words): does the answer state the same facts?', 'Most direct measure of "is it right?", but requires writing references.'],
      c: ['warn', 'LLM-judged metrics are noisy. Use enough examples and validate the judge (next lesson).'],
      o: { ctx: { l: 'REFERENCE', t: 'Store credit only for opened electronics, 30-day window.' }, out: { t: 'correctness 0.9 (same facts, different words)' } }, m: ['1.0', '0.95', '0.67', '+0.9'] },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'High scores that still mislead',
      p: ['**Faithful to the wrong context:** if retrieval returned the 2024 policy, an answer can be perfectly faithful and still wrong. That is why correctness and context recall matter too.', '**Judge noise and drift:** the same answer can score 0.8 one day and 0.7 the next if the judge model or prompt changes. Scores from different frameworks or versions are not comparable.'],
      c: ['warn', 'Pin the judge model and prompt version, and only compare scores produced by the same judge.'],
      o: { ctx: { l: 'CONTEXT (stale)', t: '[1] 2024 policy: refunds within 60 days.' }, ans: { s: 'bad', t: 'Refunds within 60 days. [1]' }, out: { s: 'bad', t: 'faithfulness 1.0 ✓\ncorrectness 0.0 ✗ (policy changed)' } }, f: [['ctx', 'judge', 'bad', 'stale'], ['ans', 'judge', 'good'], ['judge', 'out', 'bad']], d: ['- Faithful to an outdated source'], m: ['1.0', '0.95', '0.67', '!0.0'] },
    { tag: 'CASE', n: 'Diagnose', h: 'Case: using the metrics together to find the fault',
      p: ['Each metric alone is ambiguous. Read together, they point at the broken component. Low context recall means retrieval missed. Good context with low faithfulness means the generator drifted. High faithfulness with low correctness means the sources themselves are stale or wrong.', 'This table is a standard interview answer to "your RAG bot gives wrong answers: how do you debug it?"'],
      c: ['key', 'Name the pattern, then the component, then the fix.'],
      o: { ctx: { l: 'CONTEXT', t: '[1] Refunds within 30 days with receipt.\n[2] Opened electronics: store credit only.' }, ans: { s: '', t: 'Which metric is low?' }, out: { s: '', l: 'DIAGNOSIS', t: 'context recall ↓ → retrieval\nfaithfulness ↓ → generation\ncorrectness ↓ only → sources' } }, f: [['ctx', 'judge', 'good'], ['ans', 'judge', 'acc2'], ['judge', 'out', 'acc2']],
      table: [['Pattern', 'Broken part', 'First fix'], ['Low context recall', 'Retrieval', 'Chunking, hybrid search, query rewrite'], ['Good context, low faithfulness', 'Generation', 'Grounding prompt, citations, model'], ['High faithfulness, low correctness', 'Source data', 'Remove stale docs, fix ingestion'], ['Low answer relevance', 'Prompt', 'Less hedging, answer the question first'], ['Low context precision', 'Ranking', 'Re-ranker, smaller k']] },
    { tag: 'SOLUTION', n: 'Code checks', h: 'Cheap deterministic checks on every answer',
      p: ['Some things need no judge: every citation ID exists in the context, the answer has at least one citation, numbers in the answer appear in the sources, the output parses as JSON, length and latency are within budget, banned phrases are absent.', 'They are free, instant and never noisy, so run them on every case and every production answer.'],
      c: ['tip', 'A citation pointing at [7] when only 4 sources were given is a guaranteed hallucination. Catch it with one line of code.'],
      o: { judge: { l: 'Code checks', i: 'code', sub: 'IDs · numbers · format' }, ans: { s: 'good', t: 'Opened electronics get store credit only, within 30 days. [1][2]' }, out: { s: 'good', t: 'citations valid ✓ · numbers in sources ✓\nlength 14 words ✓ · 1.2 s ✓' } }, f: [['ctx', 'judge', 'good'], ['ans', 'judge', 'good'], ['judge', 'out', 'good']] },
    { tag: 'CONCEPT', n: 'When not to', h: 'Where these metrics don’t apply',
      p: ['Faithfulness only makes sense when there **is** a context: for a plain chatbot or a creative writing task it measures nothing. For open-ended outputs (an email draft, a summary style), rubric or pairwise judging (next lesson) fits better than claim checks.', 'And don’t chase 1.0 on every metric: a bot that refuses whenever it’s unsure scores perfect faithfulness and frustrates users.'],
      c: ['tip', 'Choose metrics per use case, and always pair a "don’t say wrong things" metric with a "do answer" metric.'],
      o: { judge: { l: 'Judge', i: 'check', sub: 'claims vs context' }, ctx: { l: 'CONTEXT', t: '(none: creative writing task)' }, ans: { s: '', t: 'Write a friendly apology email for a late order.' }, out: { s: '', l: 'BETTER FIT', t: 'faithfulness: n/a\n→ rubric (tone, length) or pairwise' } }, f: [['ans', 'judge', 'acc2'], ['judge', 'out', 'dim']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: generation metrics',
      table: [['Metric', 'Question', 'Needs'], ['Faithfulness', 'Supported by context?', 'Context'], ['Answer relevance', 'Addresses the question?', 'Question'], ['Context precision', 'Context useful?', 'Context'], ['Context recall', 'Context complete?', 'Reference'], ['Correctness', 'Matches truth?', 'Reference'], ['Code checks', 'Valid IDs, numbers, format?', 'Nothing extra']],
      c: ['tip', 'Track faithfulness and relevance on every run; add correctness where references exist; run code checks always.'],
      o: { ctx: { l: 'CONTEXT', t: '[1] Refunds within 30 days with receipt.\n[2] Opened electronics: store credit only.' }, ans: { s: 'good', t: 'Opened electronics get store credit only, within 30 days. [1][2]' }, out: { s: 'good', l: 'SCORES', t: 'faithfulness 1.0 · relevance 0.95\ncontext precision 0.67 · correctness 0.9' } }, f: [['ctx', 'judge', 'good'], ['ans', 'judge', 'good'], ['judge', 'out', 'good']], m: ['+1.0', '+0.95', '0.67', '+0.9'] },
  ],
  code: { title: 'CHECKS + JUDGE', src: `import re

def citation_check(answer: str, n_sources: int) -> bool:
    ids = [int(i) for i in re.findall(r"\\[(\\d+)\\]", answer)]
    return bool(ids) and all(1 <= i <= n_sources for i in ids)

def numbers_supported(answer: str, context: str) -> bool:
    return all(n in context for n in re.findall(r"\\d+(?:[.,]\\d+)?", answer))

FAITHFULNESS_PROMPT = """List each factual claim in ANSWER. For each, say SUPPORTED if CONTEXT
implies it, otherwise UNSUPPORTED. Return JSON: [{"claim": ..., "verdict": ...}]"""

def faithfulness(judge, context, answer):
    verdicts = judge(FAITHFULNESS_PROMPT, context=context, answer=answer)
    return sum(v["verdict"] == "SUPPORTED" for v in verdicts) / max(len(verdicts), 1)` },
  quiz: [
    ['Answer adds a fact not in the context. Which metric drops?', ['Recall@k', 'Faithfulness', 'MRR'], 1, 'Unsupported claims lower faithfulness.'],
    ['Faithful but evasive answer fails which metric?', ['Answer relevance', 'Context recall', 'Faithfulness'], 0, 'It doesn’t address the question.'],
    ['Faithfulness is high but correctness is low. Where is the fault most likely?', ['The generator', 'The source documents (stale or wrong)', 'The re-ranker'], 1, 'The model faithfully repeated sources that are themselves wrong.'],
  ],
},

'llm-as-judge': {
  min: 11,
  learn: ['Write a clear grading rubric with binary decisions', 'Know judge biases and how to counter them', 'Validate the judge against human labels with real numbers', 'Use pairwise comparisons', 'Choose the judge model, and know when not to use one'],
  met: ['Judge agreement', 'Scale', 'Bias checks', 'Cost / eval'],
  nodes: {
    out: { k: 'text', x: 190, y: 130, w: 320, l: 'OUTPUT TO GRADE', t: 'Opened electronics get store credit only. [2]' },
    judge: { x: 520, y: 130, l: 'Judge LLM', i: 'scale', w: 170 },
    rub: { k: 'text', x: 190, y: 350, w: 320, l: 'RUBRIC', t: 'Rate 1–10 how good this is.' },
    res: { k: 'text', x: 840, y: 130, w: 260, l: 'VERDICT', t: '7/10' },
    human: { x: 840, y: 350, l: 'Human labels', i: 'user', sub: '100 examples', w: 190 },
  },
  steps: [
    { tag: 'SETUP', n: 'Scale problem', h: 'Humans can’t grade 10,000 answers',
      p: ['Many qualities, like faithfulness, helpfulness and tone, can’t be checked with code. Humans are accurate but slow and expensive.', 'An LLM judge can grade thousands in minutes.'],
      c: ['key', 'LLM-as-judge = a model applying your rubric. It’s only as good as the rubric and its validation.'],
      show: ['out', 'judge', 'rub', 'res'], f: [['out', 'judge', 'good'], ['rub', 'judge', 'acc2'], ['judge', 'res', 'good']], m: ['?', '1–10', 'none', '$0.002'] },
    { tag: 'PROBLEM', n: 'Vague rubric', h: '"Rate 1–10" gives noise',
      p: ['What’s the difference between a 6 and a 7? The judge doesn’t know either. Scores cluster around 7–8 and vary between runs.', 'A score that moves by 2 points when nothing changed can’t detect a real 2-point regression.'],
      c: ['warn', 'Vague scales produce confident-looking numbers with no signal.'],
      o: { res: { s: 'bad', t: 'run 1: 7 · run 2: 8 · run 3: 6' } }, m: ['!0.41', '1–10', 'none', '$0.002'] },
    { tag: 'CONCEPT', n: 'Biases', h: 'Known judge biases',
      p: ['**Verbosity:** longer answers score higher even when they add nothing. **Position:** in A-vs-B comparisons, the first (or second) option wins more often regardless of content. **Self-preference:** a judge tends to favour outputs written in its own model family’s style.', 'Judges are also swayed by confident tone and by answers that look well formatted.'],
      c: ['warn', 'Every bias has a design counter. Build the counters in from the start.'],
      o: { res: { s: 'bad', l: 'BIASED', t: 'long answer: 8 · short correct answer: 6' } },
      table: [['Bias', 'Symptom', 'Counter'], ['Verbosity', 'Long answers win', 'Criteria that penalise padding; length-matched pairs'], ['Position', 'First option wins', 'Run both orders, require agreement'], ['Self-preference', 'Own style wins', 'Judge from a different model family'], ['Tone / format', 'Confident = correct', 'Judge facts against context, not style']] },
    { tag: 'SOLUTION', n: 'Rubric', h: 'Specific criteria, binary decisions',
      p: ['Ask one question at a time with a clear definition: "Is every factual claim supported by the context? Answer PASS or FAIL, then explain which claims fail." Binary or 3-point scales are far more consistent.', 'Ask for reasoning *before* the verdict.'],
      c: ['tip', 'One judge per criterion beats one judge scoring everything.'],
      o: { rub: { t: 'Criterion: faithfulness. PASS if every claim is supported by CONTEXT, else FAIL. Reason first, then verdict.' }, res: { s: 'good', l: 'VERDICT', t: 'Reason: claim "store credit" supported by [2].\nVerdict: PASS' } }, m: ['0.78', '+PASS/FAIL', 'some', '$0.003'] },
    { tag: 'SOLUTION', n: 'Anchors', h: 'Anchor the judge with examples and structure',
      p: ['Add 3–5 labelled examples to the judge prompt, especially **borderline** ones ("mentions a number not in the sources → FAIL"). Ask for structured output, e.g. `{"reason": ..., "verdict": "PASS"}`, so results parse reliably.', 'Set temperature to 0 and pin the judge model version.'],
      c: ['tip', 'Take the examples from cases where the judge and humans disagreed. That is where the rubric was unclear.'],
      o: { rub: { l: 'RUBRIC + EXAMPLES', t: 'PASS/FAIL faithfulness + 4 labelled borderline examples · JSON output · temp 0' }, res: { t: '{"reason": "all claims in [2]", "verdict": "PASS"}' } }, m: ['0.84', 'PASS/FAIL', 'some', '$0.004'] },
    { tag: 'SOLUTION', n: 'Validate', h: 'Validate the judge against humans',
      p: ['Have humans label ~100 examples. Run the judge on the same set and measure agreement (accuracy, Cohen’s kappa). Iterate on the rubric until agreement is high.', 'Re-check when you change the judge model.'],
      c: ['key', 'An unvalidated judge is an opinion generator. Measure its agreement with people.'],
      add: ['human'], f: [['out', 'judge', 'good'], ['rub', 'judge', 'acc2'], ['judge', 'res', 'good'], ['human', 'res', 'acc2', 'compare']], d: ['~ Agreement 0.41 → 0.89'], m: ['+0.89', 'PASS/FAIL', 'validated', '$0.004'] },
    { tag: 'CASE', n: 'Confusion matrix', h: 'Case: what "89% agreement" actually contains',
      p: ['On 100 human-labelled answers, the judge agreed 89 times. The confusion matrix shows the 11 disagreements: 4 answers the judge passed that humans failed, and 7 the judge failed that humans passed.', 'Agreement by chance would already be about 54% (both mostly say PASS), so Cohen’s kappa, which corrects for that, is **0.76**: substantial, not perfect. The 4 false passes are the dangerous ones: read them and add them as rubric examples.'],
      c: ['key', 'Look at *which* errors the judge makes. Missing real failures is worse than flagging good answers.'],
      o: { human: { s: 'good', sub: '100 labelled' }, res: { l: 'AGREEMENT', t: 'accuracy 0.89 · kappa 0.76\n4 false PASS · 7 false FAIL' } },
      table: [['', 'Human: PASS', 'Human: FAIL'], ['Judge: PASS', '58', '4 (missed failures)'], ['Judge: FAIL', '7 (false alarms)', '31']], m: ['0.89', 'PASS/FAIL', 'validated', '$0.004'] },
    { tag: 'SOLUTION', n: 'Pairwise', h: 'Pairwise: A or B?',
      p: ['For subjective qualities, ask "which answer is better, A or B?" instead of absolute scores. Swap the order and run twice to cancel position bias.', 'Great for comparing two prompt versions: report the win rate of the new version over the old one.'],
      c: ['tip', 'Count a win only if the judge prefers the same answer in both orders; otherwise call it a tie.'],
      o: { out: { l: 'A vs B', t: 'A: old prompt answer\nB: new prompt answer' }, res: { s: 'good', l: 'PAIRWISE', t: 'A,B order: B · B,A order: B → B wins\nnew prompt wins 61%, ties 22%' } }, f: [['out', 'judge', 'good', 'both orders'], ['rub', 'judge', 'acc2'], ['judge', 'res', 'good'], ['human', 'res', 'dim']] },
    { tag: 'TRADE-OFF', n: 'Judge cost', h: 'Which model should judge, and what it costs',
      p: ['A strong model judges more reliably but costs more per call. A suite of 300 cases × 3 criteria = **900 judge calls** per run; at ~1,500 tokens each that is ~1.4M tokens, a few dollars with a mid-size model, run on every pull request.', 'Use a strong judge for validation and hard criteria, a cheaper one for simple checks, and re-measure agreement whenever you switch.'],
      c: ['warn', 'Don’t judge with the same model and prompt you are testing: self-preference inflates scores.'],
      o: { judge: { s: 'hot', sub: '900 calls / run' }, res: { l: 'COST', t: '300 cases × 3 criteria = 900 calls\n≈ 1.4M tokens per run' } }, m: ['0.89', 'PASS/FAIL', 'validated', '!$3 / run'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to use an LLM judge',
      p: ['If code can check it (valid JSON, the right number, a citation ID that exists, a required phrase), use code: it is exact and free. If the decision is high-stakes (medical, legal, a launch decision), use the judge to triage and humans to decide.', 'And if you can’t get decent agreement with humans after a few rubric iterations, the criterion itself is probably too vague to automate.'],
      c: ['tip', 'In an interview: "code first, LLM judge where code can’t, validated against human labels."'],
      o: { judge: { s: '', l: 'Code check', i: 'code', sub: 'exact · free' }, rub: { t: 'Is the order number in the answer equal to the one in the ticket? (string compare)' }, res: { s: 'good', l: 'VERDICT', t: 'PASS (exact match, no judge needed)' } }, f: [['out', 'judge', 'good'], ['rub', 'judge', 'acc2'], ['judge', 'res', 'good']], m: ['1.0', 'exact', 'n/a', '+$0'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LLM-as-judge',
      table: [['Do', 'Don’t'], ['One criterion per judge', 'One vague overall score'], ['PASS/FAIL or 1–3', '1–10 scales'], ['Reason, then verdict, as JSON', 'Verdict only'], ['Borderline examples in the prompt', 'Zero guidance'], ['Validate vs humans (kappa)', 'Trust blindly'], ['Swap order (pairwise)', 'Ignore position bias'], ['Code where code can check', 'Judge everything']],
      c: ['tip', 'Treat the judge like any model: it needs its own eval.'],
      o: { judge: { l: 'Judge LLM', i: 'scale', sub: 'validated · pinned', s: 'good' }, out: { l: 'OUTPUT TO GRADE', t: 'Opened electronics get store credit only. [2]' }, rub: { l: 'RUBRIC + EXAMPLES', t: 'PASS/FAIL faithfulness + 4 labelled borderline examples · JSON output · temp 0' }, res: { s: 'good', l: 'VERDICT', t: '{"reason": "all claims in [2]", "verdict": "PASS"}' } }, f: [['out', 'judge', 'good'], ['rub', 'judge', 'acc2'], ['judge', 'res', 'good'], ['human', 'res', 'acc2', 'kappa 0.76']], m: ['+0.89', 'PASS/FAIL', '+validated', '$0.004'] },
  ],
  code: { title: 'JUDGE + AGREEMENT', src: `import json
from sklearn.metrics import cohen_kappa_score

RUBRIC = """You grade FAITHFULNESS. PASS only if every factual claim in ANSWER is
supported by CONTEXT. Think step by step, then output JSON:
{"reason": "<which claims fail, if any>", "verdict": "PASS" | "FAIL"}
Examples:
- Answer states a number not in CONTEXT -> FAIL
- Answer paraphrases CONTEXT accurately -> PASS"""

def judge(llm, context, answer):
    msg = llm.invoke(f"{RUBRIC}\\n\\nCONTEXT:\\n{context}\\n\\nANSWER:\\n{answer}", temperature=0)
    return json.loads(msg.content)["verdict"]

judge_labels = [judge(llm, c, a) for c, a in validation_set]
print(cohen_kappa_score(human_labels, judge_labels))      # aim for > 0.7` },
  quiz: [
    ['Most reliable judge format?', ['1–10 overall', 'Binary per criterion with reasoning first', 'Emoji ratings'], 1, 'Specific, binary criteria are consistent.'],
    ['How to counter position bias in pairwise judging?', ['Use temperature 1', 'Run both orders and require agreement', 'Always show A first'], 1, 'Swap and compare.'],
    ['Judge and humans agree 89%, but both say PASS most of the time. Which number tells you more?', ['Raw accuracy', 'Cohen’s kappa, which corrects for chance agreement', 'The judge’s average score'], 1, 'When one label dominates, raw agreement is inflated; kappa adjusts for it.'],
  ],
},

'golden-datasets': {
  min: 11,
  learn: ['Assemble a golden dataset and structure each case', 'Cover common, edge and must-pass cases in planned proportions', 'Generate synthetic cases carefully and avoid overfitting', 'Run evals in CI with thresholds that tolerate noise', 'Keep the dataset fresh and the runs affordable'],
  met: ['Cases', 'Coverage', 'CI gate', 'Freshness'],
  nodes: {
    src: { k: 'chips', x: 200, y: 110, w: 340, l: 'SOURCES', c: ['real user questions', 'support tickets', 'SME-written', 'synthetic (reviewed)', 'past failures'] },
    gold: { k: 'db', x: 560, y: 110, l: 'Golden dataset', i: 'db', sub: 'v14 · 320 cases', w: 210, h: 76 },
    ci: { x: 560, y: 340, l: 'CI pipeline', i: 'gear', sub: 'on every PR', w: 190 },
    gate: { k: 'text', x: 880, y: 340, w: 240, l: 'GATE', t: '—' },
    case: { k: 'text', x: 200, y: 350, w: 340, l: 'ONE CASE', t: 'id: pricing-017\nq: "How many users on Pro?"\nexpected: "25 users" · source: pricing.pdf §2\ntags: [pricing, table] · must_pass: true' },
  },
  steps: [
    { tag: 'SETUP', n: 'Golden set', h: 'A curated, trusted test set',
      p: ['A golden dataset is a versioned set of inputs with expected outputs (answers, sources, labels) that you trust. It’s the yardstick for every change.', 'Quality over quantity: 200 well-chosen cases beat 5,000 random ones.'],
      c: ['key', 'Golden = reviewed by someone who knows the domain.'],
      show: ['src', 'gold'], f: [['src', 'gold', 'good', 'curate']], m: ['320', '?', 'no', '?'] },
    { tag: 'CONCEPT', n: 'Anatomy', h: 'What one case contains',
      p: ['A useful case has an **id**, the **input** (question, and chat history if relevant), the **expected answer** or the facts it must contain, the **expected sources**, **tags** (category, difficulty) and a **must-pass** flag.', 'Expected sources let you score retrieval; expected facts let you score correctness; tags let you slice results.'],
      c: ['tip', 'Store cases as JSON or YAML in the repo, reviewed like code.'],
      add: ['case'], f: [['src', 'gold', 'good', 'curate'], ['gold', 'case', 'acc2']] },
    { tag: 'SOLUTION', n: 'Coverage', h: 'Cover the distribution and the edges',
      p: ['Mix: common questions (by real frequency), hard edge cases (negations, multi-part, ambiguous), adversarial inputs, out-of-scope questions that should be refused, and **must-pass** cases.', 'Tag cases by category to see where you’re weak.'],
      c: ['tip', 'Include "the answer isn’t in the docs" cases. Correct refusals matter.'],
      o: { src: { hl: [0, 1, 4] } }, m: ['320', '+tagged', 'no', '?'] },
    { tag: 'CASE', n: 'Composition', h: 'Case: how one team split 320 cases',
      p: ['The team sampled real questions by frequency for the bulk, then deliberately over-represented the hard and risky categories so that a regression there moves the score visibly.', '25 must-pass cases cover things that would be embarrassing or harmful to get wrong: legal wording, prices, safety.'],
      c: ['key', 'Plan the mix on purpose. A purely random sample is 80% easy questions and hides the hard ones.'],
      o: { gold: { sub: 'v14 · 320 cases · 6 tags' }, case: { l: 'COMPOSITION', t: 'common 150 · edge 60 · multi-part 30\nout-of-scope 40 · adversarial 15 · must-pass 25' } },
      table: [['Category', 'Cases', 'Source'], ['Common questions', '150', 'Real logs, by frequency'], ['Edge cases (negation, ambiguity)', '60', 'Support tickets, SMEs'], ['Multi-part questions', '30', 'SMEs'], ['Out of scope (must refuse)', '40', 'Logs + written'], ['Adversarial / injection', '15', 'Red team'], ['Must-pass', '25', 'Product + legal']] },
    { tag: 'SOLUTION', n: 'Synthetic', h: 'Synthetic data, with review',
      p: ['An LLM can generate question/answer pairs from your documents to bootstrap coverage. But synthetic questions are often too clean and too easy: they reuse the document’s own wording, which makes retrieval look better than it is.', 'Have humans review and edit, rewrite some in users’ words, and mix with real traffic.'],
      c: ['warn', 'A suite of easy synthetic questions gives falsely high scores.'],
      o: { src: { hl: [3] }, case: { l: 'SYNTHETIC (before review)', t: 'q: "What is the store credit policy for opened electronics?" ← copies doc wording' } }, f: [['src', 'gold', 'good', 'review first']] },
    { tag: 'PROBLEM', n: 'Overfitting', h: 'Tuning to the test set',
      p: ['After 30 prompt tweaks that each nudged the golden score up, the suite scores 96% and real users see no improvement. The prompt has been fitted to these 320 questions.', 'Keep a **held-out** set that is never looked at while tuning, and never copy golden cases into few-shot examples.'],
      c: ['warn', 'If golden score and production metrics diverge, suspect overfitting first.'],
      o: { src: { hl: [] }, gold: { s: 'bad', sub: 'golden 96% · production flat' }, case: { s: 'bad', l: 'OVERFIT', t: 'golden: 82% → 96%\nheld-out: 81% → 83%' } }, f: [['src', 'gold', 'good'], ['gold', 'case', 'bad']], d: ['- Score gains don’t transfer'] },
    { tag: 'SOLUTION', n: 'CI gate', h: 'Run in CI with thresholds',
      p: ['On every pull request touching prompts, retrieval or models: run the suite, compare with main, and **fail the build** if a metric drops beyond a threshold or any must-pass case fails.', 'Post the comparison as a PR comment.'],
      c: ['key', 'Thresholds turn evals from reports into guardrails.'],
      add: ['ci', 'gate'], o: { gold: { s: '', sub: 'v14 · 320 cases + 80 held out' }, case: { s: '', l: 'ONE CASE', t: 'id: pricing-017\nq: "How many users on Pro?"\nexpected: "25 users" · source: pricing.pdf §2\ntags: [pricing, table] · must_pass: true' }, gate: { s: 'good', t: 'recall@5 0.91 (≥ 0.88 ✓)\nfaithfulness 0.94 (≥ 0.92 ✓)\nmust-pass 25/25 ✓' } }, f: [['gold', 'ci', 'good'], ['ci', 'gate', 'good']], d: ['+ CI gate on every PR'], m: ['320', 'tagged', '+yes', '?'] },
    { tag: 'PROBLEM', n: 'Flaky evals', h: 'When the gate fails for no reason',
      p: ['Run the same suite twice on the same code and LLM randomness moves faithfulness by ±1–2 points. A gate set exactly at the previous score fails half of all PRs by chance, and people learn to ignore it.', 'Use temperature 0 where possible, pin model versions, gate on a **tolerance** (e.g. no drop > 2 points), and keep must-pass cases strict.'],
      c: ['warn', 'A gate people ignore is worse than no gate. Make it fail only for real regressions.'],
      o: { gate: { s: 'bad', l: 'FLAKY', t: 'run 1: 0.94 ✓ · run 2: 0.92 ✗\n(same code)' }, ci: { s: 'hot' } }, f: [['gold', 'ci', 'good'], ['ci', 'gate', 'bad']], d: ['~ Gate: tolerance of 2 points, must-pass strict'] },
    { tag: 'SOLUTION', n: 'Freshness', h: 'Keep it fresh',
      p: ['Docs and products change; expected answers go stale. Review the set periodically, add cases from production failures, retire outdated ones, and version the dataset.', 'Record which dataset version produced which score, so old and new numbers are never compared by mistake.'],
      c: ['tip', 'Monthly: sample 20 new production questions and add the interesting ones.'],
      o: { ci: { s: '' }, gold: { sub: 'v15 · +20 new · −6 retired' }, gate: { s: 'good', l: 'GATE', t: 'dataset v15 · scores not comparable with v14' } }, f: [['src', 'gold', 'good', 'monthly'], ['gold', 'ci', 'good'], ['ci', 'gate', 'good']], m: ['334', 'tagged', 'yes', '+monthly'] },
    { tag: 'TRADE-OFF', n: 'Run cost', h: 'Not every run needs the whole suite',
      p: ['The full suite with LLM judges takes ~8 minutes and a few dollars per run. On every commit that adds up, and slow CI gets skipped.', 'Run a fast **smoke subset** (must-pass + 40 sampled cases) on each PR, the **full** suite nightly and before releases. Skip evals entirely for changes that can’t affect behaviour (docs, styling).'],
      c: ['tip', 'Cache outputs per (case, prompt version, model) so unchanged cases aren’t re-run.'],
      o: { ci: { sub: 'PR: smoke · nightly: full' }, gate: { l: 'RUNS', t: 'PR smoke: 65 cases · 90 s\nnightly full: 400 cases · 8 min' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: golden datasets',
      table: [['Practice', 'Why'], ['Structured cases (sources, tags, must-pass)', 'Score and slice'], ['Planned mix of real + edge + refusals', 'Representative and strict'], ['Reviewed synthetic', 'Coverage without false ease'], ['Held-out set', 'Catch overfitting'], ['CI thresholds with tolerance', 'Block real regressions only'], ['Versioning + refresh', 'Stay valid'], ['Smoke on PR, full nightly', 'Fast and affordable']],
      c: ['tip', 'Your golden dataset is the spec of your product. Maintain it like code.'],
      o: { gold: { s: 'good', sub: 'v15 · 334 cases + held-out' }, gate: { s: 'good', l: 'GATE', t: 'recall@5 0.91 ✓ · faithfulness 0.94 ✓\nmust-pass 25/25 ✓' } }, f: [['src', 'gold', 'good'], ['gold', 'case', 'acc2'], ['gold', 'ci', 'good'], ['ci', 'gate', 'good']], m: ['334', '+tagged', '+yes', '+monthly'] },
  ],
  code: { title: 'PYTEST GATE', src: `import json, pytest

CASES = [json.loads(l) for l in open("evals/golden_v15.jsonl")]
BASELINE = json.load(open("evals/baseline_main.json"))      # scores from main branch

@pytest.mark.parametrize("case", [c for c in CASES if c["must_pass"]], ids=lambda c: c["id"])
def test_must_pass(case):
    out = app(case["question"])
    assert all(fact.lower() in out.answer.lower() for fact in case["expected_facts"])

def test_no_regression():
    scores = run_suite(app, CASES)                          # faithfulness, recall@5, ...
    for metric, base in BASELINE.items():
        assert scores[metric] >= base - 0.02, f"{metric} dropped: {base:.3f} -> {scores[metric]:.3f}"` },
  quiz: [
    ['Risk of purely synthetic test sets?', ['Too hard', 'Too easy, inflating scores', 'Too expensive'], 1, 'Generated questions are often cleaner than real ones.'],
    ['What makes evals a guardrail?', ['Dashboards', 'CI thresholds that fail the build', 'More metrics'], 1, 'Blocking regressions changes behaviour.'],
    ['Golden score rose from 82% to 96% over many prompt tweaks; users noticed nothing. Best check?', ['Add more golden cases from the same source', 'Score a held-out set never used while tuning', 'Lower the CI threshold'], 1, 'A held-out set reveals overfitting to the golden questions.'],
  ],
},
};
