// Module 11 · Customizing Models
export default {
'prompt-rag-finetune': {
  min: 11,
  learn: ['Tell a knowledge problem from a behaviour problem', 'Match each to prompting, RAG or fine-tuning', 'Climb the escalation ladder one rung at a time', 'Count the real costs of fine-tuning, and when not to do it', 'Combine all three in one system'],
  met: ['Effort', 'Cost', 'Fresh facts', 'Behaviour control'],
  nodes: {
    p: { x: 180, y: 110, l: 'Prompting', i: 'chat', sub: 'hours', w: 180 },
    r: { x: 500, y: 110, l: 'RAG', i: 'search', sub: 'days–weeks', w: 180 },
    f: { x: 820, y: 110, l: 'Fine-tuning', i: 'gear', sub: 'weeks + data', w: 180 },
    q: { k: 'text', x: 500, y: 240, w: 640, l: 'THE PROBLEM', t: '"Answers don’t know our product catalogue"' },
    lad: { k: 'chips', x: 500, y: 350, w: 640, l: 'ESCALATION LADDER', c: ['1 · prompt', '2 · few-shot', '3 · RAG', '4 · fine-tune', '5 · train from scratch'] },
    v: { k: 'text', x: 500, y: 460, w: 640, l: 'VERDICT', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Three tools', h: 'Three ways to change what a model does',
      p: ['**Prompting** changes the instructions and examples you send. **RAG** (retrieval-augmented generation) looks up relevant documents and adds them to the prompt at query time. **Fine-tuning** changes the model’s weights by training it on examples.', 'They are not three strengths of the same medicine. Each one fixes a different kind of problem.'],
      c: ['key', 'Missing knowledge → RAG. Wrong behaviour, format or style → prompting first, then fine-tuning.'],
      show: ['p', 'r', 'f'], m: ['—', '—', '—', '—'] },
    { tag: 'CONCEPT', n: 'What changes', h: 'What each one actually changes',
      p: ['Prompting and RAG both work through the **context window**: the model is unchanged, you just give it better input. Fine-tuning works on the **weights**: the model itself is different afterwards.', 'That is why the first two take effect instantly and can be undone by editing text, while fine-tuning needs a training run and a new deployment.'],
      c: ['tip', 'Context is cheap to change and easy to inspect. Weights are slow to change and hard to inspect.'],
      o: { p: { sub: 'changes the context' }, r: { sub: 'adds documents to context' }, f: { sub: 'changes the weights' } }, m: ['low → high', 'low → high', 'RAG only', 'all three'] },
    { tag: 'CASE', n: 'Knowledge gap', h: 'Problem: it doesn’t know our catalogue',
      p: ['The model was trained before your products existed, and prices change weekly. That is missing, changing **knowledge**. RAG fits: index the catalogue, retrieve the right entries per question, and updates show up as soon as you re-index.', 'Trying to fine-tune facts in is unreliable (the model may still guess), cannot cite a source, and goes stale with the next price change.'],
      c: ['tip', 'If the information changes, or the answer must be cited, retrieve it.'],
      add: ['q'], o: { r: { s: 'good' } }, f: [['q', 'r', 'good', 'best fit']], m: ['medium', 'low', '+yes', 'low'] },
    { tag: 'CASE', n: 'Behaviour gap', h: 'Problem: format and tone are inconsistent',
      p: ['Now the model knows enough, but its outputs vary: different structure, different tone. That is a **behaviour** problem. Start with a clearer prompt and a few examples (few-shot). If you have thousands of examples of the exact behaviour and prompting stops improving, fine-tuning can lock it in.', 'Fine-tuning can also let a smaller, cheaper model do a job that used to need a large one.'],
      c: ['tip', 'Fine-tuning shines when the task is narrow, high-volume and stable.'],
      o: { q: { t: '"Outputs vary in format and tone across 50k daily tickets"' }, r: { s: '' }, f: { s: 'good' }, p: { s: 'acc' } }, f: [['q', 'p', 'acc2', 'try first'], ['q', 'f', 'good', 'if it plateaus']], m: ['high', 'medium', 'no', '+high'] },
    { tag: 'CONCEPT', n: 'Diagnose', h: 'Diagnose before you pick a tool',
      p: ['One test separates the two problems. Paste the facts the answer needs straight into the prompt of your best model. If it now answers well, the problem was **knowledge**: build retrieval. If it still gets the format or judgement wrong, the problem is **behaviour**.', 'Teams that skip this step often fine-tune for months to fix something a retrieval index would have fixed in a week.'],
      c: ['key', 'Diagnose first: missing knowledge, or wrong behaviour?'],
      add: ['v'], o: { q: { t: '"Which tool?" Ask: is it missing knowledge, or wrong behaviour?' }, p: { s: '' }, f: { s: '' }, v: { t: 'Best model + the facts pasted in → good answer? Knowledge problem: RAG. Still wrong? Behaviour problem.' } }, f: [], m: ['?', '?', '?', '?'] },
    { tag: 'SOLUTION', n: 'Ladder', h: 'Climb the ladder one rung at a time',
      p: ['Each rung costs more effort than the one below it. Try a clear prompt, then add examples, then add retrieval if knowledge is missing, then fine-tune if behaviour still falls short. Training a model from scratch is almost never the right answer for an application team.', 'Measure on the same evaluation set at every rung, and stop at the first rung that clears your quality bar.'],
      c: ['tip', 'An eval set is what lets you say "this rung is good enough" with evidence.'],
      add: ['lad'], o: { v: { t: 'Climb one rung at a time. Stop at the first rung that clears your eval bar.' } }, m: ['hours → months', '$ → $$$$', '—', '—'] },
    { tag: 'CASE', n: 'Real numbers', h: 'Case: invoice extraction',
      p: ['A team extracts 12 fields from 40,000 invoices a day. Field accuracy on a 500-invoice test set: a plain prompt 78%, with five examples 88%, with a large model and careful instructions 93%. A small model fine-tuned on 3,000 checked invoices reaches 97% at about one sixth of the large model’s cost per request.', 'Here fine-tuning paid off because the task is narrow, the volume is high and the format rarely changes.'],
      c: ['key', 'High volume turns a small per-request saving into a large monthly one.'],
      o: { q: { t: '"Extract 12 fields from 40k invoices/day"' }, p: { s: 'acc' }, f: { s: 'good' }, v: { t: 'Prompt 78% → few-shot 88% → large model 93% → fine-tuned small model 97%' } }, f: [['q', 'p', 'acc2', '78% → 93%'], ['q', 'f', 'good', '97%']], d: ['~ Accuracy 78% → 97%', '~ Cost per 1k $6.00 → $1.00'], m: ['high', '+$1.00 / 1k', 'no', '+97%'],
      notes: ['The figures are an illustrative example, not a benchmark. Your numbers depend on the task and models.'] },
    { tag: 'TRADE-OFF', n: 'Costs', h: 'Fine-tuning has running costs',
      p: ['You need clean labelled data, training runs, an evaluation set, hosting (for open models) and retraining whenever the base model is replaced or the requirements change. A fine-tuned model can also get **worse** at things outside its task.', 'None of these costs appear in a prompt change, which is why prompting comes first.'],
      c: ['warn', 'Count the upkeep, not just the first training run.'],
      o: { p: { s: '' }, f: { s: 'bad', badge: 'upkeep' }, v: { t: 'Data labelling · training runs · evals · hosting · retraining when the base model changes' } }, f: [], m: ['!high', '!$$ upfront', 'no', 'high'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to fine-tune',
      p: ['Don’t fine-tune to teach facts (use RAG), when you have only a few dozen examples (the model overfits to them), when the spec changes every few weeks (you would retrain constantly), or when a better prompt has not been tried yet.', 'Also check that the model you use can be fine-tuned at all: many of the strongest hosted models cannot.'],
      c: ['warn', 'Fine-tuning the wrong problem is slow, expensive and hard to undo.'],
      o: { q: { s: 'bad', t: '"Teach it our price list" · "we have 40 examples" · "spec changes weekly"' }, v: { t: 'Facts go stale, tiny datasets overfit, moving targets need constant retraining.' } }, f: [['q', 'f', 'bad', 'wrong tool']], m: ['!wasted', '!$$', 'no', 'no'] },
    { tag: 'SOLUTION', n: 'Combine', h: 'In production they combine',
      p: ['Mature systems often use all three: a fine-tuned small model for the narrow task, RAG for current knowledge, and a prompt for the rules of this request.', 'Example: a support model fine-tuned on 10,000 good replies writes in house style, answers from retrieved policy pages, and follows a prompt that names the customer’s plan.'],
      c: ['key', 'Escalation path: prompt → few-shot → RAG → fine-tune → train from scratch (almost never).'],
      o: { q: { s: '', t: '"Answer support tickets in house style from current policy"' }, p: { s: 'good' }, r: { s: 'good' }, f: { s: 'good', badge: '' }, v: { t: 'Fine-tuned model for style + RAG for facts + prompt for this request’s rules' } }, f: [['r', 'f', 'good', 'policies'], ['p', 'f', 'good', 'rules']], m: ['high', 'medium', '+yes', '+high'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: choosing the approach',
      table: [['Need', 'Prompt', 'RAG', 'Fine-tune'], ['New or changing facts', '✗', '✓', '✗'], ['Citations', '✗', '✓', '✗'], ['Format and style', '✓', '—', '✓✓'], ['Cheaper at high volume', '—', '—', '✓ (smaller model)'], ['Effort to change', 'Minutes', 'Days', 'Weeks']],
      c: ['tip', 'Diagnose first, climb one rung at a time, and measure every rung on the same evals.'] },
  ],
  code: { title: 'FINE-TUNING DATA (chat JSONL, one example per line)', src: `{"messages": [
  {"role": "system", "content": "Extract invoice fields as JSON."},
  {"role": "user", "content": "INVOICE #4471 ... Total due: EUR 1,240.00 ..."},
  {"role": "assistant", "content": "{\\"invoice_id\\": \\"4471\\", \\"currency\\": \\"EUR\\", \\"total\\": 1240.00}"}
]}
{"messages": [
  {"role": "system", "content": "Extract invoice fields as JSON."},
  {"role": "user", "content": "Rechnung Nr. 88-210 ... Gesamtbetrag 99,50 EUR ..."},
  {"role": "assistant", "content": "{\\"invoice_id\\": \\"88-210\\", \\"currency\\": \\"EUR\\", \\"total\\": 99.50}"}
]}
# Same system prompt as in production; outputs exactly as you want them.
# Hold back 10-20% as a test set the model never trains on.` },
  quiz: [
    ['Product prices change weekly and answers must cite the price list. Best approach?', ['Fine-tune every week', 'RAG over the price list', 'A longer system prompt with every price'], 1, 'Changing facts that need citing belong in retrieval.'],
    ['When is fine-tuning most worth it?', ['Small, changing knowledge', 'Narrow, high-volume, stable behaviour with thousands of examples', 'Adding citations'], 1, 'That is where the upkeep pays for itself.'],
    ['You paste the needed facts into the prompt and the model now answers well. What does that tell you?', ['It was a knowledge problem: build retrieval', 'It was a behaviour problem: fine-tune', 'You need a bigger model'], 0, 'The model behaves fine once it has the facts, so supply the facts.'],
  ],
},

'lora': {
  min: 12,
  learn: ['Explain why full fine-tuning needs so much memory', 'Describe how LoRA adapters and their rank work', 'Use QLoRA to train on one GPU', 'Prepare data and spot common training failures', 'Serve many adapters, and know when not to train one'],
  met: ['Trainable params', 'GPU memory', 'Training cost', 'Adapter size'],
  nodes: {
    w: { x: 230, y: 200, l: 'Base weights W', i: 'lock', sub: '8B params (frozen)', w: 220, h: 90 },
    a: { x: 560, y: 110, l: 'A (r × d)', i: 'grid', sub: 'trainable', w: 170 },
    b: { x: 560, y: 290, l: 'B (d × r)', i: 'grid', sub: 'trainable', w: 170 },
    out: { k: 'text', x: 850, y: 200, w: 240, l: 'OUTPUT', t: 'h = W·x + B·A·x' },
    tgt: { k: 'chips', x: 850, y: 360, w: 240, l: 'TARGET MODULES', c: ['q_proj', 'k_proj', 'v_proj', 'o_proj', 'mlp'] },
    data: { k: 'doc', x: 150, y: 430, l: 'Training data', i: 'doc', sub: 'chat JSONL', w: 200, h: 70 },
    ev: { k: 'text', x: 540, y: 450, w: 360, l: 'EVAL', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Full fine-tune', h: 'Full fine-tuning updates every weight',
      p: ['An 8-billion-parameter model has 8 billion numbers (weights). Full fine-tuning adjusts all of them, so you need several large GPUs, lots of memory, and a full 16 GB copy of the model for every task you train.', 'For most teams that is out of reach, and wasteful for a narrow task.'],
      c: ['key', 'PEFT (parameter-efficient fine-tuning) trains a tiny fraction of the parameters instead.'],
      show: ['w'], o: { w: { sub: '8B params (all trainable)', s: 'hot' } }, m: ['!8B', '!~130 GB', '!$$$', '!16 GB'] },
    { tag: 'CONCEPT', n: 'Memory math', h: 'Where the memory goes',
      p: ['Training stores more than the weights. In 16-bit, 8B weights take 16 GB. Their gradients take another 16 GB. The Adam optimiser keeps two 32-bit numbers per weight (64 GB), and mixed-precision training keeps a 32-bit master copy (32 GB).', 'That is about 130 GB before counting activations, which grow with batch size and sequence length.'],
      c: ['tip', 'Rule of thumb: full fine-tuning with Adam needs roughly 16 bytes per parameter.'],
      o: { w: { badge: '~130 GB' } }, d: ['~ weights 16 GB + gradients 16 GB', '~ Adam states 64 GB + master copy 32 GB'], m: ['!8B', '!~130 GB', '!$$$', '!16 GB'] },
    { tag: 'SOLUTION', n: 'LoRA', h: 'LoRA: learn a small low-rank update',
      p: ['**LoRA** (low-rank adaptation) freezes W and adds two small matrices, A and B, beside it. Their product B·A is an update with low **rank** r (typically 8 to 64). The layer’s output becomes W·x + B·A·x.', 'Only A and B are trained, often well under 1% of the parameters, so gradients and optimiser state shrink by the same factor.'],
      c: ['key', 'The change a task needs turns out to be low-rank, so a small adapter captures most of the benefit.'],
      add: ['a', 'b', 'out'], o: { w: { s: '', sub: '8B params (frozen)', badge: '' } }, f: [['w', 'out', 'dim', 'W·x'], ['a', 'b', 'good'], ['b', 'out', 'good', 'B·A·x']], d: ['~ Trainable 8B → ~40M'], m: ['+~40M', '~24 GB', '$$', '+~80 MB'] },
    { tag: 'CONCEPT', n: 'Rank', h: 'What the rank r buys you',
      p: ['A 4096 × 4096 weight matrix has 16.8M numbers. With r = 16, A is 16 × 4096 and B is 4096 × 16: 131k numbers together, 0.8% of the original. Higher r means more capacity and more memory; r = 8–16 covers most single tasks.', 'B starts at zero, so at step 0 the model behaves exactly like the base. A scale factor α / r controls how strongly the update counts.'],
      c: ['tip', 'Start with r = 16, α = 32. Raise r only if evals show the adapter is underfitting.'],
      o: { a: { sub: 'r × d = 16 × 4096' }, b: { sub: 'd × r = 4096 × 16 (starts at 0)' }, out: { t: 'h = W·x + (α / r)·B·A·x' } }, d: ['~ 16.8M → 131k numbers per matrix (0.8%)'] },
    { tag: 'CONCEPT', n: 'Where', h: 'Which layers get adapters',
      p: ['You choose the **target modules**: the weight matrices that get an A and B pair. The original LoRA paper used the attention projections (q, k, v, o). Adding the MLP layers as well usually helps on harder tasks, at a few times the adapter size.', 'Every targeted layer in every transformer block gets its own small pair.'],
      c: ['tip', 'Targeting all linear layers is a common default in current tooling.'],
      add: ['tgt'], f: [['w', 'out', 'dim', 'W·x'], ['a', 'b', 'good'], ['b', 'out', 'good', 'B·A·x'], ['tgt', 'a', 'acc2', 'per layer']] },
    { tag: 'SOLUTION', n: 'QLoRA', h: 'QLoRA: store the frozen base in 4-bit',
      p: ['**QLoRA** loads the frozen base model in 4-bit precision (a format called NF4) and trains the LoRA adapters in 16-bit. The 8B base shrinks from 16 GB to about 5 GB, so the whole run fits on a single 16–24 GB GPU.', 'For most tasks the quality stays close to 16-bit LoRA.'],
      c: ['tip', 'Tools: Hugging Face PEFT + TRL, Unsloth, Axolotl. Hosted fine-tuning services hide all of this.'],
      o: { w: { sub: '8B params (4-bit NF4, frozen)', badge: '~5 GB' } }, m: ['~40M', '+~16 GB', '+$', '~80 MB'] },
    { tag: 'SOLUTION', n: 'Data', h: 'Data matters more than settings',
      p: ['A few hundred to a few thousand high-quality examples in the exact input and output format you will use in production, with the same chat template and system prompt. Make them consistent, varied, and include edge cases. Hold back a test set the model never sees.', 'Bad examples teach bad behaviour very efficiently.'],
      c: ['warn', 'Deduplicate, review a sample by hand, and check you have the right to train on the data.'],
      add: ['data'], o: { data: { badge: '2,000 ex.' } }, f: [['data', 'a', 'good', 'gradients'], ['data', 'b', 'good'], ['a', 'b', 'good'], ['b', 'out', 'good', 'B·A·x']] },
    { tag: 'CASE', n: 'Real numbers', h: 'Case: a support-reply adapter',
      p: ['A team has 2,000 reviewed support replies. Baseline: the 8B base model with their best prompt scores 81% on a 300-case rubric. QLoRA, r = 16, 3 epochs, runs in 52 minutes on one 24 GB GPU and scores 95%. The adapter file is 80 MB.', 'Compute cost: about an hour of one GPU. The real cost was the weeks spent cleaning those 2,000 replies.'],
      c: ['key', 'Always compare against "good prompt on the base model". If you can’t beat it, don’t ship the adapter.'],
      add: ['ev'], o: { ev: { s: 'good', t: 'Base + best prompt: 81%\nQLoRA r=16, 3 epochs, 52 min: 95%' } }, d: ['~ Rubric score 81% → 95%'], m: ['~40M', '~16 GB', '+~1 GPU-hour', '+80 MB'],
      notes: ['Illustrative figures. Training time depends on GPU, sequence length and dataset size.'] },
    { tag: 'PROBLEM', n: 'Failures', h: 'How fine-tunes go wrong',
      p: ['**Overfitting**: training loss keeps falling while test scores drop; too many epochs or too few examples. **Forgetting**: the model gets worse at things outside the task. **Template mismatch**: training used a different chat format from production, so the adapter’s behaviour never shows up.', 'A learning rate that is too high can also wreck the model in a few hundred steps.'],
      c: ['warn', 'Evaluate after every epoch, and include a few general tasks to catch forgetting.'],
      o: { ev: { s: 'bad', t: 'Epoch 5: train loss ↓, test 95% → 88%\nGeneral Q&A 90% → 74%' }, data: { s: 'bad' } }, m: ['~40M', '~16 GB', '!retrain', '80 MB'] },
    { tag: 'SOLUTION', n: 'Serve', h: 'Serve many adapters on one base',
      p: ['Adapters are small files, so one GPU can hold one base model plus many adapters and pick one per request. Servers such as vLLM and LoRAX support this. Or merge B·A into W once and serve a normal model with no extra latency.', 'One base model can serve many customers or tasks this way.'],
      c: ['tip', 'Keep adapters versioned with the data and eval score they were trained with.'],
      o: { data: { s: '' }, a: { s: 'good' }, b: { s: 'good' }, ev: { s: '', t: 'One base + many adapters, chosen per request\n(or merge B·A into W)' }, out: { t: 'adapter = 80 MB file' } }, m: ['~40M', '~16 GB', '$', '+80 MB each'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to train an adapter',
      p: ['Skip LoRA when a prompt already clears your quality bar, when you have fewer than about a hundred good examples, when the gap is missing knowledge (use RAG), or when your chosen model is a closed API that does not offer fine-tuning.', 'Every adapter is something you must retrain when the base model is upgraded.'],
      c: ['warn', 'Training is the easy part. Data, evals and retraining are the ongoing cost.'],
      o: { a: { s: '', dim: true }, b: { s: '', dim: true }, ev: { s: 'bad', t: 'Skip it: prompt clears the bar · < ~100 examples · missing facts · no tuning API' } }, f: [['w', 'out', 'dim', 'W·x']], m: ['0', '—', '$0', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LoRA and PEFT',
      table: [['', 'Full FT', 'LoRA', 'QLoRA'], ['Trainable', '100%', '< 1%', '< 1%'], ['GPU memory (8B)', '~130 GB', '~24 GB', '~16 GB'], ['Output', 'Full model copy', 'Small adapter', 'Small adapter'], ['Quality', 'Best', 'Near full', 'Near LoRA']],
      c: ['tip', 'LoRA made fine-tuning affordable. The hard parts now are the data and the evals.'] },
  ],
  code: { title: 'QLoRA WITH PEFT', src: `import torch
from transformers import AutoModelForCausalLM, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training

bnb = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
)
model = AutoModelForCausalLM.from_pretrained("your-org/base-8b-instruct",
                                             quantization_config=bnb)
model = prepare_model_for_kbit_training(model)

cfg = LoraConfig(r=16, lora_alpha=32, lora_dropout=0.05,
                 target_modules=["q_proj", "k_proj", "v_proj", "o_proj"],
                 task_type="CAUSAL_LM")
model = get_peft_model(model, cfg)
model.print_trainable_parameters()   # e.g. trainable: ~0.2% of all params
# Train with TRL's SFTTrainer on your chat JSONL, then save only the adapter:
# model.save_pretrained("adapters/support-v3")` },
  quiz: [
    ['What does LoRA train?', ['All weights', 'Small low-rank matrices added beside frozen weights', 'Only the tokenizer'], 1, 'W stays frozen; A and B are trained.'],
    ['QLoRA mainly reduces…', ['The data needed', 'GPU memory, by storing the frozen base in 4-bit', 'Inference latency'], 1, 'The base drops from ~16 GB to ~5 GB for an 8B model.'],
    ['Training loss keeps falling but test scores drop after epoch 3. What is happening?', ['Underfitting: raise the rank', 'Overfitting: stop earlier or add data', 'The adapter is too small to load'], 1, 'The model is memorising training examples.'],
  ],
},

'distillation': {
  min: 11,
  learn: ['Explain teacher–student distillation', 'Collect real inputs and have a large model label them', 'Filter labels and train a small student', 'Measure the gap by segment, not just on average', 'Cascade hard cases to the teacher, and know when not to distil'],
  met: ['Model size', 'Cost / 1k q', 'Latency', 'Quality vs teacher'],
  nodes: {
    t: { x: 150, y: 140, l: 'Teacher', i: 'brain', sub: 'large model', w: 160 },
    data: { k: 'db', x: 390, y: 140, l: 'Labelled set', i: 'db', sub: 'teacher outputs', w: 180, h: 76 },
    filt: { x: 620, y: 140, l: 'Filter', i: 'filter', sub: 'checks + judge', w: 160 },
    s: { x: 850, y: 140, l: 'Student', i: 'llm', sub: 'small model', w: 160 },
    inp: { k: 'doc', x: 150, y: 330, l: 'Real inputs', i: 'doc', sub: 'from traffic', w: 160, h: 70 },
    ev: { k: 'text', x: 480, y: 340, w: 380, l: 'EVAL', t: '—' },
    casc: { x: 850, y: 330, l: 'Confidence router', i: 'route', sub: 'student or teacher?', w: 170 },
  },
  steps: [
    { tag: 'SETUP', n: 'Big & slow', h: 'The big model is great, and expensive',
      p: ['A large model routes support tickets into 40 categories at 96% accuracy. At 500,000 tickets a day it costs about $4 per thousand requests and takes 1.1 seconds each.', 'The task is narrow and repetitive. Does it really need the largest model?'],
      c: ['key', '**Distillation**: train a small "student" model to imitate a large "teacher" on your task.'],
      show: ['t'], m: ['large', '!$4.00', '!1.1 s', '96%'] },
    { tag: 'CONCEPT', n: 'The idea', h: 'Teacher and student',
      p: ['The teacher already does the task well. Instead of collecting human labels, let the teacher produce the answers, then train a much smaller model on them. The student does not need the teacher’s general knowledge, only its behaviour on this task.', 'Classic distillation trains on the teacher’s full probability distribution. With API models you usually only get text, so you train on the outputs (sometimes with the teacher’s short reasoning).'],
      c: ['tip', 'Small + specialised can match large + general on a narrow task.'],
      show: ['t', 's'], o: { s: { dim: true } }, f: [['t', 's', 'dim', 'imitate']], m: ['large → small', '$4.00', '1.1 s', '96%'] },
    { tag: 'SOLUTION', n: 'Inputs', h: 'Start from real inputs',
      p: ['Sample inputs from your real traffic: 25,000 tickets across every category, including rare ones and messy ones. Remove personal data you are not allowed to reuse.', 'Real inputs beat generated ones because they cover what the student will actually face.'],
      c: ['tip', 'Oversample rare categories so the student sees enough of them.'],
      add: ['inp'], f: [['inp', 't', 'acc2', '25k real tickets'], ['t', 's', 'dim', 'imitate']] },
    { tag: 'SOLUTION', n: 'Label', h: 'The teacher labels the data',
      p: ['Run the teacher over every input with your best prompt. Store its answer (and optionally a one-line reason) next to the input. This is now your training set.', 'Use a batch API: labelling is not urgent, and batch pricing is usually much cheaper.'],
      c: ['tip', 'Labelling 25k inputs once costs about what the teacher costs in a few hours of production traffic.'],
      add: ['data'], f: [['inp', 't', 'acc2', '25k real tickets'], ['t', 'data', 'good', 'label + reason']] },
    { tag: 'SOLUTION', n: 'Filter', h: 'Keep only the good labels',
      p: ['The teacher is wrong sometimes, and the student will copy its mistakes. Filter: drop answers that fail format checks, disagree across two teacher runs, or get a low score from a judge. Have people review a random sample.', 'Here 82% of labels survive: 20,500 clean examples.'],
      c: ['warn', 'A smaller clean set beats a larger noisy one.'],
      add: ['filt'], o: { filt: { badge: '82% kept' } }, f: [['t', 'data', 'good', 'label + reason'], ['data', 'filt', 'good']], d: ['~ 25k → 20.5k examples'] },
    { tag: 'SOLUTION', n: 'Train', h: 'Fine-tune the student',
      p: ['Fine-tune a small model (a few billion parameters, or a provider’s small fine-tunable model) on the filtered set, usually with LoRA. Hold back 10% as a test set.', 'The student specialises in this one task and nothing else.'],
      c: ['key', 'The student only has to learn one task, so it can be 20–50× smaller.'],
      o: { s: { dim: false, s: 'good' } }, f: [['data', 'filt', 'good'], ['filt', 's', 'good', 'LoRA fine-tune']], m: ['small', '$0.20', '0.18 s', '?'] },
    { tag: 'CASE', n: 'Real numbers', h: 'Case: the ticket router',
      p: ['On 2,000 held-out tickets the student scores 94.5% against the teacher’s 96%. It costs about $0.20 per thousand requests on one GPU and answers in 0.18 seconds.', 'At 500k tickets a day that is roughly $2,000 a day for the teacher against $100 a day for the student.'],
      c: ['key', 'A 1.5-point drop for a 20× cost cut and 6× speed-up is usually a good trade for routing.'],
      add: ['ev'], o: { ev: { s: 'good', t: 'Student 94.5% vs teacher 96%\n20× cheaper · 6× faster' } }, d: ['~ Cost $4.00 → $0.20', '~ Latency 1.1 s → 0.18 s'], m: ['small', '+$0.20', '+0.18 s', '94.5%'],
      notes: ['Illustrative figures for the arithmetic; real gaps vary by task.'] },
    { tag: 'PROBLEM', n: 'Gaps', h: 'Averages hide where the student fails',
      p: ['Split the test set by category. On the 30 most common categories the student matches the teacher. On the 10 rarest it scores 71% against 90%. And when the company launches a new product, tickets about it arrive in words the student has never seen.', 'Also read the teacher provider’s terms: some forbid using outputs to train other models.'],
      c: ['warn', 'Evaluate rare and new cases separately, and plan to re-distil as inputs drift.'],
      o: { s: { s: 'bad' }, ev: { s: 'bad', t: 'Rare categories: student 71% vs teacher 90%\nNew product launch → accuracy drifts' } }, m: ['small', '$0.20', '0.18 s', '!71% on rare'] },
    { tag: 'SOLUTION', n: 'Cascade', h: 'Cascade: hard cases go to the teacher',
      p: ['Let the student answer first. When its confidence is low (or it picks a rare category), a router sends the ticket to the teacher. Here 8% of tickets escalate.', 'Blended cost: 0.92 × $0.20 + 0.08 × $4.00 ≈ $0.50 per thousand, with accuracy back up to 95.6%.'],
      c: ['tip', 'Log every escalated case: they are next round’s training data.'],
      add: ['casc'], o: { s: { s: 'good' }, ev: { s: 'good', t: 'Blended: 95.6% at $0.50 / 1k\n92% student · 8% teacher' } }, f: [['s', 'casc', 'good'], ['casc', 't', 'acc2', 'low confidence 8%']], m: ['small + large', '+$0.50', '0.3 s avg', '+95.6%'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to distil',
      p: ['Skip distillation at low volume (a few thousand requests a day rarely pays for the work), when the task changes every month, when the task is open-ended reasoning or writing rather than a narrow mapping, or when the teacher’s terms forbid it.', 'A cheaper hosted model with a good prompt may get you most of the saving with none of the upkeep.'],
      c: ['warn', 'Distil stable, narrow, high-volume tasks. Leave the rest to a bigger model.'],
      o: { casc: { dim: true }, s: { s: '', dim: true }, ev: { s: 'bad', t: 'Skip it: low volume · task changes monthly\nopen-ended work · terms forbid it' } }, f: [['inp', 't', 'acc2']], m: ['large', '$4.00', '1.1 s', '96%'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: distillation',
      table: [['Step', 'What'], ['Inputs', 'Real traffic, rare cases oversampled'], ['Teacher', 'Large model labels them'], ['Filter', 'Checks, agreement, judge, human sample'], ['Student', 'Small model fine-tuned'], ['Evaluate', 'Gap vs teacher, per segment'], ['Deploy', 'Student + teacher fallback']],
      c: ['tip', 'Best for high-volume narrow tasks: classification, extraction, routing.'] },
  ],
  code: { title: 'LABEL, FILTER, SPLIT', src: `import json, random

def label(ticket):
    # call_teacher: your large-model client with your best prompt
    a = call_teacher(ticket["text"])
    b = call_teacher(ticket["text"])          # second run to check agreement
    return a if a["category"] == b["category"] else None

rows = []
for t in load_real_tickets(n=25_000):
    out = label(t)
    if out and out["category"] in CATEGORIES:  # format + agreement filter
        rows.append({"messages": [
            {"role": "user", "content": t["text"]},
            {"role": "assistant", "content": out["category"]}]})

random.shuffle(rows)
cut = int(len(rows) * 0.9)
with open("train.jsonl", "w") as f:
    f.writelines(json.dumps(r) + "\\n" for r in rows[:cut])
with open("test.jsonl", "w") as f:
    f.writelines(json.dumps(r) + "\\n" for r in rows[cut:])` },
  quiz: [
    ['In distillation, who produces the training labels?', ['Humans only', 'The teacher model', 'The student'], 1, 'The large model labels the inputs.'],
    ['Which task is the best fit?', ['Open-ended research reports', 'High-volume ticket classification', 'A one-off analysis'], 1, 'Narrow, repetitive and high volume.'],
    ['The student matches the teacher on average but not on rare categories. Best fix?', ['Ship it; the average is fine', 'Route low-confidence and rare cases to the teacher', 'Use a smaller student'], 1, 'A cascade keeps most of the saving and fixes the weak segment.'],
  ],
},

'choosing-models': {
  min: 11,
  learn: ['Set a quality, latency and data bar before comparing models', 'Build a task-specific benchmark you can re-run', 'Compare quality, latency and cost together', 'Weigh open-weight self-hosting against closed APIs', 'Know when a full model search is not worth it'],
  met: ['Candidates', 'Quality', 'p95 latency', 'Cost / 1k q'],
  nodes: {
    c: { k: 'chips', x: 230, y: 110, w: 400, l: 'CANDIDATES', c: ['Large closed', 'Medium closed', 'Small closed', 'Open 70B (self-host)', 'Open 8B (self-host)'] },
    b: { x: 230, y: 320, l: 'Your eval suite', i: 'check', sub: '300 cases', w: 210 },
    bar: { k: 'text', x: 230, y: 460, w: 400, l: 'QUALITY BAR', t: '≥ 90% on our evals · p95 < 2 s · EU data' },
    t: { k: 'text', x: 720, y: 160, w: 420, l: 'RESULTS', t: '—' },
    pick: { k: 'text', x: 720, y: 330, w: 420, l: 'DECISION', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Too many models', h: 'New models every month',
      p: ['Public leaderboards rank general ability on shared tests. Your app needs one specific task done well, fast enough, at a cost you can afford, under your data rules.', 'The best model is the one that wins on *your* criteria, and that changes as new models ship.'],
      c: ['key', 'Choose on task quality, latency, cost, context length, tool use, data rules and how much control you need.'],
      show: ['c'], m: ['5', '?', '?', '?'] },
    { tag: 'SOLUTION', n: 'Set the bar', h: 'Write the bar down first',
      p: ['Before testing anything, write the minimum you need: here, at least 90% on your evals, 95th-percentile latency (p95) under 2 seconds, and data processed in the EU.', 'Without a bar, every comparison turns into an argument about taste.'],
      c: ['tip', 'p95 means 95% of requests are faster than this. It is what slow users actually feel.'],
      add: ['bar'], m: ['5', '≥ 90%', '< 2 s', '?'] },
    { tag: 'SOLUTION', n: 'Eval suite', h: 'Build one eval suite for every model',
      p: ['Collect 300 real cases with expected answers or rubrics, covering easy, hard and rare inputs. Run every candidate on the same cases with the same scoring.', 'Give each model a fair prompt: some models need different formatting or instructions, so tune the prompt briefly per model.'],
      c: ['tip', 'Automate it so a new model can be tested in an afternoon.'],
      add: ['b'], f: [['c', 'b', 'good', 'same 300 cases']] },
    { tag: 'SOLUTION', n: 'Benchmark', h: 'Record quality, latency and cost together',
      p: ['For each model record the eval score, p50 and p95 latency, and cost per 1,000 requests computed from the real input and output token counts.', 'Looking at one number alone hides the trade-off.'],
      c: ['key', 'Quality, latency and cost only mean something side by side.'],
      add: ['t'], o: { t: { t: 'Large      94% · 3.1 s · $9.00\nMedium     92% · 1.4 s · $2.40\nSmall      85% · 0.6 s · $0.50\nOpen 70B   89% · 1.8 s · infra\nOpen 8B    78% · 0.5 s · infra' } }, f: [['c', 'b', 'good', 'same 300 cases'], ['b', 't', 'good']], m: ['5', '78–94%', '0.5–3.1 s', '$0.50–9.00'] },
    { tag: 'CONCEPT', n: 'Measure well', h: 'Measure it properly',
      p: ['Run each case three times: LLM outputs vary, and a 1-point difference can be noise. Measure latency from your own region at realistic load, not from a quiet test. Check any LLM judge against human labels before trusting it.', 'Report a range, not a single number, when the gap is small.'],
      c: ['warn', 'Two models 1 point apart on 300 cases are probably tied.'],
      o: { b: { sub: '300 cases × 3 runs' }, t: { t: 'Large      94% ±1 · 3.1 s · $9.00\nMedium     92% ±1 · 1.4 s · $2.40\nSmall      85% ±2 · 0.6 s · $0.50\nOpen 70B   89% ±1 · 1.8 s · infra\nOpen 8B    78% ±2 · 0.5 s · infra' } } },
    { tag: 'CASE', n: 'Apply the bar', h: 'Case: apply the bar',
      p: ['Large has the best score but its p95 of 3.1 s fails the latency bar. Small, Open 70B and Open 8B fail the quality bar. Only Medium clears all three: 92%, 1.4 s, EU processing available.', 'It also costs a quarter of Large.'],
      c: ['key', 'Set the bar, then choose the cheapest, fastest model that clears it.'],
      add: ['pick'], o: { pick: { s: 'good', t: 'Clears the bar: Medium only\nLarge fails p95 · Small, 70B, 8B fail quality' } }, m: ['1 of 5', '+92%', '+1.4 s', '+$2.40'] },
    { tag: 'SOLUTION', n: 'Route', h: 'Route the hardest few to a bigger model',
      p: ['Some questions are too hard for Medium. Route the hardest 4% to Large. Because p95 ignores the slowest 5% of requests, the latency bar still holds.', 'Blended cost: 0.96 × $2.40 + 0.04 × $9.00 ≈ $2.66 per thousand, and quality rises to about 93%.'],
      c: ['tip', 'Keep the routed share under 5% if your bar is p95, or the slow model starts to set it.'],
      o: { pick: { s: 'good', t: 'Medium for 96% · hardest 4% → Large\n≈ 93% · p95 1.5 s · $2.66 / 1k' } }, f: [['b', 't', 'good'], ['t', 'pick', 'good', 'route 4%']], m: ['2', '+93%', '+1.5 s', '$2.66'] },
    { tag: 'TRADE-OFF', n: 'Open vs closed', h: 'Open-weight self-hosting vs a closed API',
      p: ['Closed APIs: top quality, no servers to run, pay per use, data goes to the provider. Open-weight models: full control, data stays with you, you can fine-tune, but you pay for GPUs whether busy or idle.', 'A 70B model on two rented H100 GPUs costs roughly $5,000 a month. At $2.40 per thousand requests, that equals about 2.1 million requests a month, and only if the open model clears your bar, which here it does not.'],
      c: ['warn', 'Self-hosting costs include idle GPUs, engineers and upgrades, not just tokens.'],
      o: { pick: { s: '', t: 'Self-host 70B ≈ $5,000 / month (2 GPUs)\n= Medium at ~2.1M requests / month' } }, f: [['b', 't', 'good']], d: ['~ Break-even ≈ 70k requests / day'],
      notes: ['GPU rental prices vary widely by provider and commitment; redo the arithmetic with your quotes.'] },
    { tag: 'CONCEPT', n: 'Beyond score', h: 'Check what the score doesn’t show',
      p: ['Before committing, check the practical limits: context length for your longest inputs, reliable tool calls and structured output if you use them, rate limits at your peak traffic, data-retention terms, and the date the model will be retired.', 'A model that scores well but is retired in six months costs you another migration.'],
      c: ['tip', 'Keep your app model-agnostic (one internal interface) so switching is a config change.'],
      o: { bar: { t: '≥ 90% · p95 < 2 s · EU data · 64k context\ntool calls · rate limits · retirement date' } } },
    { tag: 'CONCEPT', n: 'When not to', h: 'When a full model search isn’t worth it',
      p: ['A prototype or an internal tool with a few hundred requests a day does not need a five-model benchmark: pick a strong general model and move on. Don’t re-run the search for every release either; re-run it when a release targets your task, prices change, or your evals start failing.', 'The benchmark is worth building once you have real traffic and a real cost to cut.'],
      c: ['warn', 'Spend evaluation effort in proportion to traffic and risk.'],
      o: { pick: { s: 'bad', t: 'Skip it: prototype · low traffic\nre-run on new releases for your task, not every launch' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: choosing models',
      table: [['Step', 'Action'], ['Set the bar', 'Quality, p95 latency, data rules'], ['Benchmark', 'Same cases, 3 runs, quality + latency + cost'], ['Choose', 'Cheapest, fastest model above the bar'], ['Route', 'Hardest few % to a bigger model'], ['Check limits', 'Context, tools, rate limits, retirement'], ['Repeat', 'When releases or prices change']],
      c: ['tip', 'Your own eval suite, not a leaderboard, decides.'] },
  ],
  code: { title: 'MINIMAL MODEL BENCHMARK', src: `import time, statistics

def benchmark(model, cases, runs=3):
    scores, latencies, cost = [], [], 0.0
    for case in cases:
        for _ in range(runs):
            t0 = time.perf_counter()
            out = call(model, case["prompt"])          # your client wrapper
            latencies.append(time.perf_counter() - t0)
            scores.append(grade(out.text, case))       # 0 or 1, or a rubric score
            cost += out.tokens_in / 1e6 * PRICE[model]["in"] \\
                  + out.tokens_out / 1e6 * PRICE[model]["out"]
    lat = sorted(latencies)
    return {
        "model": model,
        "quality": statistics.mean(scores),
        "p50": lat[len(lat) // 2],
        "p95": lat[int(len(lat) * 0.95)],
        "cost_per_1k": cost / len(latencies) * 1000,
    }

BAR = {"quality": 0.90, "p95": 2.0}
results = [benchmark(m, CASES) for m in CANDIDATES]
ok = [r for r in results if r["quality"] >= BAR["quality"] and r["p95"] < BAR["p95"]]
print(min(ok, key=lambda r: r["cost_per_1k"]))` },
  quiz: [
    ['What is the right way to choose a model?', ['Take the top of a public leaderboard', 'Take the cheapest model that clears your bar on your evals', 'Always take the largest'], 1, 'Your criteria and your evals decide.'],
    ['What is a hidden cost of self-hosting?', ['There is none', 'GPUs that cost money while idle, plus operations and upgrades', 'Per-token fees'], 1, 'Infrastructure and people cost money even at low traffic.'],
    ['Your bar is p95 < 2 s. Why route only the hardest 4% to a slow model?', ['Slow models are banned above 5%', 'p95 ignores the slowest 5%, so the bar still holds', 'Routing more costs nothing'], 1, 'Above 5% the slow model starts to set your p95.'],
  ],
},
};
