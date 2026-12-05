// Test Yourself · Module 19 (Lang 7) · LangSmith
export default {
'langsmith': [
  ['m', 'Why are ordinary logs not enough to debug an LLM app?', ['Logs are too slow', 'LLM apps fail in the content of intermediate steps (retrieved chunks, exact prompts), which logs rarely capture or link together', 'Logs cannot be searched', 'LLMs disable logging'], 1, 'You need what each step saw and produced, linked per request.'],
  ['m', 'Which environment variables turn on LangSmith tracing for LangChain and LangGraph?', ['`DEBUG=1`', '`LANGSMITH_TRACING=true` and `LANGSMITH_API_KEY` (optionally `LANGSMITH_PROJECT`)', '`OPENAI_LOG=trace`', '`TRACE_ALL=yes`'], 1, 'Every run is then recorded automatically.'],
  ['m', 'Does a traced request wait for the trace upload?', ['Yes, every time', 'No, the SDK sends traces in batches from a background thread', 'Only for LLM runs', 'Only in production'], 1, 'Tracing adds little latency to the request itself.'],
  ['m', 'How should LangSmith projects be organised?', ['One project for everything', 'One per app and environment, e.g. support-bot-prod and support-bot-dev', 'One per user', 'One per day'], 1, 'Keeps dev noise out of prod analysis.'],
  ['m', 'In LangSmith terms, what is a trace?', ['One token', 'One request, made of nested runs', 'One dataset', 'One prompt version'], 1, 'Runs nest like a call stack inside a trace.'],
  ['m', 'Which is NOT a run type in a trace?', ['chain', 'llm', 'retriever', 'database_migration'], 3, 'Common types are chain, llm, retriever and tool.'],
  ['m', 'What do model runs record beyond inputs and outputs?', ['GPU temperature', 'Token counts and cost, plus timing', 'User passwords', 'Nothing else'], 1, 'Tokens, cost and latency per step.'],
  ['m', 'Why add tags and metadata such as user ID and prompt version from day one?', ['They are required', 'So you can filter later (e.g. prompt v4 for enterprise users); metadata not added today can’t be filtered on next month', 'They speed up tracing', 'They reduce cost'], 1, 'Filtering is only as good as the metadata recorded.'],
  ['m', 'How do you trace your own non-LangChain functions?', ['You can’t', 'Decorate them with `@traceable`', 'Rename them', 'Use print()'], 1, 'They appear as correctly nested runs.'],
  ['m', 'How do you trace raw provider SDK calls with token counts?', ['Parse logs', 'Wrap the client, e.g. `wrap_anthropic(Anthropic())` or `wrap_openai(...)`', 'Switch to LangChain', 'It is impossible'], 1, 'Wrappers record tokens and nest under @traceable runs.'],
  ['m', 'What lets an app already instrumented with OpenTelemetry send traces to LangSmith?', ['Nothing', 'LangSmith accepts OpenTelemetry traces', 'A CSV export', 'A plugin per framework'], 1, 'LangSmith is framework-agnostic.'],
  ['m', 'In the bad refund case, the retrieved chunks were about shipping and careers. What kind of failure was it?', ['Prompt failure', 'Retrieval failure: the model faithfully summarised the wrong context', 'Model outage', 'Tool failure'], 1, 'Traces located the fault before any code changed.'],
  ['m', 'How did the engineer confirm the fix before changing code?', ['Redeployed', 'Opened the model run in the playground, pasted the correct chunk and re-ran it', 'Asked the user', 'Increased temperature'], 1, 'The playground replays the exact run.'],
  ['m', 'Where do the best eval examples come from?', ['Synthetic only', 'Real traffic, especially real failures', 'Random internet text', 'The model itself'], 1, 'Each bug becomes a regression case.'],
  ['m', 'Which call adds an example to a dataset programmatically?', ['`client.create_example`', '`client.flush`', '`client.create_feedback`', '`wrap_openai`'], 0, 'CSV upload or adding runs from the UI also work.'],
  ['m', 'What does `client.evaluate(target, data=..., evaluators=[...])` produce?', ['A trace', 'An experiment: the target run on every example and scored', 'A dataset', 'A prompt'], 1, 'Experiments can be compared side by side.'],
  ['m', 'How do you attach a user’s thumbs-down to the exact answer they saw?', ['Email support', 'Return the run ID to the frontend, then call `client.create_feedback(run_id, key=..., score=...)`', 'Log it separately', 'Add it to the prompt'], 1, 'Feedback linked to a trace shows exactly what the user saw.'],
  ['m', 'Traces are missing from a serverless function. Likely cause and fix?', ['The API key; rotate it', 'The process ends before the background upload; call `client.flush()` before returning', 'Too many tags', 'Wrong project name'], 1, 'Serverless runtimes freeze or exit right after the response.'],
  ['m', 'How do you keep names and emails in prompts out of LangSmith?', ['You can’t', 'Hide or mask inputs/outputs (`LANGSMITH_HIDE_INPUTS`, `LANGSMITH_HIDE_OUTPUTS` or a masking function)', 'Use a smaller model', 'Turn on sampling'], 1, 'A trace store full of customer data is a data store.'],
  ['m', 'How do you reduce tracing volume and cost on a busy app?', ['Disable tracing', 'Sample with `LANGSMITH_TRACING_SAMPLING_RATE`', 'Delete projects daily', 'Use fewer tags'], 1, 'Trace a fraction of requests.'],
  ['o', `trace = {"name": "answer", "children": [{"name": "retrieve", "tokens": 0}, {"name": "llm", "tokens": 1840}, {"name": "grade", "tokens": 320}]}
print(sum(c["tokens"] for c in trace["children"]), [c["name"] for c in trace["children"]])`, ["2160 ['retrieve', 'llm', 'grade']", "1840 ['llm']", "2160 ['answer']", "2160 ['grade', 'llm', 'retrieve']"], 0, 'A trace aggregates the tokens of its child runs.'],
  ['o', `def show(run, depth=0):
    print("  " * depth + run[0])
    for child in run[1]:
        show(child, depth + 1)
show(("chain", [("retriever", []), ("llm", [("tool", [])])]))`, ['chain\n  retriever\n  llm\n    tool', 'chain\nretriever\nllm\ntool', 'chain\n  retriever\n    llm\n      tool', 'tool\n  llm\n  retriever\nchain'], 0, 'Runs nest like a call stack.'],
  ['o', `runs = []
def traceable(fn):
    def wrapper(*args):
        runs.append(fn.__name__)
        return fn(*args)
    return wrapper
@traceable
def retrieve(q): return ["c1", "c2"]
@traceable
def answer(q): return "uses " + str(len(retrieve(q)))
print(answer("refund?"), runs)`, ["uses 2 ['answer', 'retrieve']", "uses 2 ['retrieve', 'answer']", "uses 2 ['wrapper', 'wrapper']", "uses 2 []"], 0, 'A tracing decorator records the outer run first, then the nested call.'],
  ['o', `runs = [{"id": 1, "meta": {"prompt": "v4", "tier": "enterprise"}}, {"id": 2, "meta": {"prompt": "v3", "tier": "enterprise"}}, {"id": 3, "meta": {"prompt": "v4", "tier": "free"}}]
print([r["id"] for r in runs if r["meta"]["prompt"] == "v4" and r["meta"]["tier"] == "enterprise"])`, ['[1]', '[1, 3]', '[1, 2]', '[]'], 0, 'Metadata makes filters like “prompt v4 for enterprise users” possible.'],
  ['o', `inp, out = 1_800, 350
micro_dollars = inp * 3 + out * 15
print(micro_dollars / 1_000_000)`, ['0.01065', '10650', '0.0054', '0.1065'], 0, 'At $3 / $15 per million tokens: 1,800 in + 350 out ≈ one cent.'],
  ['o', `import re
def mask(text):
    return re.sub(r"[\\w.]+@[\\w.]+", "<email>", text)
print(mask("Refund for priya.k@example.com on order 4411"))`, ['Refund for <email> on order 4411', 'Refund for priya.k@example.com on order 4411', 'Refund for <email> on order <email>', '<email>'], 0, 'Masking before upload keeps personal data out of the trace store.'],
  ['o', `requests = 12_000
rate = 0.1
print(int(requests * rate))`, ['1200', '120', '12000', '0'], 0, 'A 10% sampling rate traces 1,200 of 12,000 daily conversations.'],
  ['o', `sent = []
def handler(event, do_flush):
    queue = [event]
    if do_flush:
        sent.extend(queue)
    return "ok"
handler("req1", False); handler("req2", True)
print(sent)`, ["['req2']", "['req1', 'req2']", '[]', "['req1']"], 0, 'Without a flush, the buffered trace dies with the serverless invocation.'],
  ['o', `chunks = ["shipping times", "careers page", "shipping fees", "office hours"]
print(any("refund" in c for c in chunks))`, ['False', 'True', '4', 'None'], 0, 'None of the retrieved chunks mention refunds: a retrieval failure.'],
  ['o', `feedback = {}
def create_feedback(run_id, key, score):
    feedback.setdefault(run_id, []).append((key, score))
create_feedback("r1", "user_score", 0); create_feedback("r1", "user_score", 1)
print(feedback)`, ["{'r1': [('user_score', 0), ('user_score', 1)]}", "{'r1': ('user_score', 1)}", "{'r1': [('user_score', 1)]}", '{}'], 0, 'Feedback is attached to the specific run.'],
  ['o', `runs = [("r1", 1), ("r2", 0), ("r3", 0), ("r4", 1)]
dataset = [{"run": r, "reference": None} for r, score in runs if score == 0]
print(len(dataset), dataset[0]["run"])`, ['2 r2', '2 r1', '4 r1', '2 r3'], 0, 'Failed runs become dataset examples; you then write reference answers.'],
  ['o', `v3 = [1, 0, 1, 1, 0]
v4 = [1, 1, 1, 1, 0]
print(sum(v3) / len(v3), sum(v4) / len(v4))`, ['0.6 0.8', '3 4', '0.6 0.6', '0.8 0.6'], 0, 'Two experiments on the same dataset compared side by side.'],
  ['t', 'Why does an LLM application need tracing rather than ordinary logging?', 'LLM apps usually fail in the content of intermediate steps: the chunks retrieved, the exact prompt assembled, a tool’s output, the model’s reasoning. Ordinary logs record that a request happened, are unstructured, don’t link the retriever call to the model call of the same request, and lack tokens and cost.\nA trace is a tree of runs per request with inputs, outputs, timing, tokens and cost for each step, searchable by metadata, so “the bot is sometimes wrong” becomes “the retriever returned X for input Y”.'],
  ['t', 'Explain the structure of a LangSmith trace and what metadata you would add.', 'A trace is one request; inside it each step is a run with a type (chain, llm, retriever, tool), inputs, outputs, start and end time and, for model runs, token counts and cost. Runs nest like a call stack.\nAdd tags and metadata such as user or tenant id, prompt version, model, environment and feature flag from day one, so you can later filter, for example, all runs with prompt v4 for enterprise users, or compare cost per tenant.'],
  ['t', 'How would you trace an application that does not use LangChain?', 'Decorate your own functions with @traceable so they appear as nested runs, and wrap the provider client (wrap_anthropic, wrap_openai) so raw SDK calls record prompts, outputs and tokens under those runs. Pass metadata and tags through the decorator.\nIf the app already uses OpenTelemetry, send OTel traces to LangSmith instead. Tracing is framework-agnostic; LangChain only makes it automatic.'],
  ['t', 'Walk through debugging a wrong answer reported by a user, using traces.', 'Filter traces by the user and time, open the trace and walk the runs: what did the retriever return, what exact prompt went to the model, what did tools return? In the refund case the four chunks were about shipping and careers, so it was a retrieval failure, not a prompt failure.\nOpen the model run in the playground, swap in the correct chunk and confirm the answer becomes right. Then add the case to a dataset as a regression test and fix retrieval.'],
  ['t', 'How do traces become datasets and experiments?', 'Add interesting runs (failures, edge cases, typical questions) to a dataset with reference answers you write or correct; you can also upload CSVs or create examples via the SDK. The dataset is a regression suite: each past bug is a test.\nclient.evaluate runs your app over the dataset with evaluators (code checks or LLM judges) and stores the results as an experiment. Compare experiments side by side for prompt, model or retrieval changes, and run a small one in CI on every change.'],
  ['t', 'Why tie user feedback to traces, and how?', 'A survey says users are unhappy; feedback tied to a trace shows exactly what the user saw, which chunks were retrieved and which step went wrong. It also lets you build datasets from thumbs-down answers and track feedback by prompt version.\nReturn the run id to the frontend with the answer; when the user clicks thumbs up or down, call create_feedback(run_id, key="user_score", score=...). Dashboards then chart feedback alongside latency, cost and errors.'],
  ['t', 'What privacy and operational risks come with tracing, and how do you handle them?', 'Traces contain full prompts and answers, so names, emails, order details and other personal data end up in the trace store. Hide or mask inputs and outputs, restrict access like a production database, and respect retention limits.\nOperationally: in serverless functions call client.flush() before returning or traces are lost; on busy apps, sample to control volume and cost; and check retention (base traces are short-lived) before relying on old traces for audits.'],
  ['t', 'When would you not use LangSmith, and what are the alternatives?', 'A one-off script doesn’t need a tracing platform. If data may not leave your network, use LangSmith’s self-hosted option, or send OpenTelemetry traces to a tool you already run; open-source options such as Langfuse and Arize Phoenix also exist.\nThe tool matters less than the habit: trace from day one with metadata, turn failures into tests, and evaluate every change.'],
  ['t', 'How would you use tracing data to control cost?', 'Because model runs record tokens and cost, you can aggregate cost per request, per feature, per tenant and per prompt version, and find the expensive steps (a grader called on every chunk, a long system prompt, retries).\nFilter by metadata to compare versions, set alerts on cost per request, and validate optimisations (a smaller model for grading, trimmed context) with experiments that track quality alongside cost.'],
  ['t', 'Describe a minimal “day one” observability setup for a new RAG app.', 'Turn on tracing with one project per environment, add metadata for user id, prompt version and model, and wrap any non-LangChain code with @traceable. Return run ids to the frontend and record thumbs feedback.\nMask personal data, flush in serverless handlers, and sample if traffic is high. Each week, add failures to a dataset and run an evaluation in CI on every prompt, model or retrieval change.'],
  ['c', 'A tiny tracer', 'Write class `Tracer` with a decorator method `run(self, fn)`. Calling a decorated function records a run dict `{"name": fn.__name__, "output": result, "children": []}`; runs started while another run is active become its children; top-level runs are appended to `self.roots`. The decorated function must return the original result.', `class Tracer:
    def __init__(self):
        self.roots = []

    def run(self, fn):
        def wrapper(*args, **kwargs):
            out = fn(*args, **kwargs)
            self.roots.append({"name": fn.__name__, "output": out, "children": []})
            return out
        return wrapper`, `t = Tracer()
@t.run
def retrieve(q): return ["c1", "c2"]
@t.run
def llm(prompt): return "answer"
@t.run
def rag(q):
    docs = retrieve(q)
    return llm(q + str(len(docs)))
assert rag("refund?") == "answer"
assert len(t.roots) == 1
root = t.roots[0]
assert root["name"] == "rag" and root["output"] == "answer"
assert [c["name"] for c in root["children"]] == ["retrieve", "llm"]
assert root["children"][0]["output"] == ["c1", "c2"] and root["children"][0]["children"] == []
retrieve("x")
assert [r["name"] for r in t.roots] == ["rag", "retrieve"]`, `class Tracer:
    def __init__(self):
        self.roots = []
        self.stack = []

    def run(self, fn):
        def wrapper(*args, **kwargs):
            node = {"name": fn.__name__, "output": None, "children": []}
            (self.stack[-1]["children"] if self.stack else self.roots).append(node)
            self.stack.append(node)
            try:
                node["output"] = fn(*args, **kwargs)
            finally:
                self.stack.pop()
            return node["output"]
        return wrapper`],
  ['c', 'Mask personal data', 'Write `mask(text)` that replaces email addresses (one or more of letters, digits, `.`, `_`, `+`, `-`, then `@`, then a domain of letters, digits, `.` and `-`) with `<email>` and any run of 10 or more digits with `<phone>`. Shorter numbers such as order ids stay.', `def mask(text):
    return text`, `assert mask("Mail priya.k+1@example.co.in now") == "Mail <email> now"
assert mask("Call 9876543210 about order 4411") == "Call <phone> about order 4411"
assert mask("a@b.com, c_d@x-y.org and 123456789") == "<email>, <email> and 123456789"
assert mask("") == ""`, `import re

def mask(text):
    text = re.sub(r"[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+", "<email>", text)
    return re.sub(r"[0-9]{10,}", "<phone>", text)`],
  ['c', 'Cost report from runs', 'Runs are dicts `{"model", "in", "out"}` (token counts). `prices` maps model → `(dollars per 1M input tokens, dollars per 1M output tokens)`. Write `cost_report(runs, prices)` returning `(total, by_model)` where both are rounded to 6 decimals and `by_model` maps model → its cost. Unknown models raise `KeyError`.', `def cost_report(runs, prices):
    return 0.0, {}`, `prices = {"big": (3, 15), "small": (0.25, 1.25)}
runs = [{"model": "big", "in": 1800, "out": 350}, {"model": "small", "in": 4000, "out": 100}, {"model": "big", "in": 200, "out": 50}]
total, by = cost_report(runs, prices)
assert by == {"big": 0.012, "small": 0.001125}
assert total == 0.013125
try:
    cost_report([{"model": "mystery", "in": 1, "out": 1}], prices); raise AssertionError("no KeyError")
except KeyError:
    pass`, `def cost_report(runs, prices):
    by = {}
    for r in runs:
        pin, pout = prices[r["model"]]
        by[r["model"]] = by.get(r["model"], 0) + (r["in"] * pin + r["out"] * pout) / 1_000_000
    by = {m: round(c, 6) for m, c in by.items()}
    return round(sum(by.values()), 6), by`],
],
'ls-evaluation': [
  ['m', 'A team tries 5 questions by hand after a prompt change and ships. What can that miss?', ['Nothing, 5 is enough', 'A change that breaks around 12% of cases, which 5 hand-picked questions are unlikely to show', 'Only latency changes', 'Only cost changes'], 1, 'You need many examples scored the same way every time.'],
  ['m', 'What is an evaluation, in the lesson’s definition?', ['A one-off manual review', 'A fixed set of examples plus fixed scoring, run on every version', 'A dashboard of latency', 'A user survey'], 1, 'Fixed data and fixed scoring make versions comparable.'],
  ['m', 'What does a dataset example usually contain?', ['Only the model output', '`inputs` (the question) and usually reference `outputs` (correct answer, expected sources)', 'Only a score', 'The full trace'], 1, 'References let evaluators compare against the right answer.'],
  ['m', 'Which sources should a dataset be built from?', ['Only synthetic questions', 'Real traces, hand-written edge cases and, sparingly, synthetic questions', 'Only the docs', 'Only user complaints'], 1, 'Real traffic first; synthetic data fills gaps.'],
  ['m', 'What is the must-pass split for?', ['The slowest examples', 'A small set of cases that must never break, such as legal limits and safety refusals', 'Examples nobody reviews', 'Random examples'], 1, 'Any failure there should fail the build.'],
  ['m', 'Which split runs on every commit?', ['The full set', 'A fast smoke set (plus must-pass)', 'The held-out set', 'None'], 1, 'The full set runs nightly because it is slower and costs more.'],
  ['m', 'What does an evaluator function receive?', ['Only the output', '`inputs`, `outputs` and `reference_outputs`, and it returns a score or pass/fail', 'The API key', 'The raw HTTP request'], 1, 'That signature works for code checks and judges alike.'],
  ['m', 'Which check suits a code evaluator rather than an LLM judge?', ['Is the tone friendly?', 'Is the output valid JSON and does the refund amount match the reference?', 'Is the answer helpful?', 'Is the explanation clear?'], 1, 'Anything a program can check exactly should be a code check.'],
  ['m', 'How do you calibrate an LLM judge?', ['Raise its temperature', 'Have people label about 100 outputs, run the judge on the same ones and measure agreement', 'Use a bigger model', 'Ask it to be strict'], 1, 'An uncalibrated judge may reward the wrong things.'],
  ['m', 'Which is a known LLM-judge bias?', ['Preferring shorter answers', 'Preferring longer answers, the first option shown and text in its own style', 'Ignoring formatting', 'Always scoring 0.5'], 1, 'Shuffle order and check length effects.'],
  ['m', 'What does `client.evaluate(target, data=..., evaluators=[...], experiment_prefix="prompt-v4")` produce?', ['A new prompt', 'An experiment: every example run through the app, scored and stored', 'A dataset', 'A dashboard alert'], 1, 'Experiments can then be compared.'],
  ['m', 'Why use `num_repetitions=3` for important comparisons?', ['To triple the dataset', 'LLM outputs vary between runs, so you look at the spread instead of one number', 'It is required by LangSmith', 'To warm the cache'], 1, 'One run can be lucky or unlucky.'],
  ['m', 'v4 improved 14 examples and broke 8, two of them must-pass. The average rose. Ship it?', ['Yes, the average rose', 'No, must-pass cases broke; fix them first', 'Yes, 14 > 8', 'Only on Fridays'], 1, 'Averages hide regressions on important examples.'],
  ['m', 'What is pairwise evaluation?', ['Two judges score one answer', 'A judge sees two versions’ answers to the same question and picks the better one', 'Comparing two datasets', 'Pair programming'], 1, 'Useful when absolute scores are fuzzy.'],
  ['m', 'Why shuffle the order in pairwise evaluation?', ['For speed', 'To cancel position bias, since judges prefer the first option shown', 'To save tokens', 'It changes nothing'], 1, 'Otherwise the first-shown version gets an unfair edge.'],
  ['m', 'Which three levels should an agent evaluation cover?', ['Tokens, cost, latency', 'Final response, single step and trajectory', 'Prompt, model, temperature', 'Dev, staging, prod'], 1, 'An answer can be right for the wrong reason.'],
  ['m', 'What does a trajectory evaluator from `agentevals` compare?', ['Two prompts', 'The actual sequence of tool calls against an expected list, strictly or loosely', 'Token counts', 'Latency percentiles'], 1, 'Loose matching accepts the same tools in any order.'],
  ['m', 'How do you gate prompt changes in CI?', ['Read the dashboard weekly', 'Run smoke and must-pass splits on each PR touching prompts, models or retrieval; fail on any must-pass failure or a score below threshold', 'Run the full set on every keystroke', 'Ask the reviewer'], 1, 'Gates make evaluation a rule, not a report.'],
  ['m', 'Scores keep rising after months of tuning on the same 150 examples, but real quality doesn’t. What is this?', ['Judge drift', 'Overfitting to the dataset; keep a held-out set you rarely look at', 'Noise', 'Stale data'], 1, 'Tuning to a fixed test set makes it a training set.'],
  ['m', 'Why not compare experiments scored by different judge models?', ['They are stored apart', 'Changing the judge changes every score, so differences may come from the judge, not the app', 'It costs more', 'LangSmith forbids it'], 1, 'Version the judge along with the dataset.'],
  ['o', `scores = [1, 1, 0, 1, 1, 0, 1, 1]
print(f"{sum(scores) / len(scores):.2f}")`, ['0.75', '0.80', '6', '0.6'], 0, '6 passes out of 8 is 0.75.'],
  ['o', `def has_source(inputs, outputs, reference_outputs):
    return {"key": "cites_source", "score": int("[" in outputs["answer"])}

print(has_source({}, {"answer": "Refunds take 14 days [policy.md]"}, {}))`, ["{'key': 'cites_source', 'score': 1}", "{'key': 'cites_source', 'score': 0}", "{'key': 'cites_source', 'score': True}", 'True'], 0, '`int(True)` is 1, and the dict prints with single quotes.'],
  ['o', `ref = {"amount": 40}
outs = [{"amount": 40}, {"amount": 4}, {"amount": 40.0}]
print([o["amount"] == ref["amount"] for o in outs])`, ['[True, False, True]', '[True, False, False]', '[True, True, True]', '[False, False, True]'], 0, '`40.0 == 40` is True in Python.'],
  ['o', `old = {"a": 1, "b": 1, "c": 0, "d": 1}
new = {"a": 1, "b": 0, "c": 1, "d": 1}
broke = [k for k in old if old[k] > new[k]]
fixed = [k for k in old if new[k] > old[k]]
print(broke, fixed)`, ["['b'] ['c']", "['c'] ['b']", "['b', 'c'] []", '[] []'], 0, 'b went 1 → 0 (broke), c went 0 → 1 (fixed).'],
  ['o', `must_pass = {"refund-limit", "safety"}
failed = {"tone-3", "safety"}
print("FAIL" if must_pass & failed else "PASS")`, ['FAIL', 'PASS', "{'safety'}", 'set()'], 0, 'The intersection is non-empty, so the gate fails.'],
  ['o', `examples = [{"id": i, "split": "smoke" if i % 5 == 0 else "full"} for i in range(12)]
print(sum(e["split"] == "smoke" for e in examples))`, ['3', '2', '12', '0'], 0, 'i = 0, 5 and 10 are smoke.'],
  ['o', `human = [1, 0, 1, 1, 0, 1, 0, 1, 1, 1]
judge = [1, 1, 1, 1, 0, 1, 0, 0, 1, 1]
agree = sum(h == j for h, j in zip(human, judge))
print(agree / len(human))`, ['0.8', '0.7', '0.9', '8'], 0, 'They disagree at positions 1 and 7, so 8 of 10 agree.'],
  ['o', `actual = ["search", "lookup_order", "refund"]
expected = ["lookup_order", "search", "refund"]
print(actual == expected, sorted(actual) == sorted(expected))`, ['False True', 'True True', 'False False', 'True False'], 0, 'Strict order differs; the same tools in any order match.'],
  ['o', `runs = [0.82, 0.79, 0.85]
print(round(max(runs) - min(runs), 2), round(sum(runs) / 3, 2))`, ['0.06 0.82', '0.03 0.82', '0.06 0.83', '0.85 0.79'], 0, 'Spread 0.85 − 0.79 = 0.06; mean 2.46 / 3 = 0.82.'],
  ['o', `def judge_pair(a, b):
    return "A" if len(a) >= len(b) else "B"

print(judge_pair("Refunds take 14 days.", "You can get a refund within 14 days of delivery, provided..."))`, ['B', 'A', 'True', 'None'], 0, 'This naive judge prefers the longer answer: exactly the length bias.'],
  ['o', `scores = {"v3": [0.7, 0.8], "v4": [0.9, 0.7]}
for v, s in scores.items():
    print(v, sum(s) / len(s))`, ['v3 0.75\nv4 0.8', 'v3 0.75\nv4 0.80', 'v3 1.5\nv4 1.6', 'v4 0.8\nv3 0.75'], 0, '(0.9 + 0.7) / 2 prints as 0.8.'],
  ['o', `threshold = 0.85
score = 0.84
must_fail = 0
ok = score >= threshold and must_fail == 0
print("gate:", "pass" if ok else "block")`, ['gate: block', 'gate: pass', 'gate: True', 'gate: False'], 0, '0.84 is below the 0.85 threshold.'],
  ['t', 'Your team “tested” a prompt change by trying a few questions. Explain what a proper evaluation adds.', 'A fixed dataset of many examples (real traces, edge cases, some synthetic) with reference answers, scored by the same evaluators on every version. That makes versions comparable and reveals changes that break a fraction of cases, which a handful of hand-picked questions cannot show. Splits keep it practical: smoke for every commit, full nightly, must-pass for cases that can never break.'],
  ['t', 'When do you use a code evaluator and when an LLM judge?', 'Code evaluators for anything a rule can check: valid JSON, a cited source, an amount matching the reference, a latency limit. They are fast, free and deterministic. LLM judges only for judgement calls such as correctness against context or faithfulness, and only after calibrating them against human labels, because judges are models with biases (length, position, own style).'],
  ['t', 'How do you calibrate an LLM judge, and what do you do if agreement is low?', 'Have people label a sample (about 100 outputs), run the judge on the same outputs, and measure agreement. Where they disagree, read the cases, then tighten the grading prompt: clear criteria, examples, a fixed scale, shuffled order for pairwise. Re-measure until agreement is high. Keep the judge model and prompt versioned so scores stay comparable.'],
  ['t', 'The average score rose with v4. Why might you still not ship it?', 'An average can rise while important examples break. Check the per-example comparison: what improved and what regressed. If any must-pass case (legal limits, safety refusals) broke, block the release. Also check whether the difference is bigger than run-to-run noise by repeating runs and looking at the spread.'],
  ['t', 'Explain pairwise evaluation and when it helps.', 'Instead of scoring each answer on an absolute scale, a judge sees two versions’ answers to the same input and picks the better one. It helps when absolute scores are fuzzy or saturated, such as style or helpfulness. Shuffle which version is shown first to cancel position bias, and aggregate win rates over many examples.'],
  ['t', 'How would you evaluate an agent rather than a single LLM call?', 'At three levels: the final response (is the answer right?), single steps (does the router pick the right tool for this input? fast, pinpoints the broken node) and the trajectory (the sequence of tool calls, compared strictly or loosely with an expected list, catching loops, skipped checks and wasted calls). The answer can be right for the wrong reason, so the final response alone is not enough.'],
  ['t', 'Design a CI gate for prompt, model and retrieval changes.', 'On every PR touching prompts, models or retrieval, run the smoke split and the must-pass split via `evaluate()` or the pytest integration. Fail the build if any must-pass case fails or a key score drops below a threshold relative to the baseline. Run the full dataset nightly. Name experiments after the change so history reads like a changelog.'],
  ['t', 'List the ways evaluation results can mislead, with a fix for each.', 'Overfitting to a fixed dataset: keep a rarely viewed held-out set. Stale data: keep adding fresh production traces. Judge drift: don’t compare experiments scored by different judges; version the judge. Noise: small differences on 150 examples may be random; repeat runs. Wrong reference answers punish correct outputs: review references like code.'],
  ['t', 'When is a full evaluation pipeline too much?', 'A prototype that changes daily needs maybe 20 smoke examples, not a 150-example suite. Deterministic outputs (a classifier with fixed labels) are served by ordinary unit tests and an accuracy number. And an LLM judge is wasted where a code check works. Match effort to stakes: the riskier the answer, the more examples and the stricter the gate.'],
  ['t', 'The CI gate blocked 6 of 41 changes in a quarter, at about $1.90 per full run. Was it worth it?', 'Yes. Two of the six blocked changes raised the average score but broke must-pass cases, exactly what a manual check misses. A full run costs a few dollars and about 3 minutes; one wrong refund policy reaching customers costs far more in refunds, support load and trust.'],
  ['c', 'Score an experiment', 'Write `run_experiment(dataset, target, evaluators)`. `dataset` is a list of `{"id", "inputs", "ref"}`; `target(inputs)` returns an output; each evaluator is a function `(inputs, output, ref) -> 0 or 1` with a `__name__`. Return a dict `{"rows": [...], "means": {...}}` where each row is `{"id", "output", "scores": {evaluator name: score}}` and `means` maps each evaluator name to its mean score rounded to 3 decimals.', `def run_experiment(dataset, target, evaluators):
    return {"rows": [], "means": {}}`, `def exact(i, o, r): return int(o == r)
def short(i, o, r): return int(len(o) <= 5)
data = [{"id": 1, "inputs": "a", "ref": "A"}, {"id": 2, "inputs": "b", "ref": "X"}, {"id": 3, "inputs": "long", "ref": "LONG"}]
res = run_experiment(data, lambda s: s.upper(), [exact, short])
assert res["rows"][0] == {"id": 1, "output": "A", "scores": {"exact": 1, "short": 1}}
assert res["rows"][1]["scores"] == {"exact": 0, "short": 1}
assert res["means"] == {"exact": 0.667, "short": 1.0}
assert run_experiment([], str, [exact])["means"] == {"exact": 0.0}`, `def run_experiment(dataset, target, evaluators):
    rows = []
    for ex in dataset:
        out = target(ex["inputs"])
        rows.append({"id": ex["id"], "output": out,
                     "scores": {e.__name__: e(ex["inputs"], out, ex["ref"]) for e in evaluators}})
    means = {}
    for e in evaluators:
        vals = [r["scores"][e.__name__] for r in rows]
        means[e.__name__] = round(sum(vals) / len(vals), 3) if vals else 0.0
    return {"rows": rows, "means": means}`],
  ['c', 'Regressions and the gate', 'Write `gate(base, cand, must_pass, threshold)`. `base` and `cand` map example id → score (0 or 1, same ids). Return a dict `{"regressed": sorted ids where cand < base, "improved": sorted ids where cand > base, "mean": mean of cand rounded to 3, "pass": bool}`. `pass` is False if any id in `must_pass` has a cand score of 0, or the mean is below `threshold`; otherwise True.', `def gate(base, cand, must_pass, threshold):
    return {}`, `base = {"a": 1, "b": 1, "c": 0, "d": 1, "e": 0}
cand = {"a": 1, "b": 0, "c": 1, "d": 1, "e": 1}
r = gate(base, cand, {"a", "d"}, 0.7)
assert r == {"regressed": ["b"], "improved": ["c", "e"], "mean": 0.8, "pass": True}
assert gate(base, cand, {"b"}, 0.5)["pass"] is False
assert gate(base, cand, set(), 0.9)["pass"] is False`, `def gate(base, cand, must_pass, threshold):
    regressed = sorted(k for k in base if cand[k] < base[k])
    improved = sorted(k for k in base if cand[k] > base[k])
    mean = round(sum(cand.values()) / len(cand), 3)
    ok = all(cand[k] for k in must_pass) and mean >= threshold
    return {"regressed": regressed, "improved": improved, "mean": mean, "pass": ok}`],
  ['c', 'Trajectory match', 'Write `trajectory_match(actual, expected, mode)` for lists of tool names. `mode="strict"`: True only if the lists are identical. `mode="unordered"`: True if they contain the same tools with the same counts, in any order. `mode="superset"`: True if every expected tool appears in `actual` at least as many times as in `expected` (extra calls allowed). Any other mode raises `ValueError`.', `def trajectory_match(actual, expected, mode):
    return actual == expected`, `a = ["search", "lookup", "refund"]
assert trajectory_match(a, ["search", "lookup", "refund"], "strict")
assert not trajectory_match(a, ["lookup", "search", "refund"], "strict")
assert trajectory_match(a, ["lookup", "search", "refund"], "unordered")
assert not trajectory_match(["search", "search"], ["search"], "unordered")
assert trajectory_match(["search", "search", "refund"], ["refund", "search"], "superset")
assert not trajectory_match(["search"], ["search", "search"], "superset")
try:
    trajectory_match(a, a, "fuzzy"); raise AssertionError("no ValueError")
except ValueError:
    pass`, `from collections import Counter

def trajectory_match(actual, expected, mode):
    if mode == "strict":
        return actual == expected
    if mode == "unordered":
        return Counter(actual) == Counter(expected)
    if mode == "superset":
        have = Counter(actual)
        return all(have[t] >= n for t, n in Counter(expected).items())
    raise ValueError(mode)`],
],
'ls-monitoring': [
  ['m', 'Why are offline evaluations not enough after launch?', ['They are too expensive', 'Real users ask things the dataset never imagined: new products, other languages, typos', 'They only test latency', 'They stop working in production'], 1, 'Offline evals catch the regressions you thought of.'],
  ['m', 'Thumbs-up fell from 88% to 74% with no errors and normal latency. What does this show?', ['The model provider was down', 'LLM apps degrade without throwing errors; uptime monitoring sees a healthy service', 'Feedback is useless', 'Latency hides errors'], 1, 'Confident, well-formatted, wrong answers never show in status codes.'],
  ['m', 'What caused the 88% → 74% drop in the lesson?', ['A model upgrade', 'A help-centre reorganisation left “page moved” stubs that the retriever served as context', 'A prompt typo', 'A billing outage'], 1, 'The retriever kept serving stub pages.'],
  ['m', 'Which is a standard monitoring chart in a LangSmith project?', ['GPU temperature', 'Trace volume, latency percentiles, tokens and cost, error rate and feedback over time', 'Git commits', 'Disk usage'], 1, 'These are the vital signs.'],
  ['m', 'Why group charts by metadata such as prompt version or language?', ['It looks nicer', 'A dip that appears only for one version or language points straight at the cause', 'It reduces cost', 'It is required'], 1, 'Grouping only works with metadata attached at trace time.'],
  ['m', 'How is a thumbs-down attached to the exact trace?', ['By timestamp guessing', 'Return the run ID to the frontend and call `client.create_feedback(run_id, key="user_score", score=0)`', 'By user email', 'It can’t be'], 1, 'Feedback on the run ID links to the full trace.'],
  ['m', 'Which is an implicit feedback signal?', ['A thumbs-up click', 'The user rephrases the question, copies the answer, or asks for a human', 'A survey', 'A support ticket number'], 1, 'Implicit signals cover users who never click.'],
  ['m', 'Why read thumbs feedback as a trend rather than an exact quality score?', ['It is always wrong', 'Few users click, and unhappy users click more often, so it is biased', 'It is delayed', 'It is anonymised'], 1, 'The rate also depends on the UI.'],
  ['m', 'What do online evaluators do?', ['Score the dataset', 'Run an LLM judge or code evaluator automatically on a sample of production traces', 'Replace user feedback entirely', 'Retrain the model'], 1, 'They score chats where nobody clicked anything.'],
  ['m', 'Why do online evaluators not need reference answers?', ['They guess them', 'They check properties like faithfulness to retrieved context, format or language, which need no gold answer', 'LangSmith stores them', 'They do need them'], 1, 'Live traffic has no references.'],
  ['m', 'Why sample, say 5–10%, for online evaluators?', ['Sampling is more accurate', 'To control judge cost; judging all traffic can cost more than the app', 'LangSmith caps it', 'To lower latency'], 1, 'Filter to the traces you care about too.'],
  ['m', 'How does LangSmith group the turns of one conversation?', ['By IP address', 'By a `thread_id` or `session_id` in metadata, shown as a thread', 'By time window', 'It cannot'], 1, 'Read the whole chat, not one turn.'],
  ['m', 'Why read a whole thread instead of one turn?', ['It is cheaper', 'Turn 4 may be wrong because turn 2 set up a misunderstanding', 'Single turns are hidden', 'Threads are faster to load'], 1, 'Many failures only make sense in context.'],
  ['m', 'What is an automation rule?', ['A cron job', 'A saved filter plus an action: send to an annotation queue, add to a dataset, or call a webhook', 'An alert threshold', 'A prompt tag'], 1, 'Rules turn production failures into test cases.'],
  ['m', 'What happens in an annotation queue?', ['Traces are deleted', 'A reviewer reads flagged runs and writes the correct answer', 'Judges retrain', 'Prompts are tagged'], 1, 'Corrected answers can become dataset references.'],
  ['m', 'Why does each rule have its own sampling rate?', ['For billing', 'So a high-volume filter doesn’t flood the queue', 'Rules require it', 'To speed up tracing'], 1, 'Reviewers can only read so much.'],
  ['m', 'Which alert is well designed?', ['Any metric change at all', 'Error rate above 2% for 10 minutes, with an owner and a first action', 'Alert on every thumbs-down', 'Alert on every trace'], 1, 'Each alert needs an owner and a first action.'],
  ['m', 'After adding an 8% online faithfulness judge and an alert, how fast was the next “page moved” incident caught?', ['Two weeks', 'About 40 minutes', 'A day', 'It was missed'], 1, 'Down from two weeks the first time.'],
  ['m', 'Thumbs-up jumps from 74% to 95% right after a UI release. Most likely cause?', ['The model improved', 'The feedback button changed, so the signal changed', 'Judge drift', 'A cache hit'], 1, 'Feedback rates depend on the UI.'],
  ['m', 'When is this much monitoring not needed?', ['Never', 'An internal tool for 10 people, a nightly batch job better checked by validating output, or failures a code check can catch', 'Any app with a dataset', 'Any LangGraph app'], 1, 'Scale monitoring with traffic and risk.'],
  ['o', `latencies = [1.2, 0.9, 3.1, 1.5, 7.0, 1.1, 2.2, 1.4, 1.0, 1.3]
s = sorted(latencies)
print(s[int(0.9 * len(s))])`, ['7.0', '3.1', '2.2', '1.35'], 0, 'Index 9 of the sorted list is the largest, 7.0.'],
  ['o', `fb = [1, 1, 0, 1, None, None, 0, None, 1, None]
clicked = [f for f in fb if f is not None]
print(len(clicked), sum(clicked) / len(clicked))`, ['6 0.6666666666666666', '10 0.4', '6 0.67', '4 0.6666666666666666'], 0, '6 clicks, 4 thumbs-up.'],
  ['o', `import random
random.seed(0)
sampled = [t for t in range(1000) if random.random() < 0.05]
print(len(sampled) < 100, len(sampled) > 20)`, ['True True', 'True False', 'False True', 'False False'], 0, 'About 50 of 1,000 at 5%, well inside 20–100.'],
  ['o', `traces = [{"v": 8, "faith": 0.4}, {"v": 7, "faith": 0.3}, {"v": 8, "faith": 0.9}, {"v": 8, "faith": 0.2}]
bad = [t for t in traces if t["v"] == 8 and t["faith"] < 0.5]
print(len(bad))`, ['2', '3', '1', '4'], 0, 'Two v8 traces score below 0.5.'],
  ['o', `turns = [("t1", "hi"), ("t2", "refund?"), ("t1", "order 44"), ("t2", "thanks"), ("t1", "still waiting")]
threads = {}
for tid, msg in turns:
    threads.setdefault(tid, []).append(msg)
print(len(threads["t1"]), threads["t2"][-1])`, ['3 thanks', '2 thanks', '3 refund?', '5 thanks'], 0, 't1 has 3 turns; t2 ends with "thanks".'],
  ['o', `window = [0.01, 0.03, 0.025, 0.04]
print(all(e > 0.02 for e in window))`, ['False', 'True', '0.04', 'None'], 0, '0.01 is not above 2%, so the alert does not fire.'],
  ['o', `rules = [{"name": "thumbs_down", "match": lambda r: r["score"] == 0, "to": "queue"},
         {"name": "low_faith", "match": lambda r: r["faith"] < 0.5, "to": "dataset"}]
run = {"score": 0, "faith": 0.3}
print([r["to"] for r in rules if r["match"](run)])`, ["['queue', 'dataset']", "['queue']", "['dataset']", '[]'], 0, 'The run matches both rules.'],
  ['o', `daily_chats = 9000
rate = 0.08
cost_per_judge = 0.004
print(round(daily_chats * rate * cost_per_judge, 2))`, ['2.88', '36.0', '0.32', '28.8'], 0, '720 judged chats × $0.004 ≈ $2.88 a day.'],
  ['o', `scores = {"v7": [1, 1, 1, 0], "v8": [0, 0, 1, 0]}
for v in sorted(scores):
    print(v, f"{sum(scores[v]) / len(scores[v]):.0%}")`, ['v7 75%\nv8 25%', 'v7 0.75\nv8 0.25', 'v8 25%\nv7 75%', 'v7 75.0%\nv8 25.0%'], 0, 'The :.0% format prints whole percentages.'],
  ['o', `signals = {"rephrased": True, "copied": False, "asked_human": True}
negative = {"rephrased", "asked_human"}
print(sum(signals[k] for k in negative))`, ['2', '1', '3', 'True'], 0, 'Both negative signals are True.'],
  ['o', `queue = ["r1", "r2", "r3", "r4", "r5"]
reviewed_per_day = 2
days = 0
while queue:
    queue = queue[reviewed_per_day:]
    days += 1
print(days)`, ['3', '2', '5', '2.5'], 0, '5 items at 2 a day take 3 days.'],
  ['o', `def faithful(answer, context):
    return all(w in context for w in answer.split() if w.isdigit())

print(faithful("Refund within 14 days", "Refunds: 14 days"), faithful("Refund within 30 days", "Refunds: 14 days"))`, ['True False', 'True True', 'False False', 'False True'], 0, 'A cheap code check: "30" is not in the context.'],
  ['t', 'Why can an LLM app fail in production while every standard health check stays green?', 'LLM failures are usually wrong content, not errors: confident, well-formatted, wrong answers return HTTP 200 with normal latency. In the lesson, a help-centre reorganisation left “page moved” stubs that the retriever served as context, and thumbs-up fell from 88% to 74% over two weeks with no exception. You need quality signals: feedback, online evaluators and grouped dashboards.'],
  ['t', 'How would you collect user feedback so it is useful for debugging?', 'Return the run ID to the frontend and record feedback against it with `create_feedback`, so each thumbs-down links to the full trace. Also log implicit signals as feedback keys: rephrasing, copying the answer, asking for a human, escalation. Read the result as a trend, since few users click and unhappy ones click more.'],
  ['t', 'Explain online evaluators and how to keep their cost under control.', 'An online evaluator runs an LLM judge or code check automatically on production traces, scoring properties that need no reference answer: faithfulness to retrieved context, format, language, toxicity. To control cost, sample (5–10%), filter to the traces that matter, and use code checks wherever they suffice. They cover the chats where nobody gave feedback.'],
  ['t', 'What are automation rules and how do they improve the app over time?', 'A rule is a saved filter plus an action. Thumbs-down runs go to an annotation queue where a reviewer writes the correct answer; low-faithfulness runs are copied into a regressions dataset; rules can call webhooks. Each rule has its own sampling rate. This turns production failures into test cases that every CI run then checks.'],
  ['t', 'Design an alerting setup for an LLM support bot without causing alert fatigue.', 'Start with 3–4 alerts that each change what someone does: error rate above 2% for 10 minutes, p95 latency above a limit, falling feedback score, an online faithfulness score below a threshold. Each has an owner and a first action, such as opening the saved low-faithfulness view. Route to the on-call channel. Remove or tune any alert that fires without action.'],
  ['t', 'Thumbs-up jumped from 74% to 95% right after a UI release. How do you interpret it?', 'With suspicion. Feedback rates depend on the UI: if the release moved or hid the thumbs button, the mix of who clicks changed, not the quality. Check click volume, compare with online evaluator scores and implicit signals, which don’t depend on the button. Treat the change as a signal shift until other metrics confirm it.'],
  ['t', 'List the ways monitoring can mislead or fail, with a fix for each.', 'Feedback bias: few, mostly unhappy users click; combine with implicit signals and judges. Sampling misses rare failures: add targeted filters and rules for risky traffic. Judge cost creep: sample and use code checks. Alert fatigue: few alerts with owners. Unreviewed queues: give every queue a reviewer and a weekly target.'],
  ['t', 'Why add thread or session IDs to traces?', 'So LangSmith groups the turns of one conversation into a thread. Many failures only make sense in context: a wrong answer at turn 4 can come from a misunderstanding set up at turn 2. Reading the whole thread finds the real cause instead of blaming the last turn.'],
  ['t', 'Describe the loop that connects monitoring and evaluation.', 'Production traces → feedback and online evaluators flag failures → rules route them to annotation queues and datasets → reviewers write correct answers → those become regression examples → CI evaluation gates the next fix → the fix ships to production. Each turn of the loop adds real failures to the test set.'],
  ['t', 'When is full LangSmith monitoring unnecessary?', 'An internal tool used by about 10 people: talk to them and check the dashboard weekly. A nightly batch job: validate its output directly instead of running live judges. Any failure a code check can detect (empty answer, invalid JSON) doesn’t need a paid judge. Start with a dashboard and feedback, and add judges and alerts as traffic and risk grow.'],
  ['c', 'Alert on a sustained breach', 'Write `should_alert(points, threshold, minutes)`. `points` is a time-ordered list of `(minute, value)`. Return the first minute at which the value has been above `threshold` continuously for at least `minutes` minutes, i.e. the minute `m` where every point from the start of the current breach up to `m` is above threshold and `m - start >= minutes`. Return `None` if that never happens.', `def should_alert(points, threshold, minutes):
    return None`, `pts = [(0, 0.01), (1, 0.03), (5, 0.04), (9, 0.01), (10, 0.05), (15, 0.06), (20, 0.03), (21, 0.01)]
assert should_alert(pts, 0.02, 10) == 20
assert should_alert(pts, 0.02, 4) == 5
assert should_alert(pts, 0.05, 1) is None
assert should_alert([], 0.02, 5) is None`, `def should_alert(points, threshold, minutes):
    start = None
    for m, v in points:
        if v > threshold:
            if start is None:
                start = m
            if m - start >= minutes:
                return m
        else:
            start = None
    return None`],
  ['c', 'Automation rules with sampling', 'Write `apply_rules(runs, rules)`. Each run is a dict with an `"id"`. Each rule is `{"name", "match": fn(run) -> bool, "every": n}`: the rule acts on every n-th run it matches (the 1st, (n+1)-th, ...). Return a dict mapping rule name → list of run ids it acted on, in order.', `def apply_rules(runs, rules):
    return {}`, `runs = [{"id": i, "score": s} for i, s in enumerate([0, 1, 0, 0, 1, 0, 0])]
rules = [{"name": "down", "match": lambda r: r["score"] == 0, "every": 2},
         {"name": "all", "match": lambda r: True, "every": 3}]
assert apply_rules(runs, rules) == {"down": [0, 3, 6], "all": [0, 3, 6]}
assert apply_rules([], rules) == {"down": [], "all": []}
assert apply_rules(runs, [{"name": "up", "match": lambda r: r["score"] == 1, "every": 1}]) == {"up": [1, 4]}`, `def apply_rules(runs, rules):
    out = {r["name"]: [] for r in rules}
    seen = {r["name"]: 0 for r in rules}
    for run in runs:
        for rule in rules:
            if rule["match"](run):
                if seen[rule["name"]] % rule["every"] == 0:
                    out[rule["name"]].append(run["id"])
                seen[rule["name"]] += 1
    return out`],
  ['c', 'Feedback rate by version', 'Write `feedback_by(runs, key)`. Each run has metadata fields and an optional `"fb"` (1, 0 or missing). Group by `run[key]` and return a dict mapping group → `{"runs": count, "clicked": count with fb present, "up_rate": thumbs-up share of clicked rounded to 2, or None if nobody clicked}`.', `def feedback_by(runs, key):
    return {}`, `runs = [{"v": "v7", "fb": 1}, {"v": "v7", "fb": 0}, {"v": "v7"}, {"v": "v8", "fb": 1}, {"v": "v8", "fb": 1}, {"v": "v8", "fb": 0}, {"v": "v9"}]
r = feedback_by(runs, "v")
assert r["v7"] == {"runs": 3, "clicked": 2, "up_rate": 0.5}
assert r["v8"] == {"runs": 3, "clicked": 3, "up_rate": 0.67}
assert r["v9"] == {"runs": 1, "clicked": 0, "up_rate": None}
assert feedback_by([], "v") == {}`, `def feedback_by(runs, key):
    out = {}
    for r in runs:
        g = out.setdefault(r[key], {"runs": 0, "clicked": 0, "up": 0})
        g["runs"] += 1
        if "fb" in r:
            g["clicked"] += 1
            g["up"] += r["fb"]
    return {k: {"runs": g["runs"], "clicked": g["clicked"],
                "up_rate": round(g["up"] / g["clicked"], 2) if g["clicked"] else None}
            for k, g in out.items()}`],
],
'ls-prompt-hub': [
  ['m', 'What is the main problem with prompts as string literals in code?', ['They are slow', 'A one-sentence change waits for a ticket and a deploy, and nobody can easily say which prompt was live when', 'They can’t contain variables', 'They are insecure by default'], 1, 'Prompts change more often than code.'],
  ['m', 'In the Prompt Hub, what is a commit?', ['A movable label', 'An immutable saved version of a prompt with a hash', 'A dataset row', 'A trace'], 1, 'Every save creates one.'],
  ['m', 'What is a tag such as `prod`?', ['An immutable version', 'A movable label that points at one commit', 'A model setting', 'A user group'], 1, 'Commits are immutable; tags are pointers.'],
  ['m', 'What should production code request?', ['The latest commit', 'The commit tagged `prod`', 'A hard-coded commit hash', 'A copy of the text'], 1, 'Promotion and rollback then become tag moves.'],
  ['m', 'How do engineers push a prompt from code?', ['Email it', '`client.push_prompt("support-triage", object=prompt)` with a `ChatPromptTemplate`', 'Paste into a wiki', 'Commit to git only'], 1, 'Each push creates a new commit.'],
  ['m', 'Why treat template variables like `{email}` as an API?', ['They are encrypted', 'Renaming one in the hub without changing the code breaks every call', 'They cost tokens', 'They are optional'], 1, 'Variables are the prompt’s contract with the code.'],
  ['m', 'What is the playground for?', ['Running production traffic', 'Changing wording or model settings and comparing outputs on dataset examples, without touching code', 'Deleting prompts', 'Moving tags'], 1, 'Non-engineers can iterate there.'],
  ['m', 'Why run a variant on the same 10 examples each time in the playground?', ['It’s cheaper', 'So you compare like with like', 'The playground allows only 10', 'To warm the cache'], 1, 'Different examples make comparisons meaningless.'],
  ['m', 'What does `include_model=True` do when pulling a prompt?', ['Downloads model weights', 'Returns the prompt already bound to its saved model, temperature and max tokens', 'Picks the cheapest model', 'Nothing'], 1, 'Prompt and model are one unit of behaviour.'],
  ['m', 'Why version the model settings with the prompt?', ['For billing', 'A prompt tuned for one model often behaves differently on another', 'Tags require it', 'It reduces tokens'], 1, '“v4” should mean one exact prompt plus one exact model config.'],
  ['m', 'What must happen before a commit gets the `prod` tag?', ['Nothing', 'A passing experiment over the full dataset compared with the current version, and time on `staging`', 'A code review of the app', 'A redeploy'], 1, 'No tag move without a passing experiment.'],
  ['m', 'How can a prompt commit start an evaluation job automatically?', ['It can’t', 'Prompt commits can trigger a webhook', 'Through email', 'By moving the tag'], 1, 'The webhook can start the experiment.'],
  ['m', 'Why cache pulled prompts in memory and refresh every few minutes?', ['To save storage', 'So the hub is not on the hot path of every request', 'Tags expire', 'To avoid billing'], 1, 'Fetching per request adds latency and a dependency.'],
  ['m', 'After the `prod` tag moves from v3 to v4, when do instances pick up v4?', ['After a redeploy', 'On their next cache refresh, without a deploy', 'Immediately on every request', 'Never'], 1, 'That is what makes promotion fast.'],
  ['m', 'Why log the prompt commit hash as trace metadata?', ['It is required', 'So every trace says exactly which prompt produced it', 'To shorten traces', 'For caching'], 1, 'Answers “which prompt was live last Tuesday?”.'],
  ['m', 'v4 routes billing emails to sales. How do you roll back?', ['Rebuild the app', 'Move the `prod` tag back to v3', 'Delete v4', 'Edit v4 in place'], 1, 'Within one cache refresh every instance uses v3.'],
  ['m', 'What should the app do if the hub is unreachable at startup?', ['Crash', 'Use a bundled fallback copy of the prompt', 'Use an empty prompt', 'Retry forever'], 1, 'Otherwise a hub outage becomes your outage.'],
  ['m', 'Why keep secrets and customer data out of prompt text?', ['They cost more tokens', 'Prompts are shared with everyone who has workspace access', 'The hub rejects them', 'They break templates'], 1, 'Treat the hub as shared space.'],
  ['m', 'Moving prompts out of code also moves them out of code review. What replaces that review?', ['Nothing', 'Evaluation gates and permissions', 'Unit tests of the app', 'Email approvals'], 1, 'Evaluate every commit you promote.'],
  ['m', 'When should a prompt stay in git?', ['Never', 'When it is tightly coupled to code, such as a tool schema or parsed output format, or regulated change control applies', 'When it is long', 'When it uses variables'], 1, 'A middle ground: edit in the hub, export to git, deploy via CI.'],
  ['o', `tags = {"prod": "c3", "staging": "c4"}
tags["prod"] = tags["staging"]
print(tags)`, ["{'prod': 'c4', 'staging': 'c4'}", "{'prod': 'c3', 'staging': 'c4'}", "{'staging': 'c4'}", "{'prod': 'c4'}"], 0, 'Promotion copies the staging pointer to prod.'],
  ['o', `commits = ["c1", "c2", "c3", "c4"]
tags = {"prod": "c4"}
tags["prod"] = "c3"
print(commits, tags["prod"])`, ["['c1', 'c2', 'c3', 'c4'] c3", "['c1', 'c2', 'c3'] c3", "['c1', 'c2', 'c3', 'c4'] c4", "['c4'] c3"], 0, 'Rollback moves the tag; commits are never deleted.'],
  ['o', `import string
tmpl = "Classify this email from a {customer_tier} customer: {email}"
print(sorted(f for _, f, _, _ in string.Formatter().parse(tmpl) if f))`, ["['customer_tier', 'email']", "['email', 'customer_tier']", "['{customer_tier}', '{email}']", '[]'], 0, 'Formatter().parse yields the field names; sorted alphabetically.'],
  ['o', `tmpl = "Triage: {message}"
try:
    print(tmpl.format(email="Refund please"))
except KeyError as e:
    print("missing", e)`, ["missing 'message'", 'Triage: Refund please', 'missing message', 'Triage: {message}'], 0, 'The renamed variable breaks the call: KeyError prints its key in quotes.'],
  ['o', `import time
cache = {"value": "v3", "at": 0}
TTL = 300
def get(now):
    if now - cache["at"] >= TTL:
        cache["value"], cache["at"] = "v4", now
    return cache["value"]
print(get(100), get(300), get(450))`, ['v3 v4 v4', 'v4 v4 v4', 'v3 v3 v4', 'v3 v3 v3'], 0, 'At 300 the TTL expires and v4 is fetched; at 450 it is still fresh.'],
  ['o', `def pull(name):
    raise ConnectionError("hub down")

FALLBACK = "bundled v3"
try:
    prompt = pull("support-triage:prod")
except ConnectionError:
    prompt = FALLBACK
print(prompt)`, ['bundled v3', 'hub down', 'support-triage:prod', 'None'], 0, 'The bundled copy keeps the app running.'],
  ['o', `ref = "support-triage:prod"
name, _, tag = ref.partition(":")
print(name, tag or "latest")`, ['support-triage prod', 'support-triage latest', 'support-triage:prod latest', 'prod support-triage'], 0, 'partition splits on the first colon.'],
  ['o', `commit = {"hash": "a1b2c3", "model": "small", "temperature": 0.0}
meta = {"prompt_commit": commit["hash"], "model": commit["model"]}
print(meta)`, ["{'prompt_commit': 'a1b2c3', 'model': 'small'}", "{'hash': 'a1b2c3', 'model': 'small'}", "{'prompt_commit': 'a1b2c3'}", "{'model': 'small', 'prompt_commit': 'a1b2c3'}"], 0, 'Dicts keep insertion order.'],
  ['o', `results = {"v3": 0.86, "v4": 0.89}
must_pass_failed = {"v4": 1}
promote = results["v4"] > results["v3"] and not must_pass_failed.get("v4")
print("promote" if promote else "hold")`, ['hold', 'promote', 'True', 'False'], 0, 'A must-pass failure blocks promotion despite the higher average.'],
  ['o', `history = []
def move(tag, commit):
    history.append((tag, commit))
move("prod", "v3"); move("prod", "v4"); move("prod", "v3")
print(history[-1], len(history))`, ["('prod', 'v3') 3", "('prod', 'v4') 3", "('prod', 'v3') 2", 'v3 3'], 0, 'The last move was the rollback to v3.'],
  ['o', `prompt_vars = {"email", "customer_tier"}
code_vars = {"email", "tier"}
print(sorted(prompt_vars - code_vars), sorted(code_vars - prompt_vars))`, ["['customer_tier'] ['tier']", "['tier'] ['customer_tier']", '[] []', "['customer_tier', 'tier'] []"], 0, 'The prompt needs customer_tier; the code sends tier. A mismatch to catch in CI.'],
  ['o', `weekly = {"before": 1, "after": 4}
print(f"{weekly['after'] / weekly['before']:.0f}x")`, ['4x', '4.0x', '3x', '0x'], 0, 'Four times as many prompt changes a week.'],
  ['t', 'Why move prompts out of string literals into a versioned hub?', 'Prompts change far more often than code. As literals, a one-sentence change needs a ticket, an edit and a deploy, and nobody can easily say which prompt was live at a given time. A hub gives prompts their own commit history, lets non-engineers iterate, and makes promotion and rollback tag moves instead of deploys.'],
  ['t', 'Explain commits and tags in the Prompt Hub, and why code should pull by tag.', 'A commit is an immutable saved version with a hash. A tag such as `prod` or `staging` is a movable pointer to one commit. Code pulls `name:prod`, never “latest”, so an untested save never reaches users and promotion or rollback is just moving the tag, picked up on the next cache refresh without a deploy.'],
  ['t', 'Why should model settings be versioned with the prompt?', 'A prompt tuned for one model, temperature and token limit often behaves differently on another. Saving the model configuration with the commit and pulling with `include_model=True` means “v4” is one exact prompt plus one exact model setup, so evaluations and rollbacks cover the full behaviour.'],
  ['t', 'Describe a safe release process for a new prompt version.', 'Iterate in the playground on fixed examples and save a commit. A webhook starts an experiment over the full dataset, compared with the current prod version per example, including must-pass cases. If it passes, tag it `staging` and watch real traffic. Then move `prod`. Log the commit hash on traces, and roll back by moving the tag if problems appear.'],
  ['t', 'How should the application load prompts from the hub?', 'Pull by tag with `include_model=True`, cache in memory and refresh every few minutes so the hub isn’t on every request’s hot path. Ship a bundled fallback copy so the app can start if the hub is unreachable. Log the commit hash as trace metadata.'],
  ['t', 'Two hours after release, v4 misroutes billing emails. Walk through the response.', 'Move the `prod` tag back to v3; within one cache refresh every instance uses v3, with no build or deploy. Then use traces (filtered by the v4 commit hash) to collect the failing billing emails, add them to the dataset as regression or must-pass cases, and require v5 to pass them before it is promoted.'],
  ['t', 'What can go wrong with a prompt hub, and how do you guard against it?', 'Runtime dependency: ship a fallback copy and cache. Variable mismatch: treat variables as an API and check the prompt’s variables against the code in CI. Untested edits: no `prod` move without a passing experiment, enforced by permissions. Split truth, where code expects an output format the prompt no longer asks for: evaluate format with code checks. Keep secrets and customer data out of prompts.'],
  ['t', 'Moving prompts out of code removes them from code review. What replaces it?', 'An evaluation gate on every promotion (experiment against the dataset, must-pass cases) and permissions on who may move the `prod` tag. Together with commit history and trace metadata, these give review, audit and fast rollback without routing every wording change through a code deploy.'],
  ['t', 'When should a prompt stay in git instead of the hub?', 'When it is tightly coupled to code, such as a tool schema, a parser or an output format checked in the same file; when regulated settings require code-style change control; or for a solo developer with one prompt. A common middle ground is editing in the hub but exporting to git and deploying through CI.'],
  ['t', 'A team moved 6 prompts to the hub and went from one prompt change a week to four. Where did the speed and the safety come from?', 'The speed came from removing the deploy step: changes are commits and tag moves picked up on the next 5-minute cache refresh. The safety came from requiring a passing experiment before any `prod` move and from rollback being a tag move that takes minutes, not a redeploy.'],
  ['c', 'A tiny prompt hub', 'Write `class Hub` with `push(name, text)` returning a new commit id `f"{name}@{n}"` (n counts from 1 per name), `tag(name, tag, commit_id)` (raise `KeyError` for an unknown commit), `pull(ref)` where `ref` is `"name:tag"` or `"name"` (latest commit), returning the text, and `history(name)` returning the list of commit ids in order.', `class Hub:
    def push(self, name, text):
        return None`, `h = Hub()
a = h.push("triage", "v1 text")
b = h.push("triage", "v2 text")
assert (a, b) == ("triage@1", "triage@2")
h.tag("triage", "prod", a)
assert h.pull("triage:prod") == "v1 text"
assert h.pull("triage") == "v2 text"
h.tag("triage", "prod", b)
assert h.pull("triage:prod") == "v2 text"
assert h.history("triage") == ["triage@1", "triage@2"]
try:
    h.tag("triage", "prod", "triage@9"); raise AssertionError("no KeyError")
except KeyError:
    pass`, `class Hub:
    def __init__(self):
        self.commits = {}
        self.order = {}
        self.tags = {}

    def push(self, name, text):
        ids = self.order.setdefault(name, [])
        cid = f"{name}@{len(ids) + 1}"
        ids.append(cid)
        self.commits[cid] = text
        return cid

    def tag(self, name, tag, commit_id):
        if commit_id not in self.commits:
            raise KeyError(commit_id)
        self.tags[(name, tag)] = commit_id

    def pull(self, ref):
        name, _, tag = ref.partition(":")
        cid = self.tags[(name, tag)] if tag else self.order[name][-1]
        return self.commits[cid]

    def history(self, name):
        return list(self.order.get(name, []))`],
  ['c', 'Cached pull with fallback', 'Write `class PromptCache` with `__init__(self, fetch, ttl, fallback)` and `get(self, now)`. `fetch()` returns the prompt text or raises `ConnectionError`. `get` returns the cached text if it was fetched less than `ttl` seconds ago; otherwise it calls `fetch()`. If fetching fails, return the last cached text if there is one, else `fallback`. Count real fetch calls in `self.fetches`.', `class PromptCache:
    def __init__(self, fetch, ttl, fallback):
        self.fetch = fetch

    def get(self, now):
        return self.fetch()`, `vals = iter(["v3", "v4"])
def fetch():
    v = next(vals, None)
    if v is None:
        raise ConnectionError("down")
    return v
c = PromptCache(fetch, 300, "bundled")
assert c.get(0) == "v3" and c.get(299) == "v3"
assert c.get(300) == "v4"
assert c.get(700) == "v4"
assert c.fetches == 3
def down():
    raise ConnectionError("down")
d = PromptCache(down, 60, "bundled")
assert d.get(0) == "bundled"`, `class PromptCache:
    def __init__(self, fetch, ttl, fallback):
        self.fetch = fetch
        self.ttl = ttl
        self.fallback = fallback
        self.text = None
        self.at = None
        self.fetches = 0

    def get(self, now):
        if self.at is not None and now - self.at < self.ttl:
            return self.text
        self.fetches += 1
        try:
            self.text = self.fetch()
            self.at = now
        except ConnectionError:
            return self.text if self.text is not None else self.fallback
        return self.text`],
  ['c', 'Check template variables', 'Write `check_vars(template, provided)` that finds the `{name}` variables in `template` (ignore doubled braces `{{` and `}}`, which are literal) and returns `{"missing": sorted variables the template needs that are not in provided, "unused": sorted keys in provided the template does not use}`.', `def check_vars(template, provided):
    return {"missing": [], "unused": []}`, `assert check_vars("From {customer_tier}: {email}", {"email", "tier"}) == {"missing": ["customer_tier"], "unused": ["tier"]}
assert check_vars("JSON like {{\\"k\\": 1}} for {email}", {"email"}) == {"missing": [], "unused": []}
assert check_vars("no vars", set()) == {"missing": [], "unused": []}
assert check_vars("{a}{b}{a}", {"a", "b", "c"}) == {"missing": [], "unused": ["c"]}`, `import string

def check_vars(template, provided):
    needed = {f for _, f, _, _ in string.Formatter().parse(template) if f}
    return {"missing": sorted(needed - set(provided)), "unused": sorted(set(provided) - needed)}`],
],
};
