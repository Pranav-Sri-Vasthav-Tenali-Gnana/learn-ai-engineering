// Module 30 · Data & Feedback Loops
export default {
'synthetic-data': {
  min: 11,
  learn: ['Explain why teams generate data before they have users', 'Spot the two classic failures: sameness and circular grading', 'Drive diversity with a recipe of personas, topics and difficulty', 'Filter, dedupe and human-check a generated set, with real yields', 'Know when synthetic data is the wrong move'],
  met: ['Items', 'Near-duplicates', 'Hard cases', 'Trust'],
  nodes: {
    docs: { k: 'db', x: 120, y: 120, l: 'Source docs', i: 'doc', sub: '1,800 help articles', w: 180, h: 72 },
    gen: { x: 400, y: 120, l: 'Generator LLM', i: 'sparkle', sub: 'writes questions', w: 190 },
    filt: { x: 660, y: 120, l: 'Filters', i: 'filter', sub: 'dedupe · judge', w: 160 },
    eval: { k: 'db', x: 880, y: 120, l: 'Eval set', i: 'db', sub: 'questions + answers', w: 180, h: 72 },
    tax: { k: 'chips', x: 150, y: 340, w: 230, l: 'RECIPE', c: ['persona', 'topic', 'difficulty', 'question type', 'unanswerable'] },
    raw: { k: 'text', x: 440, y: 360, w: 280, l: 'GENERATED', t: 'How do I reset my password?' },
    human: { k: 'user', x: 700, y: 375, l: 'Reviewers', sub: 'check a sample' },
    real: { k: 'text', x: 885, y: 370, w: 190, l: 'REAL TRAFFIC', t: 'Not live yet: 0 user questions.' },
  },
  steps: [
    { tag: 'SETUP', n: 'Cold start', h: 'You need test data before you have users',
      p: ['You are about to launch a support assistant over 1,800 help articles. To know whether it works you need a few hundred realistic questions with known good answers. Nobody has asked it anything yet.', 'Writing 400 questions by hand takes a person about a week. A model can draft them in minutes. That is **synthetic data**: examples written by a model instead of collected from people.'],
      c: ['key', 'Synthetic data is mostly used for two things: **eval sets** before launch, and **training data** (fine-tuning or distillation) when real examples are scarce.'],
      show: ['docs', 'gen', 'real'], f: [['docs', 'gen', 'good', 'read articles']], m: ['0', '?', '?', '?'] },
    { tag: 'PROBLEM', n: 'Sameness', h: 'Problem 1: ask naively and you get 500 versions of one question',
      p: ['The obvious prompt is "write 500 questions a customer might ask". Models are trained to give the most likely answer, so they keep returning to the same few shapes: polite, short, single-topic, perfectly spelled.', 'In a typical first run, 40% or more of the questions are near-duplicates of each other, and almost none look like a real, rushed customer typing on a phone.'],
      c: ['warn', 'A model left to itself produces the *average* question. Your eval needs the edges: confused users, two-part questions, typos, things the docs do not cover.'],
      add: ['raw'], o: { raw: { s: 'bad', l: 'SAMENESS', t: 'How do I reset my password? · How can I reset my password? · What are the steps to reset a password?' } },
      f: [['docs', 'gen', 'good'], ['gen', 'raw', 'bad', '500 similar']], d: ['- 41% near-duplicates', '- No hard or messy cases'], m: ['500', '!41%', '!2%', '!low'] },
    { tag: 'PROBLEM', n: 'Circular', h: 'Problem 2: the model grades its own homework',
      p: ['If a model reads one article, writes a question *from that article*, and later your system answers it, the question reuses the article’s exact wording. Retrieval finds it trivially, so scores look great.', 'Worse, if the same model family writes the questions, writes the reference answers and judges the results, its blind spots appear in all three places and cancel out. The eval says 94%; real users get 70%.'],
      c: ['warn', 'Synthetic evals are biased towards what the generator already finds easy. Treat early scores as an upper bound, not the truth.'],
      add: ['eval'], o: { eval: { s: 'bad', sub: '94%: too good to be true' }, raw: { l: 'TOO EASY', t: 'Q copied from §2: "What is the password reset link expiry?" (§2 says: the password reset link expiry is 30 min)' } },
      f: [['docs', 'gen', 'good'], ['gen', 'raw', 'bad'], ['raw', 'eval', 'bad', 'same wording']], m: ['500', '41%', '2%', '!inflated'] },
    { tag: 'SOLUTION', n: 'Recipe', h: 'Fix 1: generate from a recipe, not a blank prompt',
      p: ['Diversity has to be designed in. Build a small grid of **personas** (new user, admin, angry customer, non-native speaker), **topics** (from your doc categories), **difficulty** (lookup, multi-step, needs two articles) and **question type** (how-to, troubleshooting, comparison).', 'Sample one cell of the grid per generation call and tell the model to write *as that persona*, paraphrasing rather than quoting. 6 personas × 12 topics × 3 difficulties × 4 types gives 864 distinct cells.'],
      c: ['tip', 'Ask for a different phrasing style per persona: short and lower-case for mobile users, long and context-heavy for admins.'],
      add: ['tax'], o: { eval: { s: '', sub: 'questions + answers' }, raw: { s: 'good', l: 'FROM A RECIPE', t: '[admin · SSO · multi-step] our okta users get kicked out after 30 min, is that ur timeout or ours??' } },
      f: [['docs', 'gen', 'good'], ['tax', 'gen', 'acc2', 'one cell per call'], ['gen', 'raw', 'good']], d: ['+ 864 recipe cells', '+ Paraphrased, persona voice'], m: ['2,000', '18%', '21%', 'medium'] },
    { tag: 'SOLUTION', n: 'Hard cases', h: 'Fix 2: add the questions that should fail',
      p: ['Real users ask things your docs cannot answer, and the right behaviour is to say so. Generate those on purpose: questions about features you do not have, questions that mix two products, and requests the assistant should refuse.', 'Also "evolve" easy questions into harder ones: add a constraint, combine two facts from different articles, or add a misleading detail. Aim for 15–25% of the set being cases where the correct answer is "I don’t know" or a refusal.'],
      c: ['key', 'An eval set with no unanswerable questions cannot detect hallucination, because every question has an answer to find.'],
      o: { raw: { s: 'acc2', l: 'UNANSWERABLE', t: 'Can I export my data to Notion directly? (no such feature: correct answer is "not supported")' }, tax: { hl: [4] } },
      f: [['docs', 'gen', 'good'], ['tax', 'gen', 'acc2', 'incl. unanswerable'], ['gen', 'raw', 'acc2']], d: ['+ 20% unanswerable or refusal', '+ Multi-article questions'], m: ['2,000', '18%', '+34%', 'medium'] },
    { tag: 'SOLUTION', n: 'Filter', h: 'Fix 3: filter hard, then let humans check a sample',
      p: ['Run three filters. **Dedupe** with embeddings: drop any question with cosine similarity above about 0.92 to one you already kept. **Quality check** with a judge prompt: is it realistic, unambiguous, and is the reference answer actually supported by the source? **Answerability**: confirm the answer exists in the docs (or, for negatives, that it does not).', 'Then a person reads a random 100. If fewer than about 85 pass, fix the recipe and regenerate rather than hand-editing the whole set.'],
      c: ['tip', 'Use a *different* model family as the judge than the generator, to break some of the shared blind spots.'],
      add: ['filt', 'human'], o: { filt: { s: 'good' }, raw: { s: 'good', l: 'KEPT', t: '[new user · billing · lookup] why was i charged twice this month' } },
      f: [['gen', 'raw', 'good'], ['raw', 'filt', 'good', '2,000 in'], ['filt', 'eval', 'good', '910 out'], ['human', 'filt', 'acc2', 'sample 100']], d: ['- 760 near-duplicates removed', '- 330 failed the quality check'], m: ['910', '+3%', '34%', 'good'] },
    { tag: 'CASE', n: 'Yields', h: 'One generation run, with real yields',
      p: ['Here is what a realistic run looks like. Most of what a generator writes is thrown away, and that is fine: generation is cheap, a bad eval set is expensive.', 'The whole run used about 3 million tokens on a mid-sized model, a few dollars, plus two hours of human review. The resulting 800 items were tagged with persona, topic, difficulty and source article, so scores can be broken down later.'],
      c: ['key', 'Keep the tags. "We score 91% overall but 58% on multi-article questions from admins" is the sentence that tells you what to fix.'],
      o: { eval: { s: 'good', sub: '800 tagged items' }, human: { sub: '88 of 100 accepted' } },
      table: [['Stage', 'Items', 'Kept'], ['Generated from 864 recipe cells', '2,000', '100%'], ['Embedding dedupe (cos > 0.92)', '1,240', '62%'], ['Judge: realistic + supported', '910', '46%'], ['Human sample: 88 of 100 pass', 'fix 12 patterns', '—'], ['Final, after fixes', '800', '40%']],
      f: [['raw', 'filt', 'good', '2,000'], ['filt', 'eval', 'good', '800'], ['human', 'filt', 'acc2', '88/100']], m: ['800', '3%', '34%', '+good'] },
    { tag: 'CONCEPT', n: 'Training data', h: 'Synthetic training data and distillation',
      p: ['The same machinery creates **training** data. A large "teacher" model writes thousands of high-quality answers; a smaller "student" model is fine-tuned on them. This is **distillation**, and it is how many small, cheap production models are made.', 'Two cautions. Training a model repeatedly on its own outputs, generation after generation, narrows what it can produce (researchers call this **model collapse**); mixing in real data prevents it. And some providers’ terms restrict using their outputs to train competing models, so read the licence before you distill.'],
      c: ['warn', 'Check the generator’s terms of use before using its outputs as training data. This is a licensing question, not a technical one (see Module 31).'],
      o: { gen: { l: 'Teacher LLM', sub: 'large, expensive' }, eval: { l: 'Training set', sub: '20k answers → student' } },
      f: [['docs', 'gen', 'good'], ['gen', 'raw', 'good'], ['raw', 'filt', 'good'], ['filt', 'eval', 'acc2', 'fine-tune student']], m: ['20k', '3%', '30%', 'medium'] },
    { tag: 'TRADE-OFF', n: 'Mismatch', h: 'Failure mode: the set drifts away from real users',
      p: ['Once you launch, compare synthetic questions to real ones. Common gaps: real users paste error messages and screenshots, ask about competitors, write in other languages, and ask things no persona predicted.', 'The healthy pattern is to **replace synthetic data with real data over time**: every week, sample real conversations, label them, and retire synthetic items that no longer look like anything users ask.'],
      c: ['tip', 'A useful check: embed both sets and look at clusters that contain only real questions. Each such cluster is a blind spot in your generator.'],
      o: { real: { s: 'acc2', t: 'Live: 30% of real questions paste an error code. 0 synthetic ones do.' }, eval: { l: 'Eval set', sub: 'synthetic + real' } },
      f: [['real', 'eval', 'acc2', 'add real samples'], ['filt', 'eval', 'good']], d: ['~ Synthetic share 100% → 40% in 3 months'], m: ['1,100', '3%', '34%', '+higher'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When synthetic data is the wrong tool',
      p: ['If you already have real logs or labelled tickets, start there: real data beats synthetic data every time it exists. In high-stakes domains (medical, legal, credit), a model-written answer key is not good enough; you need expert-written references and an audit trail.', 'And synthetic data cannot tell you about things the generator does not know: a new product, an internal process, a regional regulation. If the generator would hallucinate the answer, it will hallucinate the reference too.'],
      c: ['tip', 'Interview angle: say what you would generate, how you would filter it, and how you would replace it with real data after launch.'],
      o: { gen: { l: 'Generator LLM', sub: 'only knows what it read', s: 'dim' }, real: { s: 'good', t: 'Have 50k past tickets? Sample and label those first.' } },
      table: [['Situation', 'Better choice'], ['Real logs or tickets exist', 'Sample and label real data'], ['Medical, legal, financial answers', 'Expert-written references'], ['New product the model never saw', 'Humans write the first set'], ['Pre-launch, no data at all', 'Synthetic, filtered, then replaced']],
      f: [['real', 'eval', 'good', 'prefer real'], ['gen', 'raw', 'dim']], m: ['—', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: synthetic data',
      table: [['Risk', 'Fix'], ['Sameness, near-duplicates', 'Recipe grid + embedding dedupe'], ['Too easy, copied wording', 'Paraphrase, multi-article, evolve'], ['No hallucination test', '15–25% unanswerable or refusal items'], ['Generator grades itself', 'Different judge family + human sample'], ['Drift from real users', 'Replace with real data after launch'], ['Licence on outputs', 'Check terms before distilling']],
      c: ['key', 'Generate wide, filter hard, tag everything, and treat synthetic data as scaffolding that real data replaces.'],
      o: { gen: { l: 'Generator LLM', sub: 'writes questions', s: '' }, eval: { s: 'good', l: 'Eval set', sub: '800 tagged items' }, raw: { s: 'good', l: 'KEPT', t: '[new user · billing · lookup] why was i charged twice this month' }, real: { s: '', t: 'After launch: mix in real questions weekly.' } },
      f: [['tax', 'gen', 'acc2'], ['gen', 'raw', 'good'], ['raw', 'filt', 'good'], ['filt', 'eval', 'good'], ['real', 'eval', 'dim']], m: ['800', '+3%', '+34%', '+good'] },
  ],
  code: { title: 'PYTHON · recipe-driven generation + dedupe', src: `import itertools, random
from pydantic import BaseModel
from langchain.chat_models import init_chat_model
from langchain_openai import OpenAIEmbeddings
import numpy as np

class Item(BaseModel):
    question: str
    answer: str            # must be supported by the article, or "NOT_IN_DOCS"
    source_id: str

gen = init_chat_model("anthropic:claude-sonnet-5-5", temperature=0.9).with_structured_output(Item)
personas = ["new user on a phone", "IT admin", "frustrated customer", "non-native speaker"]
kinds = ["how-to", "troubleshooting", "comparison", "unanswerable"]
levels = ["single lookup", "multi-step", "needs two articles"]

def generate(articles, n=2000):
    cells = list(itertools.product(personas, kinds, levels))
    out = []
    for _ in range(n):
        p, k, lvl = random.choice(cells)
        a, b = random.sample(articles, 2)
        out.append(gen.invoke(
            f"Write ONE {k} question as a {p} would type it ({lvl}). "
            f"Paraphrase; never copy sentences. If kind is unanswerable, ask about "
            f"something these articles do NOT cover and set answer to NOT_IN_DOCS.\\n"
            f"[{a.id}] {a.text}\\n[{b.id}] {b.text}"))
    return out

def dedupe(items, threshold=0.92):
    vecs = np.array(OpenAIEmbeddings(model="text-embedding-3-small")
                    .embed_documents([i.question for i in items]))
    vecs /= np.linalg.norm(vecs, axis=1, keepdims=True)
    kept, kept_vecs = [], []
    for item, v in zip(items, vecs):
        if not kept_vecs or max(np.array(kept_vecs) @ v) < threshold:
            kept.append(item); kept_vecs.append(v)
    return kept` },
  quiz: [
    ['Why do naive "write 500 questions" prompts give a weak eval set?', ['They are too expensive', 'They cluster around a few average, easy questions', 'Models cannot write questions'], 1, 'Models return the most likely question; diversity has to be designed in with a recipe.'],
    ['What share of an eval set should usually be unanswerable or refusal cases?', ['None', 'About 15–25%', 'More than half'], 1, 'Enough to measure hallucination and refusals without drowning the main use case.'],
    ['You have 50,000 labelled past support tickets. Best first move for an eval set?', ['Generate 2,000 synthetic questions', 'Sample and use the real tickets', 'Fine-tune first'], 1, 'Real data beats synthetic data whenever it exists.'],
  ],
},

'data-flywheel': {
  min: 12,
  learn: ['Explain why your interaction data is your real advantage', 'Name explicit and implicit feedback signals and their biases', 'Link every piece of feedback to the full trace', 'Turn failures into eval cases, fixes and training data', 'Avoid the traps: optimising for thumbs, privacy, and low traffic'],
  met: ['Conversations', 'Feedback rate', 'Eval cases', 'Resolution'],
  nodes: {
    users: { k: 'user', x: 100, y: 120, l: 'Customers', sub: '120k chats / month' },
    app: { x: 360, y: 120, l: 'Support bot', i: 'chat', sub: 'prompt v14 · RAG', w: 180 },
    logs: { k: 'db', x: 640, y: 120, l: 'Traces & logs', i: 'db', sub: 'every request', w: 180, h: 72 },
    fb: { k: 'chips', x: 160, y: 330, w: 250, l: 'SIGNALS', c: ['👍 👎', 'edited reply', 'regenerate', 'escalated', 'abandoned'] },
    triage: { x: 640, y: 330, l: 'Triage', i: 'search', sub: 'cluster · label cause', w: 170 },
    data: { k: 'db', x: 880, y: 330, l: 'Datasets', i: 'layers', sub: 'eval · training', w: 170, h: 72 },
    fix: { x: 880, y: 120, l: 'Improve', i: 'gear', sub: 'prompt · docs · model', w: 170 },
    note: { k: 'text', x: 400, y: 460, w: 330, l: 'TRACE 7f3a', t: 'v14 · retrieved: refunds-2024.md · 👎 "that policy is old"' },
  },
  steps: [
    { tag: 'SETUP', n: 'The moat', h: 'Everyone can call the same model. Not everyone has your data.',
      p: ['Your competitors can use the same foundation model, the same framework and the same vector database. What they do not have is a record of how *your* users ask questions and where *your* system fails them.', 'A **data flywheel** turns that record into improvements: users interact, you capture what happened, you learn what went wrong, you fix it, and the better product attracts more use. Each turn of the wheel makes the next one easier.'],
      c: ['key', 'In AI products the defensible asset is usually the feedback loop, not the model.'],
      show: ['users', 'app', 'logs'], f: [['users', 'app', 'good', 'questions'], ['app', 'logs', 'good', 'log']], m: ['120k', '?', '200', '61%'] },
    { tag: 'PROBLEM', n: 'Data swamp', h: 'Problem: logging is not a flywheel',
      p: ['Most teams already log every request. A year later they have 1.4 million conversations in a storage bucket and nobody has read more than a few dozen. Logs that nobody turns into decisions are a cost, not an asset.', 'The wheel only turns if there is a path from a bad conversation to a change in the product, and someone owns that path every week.'],
      c: ['warn', 'Ask: "When a user had a bad answer last Tuesday, what changed because of it?" If the answer is nothing, you have a data swamp.'],
      o: { logs: { s: 'bad', sub: '1.4M chats, unread' } }, f: [['users', 'app', 'good'], ['app', 'logs', 'dim', 'write-only']], d: ['- Data collected, never used'], m: ['120k', '?', '200', '61%'] },
    { tag: 'CONCEPT', n: 'Signals', h: 'Explicit and implicit feedback',
      p: ['**Explicit** feedback is what users tell you: thumbs, star ratings, written comments. It is clear but rare: typically 1–3% of conversations get a rating.', '**Implicit** feedback is what users do: copying the answer (good), editing it heavily before sending (partly wrong), clicking regenerate, rephrasing the same question, escalating to a human, or leaving mid-conversation. It covers almost every conversation, but each signal is noisier.'],
      c: ['tip', 'The edit is the most valuable signal in drafting tools: the user’s final version is a free, corrected example.'],
      add: ['fb'], f: [['users', 'app', 'good'], ['app', 'logs', 'good'], ['fb', 'logs', 'acc2', 'signals']], d: ['+ Explicit: 2.1% rated', '+ Implicit: ~100% covered'], m: ['120k', '2.1%', '200', '61%'] },
    { tag: 'PROBLEM', n: 'Biased signal', h: 'Feedback is biased, and that matters',
      p: ['People mostly rate when they are annoyed, so thumbs-down are over-represented. A thumbs-down is also ambiguous: wrong answer, right answer they did not like, slow response, or a bug in the UI?', 'Implicit signals have their own traps: a user who leaves may have got the answer and left happy. Never read one signal on its own; combine them, and read samples to learn what each one actually means in *your* product.'],
      c: ['warn', 'Optimising directly for thumbs-up teaches a system to flatter and agree. That is how you get a confident, sycophantic bot.'],
      o: { fb: { bad: [0, 4] } }, f: [['users', 'app', 'good'], ['app', 'logs', 'good'], ['fb', 'logs', 'bad', 'skewed, ambiguous']], m: ['120k', '!2.1% skewed', '200', '61%'] },
    { tag: 'SOLUTION', n: 'Link to trace', h: 'Fix 1: attach every signal to the full trace',
      p: ['A thumbs-down on its own tells you nothing. Attached to the **trace** it tells you everything: the prompt version, the model, the retrieved documents, the tool calls, the latency and the final answer.', 'So every response carries a trace id, and feedback is stored against that id. Tools such as LangSmith, Langfuse or your own tables do this; the principle is the same.'],
      c: ['key', 'Feedback without context is an opinion. Feedback joined to a trace is a bug report.'],
      add: ['note'], o: { fb: { bad: [] }, logs: { s: 'good', sub: 'trace + feedback joined' } },
      f: [['users', 'app', 'good'], ['app', 'logs', 'good', 'trace id'], ['fb', 'logs', 'good', 'by trace id']], d: ['+ Feedback joined to prompt, docs, model'], m: ['120k', '2.1%', '200', '61%'] },
    { tag: 'SOLUTION', n: 'Triage', h: 'Fix 2: triage failures into causes, every week',
      p: ['Pull the week’s negative signals (thumbs-down, escalations, heavy edits), cluster them by topic, and read a sample from each cluster. Label each with a **root cause**: retrieval missed the doc, the doc is outdated, the doc does not exist, wrong format, wrong refusal, or a tool error.', 'An LLM can do the first pass of clustering and labelling (next lesson), but a person who knows the product should confirm the top clusters.'],
      c: ['tip', 'Rank clusters by volume × severity. Fix the biggest one first, not the most interesting one.'],
      add: ['triage'], o: { note: { l: 'CAUSE', t: 'refunds-2024.md is outdated: policy changed in 2026. Root cause: stale doc.' } },
      f: [['app', 'logs', 'good'], ['fb', 'logs', 'good'], ['logs', 'triage', 'acc2', '👎 + escalations']], m: ['120k', '2.1%', '200', '61%'] },
    { tag: 'SOLUTION', n: 'Assets', h: 'Fix 3: every failure becomes an asset',
      p: ['Each triaged failure produces up to three things. A **regression test**: the question and a correct reference go into the eval set, so the bug can never silently return. A **fix**: update the doc, the prompt, the retrieval settings or a tool. And over time, **training data**: corrected answers for fine-tuning, and (bad answer, user’s edit) pairs as preference data.', 'Then the fix is checked against the whole eval set before it ships, so solving one cluster does not break another.'],
      c: ['key', 'The flywheel is: trace → feedback → triage → eval case + fix → gated release → more traffic.'],
      add: ['data', 'fix'], o: { data: { s: 'good' }, fix: { s: 'good' } },
      f: [['logs', 'triage', 'acc2'], ['triage', 'data', 'good', 'new eval cases'], ['data', 'fix', 'good', 'gate the fix'], ['fix', 'app', 'good', 'ship v15']], d: ['+ Failures → regression tests', '+ Edits → preference pairs'], m: ['120k', '2.1%', '+340', '61%'] },
    { tag: 'CASE', n: 'Six weeks', h: 'Six weeks of a support-bot flywheel, with numbers',
      p: ['120,000 conversations a month. 2.1% are rated (2,520), and 38% of those are negative (about 960). Add 3,100 escalations to human agents. Triage of a 400-conversation sample gave the clusters below.', 'The team fixed the top two causes first: rewrote 30 outdated articles and wrote 22 missing ones. Over six weeks the eval set grew from 200 to 540 items, and the share of chats resolved without a human rose from 61% to 68%.'],
      c: ['tip', 'Most of the gain came from fixing **documents**, not the model or the prompt. That is typical for RAG products.'],
      table: [['Root cause (sample of 400)', 'Share', 'Fix'], ['Doc missing', '31%', 'Write 22 new articles'], ['Doc outdated', '24%', 'Update 30 articles, add owner + review date'], ['Retrieval missed a good doc', '19%', 'Hybrid search + reranker'], ['Wrong format / too long', '14%', 'Prompt change'], ['Should have escalated', '12%', 'Escalation rule + eval cases']],
      o: { note: { l: 'RESULT', t: 'Week 6: resolution 61% → 68%. Eval set 200 → 540 cases.' }, app: { sub: 'prompt v17 · RAG' } },
      f: [['users', 'app', 'good'], ['app', 'logs', 'good'], ['logs', 'triage', 'acc2'], ['triage', 'data', 'good'], ['data', 'fix', 'good'], ['fix', 'app', 'good']], m: ['120k', '2.1%', '+540', '+68%'] },
    { tag: 'TRADE-OFF', n: 'Rights', h: 'Failure mode: using data you may not use',
      p: ['Logs contain personal data, and often customer-owned data. Before conversations become eval cases or, especially, training data, check three things: your privacy policy and contracts allow it, users had a chance to opt out where the law requires it, and personal data is removed or masked.', 'Enterprise customers frequently forbid training on their data in contract. Keep a flag on every record saying what it may be used for, and filter on it.'],
      c: ['warn', 'An eval set is easy to delete. A model fine-tuned on data you had no right to use is not.'],
      o: { data: { s: 'acc2', sub: 'consented · masked' }, logs: { sub: 'usage flag per record' } },
      f: [['logs', 'triage', 'acc2', 'consented only'], ['triage', 'data', 'good'], ['data', 'fix', 'good']], d: ['~ 18% of records excluded by contract'], m: ['120k', '2.1%', '540', '68%'] },
    { tag: 'TRADE-OFF', n: 'Goodhart', h: 'Failure mode: the wheel spins the wrong way',
      p: ['If the only goal is fewer escalations, a bot learns to discourage escalation. If the goal is thumbs-up, it learns to agree with users. A metric that becomes the target stops measuring what you wanted (Goodhart’s law).', 'Guard with a balanced scorecard: pair every "make number go up" metric with one that would catch cheating, such as resolution *and* re-contact rate within 7 days, or thumbs-up *and* factual accuracy on the eval set.'],
      c: ['tip', 'Feedback tells you where to look. The eval set, written with correct references, tells you whether a change is actually better.'],
      o: { fix: { s: 'bad', sub: 'tuned for 👍 only' }, note: { s: 'bad', l: 'WARNING', t: 'Escalations −40%, but re-contacts within 7 days +25%.' } },
      f: [['users', 'app', 'good'], ['fb', 'logs', 'bad', 'one metric'], ['fix', 'app', 'bad']], m: ['120k', '2.1%', '540', '!68%?'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When a full flywheel is overkill',
      p: ['With a few hundred conversations a week, you do not need clustering pipelines or preference datasets. Read 50 conversations every Friday, write down what went wrong, and add the worst to the eval set. That *is* a flywheel, run by hand.', 'And where you are not allowed to keep conversation content at all (some healthcare and legal settings), you can still log metadata, latency and explicit ratings, and collect examples only from consenting testers.'],
      c: ['tip', 'Interview angle: describe the loop end to end, name one biased signal and how you would correct for it, and say how a fix gets validated before shipping.'],
      o: { fix: { s: '', sub: 'prompt · docs · model' }, note: { s: '', l: 'SMALL TEAM', t: 'Low traffic: read 50 chats every Friday. Add the worst 5 to the eval set.' }, triage: { sub: 'a person, 1 hour/week' } },
      f: [['logs', 'triage', 'dim', 'manual read'], ['triage', 'data', 'good']], m: ['2k', '—', '+5/week', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the data flywheel',
      table: [['Stage', 'What to build', 'Watch out for'], ['Capture', 'Trace id on every response', 'Logging without reading'], ['Signals', 'Explicit + implicit, combined', 'Negativity and ambiguity bias'], ['Triage', 'Weekly clusters with root causes', 'Fixing the interesting, not the big'], ['Assets', 'Eval cases, fixes, training pairs', 'Data rights and PII'], ['Release', 'Gate fixes on the full eval set', 'Optimising one metric (Goodhart)']],
      c: ['key', 'Every bad conversation should end as a test that would catch it next time.'],
      o: { fix: { s: 'good', sub: 'prompt · docs · model' }, triage: { sub: 'cluster · label cause' }, note: { s: 'good', l: 'LOOP', t: 'trace → feedback → triage → eval + fix → gated release' } },
      f: [['users', 'app', 'good'], ['app', 'logs', 'good'], ['fb', 'logs', 'good'], ['logs', 'triage', 'acc2'], ['triage', 'data', 'good'], ['data', 'fix', 'good'], ['fix', 'app', 'good']], m: ['120k', '2.1%', '+540', '+68%'] },
  ],
  code: { title: 'PYTHON · LangSmith: feedback on a trace, failures into a dataset', src: `from langsmith import Client, traceable
from langsmith.run_helpers import get_current_run_tree

ls = Client()

@traceable(name="support-bot")
def answer(question: str) -> dict:
    reply = bot.invoke(question)              # your chain / graph
    run = get_current_run_tree()
    return {"reply": reply, "trace_id": str(run.id)}   # send trace_id to the UI

# Called by the UI when the user clicks thumbs or edits the reply
def record_feedback(trace_id: str, thumbs_up: bool, edited_text: str | None = None):
    ls.create_feedback(trace_id, key="user_thumbs", score=1 if thumbs_up else 0)
    if edited_text:
        ls.create_feedback(trace_id, key="user_edit", value=edited_text)

# Weekly: a triaged failure becomes a regression test
ds = ls.read_dataset(dataset_name="support-regression")
def add_regression(question: str, correct_answer: str, cause: str):
    ls.create_example(inputs={"question": question},
                      outputs={"answer": correct_answer},
                      metadata={"root_cause": cause, "source": "prod-feedback"},
                      dataset_id=ds.id)` },
  quiz: [
    ['Roughly what share of conversations usually get an explicit thumbs rating?', ['About 1–3%', 'About 30%', 'Nearly all'], 0, 'Explicit feedback is rare, which is why implicit signals matter.'],
    ['Why must feedback be stored against a trace id?', ['To save storage', 'So you can see the prompt, docs and model behind the rated answer', 'It is required by law'], 1, 'Without the trace you cannot find the cause.'],
    ['A team only optimises for thumbs-up. The likely result?', ['A more accurate bot', 'A more agreeable, sycophantic bot', 'No change'], 1, 'When a metric becomes the target it stops measuring quality; pair it with accuracy on an eval set.'],
  ],
},

'llm-labeling': {
  min: 11,
  learn: ['Estimate the cost of labelling at scale by hand', 'Write a labelling guide both people and models follow', 'Measure model labels against a gold set with agreement scores', 'Route low-confidence items to human reviewers', 'Recognise when model labels are not good enough'],
  met: ['Labelled', 'Accuracy vs gold', 'Human hours', 'Cost'],
  nodes: {
    raw: { k: 'db', x: 120, y: 120, l: 'Unlabelled', i: 'db', sub: '200k tickets', w: 170, h: 72 },
    guide: { k: 'doc', x: 120, y: 330, l: 'Label guide', i: 'doc', sub: '14 categories', w: 170, h: 70 },
    llm: { x: 400, y: 120, l: 'Labeller LLM', i: 'llm', sub: 'small, cheap model', w: 180 },
    route: { x: 650, y: 120, l: 'Confidence router', i: 'route', sub: 'votes agree?', w: 190 },
    human: { k: 'user', x: 650, y: 340, l: 'Experts', sub: 'review the unsure' },
    gold: { k: 'db', x: 400, y: 340, l: 'Gold set', i: 'check', sub: '500 expert labels', w: 170, h: 72 },
    out: { k: 'db', x: 880, y: 230, l: 'Labelled data', i: 'layers', sub: 'label + source', w: 170, h: 72 },
    ex: { k: 'text', x: 400, y: 470, w: 420, l: 'TICKET', t: '"charged twice after upgrading plan" → billing.duplicate_charge' },
  },
  steps: [
    { tag: 'SETUP', n: 'The job', h: 'You need 200,000 labels',
      p: ['A support team wants every ticket from the last two years tagged with one of 14 categories, to find what drives volume and to train a router. That is 200,000 tickets.', 'At 30 seconds per ticket a person needs about **1,670 hours**: almost a year of one full-time job. Outsourced annotation at $0.10–0.30 per label is $20,000–60,000 and weeks of setup.'],
      c: ['key', 'Labelling is often the slowest, most expensive part of an ML project. Models can now do much of it, if you can prove they do it well.'],
      show: ['raw', 'llm'], f: [['raw', 'llm', 'dim']], m: ['0', '?', '1,670', '$20–60k'] },
    { tag: 'PROBLEM', n: 'Just ask', h: 'Problem: "just ask the model" gives labels you cannot trust',
      p: ['Send each ticket with the 14 category names and you will get a label for every one. But "billing" vs "account" is ambiguous without definitions, so the model picks differently for similar tickets, and you have no idea how often it is wrong.', 'A label you cannot measure is worse than no label, because people will build dashboards and models on it.'],
      c: ['warn', 'The first question about any labelled dataset is "how accurate are these labels, and how do you know?"'],
      add: ['out', 'ex'], o: { out: { s: 'bad', sub: 'accuracy unknown' }, ex: { s: 'bad', l: 'INCONSISTENT', t: '"charged twice" → billing · "double charge on upgrade" → account · "two payments taken" → payments' } },
      f: [['raw', 'llm', 'good'], ['llm', 'out', 'bad', '200k labels, unmeasured']], d: ['- No definitions', '- No way to measure accuracy'], m: ['200k', '!unknown', '0', '$60'] },
    { tag: 'SOLUTION', n: 'Guide', h: 'Fix 1: write a labelling guide first',
      p: ['A **labelling guide** defines each category in one sentence, lists what is *not* in it, and gives 2–3 real examples per category plus the tricky boundary cases ("a refund request after a duplicate charge is billing.duplicate_charge, not billing.refund").', 'The same guide goes to human annotators and into the model’s prompt. If two experts cannot apply the guide consistently, no model will either.'],
      c: ['tip', 'Write the guide by labelling 100 tickets yourself. Every time you hesitate, add a rule.'],
      add: ['guide'], o: { ex: { s: '', l: 'RULE', t: 'Duplicate charge, even with a refund request → billing.duplicate_charge' }, out: { s: '', sub: 'label + source' } },
      f: [['raw', 'llm', 'good'], ['guide', 'llm', 'acc2', 'definitions + examples']], m: ['0', '?', '20', '$0'] },
    { tag: 'SOLUTION', n: 'Gold set', h: 'Fix 2: build a gold set and measure agreement',
      p: ['Have two domain experts label the same 500 tickets independently with the guide. Where they disagree, they discuss and settle one answer: that is your **gold set**.', 'Measure how often the experts agreed *before* discussion. Raw agreement is easy to read; **Cohen’s kappa** corrects for agreement by chance (1.0 is perfect, above about 0.8 is strong). This is your ceiling: the model is not expected to beat two careful humans.'],
      c: ['key', 'Human agreement is the ceiling. If experts agree 87%, a model at 85% is near-human; a model at 60% is not ready.'],
      add: ['gold', 'human'], o: { gold: { s: 'good' } },
      f: [['human', 'gold', 'good', '2 experts × 500'], ['guide', 'llm', 'acc2'], ['raw', 'llm', 'good']], d: ['+ 500 gold labels', '+ Experts agree 87% (κ 0.82)'], m: ['500', '—', '+40', '$0'] },
    { tag: 'CONCEPT', n: 'Measure', h: 'Score the model against gold, per class',
      p: ['Run the model with the guide on the 500 gold tickets. Overall it agrees with gold on 84%, close to the experts’ 87%.', 'But look **per category**: it gets 95% of "password reset" right and only 52% of "account.data_export", which it confuses with "privacy request". An overall score hides weak classes; the per-class confusion tells you which rules to add to the guide.'],
      c: ['warn', 'Overall accuracy can look fine while a small, important class is mostly wrong. Always check per-class precision and recall.'],
      o: { llm: { sub: '84% vs gold' }, ex: { s: 'bad', l: 'WEAK CLASS', t: 'account.data_export: 52% correct, mostly confused with privacy_request' } },
      f: [['gold', 'llm', 'acc2', 'score 500'], ['guide', 'llm', 'acc2']], m: ['500', '84%', '40', '$0.20'] },
    { tag: 'SOLUTION', n: 'Route', h: 'Fix 3: auto-accept the confident, send the rest to people',
      p: ['Ask the model three times (or ask two different models) and compare. When all votes agree, accuracy on the gold set is 96%: auto-accept. When they disagree, route the ticket to a human.', 'On this dataset 88% of tickets get unanimous votes. Only 12% (24,000) need a person, and those are exactly the hard ones where a human adds the most.'],
      c: ['tip', 'Agreement between samples is a better confidence signal than asking the model to rate its own confidence from 1–10.'],
      add: ['route'], o: { route: { s: 'good' }, ex: { s: 'good', l: 'ROUTED', t: '3/3 votes agree → auto · 2/3 → human review queue' } },
      f: [['raw', 'llm', 'good'], ['llm', 'route', 'good', '3 votes'], ['route', 'out', 'good', '88% auto'], ['route', 'human', 'acc2', '12% unsure']], d: ['+ Auto-accept unanimous (96% correct)', '+ Humans see only 12%'], m: ['200k', '+95%', '200', '$240'] },
    { tag: 'SOLUTION', n: 'Loop', h: 'Fix 4: corrections improve the guide and the prompt',
      p: ['Every human correction is information. Group corrections weekly: if reviewers keep moving "data export" tickets out of "privacy", add a rule and two examples to the guide, then re-score the model on gold.', 'This is a small flywheel of its own. After two rounds, the unsure share often falls from 12% to 6–8%, halving the human hours.'],
      c: ['key', 'Version the guide and record the guide version and model on every label, so you can re-run a class when the rules change.'],
      o: { guide: { sub: 'v3: +9 rules', s: 'good' }, ex: { s: 'good', l: 'GUIDE v3', t: 'Export of own data → account.data_export. Deletion or access under law → privacy_request.' } },
      f: [['human', 'guide', 'acc2', 'corrections → rules'], ['guide', 'llm', 'good'], ['llm', 'route', 'good'], ['route', 'out', 'good', '93% auto']], m: ['200k', '96%', '110', '$240'] },
    { tag: 'CASE', n: 'Cost', h: 'The 200,000-ticket job, costed',
      p: ['Assume a small model at about $1 per million input tokens, 400 input tokens per ticket and three votes each. The model cost is roughly **$240**. Humans review about 14,000 uncertain tickets at 25 seconds each: about **100 hours**, plus 40 hours to build the gold set.', 'Compare with 1,670 hours of fully manual labelling. Prices change often, so treat these as illustrative; the ratio, about 10× less human time, is the point.'],
      c: ['tip', 'Use a provider batch API (next lesson) for the 600,000 model calls: it is usually about half the price and you do not need the labels in real time.'],
      table: [['Item', 'Manual', 'LLM + review'], ['Model calls (3 votes)', '—', '~$240'], ['Gold set (2 experts × 500)', '—', '~40 h'], ['Human labelling / review', '~1,670 h', '~100 h'], ['Accuracy vs gold', '~87% (expert agreement)', '~95% on auto-accepted'], ['Elapsed time', 'months', 'about a week']],
      o: { out: { s: 'good', sub: '200k, 95% est. accuracy' }, ex: { s: 'good', l: 'TOTAL', t: '≈ $240 of model calls + ≈ 140 h of expert time' } },
      f: [['raw', 'llm', 'good'], ['llm', 'route', 'good'], ['route', 'out', 'good'], ['route', 'human', 'acc2']], m: ['+200k', '+95%', '+140', '+$240'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'Failure modes of model labels',
      p: ['**Systematic bias**: a model can be consistently wrong in the same direction (e.g. labelling complaints written in non-standard English as "angry"), and voting does not catch errors the votes share. **Leakage**: if you label your *eval* set with the same model you are evaluating, you measure agreement with yourself. **Drift**: a provider updates the model and label rates shift mid-project; pin a model version.', 'Spot-check auto-accepted labels too: sample 1% weekly, not only the routed ones.'],
      c: ['warn', 'Never let the model being evaluated produce the labels for its own eval set.'],
      o: { route: { s: 'bad', sub: 'all 3 votes wrong together' }, ex: { s: 'bad', l: 'SHARED ERROR', t: 'Non-native phrasing → "angry_customer" by all three votes' } },
      f: [['llm', 'route', 'bad', 'correlated errors'], ['route', 'out', 'bad'], ['human', 'out', 'acc2', 'spot-check 1%']], m: ['200k', '!?', '140', '$240'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When model labels are not enough',
      p: ['Use people, not models, when there are only a few hundred items (label them; it takes an afternoon), when labels carry legal or medical accountability and someone must sign them, when the task is highly subjective and you need many human opinions (preference data for alignment), or when experts themselves disagree heavily (kappa below about 0.6: fix the definitions first).', 'Models are excellent at turning a clear guide into consistent labels at scale. They are not a substitute for deciding what the labels mean.'],
      c: ['tip', 'Interview angle: "We used the model as a first-pass annotator, measured it against a gold set, and routed disagreements to experts."'],
      o: { route: { s: '', sub: 'votes agree?' }, human: { sub: 'own the decision' }, ex: { s: '', l: 'PEOPLE FIRST', t: '300 items · clinical labels · expert κ < 0.6 → fix the guide, label by hand' } },
      table: [['Situation', 'Better choice'], ['A few hundred items', 'Label by hand'], ['Signed-off legal or clinical labels', 'Experts, model as assistant'], ['Experts disagree (κ < 0.6)', 'Fix definitions first'], ['Eval set for this same model', 'Human or other-model labels']],
      f: [['human', 'gold', 'good'], ['raw', 'llm', 'dim']], m: ['—', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LLM-assisted labelling',
      table: [['Step', 'Why'], ['Label guide', 'Same rules for people and models'], ['Gold set + kappa', 'Know the human ceiling'], ['Per-class scores', 'Find weak categories'], ['Vote and route', 'Auto-accept agreement, humans for the rest'], ['Corrections → guide', 'Shrink the unsure share'], ['Pin model, spot-check', 'Catch drift and shared errors']],
      c: ['key', 'Models label; gold sets prove it; humans handle disagreement.'],
      o: { route: { s: 'good', sub: 'votes agree?' }, out: { s: 'good', sub: '200k, 95% est. accuracy' }, human: { sub: 'review the unsure' }, ex: { s: 'good', l: 'PIPELINE', t: 'guide → gold → score → vote → route → correct → repeat' } },
      f: [['raw', 'llm', 'good'], ['guide', 'llm', 'acc2'], ['llm', 'route', 'good'], ['route', 'out', 'good'], ['route', 'human', 'acc2'], ['human', 'gold', 'good']], m: ['200k', '+95%', '+140', '+$240'] },
  ],
  code: { title: 'PYTHON · label with a guide, vote three times, route', src: `from collections import Counter
from typing import Literal
from pydantic import BaseModel
from langchain.chat_models import init_chat_model

Category = Literal["billing.duplicate_charge", "billing.refund", "account.login",
                   "account.data_export", "privacy_request", "other"]   # ...14 in total

class Label(BaseModel):
    category: Category
    reason: str

GUIDE = open("label_guide_v3.md").read()      # definitions, rules, examples
labeller = init_chat_model("anthropic:claude-haiku-5-5", temperature=0.7) \\
    .with_structured_output(Label)

def label(ticket: str, votes: int = 3):
    picks = [labeller.invoke(f"{GUIDE}\\n\\nTicket:\\n{ticket}").category
             for _ in range(votes)]
    top, count = Counter(picks).most_common(1)[0]
    if count == votes:
        return {"label": top, "status": "auto", "guide": "v3"}
    return {"label": None, "status": "needs_review", "votes": picks}

def accuracy_vs_gold(gold):                   # gold: list of (ticket, label)
    hits = sum(label(t)["label"] == y for t, y in gold)
    return hits / len(gold)` },
  quiz: [
    ['Two experts agree on 87% of a gold set. A model agrees with gold on 85%. Fair reading?', ['The model is bad', 'The model is close to the human ceiling', 'The gold set is wrong'], 1, 'Human agreement is the ceiling to compare against.'],
    ['Which is the better confidence signal for routing?', ['The model rating its own confidence 1–10', 'Whether several samples or models agree', 'Response length'], 1, 'Agreement between independent samples tracks accuracy better than self-reported confidence.'],
    ['Why not label your eval set with the model you are evaluating?', ['It is too slow', 'You would measure agreement with itself, not accuracy', 'Models cannot label'], 1, 'That is leakage: the eval stops being independent.'],
  ],
},

'batch-pipelines': {
  min: 12,
  learn: ['See why a simple loop over millions of rows fails', 'Use concurrency, rate limits and backoff correctly', 'Make jobs restartable with idempotent keys and checkpoints', 'Cut cost with batch APIs, caching and short outputs', 'Validate outputs and handle failures with a dead-letter queue'],
  met: ['Records', 'Time to finish', 'Cost', 'Failed'],
  nodes: {
    src: { k: 'db', x: 110, y: 130, l: 'Invoices', i: 'db', sub: '2M PDFs as text', w: 170, h: 72 },
    queue: { x: 350, y: 130, l: 'Shard & queue', i: 'layers', sub: 'one key per record', w: 180 },
    api: { x: 600, y: 130, l: 'LLM API', i: 'llm', sub: 'one call per row', w: 170 },
    val: { x: 850, y: 130, l: 'Validate', i: 'check', sub: 'schema · rules', w: 160 },
    out: { k: 'db', x: 850, y: 350, l: 'Results', i: 'grid', sub: 'fields + versions', w: 170, h: 72 },
    dlq: { k: 'db', x: 600, y: 350, l: 'Dead letter', i: 'x', sub: 'failed after retries', w: 170, h: 72 },
    note: { k: 'text', x: 250, y: 370, w: 340, l: 'NAIVE LOOP', t: 'for row in rows: call API → 2M × 1.2 s ≈ 28 days' },
  },
  steps: [
    { tag: 'SETUP', n: 'The job', h: 'Two million documents, one extraction',
      p: ['Finance wants five fields (supplier, date, total, currency, VAT number) pulled out of 2 million scanned invoices that have already been converted to text. Another team wants 5 million product reviews classified by topic and sentiment.', 'These are **batch** jobs: nobody is waiting for an individual answer, but the whole job must finish, be correct, and not cost a fortune.'],
      c: ['key', 'Batch work has different priorities from chat: throughput, cost and correctness at scale matter; latency per item does not.'],
      show: ['src', 'api', 'out'], f: [['src', 'api', 'good'], ['api', 'out', 'good']], m: ['2M', '?', '?', '?'] },
    { tag: 'PROBLEM', n: 'Naive loop', h: 'Problem: the obvious loop takes a month and dies halfway',
      p: ['A loop that calls the API one row at a time at about 1.2 seconds per call needs about **28 days**. Long before that, it fails: the API starts returning **429 Too Many Requests**, a network blip throws an exception at row 1.3 million, and the script has no record of what is done.', 'Restart it and it begins again at row 1, paying twice for 1.3 million calls.'],
      c: ['warn', 'Any job that runs longer than a few minutes will be interrupted. Design for restart from the start.'],
      add: ['note'], o: { api: { s: 'bad', sub: '429 rate limited' }, note: { s: 'bad' } },
      f: [['src', 'api', 'bad', 'one at a time'], ['api', 'out', 'bad']], d: ['- 28 days sequential', '- Crash = start over'], m: ['2M', '!28 days', '!paid twice', '!crash'] },
    { tag: 'SOLUTION', n: 'Concurrency', h: 'Fix 1: many calls in flight, under the rate limit',
      p: ['Run many requests at once with async code, but cap them. Providers limit **requests per minute** and **tokens per minute**; exceed either and you get 429s. A semaphore (e.g. 50 in flight) plus a token budget keeps you just under.', 'When a 429 or 5xx does arrive, retry with **exponential backoff and jitter**: wait 1 s, 2 s, 4 s… plus a random fraction, so thousands of workers do not retry in lockstep.'],
      c: ['tip', 'Respect the `retry-after` header when the provider sends one; it knows better than your backoff formula.'],
      o: { api: { s: 'good', sub: '50 in flight, backoff' }, note: { s: '', l: 'CONCURRENT', t: '50 parallel calls under RPM/TPM limits → about 14 hours' } },
      f: [['src', 'api', 'good', '50 concurrent'], ['api', 'out', 'good']], d: ['+ 28 days → 14 hours'], m: ['2M', '14 h', '$$', 'retries'] },
    { tag: 'SOLUTION', n: 'Restartable', h: 'Fix 2: idempotent keys and checkpoints',
      p: ['Give each record a key such as `invoice_id + prompt_version`. Before calling the model, check whether a result with that key already exists; after the call, write the result immediately. Re-running the job then skips finished work automatically.', 'Split the input into shards (say 2,000 files of 1,000 rows) and track the status of each shard. A crash costs minutes of work, not days.'],
      c: ['key', 'Idempotent = running it twice gives the same result as running it once. It makes retries and restarts safe.'],
      add: ['queue'], o: { queue: { s: 'good' }, note: { l: 'RESUME', t: 'Crash at 1.3M → restart skips 1.3M done keys, resumes in seconds' } },
      f: [['src', 'queue', 'good', '2,000 shards'], ['queue', 'api', 'good'], ['api', 'out', 'good', 'write per row']], d: ['+ Crash-safe resume', '+ No double payment'], m: ['2M', '14 h', '$$', '+resumable'] },
    { tag: 'SOLUTION', n: 'Batch API', h: 'Fix 3: use the provider’s batch API',
      p: ['Major providers offer an asynchronous **batch API**: you upload a file of requests (each with your own `custom_id`), and results come back within a window of up to 24 hours. In exchange the price is typically about **50% lower**, and batch traffic has separate, larger limits.', 'For overnight or weekly jobs this is almost always the right choice: no concurrency code, half the price. Check your provider’s current docs for exact limits and discounts.'],
      c: ['tip', 'Batch APIs fit labelling, extraction, evaluation runs and embedding backfills: anything where "done by tomorrow" is fine.'],
      o: { api: { l: 'Batch API', i: 'clock', sub: '~50% price, ≤ 24 h' }, note: { s: 'good', l: 'BATCH', t: 'Upload 2,000 files of 1,000 requests · results by tomorrow at about half the price' } },
      f: [['src', 'queue', 'good'], ['queue', 'api', 'acc2', 'upload JSONL'], ['api', 'out', 'good', 'by custom_id']], d: ['~ Price × 0.5'], m: ['2M', '≤ 24 h', '+half', 'retries'] },
    { tag: 'SOLUTION', n: 'Token diet', h: 'Fix 4: spend fewer tokens per record',
      p: ['At 2 million rows, every token counts. Put the long, fixed instructions first so **prompt caching** can reuse them (cached input is billed at a fraction of the normal rate). Strip boilerplate from each document before sending. Ask for **short outputs**: JSON with codes, not explanations.', 'Use the **smallest model** that passes your quality bar on a sample. For classification, a small model is often within a point or two of a large one at a fraction of the cost.'],
      c: ['warn', 'Asking for "reasoning" on every row can triple output tokens. Ask for it only on a debugging sample.'],
      o: { note: { l: 'TOKENS', t: 'Input 1,500 → 900 tokens (stripped) · output 150 → 60 (codes only) · small model' } },
      f: [['src', 'queue', 'good'], ['queue', 'api', 'acc2', 'cached prefix'], ['api', 'out', 'good', 'short JSON']], d: ['- 40% fewer input tokens', '- 60% fewer output tokens'], m: ['2M', '≤ 24 h', '+$', 'retries'] },
    { tag: 'SOLUTION', n: 'Validate', h: 'Fix 5: validate every output, quarantine failures',
      p: ['Parse every result against a schema: required fields present, date is a date, currency is a valid ISO code, total is a number, VAT number matches the country’s pattern. Cross-check where you can (line items add up to the total).', 'On failure, retry once with the validation error in the prompt. If it still fails, write it to a **dead-letter queue** with the error, instead of crashing the job or silently storing bad data. Review the queue afterwards.'],
      c: ['key', 'A batch job should end with three numbers: succeeded, failed-and-quarantined, and not attempted. Never "it probably worked".'],
      add: ['val', 'dlq'], o: { val: { s: 'good' }, dlq: { s: 'bad' } },
      f: [['queue', 'api', 'acc2'], ['api', 'val', 'good'], ['val', 'out', 'good', 'valid'], ['val', 'dlq', 'bad', 'after 1 retry']], d: ['+ Schema + business rules', '+ 0.6% quarantined, not lost'], m: ['2M', '≤ 24 h', '$', '+0.6% in DLQ'] },
    { tag: 'CASE', n: 'Costed', h: 'The 2-million-invoice job, costed',
      p: ['Illustrative prices: a small model at $1 per million input tokens and $5 per million output tokens, batch at half price, cached input at one tenth. The table shows how each change compounds. (Plug in your provider’s current prices: the ratios are what matter.)', 'Before the full run, a **pilot** of 2,000 invoices against a hand-checked sample measured field accuracy at 97.8%. The full run finished overnight; 12,000 invoices (0.6%) landed in the dead-letter queue, mostly unreadable scans.'],
      c: ['tip', 'Always pilot on a sample with known answers. Discovering a prompt bug after 2 million calls is expensive.'],
      table: [['Setup', 'Input tokens', 'Output tokens', 'Approx. cost'], ['Naive: 1,500 in / 150 out, standard', '3.0B', '300M', '$4,500'], ['Batch API (50% off)', '3.0B', '300M', '$2,250'], ['+ stripped docs (900 in)', '1.8B', '300M', '$1,650'], ['+ short JSON (60 out)', '1.8B', '120M', '$1,200'], ['+ cached 500-token prefix', '0.8B new + 1.0B cached', '120M', '≈ $750']],
      o: { out: { s: 'good', sub: '1.988M invoices' }, note: { s: 'good', l: 'RESULT', t: '$4,500 → ≈ $750 · overnight · 97.8% field accuracy (pilot)' } },
      f: [['src', 'queue', 'good'], ['queue', 'api', 'acc2'], ['api', 'val', 'good'], ['val', 'out', 'good', '99.4%'], ['val', 'dlq', 'bad', '0.6%']], m: ['+2M', '+overnight', '+≈$750', '0.6%'] },
    { tag: 'CONCEPT', n: 'Quality at scale', h: 'Keep quality visible across a long run',
      p: ['Record the **model version and prompt version** on every output row; when you improve the prompt, you can re-run only the affected rows. Watch the **distribution** of outputs per shard: if 2% of reviews are "negative" in most shards and 40% in one, look at that shard.', 'Pin a dated model snapshot rather than an alias that the provider may update mid-job, so the first and last million rows are processed by the same model.'],
      c: ['warn', 'A model alias that silently upgrades halfway through a job gives you two datasets with different behaviour in one table.'],
      o: { out: { sub: 'model + prompt version per row' }, note: { s: 'acc2', l: 'DRIFT CHECK', t: 'Shard 1,412: 40% "missing VAT" vs 1% elsewhere → bad OCR batch' } },
      f: [['api', 'val', 'good'], ['val', 'out', 'good'], ['out', 'note', 'acc2', 'per-shard stats']], m: ['2M', 'overnight', '≈$750', '0.6%'] },
    { tag: 'TRADE-OFF', n: 'Packing', h: 'Trade-off: several records per request?',
      p: ['You can put 20 reviews in one request and ask for 20 labels. It saves the repeated instructions and cuts request count 20×. But one malformed answer can spoil all 20, items can influence each other’s labels, and the model may skip or reorder items.', 'If you pack, number the items, require the ids back in the output, validate the count, and re-run mismatched packs one by one. With good prompt caching, packing often saves less than people expect.'],
      c: ['tip', 'Measure accuracy on the pilot with and without packing. Accept packing only if the drop is negligible.'],
      o: { api: { sub: '20 reviews per request' }, note: { s: 'acc2', l: 'PACKED', t: '20 items per call · 2/1,000 packs returned 19 labels → re-run singly' } },
      f: [['queue', 'api', 'acc2', '20 per call'], ['api', 'val', 'good'], ['val', 'dlq', 'bad', 'count mismatch']], m: ['5M', 'overnight', '-15%', '0.2%'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When an LLM batch job is the wrong tool',
      p: ['If a regular expression, a lookup table or a small classical classifier handles most rows, use it, and send only the hard remainder to the LLM. Invoices from your top 50 suppliers have fixed layouts: templates handle them for nearly free.', 'If users need the answer in seconds, it is not a batch job: use the real-time API with caching. And if there are only a few thousand rows, a simple concurrent script finishes in minutes; skip the infrastructure.'],
      c: ['tip', 'Interview angle: "Rules for the easy 70%, a small model in batch for the rest, validation and a dead-letter queue, piloted on a labelled sample."'],
      o: { api: { l: 'LLM API', sub: 'only the hard 30%', i: 'llm' }, queue: { sub: 'rules first' }, note: { s: '', l: 'CASCADE', t: 'Top-50 supplier templates: 70% of invoices, near-zero cost. LLM for the rest.' } },
      table: [['Situation', 'Better choice'], ['Fixed formats, known suppliers', 'Templates, regex, rules'], ['Needs an answer in seconds', 'Real-time API + cache'], ['A few thousand rows', 'Simple concurrent script'], ['Millions of varied, messy rows', 'Batch LLM pipeline']],
      f: [['src', 'queue', 'good'], ['queue', 'out', 'good', '70% by rules'], ['queue', 'api', 'acc2', '30%'], ['api', 'val', 'good']], m: ['2M', 'overnight', '+≈$250', '0.6%'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: batch LLM pipelines',
      table: [['Concern', 'Practice'], ['Throughput', 'Concurrency under RPM/TPM, backoff + jitter'], ['Restarts', 'Idempotent keys, shards, write as you go'], ['Cost', 'Batch API, caching, short output, small model'], ['Correctness', 'Pilot on labelled sample, schema validation'], ['Failures', 'Retry once, then dead-letter queue'], ['Traceability', 'Model + prompt version on every row']],
      c: ['key', 'A good batch job is boring: it resumes after any crash, costs what you predicted, and ends with an exact count of what failed.'],
      o: { api: { l: 'Batch API', i: 'clock', sub: '~50% price, ≤ 24 h' }, queue: { sub: 'one key per record' }, out: { s: 'good', sub: 'fields + versions' }, note: { s: 'good', l: 'DONE', t: 'succeeded 1,988,000 · quarantined 12,000 · not attempted 0' } },
      f: [['src', 'queue', 'good'], ['queue', 'api', 'acc2'], ['api', 'val', 'good'], ['val', 'out', 'good'], ['val', 'dlq', 'bad']], m: ['+2M', '+overnight', '+≈$750', '0.6%'] },
  ],
  code: { title: 'PYTHON · Anthropic Message Batches (anthropic SDK)', src: `import json, time
import anthropic

client = anthropic.Anthropic()
INSTRUCTIONS = open("extract_invoice_prompt.md").read()   # same for every row → cacheable

def make_request(inv):
    return {
        "custom_id": f"{inv['id']}-p7",            # record id + prompt version
        "params": {
            "model": "claude-haiku-5-5",
            "max_tokens": 200,
            "system": [{"type": "text", "text": INSTRUCTIONS,
                        "cache_control": {"type": "ephemeral"}}],
            "messages": [{"role": "user", "content": inv["text"]}],
        },
    }

def run_shard(invoices, done_keys):
    todo = [make_request(i) for i in invoices if f"{i['id']}-p7" not in done_keys]
    batch = client.messages.batches.create(requests=todo)
    while client.messages.batches.retrieve(batch.id).processing_status != "ended":
        time.sleep(60)
    for r in client.messages.batches.results(batch.id):
        if r.result.type == "succeeded":
            text = r.result.message.content[0].text
            try:
                save(r.custom_id, validate(json.loads(text)))   # schema + business rules
            except Exception as e:
                dead_letter(r.custom_id, str(e))
        else:                                       # errored / expired / canceled
            dead_letter(r.custom_id, r.result.type)` },
  quiz: [
    ['A batch job crashes at row 1.3M. What makes resuming cheap?', ['A bigger model', 'Idempotent keys and writing each result as you go', 'Higher temperature'], 1, 'Finished keys are skipped on restart, so nothing is paid twice.'],
    ['What do provider batch APIs typically trade for a lower price?', ['Accuracy', 'Latency: results within a window of up to 24 hours', 'Context length'], 1, 'You give up immediacy and get roughly half price and separate limits.'],
    ['An output fails schema validation twice. Best action?', ['Store it anyway', 'Stop the whole job', 'Write it to a dead-letter queue with the error'], 2, 'Quarantine it, keep the job running, and review failures afterwards.'],
  ],
},
};
