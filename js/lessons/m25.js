// Module 25 · How LLMs Are Built
export default {
'pretraining': {
  min: 11,
  learn: ['State the single objective behind pretraining', 'Describe how raw web text becomes training tokens', 'Compute the next-token loss for one prediction', 'Estimate the compute bill with C ≈ 6·N·D', 'Explain what a base model can and cannot do'],
  met: ['Tokens seen', 'Loss', 'Behaves like', 'Cost'],
  nodes: {
    web: { k: 'db', x: 110, y: 110, l: 'Raw text', i: 'globe', sub: 'web · books · code', w: 170, h: 80 },
    filter: { x: 330, y: 110, l: 'Clean & filter', i: 'filter', sub: 'dedupe · quality · PII', w: 180 },
    tok: { x: 550, y: 110, l: 'Tokenize', i: 'cut', sub: '~15T tokens', w: 150 },
    model: { x: 790, y: 110, l: 'Transformer', i: 'llm', sub: 'random weights', w: 190 },
    seq: { k: 'chips', x: 330, y: 285, w: 380, l: 'TRAINING SEQUENCE', c: ['The', ' cat', ' sat', ' on', ' the', ' ___'] },
    pred: { k: 'text', x: 790, y: 285, w: 300, l: 'PREDICTION', t: 'mat 41% · floor 18% · sofa 9% · …' },
    loss: { x: 790, y: 440, l: 'Loss', i: 'chart', sub: '−log p(correct token)', w: 210 },
    out: { k: 'text', x: 330, y: 440, w: 380, l: 'BASE MODEL', t: 'A very good autocomplete for any kind of text.' },
  },
  steps: [
    { tag: 'SETUP', n: 'One objective', h: 'Every chatbot starts as a next-word guesser',
      p: ['Before a model can chat, follow instructions or write code, it goes through **pretraining**: it reads an enormous amount of text and, at every position, tries to guess the next token.', 'That is the whole objective. There is no separate lesson on grammar, facts or arithmetic. Everything the model ends up knowing is a side effect of getting better at this one guessing game.'],
      c: ['key', 'Pretraining = **next-token prediction** on trillions of tokens. It produces a *base model*, not an assistant.'],
      show: ['model', 'seq', 'pred'], f: [['seq', 'model', 'good', 'context'], ['model', 'pred', 'good', 'probabilities']], m: ['0', '?', 'noise', '$0'] },
    { tag: 'CONCEPT', n: 'The data', h: 'Where the trillions of tokens come from',
      p: ['The raw material is public text: crawled web pages (Common Crawl is the usual starting point), books, Wikipedia, scientific papers, forums and a lot of source code. Recent open models report training on **about 15 trillion tokens** (Meta’s Llama 3 family, for example).', 'For scale: 15 trillion tokens is roughly 11 trillion words. A person reading 300 words a minute, nonstop, would need about 70,000 years.'],
      c: ['tip', 'Code is in the mix even for chat models: it seems to help structured reasoning, and users ask for code constantly.'],
      add: ['web', 'tok'], f: [['web', 'tok', 'good', 'text'], ['tok', 'model', 'good', 'token IDs'], ['seq', 'model', 'good'], ['model', 'pred', 'good']],
      m: ['15T', '?', 'noise', '—'] },
    { tag: 'PROBLEM', n: 'Garbage in', h: 'Raw web text is mostly junk',
      p: ['A raw crawl is full of spam, cookie banners, navigation menus, machine-generated pages, exact and near-duplicate copies, and personal data. Train on it as-is and the model learns to reproduce boilerplate.', 'So pipelines **deduplicate** (hashing, near-duplicate detection), **filter for quality** (heuristics plus small classifiers that score "does this look like a good document?"), remove personal data and unsafe content, and balance the **mix** of languages and domains. Public pipelines such as FineWeb keep only a fraction of what was crawled.'],
      c: ['key', 'Data quality is one of the biggest levers on model quality. Labs guard their data recipes more closely than their architectures.'],
      add: ['filter'], o: { web: { s: 'bad', sub: 'spam · dupes · menus' }, filter: { s: 'good' } },
      f: [['web', 'filter', 'bad', 'raw crawl'], ['filter', 'tok', 'good', 'kept'], ['tok', 'model', 'good'], ['seq', 'model', 'good'], ['model', 'pred', 'good']],
      d: ['- Duplicates, spam, boilerplate, PII', '+ Dedupe and quality filters'] },
    { tag: 'SOLUTION', n: 'The loss', h: 'Scoring a guess: cross-entropy loss',
      p: ['For the sequence "The cat sat on the ___", the model outputs a probability for every token in its vocabulary. The true next token is "mat", and the model gave it **41%**.', 'The loss for this position is **−log(0.41) ≈ 0.89**. Had it said 90%, the loss would be 0.11; had it said 1%, the loss would be 4.6. Training nudges every weight slightly so the correct token gets more probability next time, averaged over millions of positions per step.'],
      c: ['key', 'Lower loss = less surprise at real text. A loss curve that falls smoothly over training is the main health signal of a pretraining run.'],
      add: ['loss'], o: { seq: { hl: [5] }, pred: { s: 'good' }, loss: { p: 'this position: 0.89' } },
      f: [['web', 'filter', 'dim'], ['filter', 'tok', 'dim'], ['tok', 'model', 'dim'], ['seq', 'model', 'good'], ['model', 'pred', 'good'], ['pred', 'loss', 'acc2', 'true token: mat'], ['loss', 'model', 'acc2', 'update weights']],
      m: ['15T', '0.89', 'learning', '—'] },
    { tag: 'CONCEPT', n: 'Why it works', h: 'Why guessing the next word teaches so much',
      p: ['To predict the next token *well*, the model has to pick up whatever makes text predictable. Grammar helps with "the cat sat on the ___". Facts help with "The capital of Kenya is ___". Following an argument helps with the last line of a proof. Tracking variables helps with the next line of code.', 'None of these skills is labelled in the data. They appear because each one lowers the loss on some slice of text. That is why one simple objective at a large enough scale produces such a broad set of abilities.'],
      c: ['tip', 'A useful mental model: pretraining is **compression**. To predict text well, the model must capture the patterns that generated it.'],
      o: { seq: { c: ['The', ' capital', ' of', ' Kenya', ' is', ' ___'], hl: [5] }, pred: { t: 'Nairobi 92% · Mombasa 3% · the 1% · …' }, loss: { p: 'this position: 0.08' } },
      m: ['15T', '0.08', 'knows facts', '—'] },
    { tag: 'CASE', n: 'The bill', h: 'Case: what one pretraining run costs',
      p: ['A rule of thumb: training compute **C ≈ 6 · N · D** floating-point operations, where N is parameters and D is training tokens (about 2 FLOPs per parameter per token forward, 4 backward).', 'For an 8B model on 15T tokens: 6 × 8×10⁹ × 15×10¹² ≈ **7.2×10²³ FLOPs**. An H100 peaks near 10¹⁵ FLOP/s in BF16, and real runs keep perhaps 40% of that busy, so this is about 500,000 GPU-hours of pure maths. Meta’s model card reports about **1.3 million GPU-hours** for Llama 3 8B once overheads are included. At a cloud price of roughly $2 per GPU-hour, that is a few million dollars, for the *small* model.'],
      c: ['warn', 'The 405B model in the same family needed about **3.8×10²⁵ FLOPs**, around 50× more. Frontier pretraining is a nine-figure budget line.'],
      o: { model: { sub: '8B parameters', p: '16,000 GPUs for the big one' }, loss: { p: 'final loss ≈ 1.5–2' } },
      f: [['web', 'filter', 'good'], ['filter', 'tok', 'good'], ['tok', 'model', 'good', '15T tokens'], ['seq', 'model', 'good'], ['model', 'pred', 'good']],
      table: [['Model', 'N (params)', 'D (tokens)', 'C ≈ 6ND'], ['GPT-3 (2020)', '175B', '300B', '3.2×10²³'], ['Llama 3 8B', '8B', '15T', '7.2×10²³'], ['Llama 3.1 405B', '405B', '15.6T', '3.8×10²⁵']],
      m: ['15T', '~1.8', 'knows facts', '!$ millions'] },
    { tag: 'CONCEPT', n: 'Base model', h: 'What comes out: a base model, not an assistant',
      p: ['Give a base model "What is the capital of France?" and it may reply with "What is the capital of Germany? What is the capital of Spain?". On the web, a line like that often sits in a list of quiz questions, so continuing the list is a perfectly good prediction.', 'A base model continues documents. It has knowledge and skills, but no notion of "a user asked me something and I should answer helpfully". That is added afterwards by **instruction tuning** and **preference training** (the next two lessons).'],
      c: ['tip', 'You can still use a base model by writing the start of a document whose natural continuation is your answer: "Q: … A:". This is how prompting worked before chat models.'],
      add: ['out'], o: { model: { sub: 'base model', p: null }, seq: { c: ['What', ' is', ' the', ' capital', ' of', ' France', '?'], hl: [] }, out: { t: 'What is the capital of Germany? What is the capital of Spain? …', s: 'bad' }, pred: { t: '\\n 38% · What 21% · Paris 6% · …' } },
      f: [['seq', 'model', 'good'], ['model', 'pred', 'good'], ['model', 'out', 'bad', 'continues the list']],
      m: ['15T', '~1.8', '!autocomplete', '—'] },
    { tag: 'CONCEPT', n: 'Knowledge & cutoff', h: 'Knowledge lives in the weights, frozen at a date',
      p: ['What the model "knows" is spread across billions of weights, not stored as retrievable records. Facts that appeared thousands of times (Paris is the capital of France) are recalled reliably; facts that appeared once or twice are fuzzy, and the model cannot tell which is which.', 'The training data stops at a **cutoff date**. Anything after it, such as new prices, new library versions or this morning’s news, is simply absent.'],
      c: ['warn', 'Frequency in the training data drives reliability. Rare facts are where hallucinations come from (lesson 5 of this module).'],
      o: { out: { s: '', t: 'Paris (seen 100,000s of times): reliable. A small firm’s CFO (seen twice): a guess.' }, pred: { t: 'Recall depends on how often a fact appeared before the cutoff.' }, loss: { p: null, sub: 'low on common text, high on rare' } },
      f: [['web', 'tok', 'dim', 'frozen at cutoff'], ['seq', 'model', 'good'], ['model', 'out', 'acc2']] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'What pretraining also teaches, unintentionally',
      p: ['The model learns whatever is in the data, including what you did not want: **memorised text** it can regurgitate (licensed code, personal data that slipped through filters), **biases** and stereotypes present in the web, and toxic language.', 'Two more traps for anyone comparing models: **benchmark contamination**, when test questions leaked into the training crawl and inflate scores, and **outdated facts** stated with the same confidence as current ones.'],
      c: ['warn', 'A strong score on a public benchmark may partly measure memorisation. Always evaluate on your own held-out data.'],
      o: { web: { s: 'bad', sub: 'bias · PII · leaked tests' }, out: { s: 'bad', t: 'Regurgitated licence text, a stereotype, a leaked benchmark answer.' } },
      f: [['web', 'filter', 'bad', 'some slips through'], ['filter', 'tok', 'good'], ['tok', 'model', 'good'], ['model', 'out', 'bad']],
      d: ['- Memorisation, bias, contamination'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When you should not pretrain (almost always)',
      p: ['Application teams essentially never pretrain from scratch: the cost is millions of dollars and the result would be worse than open models you can download today. The realistic options are lower down the ladder.', '**Continued pretraining** (more next-token training of an existing model on billions of tokens of your domain text) can pay off when your text looks very different from the web, such as a low-resource language or a specialised field with its own vocabulary. For facts that change, use retrieval; for behaviour and format, use prompting or fine-tuning.'],
      c: ['tip', 'Interview angle: when asked "would you train our own model?", walk down the ladder: prompt → RAG → fine-tune → continued pretraining → pretraining, and say what evidence would push you one rung further.'],
      o: { web: { s: '', sub: 'your domain corpus' }, model: { sub: 'start from open weights' }, out: { s: 'good', t: 'Prompt → RAG → fine-tune → continued pretraining. Pretraining from scratch: almost never.' } },
      f: [['web', 'tok', 'acc2', 'domain text'], ['tok', 'model', 'acc2', 'continued pretraining'], ['model', 'out', 'good']],
      table: [['Need', 'Cheapest fix'], ['Fresh or private facts', 'RAG'], ['Format, tone, task behaviour', 'Prompting, then fine-tuning'], ['Very unusual language or jargon', 'Continued pretraining'], ['A new frontier model', 'Pretraining (labs only)']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: pretraining',
      table: [['Piece', 'What to remember'], ['Objective', 'Predict the next token; loss = −log p(correct)'], ['Data', '~15T tokens of filtered web, books, code'], ['Compute', 'C ≈ 6·N·D FLOPs; millions of GPU-hours'], ['Output', 'Base model: continues text, does not follow instructions'], ['Knowledge', 'In the weights, fuzzy for rare facts, frozen at cutoff'], ['Risks', 'Memorisation, bias, benchmark contamination']],
      c: ['tip', 'Everything later in the stack (instruction tuning, preference training, RAG) builds on the knowledge pretraining put in the weights.'],
      o: { web: { s: '', sub: 'web · books · code' }, model: { sub: 'base model' }, out: { s: '', t: 'A very good autocomplete for any kind of text.' } },
      f: [['web', 'filter', 'good'], ['filter', 'tok', 'good'], ['tok', 'model', 'good'], ['seq', 'model', 'good'], ['model', 'pred', 'good'], ['model', 'out', 'good']],
      m: ['15T', '~1.8', 'autocomplete', '$ millions'] },
  ],
  code: { title: 'PYTHON · PYTORCH · THE PRETRAINING LOSS', src: `import torch
import torch.nn.functional as F

# logits: model output, shape [batch, seq_len, vocab]; ids: the token IDs, shape [batch, seq_len]
def next_token_loss(logits, ids):
    pred = logits[:, :-1, :]          # position t predicts token t+1
    target = ids[:, 1:]               # so shift the targets left by one
    return F.cross_entropy(pred.reshape(-1, pred.size(-1)), target.reshape(-1))

# one position by hand: the model gave the true token 41%
print(-torch.log(torch.tensor(0.41)))   # tensor(0.8916)

# napkin compute: C = 6 * N * D
N, D = 8e9, 15e12
print(f"{6 * N * D:.1e} FLOPs")          # 7.2e+23` },
  quiz: [
    ['What is the training objective of pretraining?', ['Answer questions correctly', 'Predict the next token', 'Match human preferences'], 1, 'Pretraining only predicts the next token. Following instructions and preferences come later.'],
    ['The model gives the correct next token a probability of 0.5. What is the loss at that position?', ['0.5', 'about 0.69', 'about 2.0'], 1, '−ln(0.5) ≈ 0.69.'],
    ['Roughly how many FLOPs does it take to train a 7B model on 2T tokens?', ['8.4×10²²', '1.4×10¹⁹', '8.4×10²⁵'], 0, '6 × 7×10⁹ × 2×10¹² = 8.4×10²².'],
  ],
},

'instruction-tuning': {
  min: 11,
  learn: ['Explain why a base model does not follow instructions', 'Describe what an SFT dataset looks like', 'Explain chat templates and why they must match', 'Apply loss masking so only answers are learned', 'Know what SFT can and cannot teach'],
  met: ['Examples', 'Tokens trained', 'Follows requests', 'Knowledge added'],
  nodes: {
    base: { x: 130, y: 110, l: 'Base model', i: 'llm', sub: 'continues text', w: 170 },
    data: { k: 'db', x: 130, y: 370, l: 'SFT dataset', i: 'db', sub: 'prompt → ideal answer', w: 190, h: 80 },
    train: { x: 430, y: 240, l: 'Fine-tune', i: 'gear', sub: 'same next-token loss', w: 200 },
    sft: { x: 760, y: 110, l: 'Assistant', i: 'chat', sub: 'follows requests', w: 170 },
    ex: { k: 'text', x: 760, y: 300, w: 360, l: 'TRAINING EXAMPLE', t: 'User: Summarise this email in one line. Assistant: The supplier will deliver on Friday, two days late.' },
    mask: { k: 'chips', x: 480, y: 450, w: 400, l: 'WHICH TOKENS COUNT', c: ['<user>', 'Summarise this…', '<assistant>', 'The supplier will…', '<end>'] },
  },
  steps: [
    { tag: 'SETUP', n: 'Base problem', h: 'A base model knows a lot but does not help',
      p: ['After pretraining, the model has broad knowledge but behaves like autocomplete. Ask "Summarise this email" and it may continue the email, write a second request, or start a forum thread.', 'Users want an **assistant**: something that reads a request and produces the response a helpful expert would give. The gap is behaviour, not knowledge.'],
      c: ['key', 'Instruction tuning changes *how* the model responds, using knowledge it already has.'],
      show: ['base', 'ex'], o: { ex: { l: 'BASE MODEL REPLY', s: 'bad', t: 'Summarise this email in one line. Also, can you summarise the attachment? Thanks, Ravi' } },
      f: [['base', 'ex', 'bad', 'continues the request']], m: ['0', '0', '!no', '—'] },
    { tag: 'PROBLEM', n: 'Prompt hacks', h: 'You can coax a base model, but it is brittle',
      p: ['Before chat models, people formatted prompts as documents the model had seen: "Q: … A:", or a few worked examples followed by a blank. That works, but every task needs its own scaffolding, the model drifts out of format, and it never stops when it should.', 'We want the model to treat *any* request as something to answer, without a hand-crafted document around it.'],
      c: ['warn', 'Few-shot scaffolding on a base model is fragile: change one example and the output style can flip.'],
      o: { ex: { l: 'HAND-BUILT PROMPT', s: '', t: 'Email: … Summary in one line: The supplier is late. Email: … Summary in one line:' } },
      f: [['ex', 'base', 'dim', 'scaffolded prompt'], ['base', 'ex', 'bad']],
      d: ['- One scaffold per task, still drifts'] },
    { tag: 'SOLUTION', n: 'SFT', h: 'Supervised fine-tuning on demonstrations',
      p: ['**Supervised fine-tuning (SFT)** continues training the base model on a dataset of conversations: a request, then the ideal response written by a person (or by a stronger model). The objective is still next-token prediction, only on this new kind of text.', 'After seeing tens of thousands of "request → helpful answer" pairs across many tasks, the model generalises: an unseen request is now most naturally followed by an answer.'],
      c: ['key', 'Same loss, different data. SFT teaches the *shape* of a helpful reply.'],
      add: ['data', 'train', 'sft'], o: { ex: { l: 'TRAINING EXAMPLE', s: 'good', t: 'User: Summarise this email in one line. Assistant: The supplier will deliver on Friday, two days late.' } },
      f: [['base', 'train', 'good', 'start from'], ['data', 'train', 'good', 'demonstrations'], ['train', 'sft', 'good']],
      d: ['+ Learns to answer instead of continue'], m: ['50k', '~30M', '+yes', 'little'] },
    { tag: 'CONCEPT', n: 'Chat template', h: 'Chat templates: how roles become tokens',
      p: ['A conversation is not plain text. Each model family wraps turns in **special tokens** that mark who is speaking and where a turn ends, for example `<|user|>` … `<|end|>` `<|assistant|>` …. The model learns to stop after its own end token.', 'The exact template is part of the model. Hugging Face tokenizers ship it as `chat_template`, and `apply_chat_template` builds the right string for you.'],
      c: ['warn', 'Serve a model with the wrong template and quality drops sharply, with no error. A common bug when self-hosting open models.'],
      add: ['mask'], o: { mask: { l: 'CHAT TEMPLATE', hl: [0, 2, 4], dim: [] } },
      f: [['data', 'train', 'good'], ['mask', 'train', 'acc2', 'formatted'], ['base', 'train', 'good'], ['train', 'sft', 'good']] },
    { tag: 'CONCEPT', n: 'Loss masking', h: 'Only learn the answer, not the question',
      p: ['If you train on the whole conversation, the model also learns to *write user requests*, which wastes capacity and can make it start inventing the next user turn.', 'So the loss is **masked**: user and system tokens get label −100 (ignored), and only assistant tokens contribute. The model still reads the request as context, it just is not graded on predicting it.'],
      c: ['tip', 'In Hugging Face, any label of −100 is skipped by the cross-entropy loss. Training libraries such as TRL can do this masking for you.'],
      o: { mask: { l: 'WHICH TOKENS COUNT', hl: [2, 3, 4], dim: [0, 1] } },
      f: [['data', 'train', 'good'], ['mask', 'train', 'acc2', 'loss on answer only'], ['base', 'train', 'good'], ['train', 'sft', 'good']] },
    { tag: 'CONCEPT', n: 'Quality over quantity', h: 'The data: small, diverse and very clean',
      p: ['SFT datasets are tiny next to pretraining. OpenAI’s InstructGPT used about **13,000** written demonstrations. The LIMA study showed strong results from just **1,000** carefully chosen examples. Production datasets today run to hundreds of thousands, many generated by stronger models and filtered.', 'What matters most: **diversity** of tasks (writing, coding, extraction, refusal of harmful asks, multi-turn), **correctness** of every answer, and a **consistent** voice.'],
      c: ['warn', 'Check the licence before training on another provider’s outputs: some terms of service forbid using them to build competing models.'],
      o: { data: { sub: '1k–500k examples', p: 'diverse · correct · consistent' } },
      m: ['1k–500k', '1M–300M', '+yes', 'little'] },
    { tag: 'CASE', n: 'Numbers', h: 'Case: SFT on a 7B model, with numbers',
      p: ['Take **50,000** conversations averaging **600 tokens**: 30M tokens per epoch, 90M over 3 epochs. Compute ≈ 6 × 7×10⁹ × 9×10⁷ ≈ **3.8×10¹⁸ FLOPs**. At an effective 4×10¹⁴ FLOP/s on one H100 that is about **2.6 hours** of maths.', 'Memory is the real constraint. Full fine-tuning with Adam stores weights, gradients and two optimiser states, around **16 bytes per parameter**: 7B × 16 ≈ **112 GB**, more than one 80 GB GPU. Hence multi-GPU sharding, or LoRA (Module 11), which trains a few million extra weights instead.'],
      c: ['key', 'SFT uses about **0.0006%** of the tokens pretraining used (90M vs 15T). It is a nudge on top of what the model already knows.'],
      o: { train: { sub: '3 epochs · lr 2e-5', p: '~112 GB if full fine-tune' }, data: { p: null, sub: '50k chats · 600 tok avg' } },
      f: [['data', 'train', 'good', '90M tokens'], ['base', 'train', 'good', '7B'], ['train', 'sft', 'good', '~2.6 GPU-hours']],
      table: [['Item', 'Value'], ['Examples × avg length', '50,000 × 600 = 30M tokens'], ['Epochs', '3 → 90M tokens'], ['Compute (6·N·D)', '≈ 3.8×10¹⁸ FLOPs'], ['One H100 at ~40% use', '≈ 2.6 hours'], ['Full fine-tune memory', '≈ 112 GB (needs sharding or LoRA)']],
      m: ['50k', '90M', '+yes', 'little'] },
    { tag: 'TRADE-OFF', n: 'Limits', h: 'What SFT cannot do',
      p: ['SFT is weak at adding **new knowledge**. If an example answer contains a fact the base model never learned, the model mainly learns "produce confident specifics even when unsure", which encourages hallucination.', 'It is also capped by the demonstrations: the model imitates, it does not learn which of two good answers is *better*. Writing an ideal answer for every prompt is slow and inconsistent across writers, which is why preference training comes next.'],
      c: ['warn', 'Teach behaviour with SFT; supply facts with retrieval. Mixing them is a common source of made-up answers.'],
      o: { ex: { s: 'bad', l: 'RISKY EXAMPLE', t: 'Assistant: Our refund window is 45 days. (A fact the base model never saw.)' } },
      f: [['data', 'train', 'bad', 'facts it cannot verify'], ['base', 'train', 'good'], ['train', 'sft', 'bad', 'learns to guess']],
      m: ['50k', '90M', 'yes', '!unreliable'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'How an SFT run goes wrong',
      p: ['**Catastrophic forgetting**: too many epochs or too high a learning rate and general skills degrade (a model tuned only on support tickets gets worse at maths). **Style overfitting**: every answer opens with "Certainly!" because most examples did. **Over-refusal**: a dataset heavy in refusals makes the model refuse harmless requests.', 'And the silent one: a **template mismatch** between training and serving.'],
      c: ['tip', 'Keep a held-out set of general tasks and run it before and after tuning. If it drops, mix in general data or lower the learning rate.'],
      o: { sft: { s: 'bad', sub: '"Certainly! …" everywhere' }, ex: { s: 'bad', l: 'SYMPTOM', t: 'Certainly! I can’t help with summarising emails.' } },
      f: [['data', 'train', 'good'], ['base', 'train', 'good'], ['train', 'sft', 'bad', 'overfit']],
      d: ['- Forgetting, style overfit, over-refusal'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When you should not run SFT yourself',
      p: ['Most app teams start from an **instruct model** that has already been SFT- and preference-tuned, and get what they need with prompting and a few examples. Fine-tuning that model again is worth it when you need a very consistent format or tone at high volume, when a smaller, cheaper model must match a bigger one on one narrow task, or when the prompt has grown huge with rules and examples.', 'You need hundreds to thousands of high-quality examples and an evaluation set before it is worth starting.'],
      c: ['tip', 'Interview angle: "Fine-tune for behaviour, retrieve for knowledge, and only after prompting has plateaued on a measured eval."'],
      o: { sft: { s: 'good', sub: 'start from an instruct model' }, ex: { s: 'good', l: 'DECISION', t: 'Prompting first. Fine-tune only for format, tone or cost, with an eval set ready.' } },
      f: [['sft', 'ex', 'good', 'prompt it first']],
      table: [['Situation', 'Do this'], ['Need a new behaviour or format', 'Prompt + examples first'], ['Prompt is huge, cost or latency hurts', 'Fine-tune a smaller instruct model'], ['Need new facts', 'RAG, not SFT'], ['Building an assistant from a base model', 'Full SFT + preference training']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: instruction tuning',
      table: [['Piece', 'What to remember'], ['Goal', 'Base model → assistant that answers requests'], ['Data', 'Demonstrations: 1k–500k diverse, correct examples'], ['Loss', 'Next-token loss on assistant tokens only (masking)'], ['Template', 'Special role tokens; must match at serving time'], ['Teaches', 'Behaviour and format, not new facts'], ['Risks', 'Forgetting, style overfit, over-refusal, hallucination']],
      c: ['tip', 'SFT gets the model to answer. Making answers *better* than the demonstrations needs preference training.'],
      o: { sft: { s: 'good', sub: 'follows requests' }, ex: { s: 'good', l: 'TRAINING EXAMPLE', t: 'User: Summarise this email in one line. Assistant: The supplier will deliver on Friday, two days late.' }, train: { p: null, sub: 'same next-token loss' } },
      f: [['base', 'train', 'good'], ['data', 'train', 'good'], ['mask', 'train', 'acc2'], ['train', 'sft', 'good']],
      m: ['50k', '90M', '+yes', 'little'] },
  ],
  code: { title: 'PYTHON · TRANSFORMERS · LOSS MASKING', src: `from transformers import AutoTokenizer

tok = AutoTokenizer.from_pretrained("Qwen/Qwen2.5-0.5B-Instruct")
msgs = [
    {"role": "user", "content": "Summarise this email in one line: ..."},
    {"role": "assistant", "content": "The supplier will deliver on Friday, two days late."},
]
# the prompt part, ending with the assistant header
prompt_ids = tok.apply_chat_template(msgs[:-1], add_generation_prompt=True)
full_ids = tok.apply_chat_template(msgs)

# -100 = ignored by the loss: learn the answer, not the question
labels = [-100] * len(prompt_ids) + full_ids[len(prompt_ids):]
print(len(full_ids), "tokens,", sum(l != -100 for l in labels), "trained")
# model(input_ids=..., labels=...) then computes the usual next-token loss` },
  quiz: [
    ['What does SFT mainly teach a base model?', ['New facts', 'How to respond to requests', 'Longer context'], 1, 'SFT shapes behaviour and format using knowledge the model already has.'],
    ['Why are user tokens given the label −100?', ['To speed up tokenization', 'So the loss ignores them and only answers are learned', 'To hide them from the model'], 1, 'The model still reads them; it just is not trained to predict them.'],
    ['A self-hosted model gives oddly poor answers with no errors. A likely cause is…', ['Wrong chat template', 'Too many GPUs', 'Temperature 0'], 0, 'A template mismatch silently degrades quality.'],
  ],
},

'rlhf-dpo': {
  min: 11,
  learn: ['Explain why comparing answers beats writing them', 'Describe how a reward model is trained on preference pairs', 'Trace the RLHF loop with PPO and its KL penalty', 'Explain DPO and why it is simpler', 'Name reward hacking and other failure modes'],
  met: ['Signal', 'Models in memory', 'Stability', 'Helpfulness'],
  nodes: {
    prompt: { k: 'text', x: 140, y: 100, w: 220, l: 'PROMPT', t: 'Explain a mortgage to a teenager.' },
    policy: { x: 430, y: 100, l: 'Policy model', i: 'llm', sub: 'starts as the SFT model', w: 210 },
    pair: { k: 'chips', x: 770, y: 100, w: 320, l: 'TWO ANSWERS', c: ['A: clear, short', 'B: jargon, long'] },
    human: { k: 'user', x: 770, y: 265, l: 'Labeller', sub: 'picks A over B', n: 1 },
    rm: { x: 430, y: 275, l: 'Reward model', i: 'scale', sub: 'scores any answer', w: 200 },
    ppo: { x: 140, y: 275, l: 'PPO loop', i: 'route', sub: 'reward − KL penalty', w: 190 },
    dpo: { x: 430, y: 440, l: 'DPO', i: 'bolt', sub: 'learns from pairs directly', w: 220 },
    note: { k: 'text', x: 770, y: 435, w: 320, l: 'SCORE', t: 'r(A) = 2.1 · r(B) = 0.4 → P(A preferred) = 85%' },
  },
  steps: [
    { tag: 'SETUP', n: 'Good vs better', h: 'Judging is easier than writing',
      p: ['After SFT the model answers requests. But "a good answer" has many dimensions: clear, correct, honest about uncertainty, safe, the right length. Writing a perfect demonstration for every prompt is slow, and writers disagree.', 'People are much faster and more consistent at a different task: looking at **two answers** and saying which one is better.'],
      c: ['key', 'Preference training learns from **comparisons**, not demonstrations. That lets the model become better than any single example it saw.'],
      show: ['prompt', 'policy', 'pair'], f: [['prompt', 'policy', 'good'], ['policy', 'pair', 'good', 'sample twice']], m: ['demos', '1', 'stable', 'ok'] },
    { tag: 'CONCEPT', n: 'Preferences', h: 'Collect preference pairs',
      p: ['For each prompt, sample two (or more) answers from the current model, show them to a labeller, and record which is better, often with a reason. One record is **(prompt, chosen, rejected)**.', 'Labellers follow written guidelines ("prefer the honest answer over the confident one", "penalise unnecessary length"), so the guidelines effectively define what "better" means.'],
      c: ['tip', 'Your app can collect the same signal: thumbs up/down, or which of two drafts a user kept. Store the pair, not just the winner.'],
      add: ['human'], o: { pair: { hl: [0], bad: [1] } },
      f: [['prompt', 'policy', 'good'], ['policy', 'pair', 'good'], ['pair', 'human', 'acc2', 'which is better?']],
      m: ['pairs', '1', 'stable', 'ok'] },
    { tag: 'SOLUTION', n: 'Reward model', h: 'Train a reward model on the pairs',
      p: ['A **reward model** is usually a copy of the LLM with its output layer replaced by one number: a score r for (prompt, answer). It is trained so the chosen answer scores higher than the rejected one.', 'The standard form is the Bradley–Terry model: **P(A preferred over B) = σ(r(A) − r(B))**, where σ is the sigmoid. With r(A) = 2.1 and r(B) = 0.4 the difference is 1.7, so P = 85%. The loss is −log of that probability.'],
      c: ['key', 'The reward model turns a few tens of thousands of human judgements into a scorer that can grade *unlimited* new answers.'],
      add: ['rm', 'note'], f: [['human', 'rm', 'acc2', 'train on pairs'], ['pair', 'rm', 'good'], ['rm', 'note', 'good']],
      m: ['reward', '2', 'stable', 'ok'] },
    { tag: 'SOLUTION', n: 'PPO', h: 'RLHF: optimise the policy against the reward',
      p: ['Now the model being trained (the **policy**) generates answers to fresh prompts, the reward model scores them, and a reinforcement-learning algorithm, classically **PPO**, adjusts the policy to make high-scoring answers more likely.', 'One guard rail is essential: a **KL penalty** that subtracts reward when the policy drifts too far from the original SFT model. Without it, the policy finds bizarre text that the reward model happens to love.'],
      c: ['key', 'RLHF objective ≈ reward(answer) − β · KL(policy ‖ SFT model). β controls how far the model may wander.'],
      add: ['ppo'], o: { note: { l: 'OBJECTIVE', t: 'maximise reward − β · KL(policy ‖ SFT). β ≈ 0.01–0.1' } },
      f: [['prompt', 'policy', 'good'], ['policy', 'rm', 'good', 'new answers'], ['rm', 'ppo', 'acc2', 'scores'], ['ppo', 'policy', 'acc2', 'update']],
      m: ['reward', '4', '!fragile', '+better'] },
    { tag: 'CASE', n: 'InstructGPT', h: 'Case: InstructGPT (2022), with numbers',
      p: ['OpenAI’s InstructGPT paper is the classic reference. It used roughly **13k** prompts with written demonstrations for SFT, **33k** prompts with ranked answers to train the reward model, and **31k** prompts for the PPO stage.', 'The headline result: labellers preferred answers from the **1.3B** InstructGPT model over those from the original **175B** GPT-3, a model 100× larger. Alignment to what people want mattered more than size for perceived quality. The same recipe was used for the first ChatGPT.'],
      c: ['tip', 'The datasets are tiny next to pretraining (tens of thousands of prompts vs trillions of tokens), but they change behaviour dramatically.'],
      o: { note: { l: 'RESULT', s: 'good', t: '1.3B InstructGPT preferred over 175B GPT-3 by human raters.' }, policy: { sub: '1.3B → beats 175B' } },
      table: [['Stage', 'Data', 'What it trains'], ['SFT', '~13k prompts + demos', 'Answer requests'], ['Reward model', '~33k prompts, ranked answers', 'Score answers'], ['PPO', '~31k prompts', 'Policy toward high reward']],
      m: ['reward', '4', 'fragile', '+much better'] },
    { tag: 'PROBLEM', n: 'Reward hacking', h: 'The policy games the reward model',
      p: ['The reward model is an imperfect stand-in for human judgement, and RL is very good at finding its blind spots. Typical results: answers get **longer** (raters liked thorough answers, so length became a proxy), more **flattering**, more hedged, or **sycophantic**: agreeing with the user’s wrong claim because agreement was rated well.', 'This is Goodhart’s law: once a measure becomes the target, it stops being a good measure.'],
      c: ['warn', 'If an aligned model suddenly writes 40% longer answers, suspect length bias in the reward model.'],
      o: { note: { l: 'HACKED', s: 'bad', t: 'r = 3.9 for a 600-word answer that agrees with the user’s mistake.' }, rm: { s: 'bad', sub: 'likes length and agreement' } },
      f: [['policy', 'rm', 'bad', 'longer, flattering'], ['rm', 'ppo', 'bad', 'high score'], ['ppo', 'policy', 'bad']],
      d: ['- Length bias, sycophancy, hedging'] },
    { tag: 'PROBLEM', n: 'Expensive', h: 'PPO is heavy and finicky',
      p: ['Classic PPO-based RLHF keeps **four** large models busy: the policy being trained, a frozen reference copy for the KL term, the reward model, and a value model that estimates expected reward. Each step generates fresh text, which is slow.', 'It is also sensitive to hyperparameters: learning rate, β, batch sizes and clipping. Runs can collapse or oscillate, which made RLHF hard for anyone but large labs.'],
      c: ['warn', 'Four 7B models in BF16 is ~56 GB of weights before optimiser state and activations.'],
      o: { rm: { s: '', sub: 'scores any answer' }, ppo: { s: 'bad', sub: 'policy · ref · reward · value', p: '4 models in memory' }, note: { s: 'bad', l: 'COST', t: 'Generation inside the training loop + 4 models + fragile tuning.' } },
      f: [['prompt', 'policy', 'good'], ['policy', 'rm', 'good'], ['rm', 'ppo', 'acc2'], ['ppo', 'policy', 'bad', 'unstable']],
      m: ['reward', '!4', '!fragile', 'better'] },
    { tag: 'SOLUTION', n: 'DPO', h: 'DPO: skip the reward model',
      p: ['**Direct Preference Optimization** (2023) showed that the RLHF objective can be optimised directly on the preference pairs, with an ordinary supervised-style loss. No reward model, no sampling during training, no PPO.', 'For each pair it compares how much the policy has raised the chosen answer’s probability versus the rejected one’s, both measured relative to the frozen reference model, and pushes that margin up. β again sets how far it may drift.'],
      c: ['key', 'DPO needs only the policy and a frozen reference, and trains like SFT. That is why most open-model preference tuning moved to DPO and its variants.'],
      add: ['dpo'], o: { ppo: { s: 'dim', p: null }, dpo: { s: 'good', p: '2 models · plain loss' }, note: { s: 'good', l: 'DPO LOSS', t: '−log σ(β · [(log πθ − log πref)(chosen) − (log πθ − log πref)(rejected)])' } },
      f: [['human', 'dpo', 'good', 'pairs'], ['dpo', 'policy', 'good', 'update']],
      m: ['pairs', '+2', '+stable', 'better'] },
    { tag: 'CONCEPT', n: 'Beyond humans', h: 'Other sources of preference signal',
      p: ['**AI feedback (RLAIF)**: a strong model judges pairs against a written set of principles, as in Anthropic’s Constitutional AI. It is cheaper and more consistent than people, but inherits the judge’s biases.', '**Verifiable rewards**: for maths and code, the reward can be a checker (is the final answer correct? do the unit tests pass?). RL on verifiable rewards, with algorithms such as GRPO, is how today’s reasoning models learn to think step by step before answering.'],
      c: ['tip', 'Where a correct answer can be checked automatically, the reward model can be replaced by the checker, and reward hacking becomes much harder.'],
      o: { human: { l: 'AI judge / checker', sub: 'principles · unit tests' }, dpo: { p: null }, note: { s: '', l: 'SIGNALS', t: 'Humans · AI judges with principles · automatic checkers (tests, answers)' } },
      f: [['human', 'rm', 'acc2', 'judgements'], ['rm', 'ppo', 'acc2'], ['ppo', 'policy', 'good']] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When preference training is the wrong tool',
      p: ['For an application team, full RLHF is rarely worth it. DPO on your own data becomes realistic when you have **a few thousand clean preference pairs** for a narrow task (support replies users kept vs rewrote) and you already self-host or fine-tune an open model.', 'Skip it when the problem is missing knowledge (use RAG), a format issue (prompt or SFT), or when your preference data is noisy: thumbs-down often means "slow" or "wrong document", not "worse wording".'],
      c: ['tip', 'Interview angle: explain SFT vs preference tuning in one line each, then say which you would use for a given dataset and why.'],
      o: { human: { l: 'Your users', sub: 'kept vs rewrote' }, note: { s: '', l: 'DECISION', t: 'Thousands of clean pairs + open model → DPO. Otherwise prompt, RAG or SFT.' }, dpo: { s: 'good' } },
      f: [['human', 'dpo', 'acc2', 'clean pairs only'], ['dpo', 'policy', 'good']],
      table: [['You have', 'Use'], ['Ideal answers written down', 'SFT'], ['Pairs: better vs worse answer', 'DPO'], ['An automatic checker (tests, exact answers)', 'RL with verifiable rewards'], ['Noisy thumbs, missing facts', 'Fix retrieval and prompts first']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: RLHF and DPO',
      table: [['', 'RLHF (PPO)', 'DPO'], ['Data', 'Preference pairs', 'Preference pairs'], ['Reward model', 'Yes, trained first', 'No (implicit)'], ['Samples during training', 'Yes', 'No'], ['Models in memory', '4', '2'], ['Stability', 'Finicky', 'Like SFT'], ['Main risk', 'Reward hacking', 'Overfitting the pairs']],
      c: ['tip', 'Pretraining gives knowledge, SFT gives the format of a helpful answer, preference training makes answers the ones people prefer.'],
      o: { human: { l: 'Labeller', sub: 'picks A over B' }, rm: { s: '', sub: 'scores any answer' }, ppo: { s: '', sub: 'reward − KL penalty' }, dpo: { s: 'good', p: null }, note: { s: '', l: 'SCORE', t: 'r(A) = 2.1 · r(B) = 0.4 → P(A preferred) = 85%' } },
      f: [['prompt', 'policy', 'good'], ['policy', 'pair', 'good'], ['pair', 'human', 'acc2'], ['human', 'rm', 'acc2'], ['rm', 'ppo', 'acc2'], ['ppo', 'policy', 'good'], ['human', 'dpo', 'good']],
      m: ['pairs', '2–4', 'depends', '+better'] },
  ],
  code: { title: 'PYTHON · PYTORCH · THE DPO LOSS', src: `import torch.nn.functional as F

def seq_logprob(model, ids, answer_mask):
    """Sum of log-probs of the answer tokens (prompt tokens masked out)."""
    logits = model(ids).logits[:, :-1]
    logp = logits.log_softmax(-1).gather(-1, ids[:, 1:, None]).squeeze(-1)
    return (logp * answer_mask[:, 1:]).sum(-1)

def dpo_loss(pi_chosen, pi_rejected, ref_chosen, ref_rejected, beta=0.1):
    # how much more the policy likes each answer than the frozen reference does
    margin = (pi_chosen - ref_chosen) - (pi_rejected - ref_rejected)
    return -F.logsigmoid(beta * margin).mean()

# Reward-model loss (Bradley-Terry), for comparison:
# loss = -F.logsigmoid(r_chosen - r_rejected).mean()` },
  quiz: [
    ['What does the KL penalty in RLHF prevent?', ['Slow training', 'The policy drifting far from the SFT model to exploit the reward model', 'Labeller disagreement'], 1, 'It keeps outputs close to the original model so the reward model’s blind spots are harder to exploit.'],
    ['What does DPO remove compared with PPO-based RLHF?', ['The preference data', 'The separate reward model and sampling loop', 'The reference model'], 1, 'DPO trains directly on pairs with a reference model; no reward model, no generation during training.'],
    ['After RLHF, answers got much longer with no quality gain. This is most likely…', ['Reward hacking via length bias', 'A tokenizer bug', 'Catastrophic forgetting'], 0, 'The policy learned that length earns reward.'],
  ],
},

'scaling-laws': {
  min: 11,
  learn: ['Read a scaling-law plot on log axes', 'Compute training FLOPs with C ≈ 6·N·D', 'Apply the Chinchilla rule of ~20 tokens per parameter', 'Explain why labs now overtrain small models', 'Separate smooth loss curves from "emergent" abilities'],
  met: ['Params N', 'Tokens D', 'Tokens / param', 'Compute C'],
  nodes: {
    plot: { k: 'plot', x: 250, y: 270, w: 380, h: 300, l: 'LOSS vs COMPUTE (both log scale)', pts: [[8, 88, 'small'], [28, 72], [48, 57, 'GPT-2 era'], [68, 42], [88, 27, 'large']] },
    n: { x: 625, y: 110, l: 'Parameters N', i: 'layers', sub: '1B → 400B', w: 190 },
    d: { x: 845, y: 110, l: 'Data D', i: 'db', sub: 'tokens seen', w: 170 },
    c: { x: 735, y: 255, l: 'Compute C ≈ 6·N·D', i: 'bolt', sub: 'FLOPs to train', w: 240 },
    note: { k: 'text', x: 735, y: 415, w: 380, l: 'RULE', t: 'Loss falls as a power law in N, D and C: each 10× gives a steady, predictable gain.' },
  },
  steps: [
    { tag: 'SETUP', n: 'Bigger got better', h: 'Why the industry kept making models bigger',
      p: ['Between 2018 and 2020, language models grew from hundreds of millions to **175 billion** parameters (GPT-3), and each jump brought clearly better text and new abilities.', 'Labs were not just hoping. They had measured that loss improves *predictably* with scale, which made a $10M training run a calculated bet rather than a gamble.'],
      c: ['key', 'Scaling laws turn "train a bigger model" into an engineering forecast: spend X compute, expect loss Y.'],
      show: ['plot', 'note'], m: ['1.5B → 175B', '300B', '~1.7', '—'] },
    { tag: 'CONCEPT', n: 'Power law', h: 'A straight line on log–log axes',
      p: ['Kaplan et al. (OpenAI, 2020) trained many models of different sizes and found test loss follows a **power law** in parameters, data and compute: plotted on log–log axes, the points fall on a nearly straight line across many orders of magnitude.', 'Practical consequence: train a family of small models cheaply, fit the line, and **extrapolate** to predict how a 100× bigger run will do before paying for it.'],
      c: ['tip', 'A power law means *diminishing but steady* returns: every 10× more compute buys roughly the same drop in loss.'],
      o: { plot: { ring: [88, 27, 8], pts: [[8, 88, 'small'], [28, 72], [48, 57], [68, 42], [88, 27, 'predicted', 'q']] }, note: { t: 'Fit the line on small runs, then predict the big run’s loss before training it.' } },
      m: ['many sizes', 'varied', '—', '—'] },
    { tag: 'CONCEPT', n: 'C ≈ 6ND', h: 'The compute formula',
      p: ['Training cost in floating-point operations is approximately **C ≈ 6 · N · D**: each parameter does about 2 FLOPs per token in the forward pass and about 4 in the backward pass.', 'GPT-3: 6 × 175×10⁹ × 300×10⁹ ≈ **3.2×10²³ FLOPs**. With that one formula you can sanity-check any claim about a model’s training budget.'],
      c: ['key', 'Three knobs, one budget: for fixed C, more parameters means fewer tokens and vice versa.'],
      add: ['n', 'd', 'c'], o: { n: { sub: '175B (GPT-3)' }, d: { sub: '300B tokens' }, c: { p: '3.2×10²³ FLOPs' } },
      f: [['n', 'c', 'good', '× 6'], ['d', 'c', 'good', '×']],
      m: ['175B', '300B', '1.7', '3.2×10²³'] },
    { tag: 'PROBLEM', n: 'How to split', h: 'Fixed budget: bigger model or more data?',
      p: ['Given a fixed compute budget, you can train a large model on fewer tokens or a smaller model on more tokens. The 2020 analysis suggested putting most extra compute into **parameters**, so models grew fast while data stayed around 300B tokens.', 'That left a question: were those giant models actually *undertrained*, having seen too little data for their size?'],
      c: ['warn', 'GPT-3 saw about **1.7 tokens per parameter**. By later standards that is very little reading for so large a brain.'],
      o: { n: { s: 'acc', sub: '175B · 280B (Gopher)' }, d: { s: 'bad', sub: 'still ~300B tokens' }, c: { p: null } },
      f: [['n', 'c', 'good', 'most of the budget'], ['d', 'c', 'bad', 'little']],
      d: ['- Huge models, relatively little data'] },
    { tag: 'SOLUTION', n: 'Chinchilla', h: 'Chinchilla: scale data as fast as parameters',
      p: ['DeepMind’s Chinchilla study (Hoffmann et al., 2022) re-ran the experiment more carefully and found the compute-optimal recipe scales **N and D equally**: roughly **20 training tokens per parameter**.', 'The proof: **Chinchilla (70B params, 1.4T tokens)** beat **Gopher (280B params, 300B tokens)** on most benchmarks while using a similar training budget, and it was 4× cheaper to run afterwards.'],
      c: ['key', 'Compute-optimal ≈ 20 tokens per parameter. Then C = 6·N·20N = 120·N², so N = √(C/120).'],
      o: { n: { s: 'good', sub: '70B (Chinchilla)' }, d: { s: 'good', sub: '1.4T tokens' }, c: { p: '≈ 5.9×10²³ FLOPs' }, note: { s: 'good', t: 'Chinchilla 70B / 1.4T beat Gopher 280B / 300B at similar compute.' } },
      f: [['n', 'c', 'good'], ['d', 'c', 'good']],
      m: ['70B', '1.4T', '+20', '5.9×10²³'] },
    { tag: 'CASE', n: 'Do the arithmetic', h: 'Case: plan a training run from a budget',
      p: ['Budget: **10²⁴ FLOPs**. Compute-optimal size N = √(10²⁴ / 120) ≈ **91B** parameters, trained on 20 × 91B ≈ **1.8T** tokens. Check: 6 × 91×10⁹ × 1.8×10¹² ≈ 9.9×10²³. ✓', 'Compare real models by tokens per parameter: GPT-3 was far below the Chinchilla line, while Llama 3 8B, trained on about 15T tokens, sits at **~1,900 tokens per parameter**, nearly 100× past "optimal". The next step explains why that was deliberate.'],
      c: ['tip', 'Memorise two numbers: **6·N·D** for compute and **~20 tokens/param** for compute-optimal. They answer most scaling questions in interviews.'],
      o: { n: { s: '', sub: '91B (optimal for 10²⁴)' }, d: { s: '', sub: '1.8T tokens' }, c: { p: '10²⁴ FLOPs budget' }, plot: { ring: null, pts: [[10, 15, 'GPT-3: 1.7', 'bad'], [40, 45, 'Chinchilla: 20', 'hl'], [85, 88, 'Llama 3 8B: 1,900', 'y']], l: 'TOKENS PER PARAMETER (log)' } },
      table: [['Model', 'N', 'D', 'Tokens / param'], ['GPT-3', '175B', '300B', '1.7'], ['Chinchilla', '70B', '1.4T', '20'], ['Llama 3 8B', '8B', '15T', '~1,900'], ['Plan for 10²⁴ FLOPs', '91B', '1.8T', '20']],
      m: ['91B', '1.8T', '20', '10²⁴'] },
    { tag: 'CONCEPT', n: 'Inference-aware', h: 'Why labs now overtrain small models',
      p: ['Chinchilla minimises *training* compute. But a popular model is then served billions of times, and serving cost scales with **N**. Spending extra training compute on a small model that keeps improving past 20 tokens/param makes every later request cheaper.', 'Loss keeps falling well beyond the Chinchilla point, just more slowly. So small open models (7–8B) are now routinely trained on 10–15T tokens: worse use of training compute, much better use of total compute over the model’s life.'],
      c: ['key', 'Total cost = training (once) + inference (every request). For a widely used model, inference dominates.'],
      o: { n: { s: 'good', sub: '8B: cheap to serve' }, d: { s: 'acc', sub: '15T tokens' }, c: { p: '7.2×10²³ FLOPs' }, note: { s: 'good', t: 'Overtrain small models: training costs more once, serving costs less forever.' } },
      f: [['d', 'c', 'acc2', 'extra data'], ['n', 'c', 'good', 'small']],
      m: ['8B', '15T', '1,900', '7.2×10²³'] },
    { tag: 'TRADE-OFF', n: 'Emergence?', h: 'Smooth loss, jumpy abilities',
      p: ['Some benchmarks show an ability appearing suddenly: near-zero accuracy until a certain size, then a sharp rise (multi-digit arithmetic was a famous example). This was called **emergence**.', 'Later work (Schaeffer et al., 2023) argued much of the jump comes from **all-or-nothing metrics**: exact-match gives no credit for an answer that is 4 of 5 digits right. Measured with smoother metrics, progress often looks gradual. Both views agree that loss improves smoothly; what a user notices can still feel sudden.'],
      c: ['warn', 'Scaling laws predict **loss**, not whether a specific skill your product needs will appear at a given size.'],
      o: { plot: { l: 'TASK ACCURACY vs SIZE', pts: [[10, 4], [30, 5], [50, 7], [70, 55, 'jump?', 'y'], [90, 80]] }, note: { s: '', t: 'Exact-match scores jump; per-token loss falls smoothly.' }, n: { s: '' }, d: { s: '' }, c: { p: null } },
      f: [] },
    { tag: 'CONCEPT', n: 'New axes', h: 'Where scaling goes next',
      p: ['**Data limits**: the stock of high-quality public text is finite, estimated in the tens of trillions of tokens, so labs use synthetic data, more code and maths, and multiple passes over the best data.', '**Test-time compute**: reasoning models scale how many tokens they *think* before answering. Accuracy on hard problems rises with thinking budget, a second scaling curve that you pay for per request instead of once at training.'],
      c: ['tip', 'For builders, test-time scaling is the one you control: a reasoning model with a bigger thinking budget is a dial between cost, latency and accuracy (Module 02).'],
      o: { plot: { l: 'ACCURACY vs THINKING TOKENS', pts: [[10, 30, '1k'], [35, 48, '4k'], [60, 62, '16k'], [85, 70, '64k', 'q']] }, c: { l: 'Test-time compute', sub: 'tokens spent thinking', p: 'paid per request' }, note: { t: 'Training scale is paid once by the lab; thinking scale is paid by you on every request.' } },
      f: [['c', 'note', 'acc2']], m: ['—', '!data limits', '—', 'per request'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When "bigger" is the wrong answer',
      p: ['For your product, the biggest model is often not the best choice. A smaller model with good retrieval, a tight prompt or a fine-tune frequently matches it on a narrow task at a fraction of the latency and cost. Scaling laws describe average loss over web text, not your task.', 'The question to ask is "what is the smallest model that passes my eval at my latency budget?", then measure two or three candidates.'],
      c: ['tip', 'Interview angle: "8B or 70B?" Answer with the trade-off (quality vs cost and latency), then propose an eval to decide.'],
      o: { plot: { l: 'YOUR EVAL: PASS RATE vs MODEL SIZE', pts: [[15, 62, '8B'], [15, 82, '8B + RAG', 'hl'], [55, 80, '70B'], [90, 86, 'frontier']] }, c: { l: 'Compute C ≈ 6·N·D', sub: 'FLOPs to train', p: null }, note: { s: 'good', t: 'Pick the smallest model that passes your eval within the latency and cost budget.' } },
      f: [], m: ['8B–70B', '—', '—', 'measure'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: scaling laws',
      table: [['Idea', 'What to remember'], ['Power law', 'Loss falls predictably with N, D, C'], ['Compute', 'C ≈ 6·N·D FLOPs'], ['Chinchilla', '~20 tokens per parameter is training-optimal'], ['Overtraining', 'Small models on 10–15T tokens: cheaper to serve'], ['Emergence', 'Partly a metric artefact; loss is smooth'], ['Test-time compute', 'More thinking tokens, better hard-problem accuracy']],
      c: ['tip', 'Scaling laws explain why models got big; inference economics explain why the models you deploy are often small.'],
      o: { plot: { l: 'LOSS vs COMPUTE (both log scale)', pts: [[8, 88, 'small'], [28, 72], [48, 57], [68, 42], [88, 27, 'large']] }, n: { sub: '1B → 400B' }, d: { sub: 'tokens seen' }, c: { p: null }, note: { s: '', t: 'Loss falls as a power law in N, D and C: each 10× gives a steady, predictable gain.' } },
      f: [['n', 'c', 'good'], ['d', 'c', 'good']], m: ['N', 'D', '20 optimal', '6·N·D'] },
  ],
  code: { title: 'PYTHON · TRAINING BUDGET CALCULATOR', src: `import math

def train_flops(n_params, n_tokens):
    return 6 * n_params * n_tokens

def chinchilla_optimal(budget_flops, tokens_per_param=20):
    # C = 6 * N * (20 N) = 120 N^2  ->  N = sqrt(C / 120)
    n = math.sqrt(budget_flops / (6 * tokens_per_param))
    return n, tokens_per_param * n

n, d = chinchilla_optimal(1e24)
print(f"{n/1e9:.0f}B params on {d/1e12:.1f}T tokens")   # 91B params on 1.8T tokens

for name, N, D in [("GPT-3", 175e9, 300e9), ("Llama 3 8B", 8e9, 15e12)]:
    print(name, f"{train_flops(N, D):.1e} FLOPs,", round(D / N), "tokens/param")` },
  quiz: [
    ['By the Chinchilla rule, a compute-optimal 10B model should see about how many tokens?', ['20B', '200B', '2T'], 1, '~20 tokens per parameter: 10B × 20 = 200B.'],
    ['Why train an 8B model on 15T tokens, far past Chinchilla-optimal?', ['Training is cheaper that way', 'A small model that keeps improving is cheaper to serve for its whole life', 'Bigger models cannot use that much data'], 1, 'Inference cost scales with model size; extra training is paid once.'],
    ['What do scaling laws reliably predict?', ['Loss on held-out text', 'Exactly when a skill emerges', 'Your product’s accuracy'], 0, 'They forecast loss; task-specific skills must be measured.'],
  ],
},

'hallucinations': {
  min: 11,
  learn: ['Define hallucination and its main kinds', 'Explain the training causes behind confident wrong answers', 'Trace two real incidents and their cost', 'Apply grounding and verification to reduce hallucinations', 'Know which fixes do not work'],
  met: ['Grounded', 'Verified', 'Says "I don’t know"', 'Risk'],
  nodes: {
    q: { k: 'user', x: 110, y: 105, l: 'User', sub: '"Cite a case on…"', n: 1 },
    model: { x: 400, y: 105, l: 'LLM', i: 'llm', sub: 'predicts plausible text', w: 210 },
    out: { k: 'text', x: 760, y: 105, w: 340, l: 'ANSWER', t: 'See Varghese v. China Southern Airlines, 925 F.3d 1339 (11th Cir. 2019).' },
    why: { k: 'chips', x: 400, y: 285, w: 430, l: 'CAUSES', c: ['next-token objective', 'rare facts', 'SFT on unknown facts', 'evals reward guessing'] },
    fix: { k: 'chips', x: 400, y: 440, w: 430, l: 'MITIGATIONS', c: ['retrieve + cite', 'allow "I don’t know"', 'verify claims', 'use tools'] },
    check: { x: 820, y: 285, l: 'Verifier', i: 'check', sub: 'is each claim supported?', w: 210 },
    src: { k: 'db', x: 820, y: 440, l: 'Sources', i: 'db', sub: 'retrieved documents', w: 190, h: 70 },
  },
  steps: [
    { tag: 'SETUP', n: 'Confident and wrong', h: 'A fluent answer that is simply invented',
      p: ['A **hallucination** is output that sounds right but is not supported by facts or by the sources the model was given. The citation on the right looks perfect: case name, volume, page, court, year. The case does not exist.', 'This exact kind of output reached a US court in 2023, which the case study below covers. The model did not "lie"; it produced the most plausible-looking text, and plausible is not the same as true.'],
      c: ['key', 'Hallucinations are delivered in the same confident tone as correct answers. Tone tells you nothing.'],
      show: ['q', 'model', 'out'], o: { out: { s: 'bad', l: 'FABRICATED' } }, f: [['q', 'model', 'good'], ['model', 'out', 'bad', 'plausible, false']], m: ['!no', '!no', '!no', '!high'] },
    { tag: 'CONCEPT', n: 'Kinds', h: 'Not all hallucinations are the same',
      p: ['**Extrinsic**: adds claims that no source supports (an invented case, a made-up API parameter, a fake statistic). **Intrinsic**: contradicts the source it was given (the document says 30 days, the summary says 60).', 'There are also **reasoning errors** (every step plausible, the conclusion wrong) and **fabricated references**: URLs, DOIs and paper titles are a favourite, because their format is easy to imitate.'],
      c: ['tip', 'Name the kind when you debug: intrinsic errors point to the generation step, extrinsic ones often to missing retrieval.'],
      o: { out: { l: 'INTRINSIC', t: 'Source: "refunds within 30 days". Summary: "refunds within 60 days".' } },
      table: [['Kind', 'Example', 'Usual fix'], ['Extrinsic', 'Invented case or API flag', 'Retrieve and cite'], ['Intrinsic', 'Contradicts the given doc', 'Faithfulness check'], ['Reasoning', 'Plausible steps, wrong result', 'Tools, verification'], ['Fake reference', 'URL or DOI that 404s', 'Validate every link']] },
    { tag: 'PROBLEM', n: 'Objective', h: 'Cause 1: trained to be plausible, not true',
      p: ['Pretraining rewards predicting text that *looks like* the training data. A legal citation has a very regular shape, so the model can produce a perfectly shaped one whether or not it remembers a real case.', 'There is no built-in step where the model checks a fact against anything. Truth and fluency usually coincide for common knowledge, which is why the model is right so often, and why it fails silently when they come apart.'],
      c: ['warn', 'The model has no internal "lookup failed" error. Missing knowledge becomes a guess, not an exception.'],
      add: ['why'], o: { out: { l: 'FABRICATED', t: 'See Varghese v. China Southern Airlines, 925 F.3d 1339 (11th Cir. 2019).' }, why: { hl: [0], dim: [1, 2, 3] } },
      f: [['q', 'model', 'good'], ['why', 'model', 'bad', 'shape > truth'], ['model', 'out', 'bad']] },
    { tag: 'PROBLEM', n: 'Rare facts', h: 'Cause 2: facts seen once are stored weakly',
      p: ['A fact repeated thousands of times in the training data is recalled reliably. A fact seen once or twice, such as a small company’s founding year or a minor court ruling, leaves a weak trace, and the model cannot tell a weak memory from a strong one.', 'Research on this finds that the share of facts appearing only once in the training data is a rough lower bound on how often a model will hallucinate about that kind of fact.'],
      c: ['tip', 'Expect more hallucinations on the long tail: niche people, internal products, recent events, exact numbers and IDs.'],
      o: { why: { hl: [1], dim: [0, 2, 3] }, out: { l: 'LONG TAIL', t: 'Acme Robotics was founded in 2011 by Priya Nair. (Neither fact was in the training data.)' } } },
    { tag: 'PROBLEM', n: 'Rewarded guessing', h: 'Cause 3: training and tests reward a guess',
      p: ['**SFT** examples that contain facts the model did not know teach it to answer confidently anyway. And most **benchmarks** score only accuracy: "I don’t know" earns zero, a guess sometimes earns a point, so a model tuned to score well learns to guess, like a student on a multiple-choice exam with no penalty for wrong answers.', 'OpenAI researchers argued in 2025 that this scoring incentive is a main reason hallucinations persist, and that evals should give credit for appropriate abstention.'],
      c: ['key', 'If your own eval only counts correct answers, you are also rewarding guessing. Score "I don’t know" above a wrong answer.'],
      o: { why: { hl: [2, 3], dim: [0, 1] }, out: { l: 'SCORING', t: 'Correct: +1 · Wrong: 0 · "I don’t know": 0 → guessing always pays.' } },
      d: ['- Abstaining scores no better than being wrong'] },
    { tag: 'CASE', n: 'Real incidents', h: 'Case: two hallucinations with a price tag',
      p: ['**Mata v. Avianca (US, 2023)**: lawyers filed a brief citing six court decisions produced by ChatGPT, including the Varghese case above. None existed. When questioned, they asked the chatbot whether the cases were real and it said yes. The court fined the lawyers and their firm **$5,000**.', '**Moffatt v. Air Canada (Canada, 2024)**: the airline’s website chatbot told a grieving customer he could claim a bereavement discount after travel. The real policy said otherwise. Air Canada argued the chatbot was responsible for its own words; the tribunal disagreed and ordered the airline to pay about **C$800**.'],
      c: ['warn', 'Both failures had the same shape: no grounding in a real source, and no human or automated check before the answer was used.'],
      o: { out: { l: 'COST', s: 'bad', t: 'Fake case law: $5,000 fine. Invented refund policy: company liable for its bot.' } },
      table: [['Incident', 'What was invented', 'Outcome'], ['Mata v. Avianca (2023)', 'Six court decisions', '$5,000 sanction, public embarrassment'], ['Moffatt v. Air Canada (2024)', 'A refund policy', '~C$800 + ruling that the company owns its bot’s answers']],
      m: ['!no', '!no', '!no', '!legal'] },
    { tag: 'SOLUTION', n: 'Ground it', h: 'Fix 1: answer from sources, or decline',
      p: ['Give the model the relevant documents (RAG), instruct it to answer **only** from them, require a citation per claim, and explicitly allow "I can’t find that in the provided documents."', 'This turns an open recall problem into a reading problem, which models are far better at. For the Air Canada bot, retrieving the actual bereavement policy page would have produced the right answer with a link.'],
      c: ['tip', 'An explicit, approved way out ("say you don’t know") cuts guessing sharply. Models follow it when it is in the instructions and the examples.'],
      add: ['fix', 'src'], o: { fix: { hl: [0, 1], dim: [2, 3] }, why: { hl: [], dim: [0, 1, 2, 3] }, out: { s: 'good', l: 'GROUNDED', t: 'Bereavement fares must be requested before travel. [policy/bereavement §2]' } },
      f: [['q', 'model', 'good'], ['src', 'model', 'good', 'relevant passages'], ['model', 'out', 'good', 'cites §2']],
      m: ['+yes', 'no', '+yes', 'lower'] },
    { tag: 'SOLUTION', n: 'Verify it', h: 'Fix 2: check claims before they ship',
      p: ['Add a **verification** step after generation. Split the answer into claims and check each against the sources (an NLI model or an LLM judge asking "is this supported?"). Validate that every cited URL, case or ID actually exists. Route maths and lookups to **tools** instead of recall.', 'For open questions without sources, **self-consistency** helps: sample several answers; if they disagree, the model is unsure, so flag it or decline.'],
      c: ['key', 'Generation is cheap; a wrong answer in front of a customer is not. Spend a second call on high-stakes outputs.'],
      add: ['check'], o: { fix: { hl: [2, 3], dim: [0, 1] }, out: { s: 'good', l: 'VERIFIED', t: '3 of 3 claims supported by cited passages. 1 link checked: 200 OK.' } },
      f: [['q', 'model', 'good'], ['src', 'model', 'good'], ['model', 'check', 'acc2', 'claims'], ['src', 'check', 'good', 'evidence'], ['check', 'out', 'good', 'pass']],
      m: ['+yes', '+yes', '+yes', '+low'] },
    { tag: 'TRADE-OFF', n: 'What doesn’t work', h: 'Fixes that sound right but are not enough',
      p: ['**Temperature 0** does not stop hallucination: it makes the single most likely guess deterministic. A fabricated citation at temperature 0 is fabricated every time.', '**"Do not hallucinate"** in the prompt, alone, changes little: the model cannot detect its own weak memories. **A bigger model** helps on common facts but still invents long-tail ones. **Asking the model if it is sure** is unreliable; it often confirms, as the lawyers found.'],
      c: ['warn', 'Mitigation comes from *outside* the model: sources, tools, checks and the right to abstain.'],
      o: { out: { s: 'bad', l: 'TEMP = 0', t: 'Same invented case, every time. Deterministic is not the same as correct.' }, check: { s: 'dim' } },
      f: [['q', 'model', 'good'], ['model', 'out', 'bad', 'temp 0']],
      table: [['Tactic', 'Effect'], ['Temperature 0', 'Same guess, every time'], ['"Don’t hallucinate"', 'Small effect alone'], ['Bigger model', 'Fewer errors on common facts only'], ['"Are you sure?"', 'Often confirms the error']] },
    { tag: 'CONCEPT', n: 'When not to worry', h: 'When hallucination is fine, or even wanted',
      p: ['For brainstorming, fiction, marketing drafts, rewording and naming, "making things up" is the job. Heavy verification there adds latency and cost for no gain.', 'Spend your verification budget by **risk**: legal, medical, financial, policy answers and anything that triggers an action need grounding and checks; a draft that a person will edit anyway needs far less.'],
      c: ['tip', 'Interview angle: when asked "how do you prevent hallucinations?", list causes, then grounding + verification + abstention + evals, and say you tune the effort to the risk of the use case.'],
      o: { out: { s: '', l: 'RISK-BASED', t: 'Brainstorm: no checks. Customer policy answer: ground + verify + cite.' }, check: { s: '' } },
      f: [['q', 'model', 'good'], ['model', 'out', 'acc2'], ['model', 'check', 'dim', 'high-stakes only']],
      table: [['Use case', 'Hallucination risk', 'Controls'], ['Brainstorming, fiction', 'Harmless', 'None'], ['Internal draft, human edits', 'Low', 'Light review'], ['Customer-facing facts', 'High', 'RAG + citations + abstain'], ['Legal, medical, money, actions', 'Severe', 'RAG + verifier + human sign-off']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: hallucinations',
      table: [['Question', 'Answer'], ['What', 'Fluent output unsupported by facts or sources'], ['Why', 'Plausibility objective, rare facts, guessing rewarded'], ['Where', 'Long tail: names, numbers, citations, recent events'], ['Fix', 'Ground in sources, allow abstaining, verify claims, use tools'], ['Not a fix', 'Temperature 0, "don’t hallucinate", asking "are you sure?"'], ['Measure', 'Faithfulness evals that reward "I don’t know" over wrong']],
      c: ['tip', 'You cannot train hallucination out of a model you call through an API. You design the system around it.'],
      o: { out: { s: 'good', l: 'VERIFIED', t: 'Bereavement fares must be requested before travel. [policy/bereavement §2]' }, check: { s: 'good' }, why: { hl: [], dim: [] }, fix: { hl: [0, 1, 2, 3], dim: [] } },
      f: [['q', 'model', 'good'], ['src', 'model', 'good'], ['model', 'check', 'acc2'], ['src', 'check', 'good'], ['check', 'out', 'good']],
      m: ['+yes', '+yes', '+yes', '+managed'] },
  ],
  code: { title: 'PYTHON · A SIMPLE GROUNDEDNESS CHECK', src: `import json

JUDGE = """You check an answer against source passages.
For each claim in the ANSWER, say whether the SOURCES support it.
Return JSON: {"claims": [{"claim": str, "supported": bool}]}

SOURCES:
{sources}

ANSWER:
{answer}"""

def grounded(answer, passages, call_llm):
    """call_llm(prompt) -> str: any chat model call (temperature 0)."""
    prompt = JUDGE.replace("{sources}", "\\n---\\n".join(passages)).replace("{answer}", answer)
    result = json.loads(call_llm(prompt))
    unsupported = [c["claim"] for c in result["claims"] if not c["supported"]]
    return len(unsupported) == 0, unsupported

# ok, bad = grounded(draft, top_passages, call_llm)
# if not ok: regenerate with "only use the sources", or answer "I couldn't find that."` },
  quiz: [
    ['Setting temperature to 0 will…', ['Eliminate hallucinations', 'Make the most likely answer deterministic, right or wrong', 'Force the model to cite sources'], 1, 'Temperature controls randomness, not truthfulness.'],
    ['A summary says "60 days" when the source says "30 days". This is…', ['Extrinsic hallucination', 'Intrinsic hallucination', 'Not a hallucination'], 1, 'It contradicts the given source: intrinsic.'],
    ['Why do accuracy-only evals encourage hallucination?', ['They are too slow', '"I don’t know" scores the same as a wrong answer, so guessing pays', 'They use temperature 1'], 1, 'Give abstention more credit than a wrong answer.'],
  ],
},
};
