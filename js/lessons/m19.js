// Module 19 (Lang 7) · LangSmith
export default {
'ls-evaluation': {
  min: 9,
  learn: ['Create datasets with inputs and reference outputs', 'Write code and LLM-as-judge evaluators', 'Run experiments with evaluate()', 'Compare experiments, including pairwise', 'Evaluate agents step by step'],
  met: ['Examples', 'Correctness', 'Faithfulness', 'Experiments'],
  nodes: {
    ds: { k: 'db', x: 160, y: 140, l: 'Dataset', i: 'db', sub: '150 examples', w: 180, h: 76 },
    tgt: { x: 450, y: 140, l: 'Target', i: 'code', sub: 'your chain / graph', w: 180 },
    ev: { k: 'chips', x: 780, y: 140, w: 320, l: 'EVALUATORS', c: ['exact_match (code)', 'correctness (LLM judge)', 'faithfulness (LLM judge)', 'latency < 3 s'] },
    cmp: { k: 'text', x: 450, y: 380, w: 560, l: 'EXPERIMENTS', t: 'prompt-v3: correctness 0.81 · faithfulness 0.88\nprompt-v4: correctness 0.87 · faithfulness 0.91  ▲' },
  },
  steps: [
    { tag: 'SETUP', n: 'Dataset', h: 'Start with a dataset',
      p: ['A dataset is a list of examples: `inputs` (the question) and optionally `outputs` (reference answer, expected sources). Build it from traces, CSV, or by hand.', 'Split into tags like "smoke" (20 fast cases) and "full" (all).'],
      c: ['key', 'No dataset, no evaluation. Even 30 good examples beat zero.'],
      show: ['ds'], m: ['150', '—', '—', '0'] },
    { tag: 'SOLUTION', n: 'Evaluators', h: 'Evaluators score each run',
      p: ['An evaluator is a function `(inputs, outputs, reference_outputs) → score`. Code evaluators check exact things (valid JSON, contains citation, latency). LLM-as-judge evaluators grade correctness, faithfulness or tone.', 'Prebuilt judges exist in the `openevals` package.'],
      c: ['tip', 'Prefer code checks where possible: cheaper, deterministic, no judge bias.'],
      add: ['tgt', 'ev'], f: [['ds', 'tgt', 'good', 'inputs'], ['tgt', 'ev', 'good', 'outputs']] },
    { tag: 'SOLUTION', n: 'Experiments', h: 'Run an experiment',
      p: ['`client.evaluate(target, data="refund-qa", evaluators=[...], experiment_prefix="prompt-v4")` runs every example, scores it, and stores the results as an **experiment**.', 'Run it again after each change.'],
      c: ['tip', 'Use `max_concurrency` to run evaluations in parallel.'],
      add: ['cmp'], f: [['ds', 'tgt', 'good'], ['tgt', 'ev', 'good'], ['ev', 'cmp', 'good', 'scores']], d: ['+ v4 beats v3 on both metrics'], m: ['150', '+0.87', '+0.91', '2'] },
    { tag: 'SOLUTION', n: 'Compare', h: 'Compare and pairwise',
      p: ['The comparison view shows per-example diffs: where v4 improved and where it regressed. **Pairwise** evaluation asks a judge which of two outputs is better; useful when absolute scores are fuzzy.', 'Always read the regressions, not just the averages.'],
      c: ['warn', 'An average can rise while critical examples break. Tag must-pass examples and check them explicitly.'] },
    { tag: 'SOLUTION', n: 'Agents', h: 'Evaluating agents',
      p: ['Beyond the final answer, evaluate the **trajectory**: did it call the right tools, in a sensible order, without loops? Also test single steps (e.g. the router node alone).', 'LangSmith stores the full run tree for trajectory evaluators.'],
      c: ['tip', 'Three levels: final response, single step, full trajectory.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: evaluation in LangSmith',
      table: [['Piece', 'What'], ['Dataset', 'Inputs + references'], ['Evaluator', 'Code or LLM judge'], ['Experiment', 'One full scored run'], ['Comparison', 'Per-example diffs'], ['Pairwise', 'A vs B preference'], ['Trajectory', 'Agent step checks']],
      c: ['tip', 'Wire `evaluate()` into CI so every prompt or model change gets a score.'] },
  ],
  code: { title: 'LANGSMITH', src: `from langsmith import Client
from openevals.llm import create_llm_as_judge
from openevals.prompts import CORRECTNESS_PROMPT

client = Client()
correctness = create_llm_as_judge(prompt=CORRECTNESS_PROMPT, model="anthropic:claude-sonnet-5-5",
                                  feedback_key="correctness")
def has_citation(outputs) -> bool:
    return "[" in outputs["answer"]

client.evaluate(lambda x: {"answer": rag.invoke(x["question"])}, data="refund-qa",
                evaluators=[correctness, has_citation], experiment_prefix="prompt-v4", max_concurrency=8)` },
  quiz: [
    ['Cheapest, most deterministic evaluator type?', ['LLM judge', 'Code check', 'Human panel'], 1, 'Code checks are fast and repeatable.'],
    ['Average score rose. What else must you check?', ['Nothing', 'Per-example regressions, especially must-pass cases', 'Token counts only'], 1, 'Averages hide regressions.'],
  ],
},

'ls-monitoring': {
  min: 7,
  learn: ['Track latency, cost, errors and feedback over time', 'Attach user feedback to traces', 'Run online evaluators on live traffic', 'Automate rules: route runs to datasets or review queues', 'Set alerts'],
  met: ['p95 latency', 'Cost / day', 'Error rate', '👍 rate'],
  nodes: {
    prod: { x: 140, y: 200, l: 'Production app', i: 'server', w: 180 },
    ls: { x: 450, y: 200, l: 'LangSmith project', i: 'chart', w: 200 },
    dash: { k: 'text', x: 800, y: 100, w: 300, l: 'DASHBOARD', t: 'p95 2.9 s · $41/day · errors 0.4% · 👍 88%' },
    rules: { k: 'text', x: 800, y: 320, w: 300, l: 'AUTOMATION RULE', t: 'if feedback = 👎 → add to "review" queue\nif judge.faithfulness < 0.5 → dataset "regressions"' },
  },
  steps: [
    { tag: 'SETUP', n: 'After launch', h: 'Evals before launch aren’t enough',
      p: ['Real users ask things your dataset never imagined, providers change behaviour, documents drift. Quality can degrade silently.', 'Production needs continuous monitoring.'],
      c: ['key', 'Offline evals catch regressions you anticipated; monitoring catches the ones you didn’t.'],
      show: ['prod', 'ls'], f: [['prod', 'ls', 'acc2', 'traces']], m: ['?', '?', '?', '?'] },
    { tag: 'SOLUTION', n: 'Dashboards', h: 'Dashboards and feedback',
      p: ['Monitoring charts show volume, latency percentiles, tokens/cost, error rates and feedback scores, filterable by tags and metadata.', 'Send thumbs-up/down from your UI with `client.create_feedback(run_id, key="user_score", score=1)`.'],
      c: ['tip', 'Return the run ID to your frontend so feedback can be attached to the exact trace.'],
      add: ['dash'], m: ['2.9 s', '$41', '0.4%', '88%'] },
    { tag: 'SOLUTION', n: 'Online evals', h: 'Online evaluators on live traffic',
      p: ['Configure LLM-as-judge or code evaluators to score a **sample** of production runs automatically: faithfulness, toxicity, format.', 'You get quality trends without labels.'],
      c: ['warn', 'Sample (e.g. 5–10%) to control judge cost.'] },
    { tag: 'SOLUTION', n: 'Rules & alerts', h: 'Automation rules and alerts',
      p: ['Rules act on runs that match filters: add 👎 runs to an annotation queue for human review, copy low-faithfulness runs into a "regressions" dataset, or fire a webhook.', 'Alerts notify you when latency, errors or feedback cross thresholds.'],
      c: ['key', 'Rules close the loop: production failures automatically become test cases.'],
      add: ['rules'], f: [['prod', 'ls', 'acc2'], ['ls', 'dash', 'good'], ['ls', 'rules', 'good']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: monitoring',
      table: [['Tool', 'Catches'], ['Dashboards', 'Latency, cost, errors trends'], ['User feedback', 'Dissatisfaction'], ['Online evaluators', 'Quality drift'], ['Rules → queues/datasets', 'Turns failures into tests'], ['Alerts', 'Incidents fast']],
      c: ['tip', 'Production → feedback → dataset → eval → fix → production. That loop is how LLM apps get better.'] },
  ],
  code: { title: 'LANGSMITH', src: `from langsmith import Client, traceable, get_current_run_tree
client = Client()

@traceable(tags=["prod"], metadata={"feature": "support"})
def handle(question):
    run_id = get_current_run_tree().id
    return {"answer": agent_answer(question), "run_id": str(run_id)}

# from the UI's thumbs button:
client.create_feedback(run_id, key="user_score", score=1, comment="helpful")` },
  quiz: [
    ['Why sample traffic for online evaluators?', ['Accuracy', 'Control judge cost', 'Privacy only'], 1, 'Judging every run can be expensive.'],
    ['Best use of automation rules?', ['Delete traces', 'Route failures into review queues and datasets', 'Change models'], 1, 'They turn failures into test cases.'],
  ],
},

'ls-prompt-hub': {
  min: 6,
  learn: ['Store prompts with versions and tags', 'Test prompts in the playground', 'Pull prompts by tag in code', 'Promote versions safely', 'Include model config with the prompt'],
  met: ['Live tag', 'Versions', 'Tested', 'Rollback'],
  nodes: {
    hub: { k: 'db', x: 200, y: 160, l: 'Prompt Hub', i: 'db', sub: 'support-triage', w: 200, h: 76 },
    pg: { x: 520, y: 160, l: 'Playground', i: 'play', sub: 'try on dataset', w: 180 },
    app: { x: 820, y: 160, l: 'App', i: 'code', sub: 'pull_prompt(":prod")', w: 200 },
    tags: { k: 'chips', x: 520, y: 380, w: 520, l: 'COMMITS', c: ['a1f v1', 'b72 v2', 'c09 v3 ← prod', 'd44 v4 ← staging'] },
  },
  steps: [
    { tag: 'SETUP', n: 'Hub', h: 'Prompts as managed artifacts',
      p: ['The Prompt Hub stores prompts with a commit history. Each save is a commit; **tags** like `prod` and `staging` point at specific commits.', 'Non-engineers can iterate without editing code.'],
      c: ['key', 'Code pulls a tag, not "latest", so promotion and rollback are tag moves.'],
      show: ['hub', 'tags'], m: ['v3', '4', '—', 'tag move'] },
    { tag: 'SOLUTION', n: 'Playground', h: 'Iterate in the playground',
      p: ['Open a prompt in the playground, swap models and parameters, run it over a dataset, and compare outputs side by side before committing.', 'Then run a full experiment for scores.'],
      c: ['tip', 'Save the model and parameters with the prompt so the pair is versioned together.'],
      add: ['pg'], f: [['hub', 'pg', 'good', 'open v4']], m: ['v3', '4', '+v4 tested', 'tag move'] },
    { tag: 'SOLUTION', n: 'Pull & promote', h: 'Pull by tag, promote by moving tags',
      p: ['`client.pull_prompt("support-triage:prod")` in the app. When v4 passes evals, move the `prod` tag to it. Something wrong? Move it back: instant rollback, no deploy.', 'Pulled prompts can include the model binding.'],
      c: ['warn', 'Cache pulled prompts in your app and refresh periodically; don’t fetch on every request.'],
      add: ['app'], o: { tags: { c: ['a1f v1', 'b72 v2', 'c09 v3', 'd44 v4 ← prod'], hl: [3] } }, f: [['hub', 'pg', 'good'], ['hub', 'app', 'good', ':prod']], d: ['~ prod tag v3 → v4'], m: ['+v4', '4', 'yes', 'tag move'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Prompt Hub',
      table: [['Action', 'How'], ['Save', 'Commit a version'], ['Test', 'Playground + experiments'], ['Deploy', 'Move the prod tag'], ['Use', 'pull_prompt("name:prod")'], ['Rollback', 'Move the tag back']],
      c: ['tip', 'Pair the Prompt Hub with evaluations: no tag moves without a passing experiment.'] },
  ],
  code: { title: 'LANGSMITH', src: `from langsmith import Client
client = Client()
prompt = client.pull_prompt("support-triage:prod", include_model=True)   # prompt + model config
chain = prompt                      # already bound to its model when include_model=True
print(chain.invoke({"email": "I was charged twice"}))` },
  quiz: [
    ['How should production code reference a prompt?', ['"latest"', 'A tag like :prod', 'Copy-paste'], 1, 'Tags allow promotion and rollback.'],
    ['Rollback a bad prompt?', ['Redeploy the app', 'Move the prod tag back', 'Delete the prompt'], 1, 'Tag moves are instant.'],
  ],
},
};
