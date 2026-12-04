// Module 19 (Lang 7) · LangSmith
// Note: 'langsmith' here overrides the shorter original in m07.js (files load in order m07 → m19).
export default {
'langsmith': {
  min: 12,
  learn: ['Turn on tracing with environment variables', 'Read a trace as a tree of runs with tokens, cost and latency', 'Trace code that does not use LangChain', 'Turn traces into datasets and experiments', 'Keep traces safe: PII, retention, flushing'],
  met: ['Visibility', 'Dataset', 'Eval score', 'Feedback'],
  nodes: {
    user: { k: 'user', x: 100, y: 140, l: 'User', sub: 'refund question' },
    app: { x: 330, y: 140, l: 'Your app', i: 'code', sub: 'LangChain / LangGraph', w: 190 },
    ls: { x: 580, y: 140, l: 'LangSmith', i: 'chart', sub: 'project: support-bot', w: 180 },
    trace: { k: 'text', x: 850, y: 150, w: 260, l: 'TRACE', t: '—' },
    logs: { k: 'text', x: 300, y: 400, w: 260, l: 'APP LOGS', t: 'INFO answer sent (2.1 s)\nINFO answer sent (1.7 s)\n…no prompt, no chunks, no tokens' },
    ds: { k: 'db', x: 580, y: 380, l: 'Dataset', i: 'db', sub: 'inputs + references', w: 200, h: 76 },
    ev: { x: 850, y: 380, l: 'Experiment', i: 'check', sub: 'evaluators score runs', w: 200 },
  },
  steps: [
    { tag: 'SETUP', n: 'Black box', h: 'Debugging an LLM app blind',
      p: ['A user says the support bot gave a wrong refund answer. Which document chunks were retrieved? What exact prompt went to the model? Which step was slow? What did that one answer cost?', 'In a normal web app you would read the logs. In an LLM app the interesting part, the text going in and out of each step, is usually not logged at all.'],
      c: ['key', 'LLM apps fail in the *content* of intermediate steps, so you need to see that content.'],
      show: ['user', 'app'], f: [['user', 'app', 'acc2', 'refund?']], m: ['!none', '—', '—', '—'] },
    { tag: 'PROBLEM', n: 'Logs', h: 'Why print statements and logs are not enough',
      p: ['You could add `print()` around every call. It quickly turns into thousands of unstructured lines with no link between the retriever call and the model call of the same request, no token counts and no cost.', 'And you cannot easily search them for "every answer the user disliked last Tuesday".'],
      c: ['warn', 'Logs tell you *that* a request happened. You need *what each step saw and produced*.'],
      add: ['logs'], o: { logs: { s: 'bad' } }, f: [['user', 'app', 'acc2'], ['app', 'logs', 'bad', 'print()']], m: ['!logs only', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Tracing', h: 'Two environment variables, full traces',
      p: ['Set `LANGSMITH_TRACING=true` and `LANGSMITH_API_KEY`, and optionally `LANGSMITH_PROJECT` to group traces. Every LangChain and LangGraph run is now recorded automatically and sent to LangSmith.', 'The SDK sends traces from a background thread in batches, so your request does not wait for the upload.'],
      c: ['tip', 'Use one project per app and environment, for example `support-bot-prod` and `support-bot-dev`.'],
      add: ['ls', 'trace'], hide: ['logs'], o: { trace: { s: '', t: 'rag_chain · 1.8 s · 2,930 tok\n├ retriever 0.2 s · 4 docs\n├ prompt\n└ ChatAnthropic 1.5 s' } }, f: [['user', 'app', 'acc2'], ['app', 'ls', 'acc2', 'traces'], ['ls', 'trace', 'good']], d: ['+ Every run traced'], m: ['+full', '—', '—', '—'] },
    { tag: 'CONCEPT', n: 'Run tree', h: 'Reading a trace: a tree of runs',
      p: ['A **trace** is one request. Inside it, each step is a **run** with a type (`chain`, `llm`, `retriever`, `tool`), its inputs, outputs, start and end time, and for model runs the token counts and cost.', 'Runs nest, so the trace reads like a call stack. Add **tags** and **metadata** (user ID, prompt version, environment) so you can filter later: "all runs with prompt v4 for enterprise users".'],
      c: ['tip', 'Metadata you do not add today cannot be filtered on next month. Add user ID and version from day one.'],
      o: { trace: { s: '', t: 'chain rag_chain\n├ retriever (4 docs)\n├ prompt (chain)\n└ llm: 2,930 tok · $0.011\ntags: prod · v4' } }, f: [['app', 'ls', 'acc2'], ['ls', 'trace', 'good', 'run tree']], m: ['full', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Any code', h: 'Tracing code that is not LangChain',
      p: ['Decorate your own functions with `@traceable` and they appear as runs, nested correctly. Wrap the provider client with `wrap_anthropic(Anthropic())` or `wrap_openai(...)` so raw SDK calls are traced with tokens.', 'LangSmith also accepts **OpenTelemetry** traces, so apps already instrumented with OTel can send to it.'],
      c: ['key', 'LangSmith is framework-agnostic: LangChain just makes tracing automatic.'],
      o: { app: { sub: '@traceable · wrapped client' }, trace: { s: '', t: 'answer_question 1.6 s\n├ search_docs 0.2 s\n└ messages.create 1.3 s' } }, f: [['user', 'app', 'acc2'], ['app', 'ls', 'acc2', '@traceable'], ['ls', 'trace', 'good']], m: ['full', '—', '—', '—'] },
    { tag: 'CASE', n: 'Debug', h: 'Case: finding the bad refund answer',
      p: ['A support bot handles about **12,000 conversations a day**. A customer reports a wrong refund answer. The engineer filters traces by that user and time, opens the run and expands the retriever: the 4 chunks are about shipping and careers, not refunds. The model faithfully summarised the wrong context. It is a **retrieval** failure, not a prompt failure.', 'They open the model run in the **playground**, paste the correct policy chunk and confirm the answer becomes right, before changing any code.'],
      c: ['tip', 'Traces turn "the bot is sometimes wrong" into "the retriever returned X for input Y".'],
      table: [['Measure (one team, 2 months)', 'Logs only', 'With traces'], ['Time to root cause, per report', '~2 hours', '~4 minutes'], ['Bad answers explained', '3 of 10', '9 of 10'], ['Wasted fixes (wrong layer changed)', '4', '0'], ['Added request latency', '—', 'not measurable (async upload)']],
      o: { app: { sub: 'LangChain / LangGraph' }, trace: { s: 'bad', t: 'rag_chain ✗ user 👎\n├ retriever: shipping §1 ✗\n│   careers §4 ✗\n└ llm: faithful to bad context' } }, f: [['user', 'app', 'bad', 'wrong answer'], ['app', 'ls', 'acc2'], ['ls', 'trace', 'bad', 'open run']], m: ['full', '—', '—', '!1 report'] },
    { tag: 'SOLUTION', n: 'Datasets', h: 'Turn traces into datasets',
      p: ['Add interesting runs to a **dataset**: failures, edge cases and typical questions, each with a reference answer you write or correct. You can also upload a CSV or create examples with `client.create_example`.', 'This dataset becomes your regression suite: the refund bug is now a test case that every future version must pass.'],
      c: ['key', 'The best eval examples come from real traffic, especially real failures.'],
      add: ['ds'], o: { trace: { s: '' } }, f: [['app', 'ls', 'acc2'], ['ls', 'trace', 'good'], ['trace', 'ds', 'good', 'add to dataset']], d: ['+ 120 examples from traces'], m: ['full', '+120', '—', '—'] },
    { tag: 'SOLUTION', n: 'Evaluate', h: 'Run experiments with evaluators',
      p: ['`client.evaluate(target, data="refund-qa", evaluators=[correctness, has_citation])` runs your app on every example and scores each output, with code checks or an LLM judge. Each run is stored as an **experiment**.', 'Compare experiments side by side: prompt v3 against v4, or chunk size 400 against 800. The next lesson goes deep on this.'],
      c: ['tip', 'Run a small evaluation in CI on every change to prompts, models or retrieval settings.'],
      add: ['ev'], f: [['ds', 'ev', 'good', 'examples'], ['app', 'ev', 'acc2', 'target'], ['ev', 'ls', 'good', 'scores']], d: ['+ v4 vs v3: +6 points correctness'], m: ['full', '120', '+0.86', '—'] },
    { tag: 'SOLUTION', n: 'Feedback', h: 'Monitor production and collect feedback',
      p: ['Return the run ID to your frontend. When the user clicks thumbs up or down, call `client.create_feedback(run_id, key="user_score", score=1)` and the score is attached to that exact trace.', 'Dashboards then show latency, cost, errors and feedback over time. Lesson 3 covers online evaluators, rules and alerts.'],
      c: ['tip', 'Feedback tied to a trace is far more useful than a survey: you can open exactly what the user saw.'],
      o: { trace: { s: 'good', t: 'p50 1.6 s · p95 4.2 s\ncost/day $18.40\n👍 91% · 👎 9%' } }, f: [['user', 'app', 'good', '👍 / 👎'], ['app', 'ls', 'acc2', 'feedback'], ['ls', 'trace', 'good']], m: ['full', '120', '0.86', '+91% 👍'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'What goes wrong with tracing',
      p: ['**Personal data**: traces store full prompts and answers, including names, emails and order details. Hide or mask them (`LANGSMITH_HIDE_INPUTS`, `LANGSMITH_HIDE_OUTPUTS`, or a masking function on the client) when they must not leave your system. **Lost traces**: in serverless functions the process can end before the background thread uploads; call `client.flush()` before returning. **Volume and cost**: tracing every request of a busy app adds up; sample with `LANGSMITH_TRACING_SAMPLING_RATE`. **Retention**: base traces are kept for a short period (14 days) unless upgraded to extended retention.', 'Check your plan’s current retention and pricing before relying on old traces for audits.'],
      c: ['warn', 'A trace store full of customer data is a data store. Treat access to it like access to your production database.'],
      o: { trace: { s: 'bad', t: 'input: "I am Ana, card 4…"\nemail: ana@… ✗ stored\ntrace lost: lambda exited ✗' } }, f: [['app', 'ls', 'bad', 'PII + no flush'], ['ls', 'trace', 'bad']], m: ['!PII', '120', '0.86', '91%'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When LangSmith is not the right choice',
      p: ['A one-off script you run once does not need a tracing platform. If data may not leave your network, LangSmith offers a self-hosted option, or you can send OpenTelemetry traces to a tool you already run; open-source alternatives such as Langfuse and Arize Phoenix exist too.', 'Interview angle: "Trace from day one with metadata; turn failures into datasets; evaluate every change; attach user feedback to traces; mask personal data and flush in serverless."'],
      c: ['tip', 'The tool matters less than the habit: trace everything, and turn failures into tests.'],
      hide: ['ds', 'ev'], o: { trace: { s: '', t: 'options:\n• LangSmith cloud\n• LangSmith self-hosted\n• OTel → your own backend' }, ls: { s: 'dim', sub: 'one of several options' } }, f: [['app', 'ls', 'dim', 'or OTel']], m: ['full', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LangSmith',
      table: [['Feature', 'Use'], ['Tracing', 'Env vars; @traceable; wrapped clients; OTel'], ['Run tree', 'Inputs, outputs, tokens, cost, latency per step'], ['Playground', 'Re-run a model call with edits'], ['Datasets', 'Real failures become test cases'], ['Experiments', 'Compare versions with evaluators'], ['Feedback', 'create_feedback on the run ID'], ['Safety', 'Mask PII, flush, sample, mind retention']],
      c: ['key', 'Turn tracing on from day one: it is cheap insight and the raw material for your evaluations.'],
      add: ['ds', 'ev'], o: { ls: { s: 'good', sub: 'project: support-bot' }, trace: { s: 'good', t: 'rag_chain · 1.8 s · 2,930 tok\n├ retriever 0.2 s · 4 docs\n└ llm 1.5 s · 👍' } }, f: [['user', 'app', 'acc2'], ['app', 'ls', 'acc2'], ['ls', 'trace', 'good'], ['trace', 'ds', 'good'], ['ds', 'ev', 'good']], m: ['+full', '+120', '+0.86', '+91% 👍'] },
  ],
  code: { title: 'LANGSMITH', src: `import os
os.environ["LANGSMITH_TRACING"] = "true"          # + LANGSMITH_API_KEY, LANGSMITH_PROJECT
from anthropic import Anthropic
from langsmith import Client, traceable
from langsmith.wrappers import wrap_anthropic

client = Client()
llm = wrap_anthropic(Anthropic())                 # raw SDK calls traced with tokens

@traceable(run_type="retriever")
def search_docs(q: str) -> list[str]:
    return vector_store.search(q, k=4)

@traceable(name="answer_question", metadata={"prompt_version": "v4"})
def answer(question: str) -> str:
    docs = search_docs(question)
    msg = llm.messages.create(model="claude-sonnet-5-5", max_tokens=400,
        messages=[{"role": "user", "content": f"Context: {docs}\\n\\nQ: {question}"}])
    return msg.content[0].text

def correctness(outputs, reference_outputs) -> bool:   # simple code evaluator
    return reference_outputs["answer"].lower() in outputs["output"].lower()

client.evaluate(lambda x: {"output": answer(x["question"])},
                data="refund-qa", evaluators=[correctness], experiment_prefix="prompt-v4")
client.flush()                                    # important in serverless functions` },
  quiz: [
    ['Fastest way to get traces from a LangGraph app?', ['Write a custom logger', 'Set LANGSMITH_TRACING=true and an API key', 'Wrap every node in print()'], 1, 'LangChain and LangGraph runs are traced automatically once tracing is enabled.'],
    ['A serverless function returns before its traces upload. What fixes it?', ['Increase the timeout of the model call', 'Call client.flush() before returning', 'Turn off batching in the model'], 1, 'The upload runs in a background thread that may be killed when the function exits.'],
    ['The retriever returned shipping chunks for a refund question. What kind of failure is this?', ['A prompt failure', 'A retrieval failure', 'A model outage'], 1, 'The model was faithful to the wrong context; the fix belongs in retrieval.'],
  ],
},

'ls-evaluation': {
  min: 12,
  learn: ['Build a dataset with splits and must-pass cases', 'Write code evaluators and calibrated LLM judges', 'Run and compare experiments, including pairwise', 'Evaluate agents by step and by trajectory', 'Gate changes in CI without overfitting'],
  met: ['Examples', 'Correctness', 'Faithfulness', 'Must-pass'],
  nodes: {
    ds: { k: 'db', x: 160, y: 140, l: 'Dataset', i: 'db', sub: 'refund-qa', w: 180, h: 76 },
    tgt: { x: 450, y: 140, l: 'Target', i: 'code', sub: 'refund bot v4', w: 180 },
    ev: { k: 'chips', x: 790, y: 140, w: 300, l: 'EVALUATORS', c: ['valid JSON (code)', 'cites a source (code)', 'correctness (judge)', 'faithfulness (judge)', 'latency < 3 s (code)'] },
    cmp: { k: 'text', x: 560, y: 400, w: 460, l: 'EXPERIMENTS', t: '—' },
    ci: { x: 160, y: 400, l: 'CI gate', i: 'shield', sub: 'smoke · must-pass', w: 170 },
    human: { k: 'user', x: 900, y: 400, l: 'Reviewer', sub: '100 labels' },
  },
  steps: [
    { tag: 'SETUP', n: 'Vibe check', h: 'Why "it looked fine" is not an evaluation',
      p: ['A team changes the refund prompt, tries 5 questions by hand, likes the answers and ships. A week later they learn that 1 in 8 refund answers now quotes the wrong time limit.', 'Five hand-picked questions cannot show a change that breaks 12% of cases. You need many examples, scored the same way every time.'],
      c: ['key', 'An evaluation is a fixed set of examples plus fixed scoring, run on every version.'],
      show: ['tgt', 'cmp'], o: { cmp: { s: 'bad', l: 'VIBE CHECK', t: 'tried 5 questions by hand → "looks good"\nshipped → 1 in 8 refund answers wrong ✗' } }, f: [['tgt', 'cmp', 'bad', '5 manual tries']], m: ['5', '?', '?', '?'] },
    { tag: 'SOLUTION', n: 'Dataset', h: 'Start with a dataset',
      p: ['A dataset is a list of examples: `inputs` (the question) and usually reference `outputs` (the correct answer, expected sources). Build it from real traces, hand-written edge cases and, sparingly, synthetic questions.', 'Tag **splits**: a fast "smoke" set for every commit, the "full" set nightly, and a small **must-pass** set of cases that must never break (legal limits, safety refusals).'],
      c: ['tip', 'Even 30 good examples beat zero. Grow the set every time production shows you a new failure.'],
      add: ['ds'], o: { cmp: { s: '', l: 'DATASET', t: 'refund-qa · 150 examples\nsplits: smoke 20 · full 150 · must-pass 12\nsources: 90 traces · 40 hand-written · 20 synthetic' } }, f: [['ds', 'tgt', 'good', 'inputs']], d: ['+ 150 examples, 12 must-pass'], m: ['+150', '?', '?', '12'] },
    { tag: 'SOLUTION', n: 'Code checks', h: 'Code evaluators: cheap and exact',
      p: ['An evaluator is a function that receives `inputs`, `outputs` and `reference_outputs` and returns a score or a pass/fail. **Code evaluators** check things a program can check: the output is valid JSON, it cites a source, it stays under 3 seconds, the refund amount matches the reference.', 'They are fast, free and give the same answer every time.'],
      c: ['tip', 'Use code checks wherever a rule can be written down. Save the LLM judge for what really needs judgement.'],
      add: ['ev'], o: { ev: { hl: [0, 1, 4] }, cmp: { s: '', l: 'CODE CHECKS', t: 'valid JSON 150/150 · cites source 141/150\nlatency < 3 s 147/150' } }, f: [['ds', 'tgt', 'good'], ['tgt', 'ev', 'good', 'outputs']], m: ['150', '?', '?', '12'] },
    { tag: 'SOLUTION', n: 'LLM judge', h: 'LLM-as-judge, calibrated against humans',
      p: ['For "is this answer correct?" or "is it supported by the retrieved context?" you use an **LLM judge**: a model with a grading prompt. The `openevals` package has ready-made judges such as correctness and hallucination prompts.', 'A judge is a model too, so **calibrate** it: have a person label 100 outputs, run the judge on the same 100, and measure agreement. Judges have known biases: they prefer longer answers, the first option shown, and text in their own style.'],
      c: ['warn', 'Do not trust a judge you have not compared with human labels. Fix its prompt until agreement is high.'],
      add: ['human'], o: { ev: { hl: [2, 3] }, cmp: { s: '', l: 'JUDGE CALIBRATION', t: 'judge vs 100 human labels: agreement 82%\nclearer rubric + 3 examples: agreement 93%' } }, f: [['tgt', 'ev', 'good'], ['human', 'ev', 'acc2', 'labels']], m: ['150', '?', '?', '12'] },
    { tag: 'SOLUTION', n: 'Experiment', h: 'Run an experiment',
      p: ['`client.evaluate(target, data="refund-qa", evaluators=[...], experiment_prefix="prompt-v4", max_concurrency=8)` runs every example through your app, scores each output and stores the whole thing as an **experiment**.', 'LLM outputs vary between runs, so use `num_repetitions=3` for important comparisons and look at the spread, not one number.'],
      c: ['tip', 'Name experiments after the change you made, so the history reads like a changelog.'],
      hide: ['human'], o: { ev: { hl: [] }, cmp: { s: '', l: 'EXPERIMENTS', t: 'prompt-v3: correctness 0.81 · faithfulness 0.88\nprompt-v4: correctness 0.87 · faithfulness 0.91 ▲' } }, f: [['ds', 'tgt', 'good'], ['tgt', 'ev', 'good'], ['ev', 'cmp', 'good', 'scores']], d: ['+ v4 beats v3 on both averages'], m: ['150', '+0.87', '+0.91', '12'] },
    { tag: 'SOLUTION', n: 'Compare', h: 'Read the regressions, not just the average',
      p: ['The comparison view shows each example side by side. v4 improved 14 examples and broke 8, and 2 of the 8 are must-pass cases. The average went up while two legally important answers got worse.', '**Pairwise** evaluation helps when absolute scores are fuzzy: a judge sees the v3 and v4 answers to the same question and picks the better one (shuffle the order to avoid position bias).'],
      c: ['warn', 'An average can rise while critical examples break. Check must-pass cases explicitly.'],
      o: { cmp: { s: 'bad', l: 'V4 vs V3 PER EXAMPLE', t: '14 better · 128 same · 8 worse\n2 of the 8 worse are must-pass ✗' } }, f: [['ev', 'cmp', 'bad', 'regressions']], m: ['150', '0.87', '0.91', '!10/12'] },
    { tag: 'SOLUTION', n: 'Agents', h: 'Evaluating agents: answer, step, trajectory',
      p: ['For an agent, the final answer can be right for the wrong reason. Evaluate three levels: the **final response**, a **single step** (does the router pick the right tool for this input?), and the **trajectory**, the sequence of tool calls.', 'The `agentevals` package has trajectory evaluators that compare actual tool calls with an expected list, strictly or loosely (same tools in any order).'],
      c: ['tip', 'Single-step tests are fast and pinpoint the broken node; trajectory tests catch loops and skipped checks.'],
      o: { tgt: { sub: 'refund agent (tools)' }, ev: { c: ['final answer', 'single step: router', 'trajectory match', 'no tool loops'], hl: [2] }, cmp: { s: 'bad', l: 'TRAJECTORY', t: 'expected: lookup_order → check_policy → refund\nactual:   lookup_order → refund ✗ skipped policy' } }, f: [['ds', 'tgt', 'good'], ['tgt', 'ev', 'acc2', 'tool calls']], m: ['150', '0.87', '0.91', '10/12'] },
    { tag: 'SOLUTION', n: 'CI gate', h: 'Gate every change in CI',
      p: ['Run the smoke split and the must-pass split on every pull request that touches prompts, models or retrieval. LangSmith’s pytest integration (`@pytest.mark.langsmith`) logs each test as an example, or call `evaluate()` from a CI script.', 'Fail the build if any must-pass case fails or a score drops below a threshold. Run the full set nightly, because it is slower and costs more.'],
      c: ['key', 'Gates turn evaluation from a report people may read into a rule the pipeline enforces.'],
      add: ['ci'], o: { tgt: { sub: 'refund bot v4.1' }, ev: { c: ['valid JSON (code)', 'cites a source (code)', 'correctness (judge)', 'faithfulness (judge)', 'latency < 3 s (code)'], hl: [] }, cmp: { s: 'good', l: 'PULL REQUEST CHECK', t: 'smoke 20/20 · must-pass 12/12 ✓\ncorrectness 0.88 ≥ 0.85 threshold ✓' } }, f: [['ds', 'ci', 'good', 'smoke + must-pass'], ['ci', 'tgt', 'acc2', 'run'], ['ci', 'cmp', 'good', 'gate']], m: ['150', '+0.88', '0.91', '+12/12'] },
    { tag: 'CASE', n: 'Measured', h: 'Case: one quarter of evaluating a refund bot',
      p: ['A team ran this setup for one quarter on a refund assistant. Each full run of 150 examples took about **3 minutes** with `max_concurrency=8` and cost about **$1.90** in model and judge tokens; the smoke run took 25 seconds.', 'The CI gate blocked 6 of 41 prompt and model changes. Two of those six had a higher average score but broke must-pass cases, exactly the kind a vibe check misses.'],
      c: ['key', 'A few dollars per run is cheap insurance compared with one wrong refund policy reaching customers.'],
      table: [['Measure (one quarter)', 'Before (vibe checks)', 'With eval + CI gate'], ['Changes shipped', '23', '41'], ['Regressions reaching users', '5', '1'], ['Cost per full eval run', '—', '~$1.90'], ['Time per full run', '—', '~3 min'], ['Changes blocked by gate', '—', '6 (2 had a higher average)']],
      o: { cmp: { s: 'good', l: 'QUARTER', t: '41 changes · 6 blocked · 1 regression reached users' } }, f: [['ds', 'ci', 'good'], ['ci', 'tgt', 'acc2'], ['tgt', 'ev', 'good'], ['ev', 'cmp', 'good', 'trend']], m: ['+150', '0.88', '0.91', '12/12'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'How evaluations mislead',
      p: ['**Overfitting**: after months of tuning against the same 150 examples, scores rise while real quality does not; keep a held-out set you rarely look at. **Stale data**: the dataset reflects last year’s questions; keep adding fresh traces. **Judge drift**: changing the judge model changes every score, so do not compare experiments scored by different judges. **Noise**: a 1-point difference on 150 examples is often random; repeat runs before celebrating.', 'And a dataset with wrong reference answers silently punishes correct outputs. Review references like code.'],
      c: ['warn', 'A score is only as good as its dataset and its judge. Version both.'],
      o: { ev: { hl: [2, 3] }, cmp: { s: 'bad', l: 'MISLEADING', t: 'score 0.93 on tuned set · 0.79 on held-out ✗\njudge model changed mid-quarter: scores not comparable' } }, f: [['ds', 'tgt', 'bad', 'tuned on'], ['ev', 'cmp', 'bad']], m: ['150', '!0.79', '0.91', '12/12'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When a full evaluation pipeline is too much',
      p: ['A prototype that changes daily does not need a 150-example suite yet; 20 smoke examples are enough. If outputs are deterministic (a classifier with fixed labels), ordinary unit tests and an accuracy number may be all you need. And an LLM judge is wasted where a code check works.', 'Interview angle: "Dataset from real traces with must-pass cases; code checks first, calibrated judges second; experiments with repetitions; per-example comparison; CI gate on smoke and must-pass; held-out set against overfitting."'],
      c: ['tip', 'Match the effort to the stakes: the riskier the answer, the more examples and the stricter the gate.'],
      hide: ['ci'], o: { ev: { hl: [0, 1] }, cmp: { s: '', l: 'RIGHT-SIZED', t: 'prototype: 20 smoke examples + 2 code checks\nproduction: full set + judges + CI gate' } }, f: [['ds', 'tgt', 'dim', '20 examples'], ['tgt', 'ev', 'dim']], m: ['20', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: evaluation in LangSmith',
      table: [['Piece', 'What'], ['Dataset', 'Inputs + references; smoke, full, must-pass'], ['Code evaluator', 'Exact, free, deterministic'], ['LLM judge', 'Calibrate against human labels'], ['Experiment', 'evaluate(); repeat for noisy outputs'], ['Comparison', 'Per-example diffs, pairwise'], ['Agents', 'Answer, single step, trajectory'], ['CI gate', 'Block on must-pass and thresholds']],
      c: ['key', 'Wire `evaluate()` into CI so every prompt or model change gets a score before it ships.'],
      add: ['ci'], o: { ev: { hl: [] }, cmp: { s: 'good', l: 'EXPERIMENTS', t: 'prompt-v4.1: correctness 0.88 · faithfulness 0.91\nmust-pass 12/12 ✓' } }, f: [['ds', 'tgt', 'good'], ['tgt', 'ev', 'good'], ['ev', 'cmp', 'good'], ['ci', 'tgt', 'acc2']], m: ['+150', '+0.88', '+0.91', '+12/12'] },
  ],
  code: { title: 'LANGSMITH EVALUATION', src: `from langsmith import Client
from openevals.llm import create_llm_as_judge
from openevals.prompts import CORRECTNESS_PROMPT

client = Client()

correctness = create_llm_as_judge(prompt=CORRECTNESS_PROMPT,
                                  model="anthropic:claude-sonnet-5-5",
                                  feedback_key="correctness")

def has_citation(outputs) -> bool:                    # code evaluator
    return "[" in outputs["answer"]

def target(inputs: dict) -> dict:
    return {"answer": refund_bot.invoke(inputs["question"])}

results = client.evaluate(
    target,
    data=client.list_examples(dataset_name="refund-qa", splits=["must-pass"]),
    evaluators=[correctness, has_citation],
    experiment_prefix="prompt-v4.1",
    max_concurrency=8,
    num_repetitions=3,                                # outputs vary between runs
)
df = results.to_pandas()
assert df["feedback.has_citation"].all(), "must-pass case lost its citation"` },
  quiz: [
    ['Cheapest, most repeatable kind of evaluator?', ['LLM judge', 'Code check', 'Human panel'], 1, 'Code checks are fast, free and deterministic.'],
    ['The average score rose. What else must you check?', ['Nothing', 'Per-example regressions, especially must-pass cases', 'Only token counts'], 1, 'Averages hide regressions on important examples.'],
    ['Why measure agreement between an LLM judge and human labels?', ['To make the judge faster', 'Because the judge is a model with its own errors and biases', 'LangSmith requires it'], 1, 'An uncalibrated judge can reward the wrong things, such as length.'],
  ],
},

'ls-monitoring': {
  min: 12,
  learn: ['Explain why offline evals are not enough after launch', 'Track latency, cost, errors and feedback on dashboards', 'Score live traffic with sampled online evaluators', 'Route failures to annotation queues and datasets with rules', 'Set alerts without drowning in them'],
  met: ['p95 latency', 'Cost / day', 'Error rate', '👍 rate'],
  nodes: {
    user: { k: 'user', x: 90, y: 200, l: 'Users', sub: '9k chats/day' },
    prod: { x: 290, y: 200, l: 'Production app', i: 'server', w: 170 },
    ls: { x: 540, y: 200, l: 'LangSmith project', i: 'chart', sub: 'support-bot-prod', w: 200 },
    dash: { k: 'text', x: 850, y: 100, w: 260, l: 'DASHBOARD', t: '—' },
    rules: { k: 'text', x: 850, y: 320, w: 260, l: 'AUTOMATION RULES', t: '—' },
    q: { x: 540, y: 420, l: 'Annotation queue', i: 'user', sub: 'human review', w: 200 },
    alert: { x: 290, y: 420, l: 'Alert', i: 'bell', sub: 'on-call', w: 170 },
    ds: { k: 'db', x: 850, y: 455, l: 'Dataset', i: 'db', sub: 'regressions', w: 200, h: 76 },
  },
  steps: [
    { tag: 'SETUP', n: 'After launch', h: 'Evaluations before launch are not enough',
      p: ['Your offline evaluation passed. Then real users arrive and ask things your dataset never imagined, in other languages, with typos, about products launched last week.', 'Offline evals catch the regressions you thought of. Monitoring catches the ones you did not.'],
      c: ['key', 'Production traffic is the only complete test set you will ever have.'],
      show: ['user', 'prod', 'ls'], f: [['user', 'prod', 'acc2', 'questions'], ['prod', 'ls', 'acc2', 'traces']], m: ['?', '?', '?', '?'] },
    { tag: 'PROBLEM', n: 'Silent drift', h: 'LLM apps degrade without throwing errors',
      p: ['Over two weeks, thumbs-up fell from **88% to 74%**. No exception, no 500 error, latency normal. The cause: the help-centre was reorganised, old URLs now return a "page moved" stub, and the retriever kept serving those stubs as context.', 'Ordinary uptime monitoring saw a perfectly healthy service.'],
      c: ['warn', 'The most common LLM failure is a confident, well-formatted, wrong answer. Status codes never show it.'],
      add: ['dash'], o: { dash: { s: 'bad', t: 'errors 0.3% · latency normal\n👍 88% → 74% in 2 weeks ✗' } }, f: [['user', 'prod', 'acc2'], ['prod', 'ls', 'acc2'], ['ls', 'dash', 'bad', 'nobody looked']], m: ['2.9 s', '$41', '0.3%', '!74%'] },
    { tag: 'SOLUTION', n: 'Dashboards', h: 'Dashboards: the vital signs',
      p: ['Each project has monitoring charts: trace volume, latency percentiles, tokens and cost, error rate and feedback scores over time. You can build custom dashboards and group charts by metadata, for example by prompt version or customer tier.', 'A dip that appears only for one prompt version or one language points straight at the cause.'],
      c: ['tip', 'Group by the metadata you attach in tracing: version, model, feature, region.'],
      o: { dash: { s: '', t: 'p95 2.9 s · $41/day · errors 0.3%\n👍 by version: v7 88% · v8 74%' } }, f: [['prod', 'ls', 'acc2'], ['ls', 'dash', 'good', 'charts']], m: ['2.9 s', '$41', '0.3%', '74%'] },
    { tag: 'SOLUTION', n: 'Feedback', h: 'User feedback on the exact trace',
      p: ['Return the run ID to your frontend and call `client.create_feedback(run_id, key="user_score", score=0)` when someone clicks thumbs down. **Implicit** signals help too: the user rephrased the same question, copied the answer, or asked for a human agent.', 'Only a few percent of users click thumbs at all, and unhappy users click more often, so read feedback as a trend, not an exact quality score.'],
      c: ['tip', 'Log implicit signals as feedback keys too, such as `escalated_to_human`. They cover users who never click.'],
      o: { dash: { s: '', t: 'feedback rate 3.1% of chats\n👍 74% · escalations 6.2%' } }, f: [['user', 'prod', 'good', '👍 / 👎'], ['prod', 'ls', 'acc2', 'create_feedback'], ['ls', 'dash', 'good']], m: ['2.9 s', '$41', '0.3%', '74%'] },
    { tag: 'SOLUTION', n: 'Online evals', h: 'Online evaluators score live traffic',
      p: ['Configure an LLM judge or code evaluator to run on a **sample** of production traces automatically: faithfulness to the retrieved context, toxicity, correct format, answered in the user’s language.', 'Unlike user feedback, this covers chats where nobody clicked anything, and it needs no reference answer.'],
      c: ['warn', 'Sample, for example 5–10%, to control judge cost, and filter to the traces you care about.'],
      add: ['rules'], o: { dash: { s: '', t: 'online judge on 8% sample\nfaithfulness 0.91 → 0.64 since Mon ✗' }, rules: { s: '', t: 'online evaluator: faithfulness\nsample 8% · filter: feature=support' } }, f: [['prod', 'ls', 'acc2'], ['ls', 'rules', 'acc2', 'sample 8%'], ['rules', 'dash', 'good', 'scores']], m: ['2.9 s', '$41', '0.3%', '74%'] },
    { tag: 'SOLUTION', n: 'Threads', h: 'Filtering traces and following threads',
      p: ['Filter traces by metadata, feedback, latency, errors or evaluator score: "faithfulness below 0.5, last 7 days, version 8". Add a `thread_id` or `session_id` to metadata and LangSmith groups the turns of one conversation into a **thread**, so you can read the whole chat, not one turn.', 'Many failures only make sense in context: turn 4 is wrong because turn 2 set up a misunderstanding.'],
      c: ['tip', 'Save useful filters as views so the on-call person can open them in one click.'],
      o: { dash: { s: '', t: 'filter: faithfulness < 0.5 · v8\n212 traces · 61 threads' }, rules: { s: '', t: 'thread 8c1f: 5 turns\nturn 2: retriever served "page moved"' } }, f: [['ls', 'dash', 'good', 'filter'], ['ls', 'rules', 'acc2', 'thread view']], m: ['2.9 s', '$41', '0.3%', '74%'] },
    { tag: 'SOLUTION', n: 'Rules', h: 'Automation rules close the loop',
      p: ['A **rule** is a saved filter plus an action. Thumbs-down runs go to an **annotation queue**, where a reviewer reads them and writes the correct answer. Runs with low faithfulness are copied into a "regressions" **dataset**. Rules can also call a webhook.', 'Each rule has its own sampling rate, so a high-volume filter does not flood the queue.'],
      c: ['key', 'Rules turn production failures into test cases automatically.'],
      add: ['q', 'ds'], o: { dash: { s: '', t: 'queue: 34 to review · dataset +118' }, rules: { s: '', t: 'if 👎 → annotation queue\nif faithfulness < 0.5 → dataset\nsample 25% · filter: v8' } }, f: [['ls', 'rules', 'acc2'], ['rules', 'q', 'good', '👎 runs'], ['rules', 'ds', 'good', 'low faithfulness']], d: ['+ Failures become test cases'], m: ['2.9 s', '$41', '0.3%', '74%'] },
    { tag: 'SOLUTION', n: 'Alerts', h: 'Alerts that someone acts on',
      p: ['Alerts fire when a metric crosses a threshold over a time window: error rate above 2% for 10 minutes, p95 latency above 6 s, feedback score falling, or an online evaluator score dropping. Send them to the on-call channel or a webhook.', 'Each alert needs an owner and a first action, such as "open the saved view for low faithfulness".'],
      c: ['warn', 'Too many alerts and people mute them. Start with 3 or 4 that would each change what someone does.'],
      add: ['alert'], o: { dash: { s: 'bad', t: 'ALERT faithfulness 0.64 < 0.75\nfor 30 min · owner: support-ai' } }, f: [['ls', 'alert', 'bad', 'threshold crossed'], ['alert', 'prod', 'acc2', 'on-call fixes']], m: ['2.9 s', '$41', '0.3%', '74%'] },
    { tag: 'CASE', n: 'Measured', h: 'Case: catching the "page moved" bug in hours, not weeks',
      p: ['After the first incident took **two weeks** to notice, the team added an online faithfulness judge on 8% of traffic, a rule sending low scores to a dataset and an alert at 0.75. The next time the help-centre moved pages, the alert fired after **40 minutes**.', 'The judge costs about $3 a day on roughly 9,000 chats; the regressions dataset now holds 118 real failures used in every CI run.'],
      c: ['key', 'Monitoring paid for itself the first time it shortened an incident.'],
      table: [['Measure', 'Incident 1 (no monitoring)', 'Incident 2 (monitoring)'], ['Time to detect', '~14 days', '40 minutes'], ['Users affected (est.)', '~25,000 chats', '~400 chats'], ['Lowest 👍 rate', '74%', '86%'], ['Online judge cost', '—', '~$3/day (8% sample)']],
      o: { dash: { s: 'good', t: 'incident 2: detected in 40 min\n👍 back to 88% after fix' } }, f: [['ls', 'alert', 'good', '40 min'], ['alert', 'prod', 'good', 'fix'], ['rules', 'ds', 'good', '+118 cases']], m: ['2.9 s', '+$44', '0.3%', '+88%'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'Where monitoring misleads',
      p: ['**Feedback bias**: 3% of users click, mostly unhappy ones, and a UI change that hides the thumbs button looks like a quality jump. **Sampling misses rare cases**: a 5% sample can miss a failure that affects 1 in 1,000 chats. **Judge cost creep**: a judge on 100% of traffic can cost more than the app. **Alert fatigue**: noisy thresholds get muted, then the real alert is ignored. **Unreviewed queues**: an annotation queue nobody empties is just a list.', 'Give every queue a reviewer and a weekly target.'],
      c: ['warn', 'Monitoring that nobody acts on is only storage.'],
      hide: ['alert'], o: { q: { s: 'bad', sub: '1,240 unreviewed ✗' }, dash: { s: 'bad', t: '👍 jumped to 95%… thumbs button hidden ✗' } }, f: [['rules', 'q', 'bad', 'piling up'], ['ls', 'dash', 'bad']], m: ['2.9 s', '44', '0.3%', '!95%?'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When this much monitoring is not needed',
      p: ['An internal tool used by 10 people can rely on talking to them; a weekly look at the dashboard is enough. A batch job that runs once a night is better checked by validating its output than by live judges. And if a code check can detect the failure (empty answer, invalid JSON), do not pay a judge for it.', 'Interview angle: "Dashboards grouped by version; feedback on the run ID plus implicit signals; sampled online judges; rules into queues and datasets; few alerts with owners; production failures feed the eval set."'],
      c: ['tip', 'Scale monitoring with traffic and risk: start with a dashboard and feedback, add judges and alerts as usage grows.'],
      hide: ['q', 'ds'], o: { q: { s: '', sub: 'human review' }, dash: { s: '', t: 'internal tool: 10 users\nweekly dashboard look is enough' }, rules: { s: 'dim', t: 'no online judges needed' } }, f: [['user', 'prod', 'dim', '10 users'], ['prod', 'ls', 'dim']], m: ['—', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: monitoring',
      table: [['Tool', 'Catches'], ['Dashboards', 'Latency, cost, error and feedback trends'], ['User feedback', 'Dissatisfaction on the exact trace'], ['Online evaluators', 'Quality drift without labels'], ['Threads and filters', 'Failures in context'], ['Rules → queues / datasets', 'Failures become test cases'], ['Alerts', 'Incidents within minutes']],
      c: ['key', 'Production → feedback → dataset → evaluation → fix → production. That loop is how LLM apps improve.'],
      add: ['q', 'ds', 'alert'], o: { q: { s: '', sub: 'human review' }, dash: { s: 'good', t: 'p95 2.9 s · $44/day · errors 0.3%\n👍 88%' }, rules: { s: 'good', t: 'if 👎 → annotation queue\nif faithfulness < 0.5 → dataset' } }, f: [['user', 'prod', 'acc2'], ['prod', 'ls', 'acc2'], ['ls', 'dash', 'good'], ['ls', 'rules', 'acc2'], ['rules', 'q', 'good'], ['rules', 'ds', 'good']], m: ['+2.9 s', '+$44', '+0.3%', '+88%'] },
  ],
  code: { title: 'LANGSMITH MONITORING', src: `from langsmith import Client, traceable, get_current_run_tree
client = Client()

@traceable(tags=["prod"])
def handle(question: str, thread_id: str, version: str = "v8"):
    run = get_current_run_tree()
    run.metadata.update({"thread_id": thread_id, "prompt_version": version})
    answer = agent_answer(question)
    return {"answer": answer, "run_id": str(run.id)}   # the frontend keeps run_id

# explicit feedback from the thumbs buttons
def on_thumbs(run_id: str, up: bool, comment: str = ""):
    client.create_feedback(run_id, key="user_score", score=1 if up else 0, comment=comment)

# implicit feedback: the user asked for a human
def on_escalate(run_id: str):
    client.create_feedback(run_id, key="escalated_to_human", score=1)

# Online evaluators, rules, annotation queues and alerts are configured
# on the project in the LangSmith UI (or via its API): filter + sample rate + action.` },
  quiz: [
    ['Why sample traffic for online evaluators?', ['It makes scores more accurate', 'To control judge cost', 'LangSmith cannot score all traces'], 1, 'Judging every trace can cost more than the app itself.'],
    ['Best use of automation rules?', ['Delete old traces', 'Route failures into review queues and datasets', 'Switch models automatically'], 1, 'They turn production failures into test cases.'],
    ['Thumbs-up jumps from 74% to 95% right after a UI release. Most likely?', ['The model improved', 'The feedback button changed, so the signal changed', 'The judge drifted'], 1, 'Feedback rates depend on the UI; check before celebrating.'],
  ],
},

'ls-prompt-hub': {
  min: 12,
  learn: ['Store prompts as versioned commits with tags', 'Push from code and iterate in the playground', 'Keep the model config with the prompt', 'Promote and roll back by moving tags after evals pass', 'Avoid runtime and template-variable failures'],
  met: ['Prod tag', 'Versions', 'Tested', 'Rollback'],
  nodes: {
    hub: { k: 'db', x: 170, y: 150, l: 'Prompt Hub', i: 'db', sub: 'support-triage', w: 200, h: 76 },
    pg: { x: 480, y: 150, l: 'Playground', i: 'play', sub: 'try on dataset', w: 170 },
    app: { x: 800, y: 150, l: 'App', i: 'code', sub: 'prompt in code', w: 210 },
    tags: { k: 'chips', x: 520, y: 380, w: 440, l: 'COMMITS', c: ['a1f v1', 'b72 v2', 'c09 v3 ← prod', 'd44 v4'] },
    ev: { x: 140, y: 400, l: 'Experiment', i: 'check', sub: 'refund-qa', w: 160 },
    pm: { k: 'user', x: 890, y: 390, l: 'Product lead', sub: 'edits wording' },
  },
  steps: [
    { tag: 'SETUP', n: 'Prompts in code', h: 'The problem with prompts as string literals',
      p: ['The triage prompt lives as a long string in `prompts.py`. The product lead wants to change one sentence, so they file a ticket, an engineer edits the string, and the change waits for the next deploy, a day or more.', 'Nobody can easily answer "which prompt was live last Tuesday when the complaints started?"'],
      c: ['key', 'Prompts change far more often than code. They deserve their own version history and release path.'],
      show: ['app', 'pm'], f: [['pm', 'app', 'bad', 'ticket + deploy']], m: ['?', '1', '—', 'redeploy'] },
    { tag: 'CONCEPT', n: 'Hub', h: 'Prompts as versioned artifacts',
      p: ['The LangSmith **Prompt Hub** stores prompts with a commit history. Every save is a **commit** with a hash. **Tags** such as `prod` and `staging` are movable labels that point at one commit.', 'Your app asks for "the commit tagged prod", never for "latest". Promotion and rollback then become tag moves, not code changes.'],
      c: ['tip', 'Think of it like git for prompts: commits are immutable, tags are pointers.'],
      add: ['hub', 'tags'], o: { tags: { hl: [2] } }, f: [['hub', 'tags', 'good', 'history']], m: ['v3', '+4', '—', 'tag move'] },
    { tag: 'SOLUTION', n: 'Push', h: 'Push prompts from code',
      p: ['Engineers create the prompt in code as a `ChatPromptTemplate` and push it with `client.push_prompt("support-triage", object=prompt)`. Each push creates a new commit.', 'The template variables (`{email}`, `{customer_tier}`) are part of the prompt’s contract with the code that fills them.'],
      c: ['warn', 'Renaming a variable in the hub without changing the code breaks every call. Treat variables as an API.'],
      o: { tags: { c: ['a1f v1', 'b72 v2', 'c09 v3 ← prod', 'd44 v4 (new)'], hl: [3] }, app: { sub: 'push_prompt(...)' } }, f: [['app', 'hub', 'acc2', 'push v4']], d: ['+ v4 committed'], m: ['v3', '+4', '—', 'tag move'] },
    { tag: 'SOLUTION', n: 'Playground', h: 'Iterate in the playground',
      p: ['Open a commit in the **playground**, change wording, swap the model or temperature, and run it over a few dataset examples to compare outputs side by side. Non-engineers can do this without touching code.', 'When a variant looks better, save it as a new commit.'],
      c: ['tip', 'Run the variant on the same 10 examples each time, so you compare like with like.'],
      add: ['pg'], o: { app: { sub: 'prompt in code' }, tags: { hl: [3] } }, f: [['hub', 'pg', 'good', 'open v4'], ['pm', 'pg', 'acc2', 'edits']], m: ['v3', '4', '+tried', 'tag move'] },
    { tag: 'SOLUTION', n: 'Model config', h: 'Version the model settings with the prompt',
      p: ['A prompt tuned for one model often behaves differently on another. Save the model, temperature and max tokens with the commit, and pull them together with `include_model=True`, which returns the prompt already bound to its model.', 'Now "v4" means one exact prompt plus one exact model configuration.'],
      c: ['key', 'Prompt and model are one unit of behaviour. Version them together.'],
      o: { pg: { sub: 'sonnet-5-5 · temp 0' }, tags: { c: ['a1f v1', 'b72 v2', 'c09 v3 ← prod', 'd44 v4 + model cfg'], hl: [3] } }, f: [['pg', 'hub', 'good', 'save v4 + model']], m: ['v3', '4', 'tried', 'tag move'] },
    { tag: 'SOLUTION', n: 'Evaluate', h: 'No tag move without a passing experiment',
      p: ['Before v4 gets the `prod` tag, run it as an experiment over the full dataset and compare with v3, exactly as in the evaluation lesson. Move it to `staging` first and watch real traffic there.', 'Prompt commits can trigger a **webhook**, so a commit can start the evaluation job automatically.'],
      c: ['warn', 'A wording change that "obviously" helps can still break must-pass cases. Evaluate every commit you promote.'],
      add: ['ev'], o: { ev: { s: 'good', sub: 'v4 0.87 vs v3 0.81' }, tags: { c: ['a1f v1', 'b72 v2', 'c09 v3 ← prod', 'd44 v4 ← staging'], hl: [3] } }, f: [['hub', 'ev', 'acc2', 'v4 on dataset'], ['ev', 'tags', 'good', 'passed']], d: ['+ v4 passes, tagged staging'], m: ['v3', '4', '+0.87', 'tag move'] },
    { tag: 'SOLUTION', n: 'Pull by tag', h: 'Pull by tag and cache it',
      p: ['The app calls `client.pull_prompt("support-triage:prod", include_model=True)`. When the team moves the `prod` tag from v3 to v4, the app picks up v4 on its next refresh, without a deploy.', 'Do not fetch the prompt on every request. Cache it in memory and refresh every few minutes, so the hub is not on the hot path.'],
      c: ['tip', 'Log the commit hash as trace metadata, so every trace says exactly which prompt produced it.'],
      o: { app: { sub: 'pull_prompt(":prod")' }, ev: { s: '' }, tags: { c: ['a1f v1', 'b72 v2', 'c09 v3', 'd44 v4 ← prod'], hl: [3] } }, f: [['hub', 'app', 'good', ':prod → v4'], ['pm', 'hub', 'acc2', 'move tag']], d: ['~ prod tag v3 → v4'], m: ['+v4', '4', '0.87', 'tag move'] },
    { tag: 'SOLUTION', n: 'Rollback', h: 'Rollback is moving the tag back',
      p: ['Two hours after release, enterprise users report that v4 routes billing emails to sales. The on-call engineer moves `prod` back to v3. Within one cache refresh every instance uses v3 again; no build, no deploy.', 'Then they add the failing billing emails to the dataset, so v5 must pass them.'],
      c: ['key', 'Fast rollback is what makes frequent prompt changes safe.'],
      o: { app: { s: 'bad', sub: 'v4 misroutes billing' }, tags: { c: ['a1f v1', 'b72 v2', 'c09 v3 ← prod', 'd44 v4 ✗'], hl: [2], bad: [3] } }, f: [['pm', 'hub', 'bad', 'move tag back'], ['hub', 'app', 'good', ':prod → v3']], d: ['~ prod tag v4 → v3'], m: ['v3', '4', '0.87', '+2 min'] },
    { tag: 'CASE', n: 'Measured', h: 'Case: a support team moves prompts to the hub',
      p: ['A support team with 6 prompts moved them to the hub, kept tags `staging` and `prod`, required a passing experiment before any `prod` move, and cached prompts for 5 minutes in the app.', 'Over three months, prompt changes went from about one a week to about four a week, while rollbacks took minutes instead of a redeploy.'],
      c: ['tip', 'The speed came from removing the deploy step; the safety came from the evaluation gate.'],
      table: [['Measure (3 months)', 'Prompts in code', 'Prompt Hub + eval gate'], ['Prompt changes per week', '~1', '~4'], ['Time from edit to prod', '1–2 days', '~1 hour (incl. eval)'], ['Rollback time', '~40 min (redeploy)', '~5 min (tag + cache)'], ['Bad prompts reaching prod', '3', '1 (rolled back)']],
      o: { app: { s: 'good', sub: 'pull_prompt(":prod")' }, tags: { c: ['… v9', 'v10 ← staging', 'v9 ← prod'], hl: [2], bad: [] } }, f: [['pm', 'pg', 'acc2'], ['hub', 'ev', 'acc2'], ['hub', 'app', 'good']], m: ['v9', '+12', '+gated', '+5 min'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'What goes wrong with a prompt hub',
      p: ['**Runtime dependency**: if the app pulls on startup and the hub is unreachable, it cannot start; ship a bundled fallback copy. **Variable mismatch**: a hub edit renames `{email}` to `{message}` and every call fails. **Untested edits**: someone moves `prod` straight to a playground draft. **Split truth**: code expects a JSON output format the new prompt no longer asks for.', 'Also keep secrets and customer data out of prompt text: prompts are shared with everyone who has workspace access.'],
      c: ['warn', 'Moving prompts out of code moves them out of code review. Replace that review with evaluation and permissions.'],
      o: { app: { s: 'bad', sub: 'KeyError: email ✗' }, tags: { c: ['v9 ← prod', 'v10 renamed {email} ✗'], hl: [], bad: [1] } }, f: [['hub', 'app', 'bad', 'bad template'], ['pm', 'hub', 'bad', 'untested move']], m: ['!v10', '12', '!none', '5 min'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When prompts should stay in git',
      p: ['If a prompt is tightly coupled to code, such as a tool schema, a parser or an output format checked in the same file, keeping it in git with code review is often safer. Teams in regulated settings may need every change to go through the same change-control process as code. And a solo developer with one prompt gains little from a separate system.', 'Interview angle: "Commits are immutable, tags are pointers; pull by tag with caching and a fallback; model config versioned with the prompt; experiment before every prod move; rollback by tag; log the commit hash on traces."'],
      c: ['tip', 'A common middle ground: edit in the hub, but export to git and deploy through CI.'],
      hide: ['pg', 'ev', 'pm'], o: { app: { s: '', sub: 'prompt + parser in git' }, tags: { c: ['git: prompts/triage.yaml', 'reviewed in PR'], hl: [], bad: [] } }, f: [['hub', 'app', 'dim', 'export to git']], m: ['git', '—', 'CI', 'revert'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Prompt Hub',
      table: [['Action', 'How'], ['Save', 'push_prompt → new commit'], ['Iterate', 'Playground on dataset examples'], ['Version model', 'Save model config; include_model=True'], ['Test', 'Experiment before any prod tag move'], ['Use', 'pull_prompt("name:prod"), cached, with fallback'], ['Rollback', 'Move the tag back']],
      c: ['key', 'Pair the Prompt Hub with evaluation: no tag moves without a passing experiment.'],
      add: ['pg', 'ev', 'pm'], o: { app: { s: 'good', sub: 'pull_prompt(":prod")' }, ev: { s: 'good', sub: 'gate before prod' }, tags: { c: ['c09 v3', 'd44 v4 ← staging', 'v9 ← prod'], hl: [2], bad: [] } }, f: [['pm', 'pg', 'acc2'], ['pg', 'hub', 'good'], ['hub', 'ev', 'acc2'], ['hub', 'app', 'good', ':prod']], m: ['+v9', '+12', '+gated', '+5 min'] },
  ],
  code: { title: 'LANGSMITH PROMPT HUB', src: `import time
from langchain_core.prompts import ChatPromptTemplate
from langsmith import Client

client = Client()

# engineers push new versions from code (each push = a commit)
prompt = ChatPromptTemplate.from_messages([
    ("system", "Route the email to billing, sales or support. Reply with one word."),
    ("user", "{email}"),
])
client.push_prompt("support-triage", object=prompt)

# the app pulls by tag, caches, and falls back to a bundled copy
_cache = {"chain": None, "at": 0.0}
FALLBACK = prompt                                    # shipped with the code

def triage_chain():
    if time.time() - _cache["at"] > 300:             # refresh every 5 minutes
        try:
            _cache["chain"] = client.pull_prompt("support-triage:prod", include_model=True)
        except Exception:
            _cache["chain"] = _cache["chain"] or (FALLBACK | default_model)
        _cache["at"] = time.time()
    return _cache["chain"]

print(triage_chain().invoke({"email": "I was charged twice"}))` },
  quiz: [
    ['How should production code reference a prompt?', ['"latest"', 'A tag such as :prod', 'Copy-paste the text'], 1, 'Tags allow promotion and rollback without code changes.'],
    ['How do you roll back a bad prompt?', ['Redeploy the app', 'Move the prod tag back', 'Delete the prompt'], 1, 'Tag moves take effect on the next cache refresh.'],
    ['Why cache pulled prompts and ship a fallback copy?', ['To save storage', 'So the hub is not on the hot path and the app can start if it is unreachable', 'Because tags expire'], 1, 'Otherwise a hub outage becomes your outage.'],
  ],
},
};
