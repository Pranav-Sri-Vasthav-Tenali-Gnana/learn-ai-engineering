// Test Yourself · Module 25 · How LLMs Are Built
export default {
'pretraining': [
  ['m', 'What is the single training objective of pretraining?', ['Answer user questions correctly', 'Match human preferences', 'Predict the next token at every position', 'Classify documents by quality'], 2, 'Everything else the model learns is a side effect of getting better at next-token prediction.'],
  ['m', 'What does pretraining produce?', ['A chat assistant', 'A base model that continues documents', 'A reward model', 'A retrieval index'], 1, 'Instruction tuning and preference training turn the base model into an assistant afterwards.'],
  ['m', 'Roughly how many tokens do recent open models report training on?', ['~15 trillion', '~15 billion', '~15 million', '~15 quadrillion'], 0, 'Llama 3 models report about 15 trillion tokens.'],
  ['m', 'What is the usual starting point for web pretraining data?', ['Wikipedia only', 'Model-generated text only', 'Private emails', 'Common Crawl'], 3, 'Common Crawl is then heavily filtered and deduplicated.'],
  ['m', 'Why is code included in the pretraining mix even for chat models?', ['It is cheaper to crawl', 'It replaces tokenization', 'It seems to help structured reasoning, and users ask for code constantly', 'Regulators require it'], 2, 'Code data supports both reasoning and a very common use case.'],
  ['m', 'Which step is NOT part of a typical pretraining data pipeline?', ['Deduplication', 'Human labelling of every document with the correct answer', 'Quality filtering with heuristics and classifiers', 'Removing personal data and unsafe content'], 1, 'There are no labels in pretraining; the text itself is the supervision.'],
  ['m', 'What happens if you train on a raw crawl as-is?', ['The model learns to reproduce boilerplate, spam and duplicates', 'Nothing, more data is always better', 'Training fails to start', 'The tokenizer breaks'], 0, 'Data quality is one of the biggest levers on model quality.'],
  ['m', 'The model gives the true next token 41%. What is the loss at that position?', ['0.41', 'about 4.6', 'about 0.11', 'about 0.89'], 3, 'Cross-entropy loss is −ln(0.41) ≈ 0.89.'],
  ['m', 'What does a lower pretraining loss mean?', ['The model is smaller', 'The model follows instructions better', 'The model is less surprised by real text', 'Training used fewer GPUs'], 2, 'A smoothly falling loss curve is the main health signal of a run.'],
  ['m', 'Why does next-token prediction teach grammar, facts and reasoning?', ['They are labelled in the data', 'Each skill lowers the loss on some slice of text, so it emerges to make text predictable', 'A separate module trains each skill', 'They are added by RLHF'], 1, 'One simple objective at scale produces broad abilities; pretraining is a form of compression.'],
  ['m', 'What is the rule of thumb for training compute?', ['C ≈ N + D', 'C ≈ 2 · N / D', 'C ≈ N² · D', 'C ≈ 6 · N · D FLOPs'], 3, 'About 2 FLOPs per parameter per token forward and 4 backward.'],
  ['m', 'Approximately how many FLOPs to train an 8B model on 15T tokens?', ['7.2×10²³', '1.2×10²³', '7.2×10²⁰', '1.2×10²⁶'], 0, '6 × 8×10⁹ × 15×10¹² = 7.2×10²³.'],
  ['m', 'Why does real GPU time exceed the pure-maths estimate?', ['GPUs run slower at night', 'Real runs keep only part of peak FLOP/s busy (often ~40%) and have overheads', 'FLOPs are counted twice', 'Tokenization takes most of the time'], 1, 'Utilisation, communication, restarts and evaluation all add up.'],
  ['m', 'You ask a base model “What is the capital of France?” What might it do?', ['Always answer Paris', 'Refuse to answer', 'Continue with more quiz questions, since that is a likely document continuation', 'Ask a clarifying question'], 2, 'A base model continues documents; it has no notion of answering a user.'],
  ['m', 'How could you get an answer from a base model?', ['Raise temperature', 'You cannot', 'Use a system prompt', 'Write the start of a document whose natural continuation is the answer, like “Q: … A:”'], 3, 'This is how prompting worked before chat models.'],
  ['m', 'Which facts does a model recall most reliably?', ['Facts that appeared thousands of times in training data', 'Facts after its cutoff date', 'Facts that appeared once', 'Facts in the system prompt of a previous user'], 0, 'Frequency in training data drives reliability; rare facts are fuzzy.'],
  ['m', 'What is benchmark contamination?', ['Benchmarks with typos', 'Test questions leaking into the training crawl and inflating scores', 'Running benchmarks on the wrong GPU', 'Mixing languages in a benchmark'], 1, 'High public scores may partly measure memorisation; evaluate on your own held-out data.'],
  ['m', 'Which is an unintended thing pretraining can teach?', ['Instruction following', 'Tool calling', 'Regurgitating memorised text such as personal data or licensed code', 'Preference alignment'], 2, 'Models learn what is in the data, including memorised text, biases and toxicity.'],
  ['m', 'When can continued pretraining pay off for an application team?', ['For facts that change daily', 'Always, before prompting', 'To fix output formatting', 'When your domain text looks very different from the web, such as a low-resource language'], 3, 'For changing facts use retrieval; for format and behaviour, prompting or fine-tuning.'],
  ['m', 'What is the right order of the customisation ladder?', ['Prompt → RAG → fine-tune → continued pretraining → pretraining', 'Pretraining → fine-tune → RAG → prompt', 'RAG → pretraining → prompt', 'Fine-tune → prompt → RAG'], 0, 'Move a rung only when evidence shows the cheaper option is not enough.'],
  ['o', `import math
for p in (0.41, 0.9, 0.01):
    print(round(-math.log(p), 2))`, [`0.89
0.11
4.61`, `0.41
0.9
0.01`, `0.89
0.1
4.6`, `-0.89
-0.11
-4.61`], 0, 'Cross-entropy at one position is −ln(probability of the true token).'],
  ['o', `N, D = 8e9, 15e12
print(f"{6 * N * D:.1e}")`, ['4.8e+23', '1.2e+23', '7.2e+22', '7.2e+23'], 3, 'C ≈ 6 · N · D.'],
  ['o', `C = 7.2e23
flops_per_gpu = 1e15 * 0.4
print(round(C / flops_per_gpu / 3600))`, ['1800000000', '200000', '500000', '720000'], 2, 'At 40% of 10¹⁵ FLOP/s, 7.2×10²³ FLOPs is ~500,000 GPU-hours of pure maths.'],
  ['o', `gpu_hours, price = 1.3e6, 2.0
print(f"{gpu_hours * price:,.0f}")`, ['1,300,000', '2,600,000', '650,000', '26,000,000'], 1, 'About $2.6M at $2 per GPU-hour, for the small model.'],
  ['o', 'print(f"{6 * 7e9 * 2e12:.1e}")', ['8.4e+22', '1.4e+22', '8.4e+21', '8.4e+25'], 0, '6 × 7×10⁹ × 2×10¹² = 8.4×10²².'],
  ['o', `tokens = 15e12
words = tokens * 0.75
minutes = words / 300
years = minutes / 60 / 24 / 365
print(round(words / 1e12, 2), round(years, -4))`, ['11.25 700000.0', '15.0 70000.0', '11.25 7000.0', '11.25 70000.0'], 3, '15T tokens ≈ 11T words ≈ 70,000 years of nonstop reading.'],
  ['o', `ids = [10, 20, 30, 40]
inputs, targets = ids[:-1], ids[1:]
print(list(zip(inputs, targets)))`, ['[(20, 10), (30, 20), (40, 30)]', '[(10, 10), (20, 20), (30, 30)]', '[(10, 20), (20, 30), (30, 40)]', '[(10, 20), (20, 30), (30, 40), (40, None)]'], 2, 'Position t predicts token t+1: shift the targets left by one.'],
  ['o', `import hashlib
docs = ["Cookie banner text", "Real article", "cookie banner text ", "Real article"]
seen, kept = set(), []
for d in docs:
    h = hashlib.md5(" ".join(d.lower().split()).encode()).hexdigest()
    if h not in seen:
        seen.add(h); kept.append(d)
print(len(kept))`, ['3', '2', '4', '1'], 1, 'Normalising then hashing removes exact and trivially different duplicates.'],
  ['o', `import math
probs = [0.5, 0.25, 0.8]
avg = sum(-math.log(p) for p in probs) / len(probs)
print(round(avg, 3), round(math.exp(avg), 2))`, ['0.768 2.15', '0.768 0.46', '0.5 1.65', '2.15 0.768'], 0, 'Average loss over positions; exp(loss) is perplexity, the “effective number of choices”.'],
  ['o', `freq = {"Paris is the capital of France": 5000, "Obscure 1911 mayor": 1}
reliable = [f for f, n in freq.items() if n >= 100]
print(reliable)`, ['[\'Paris is the capital of France\', \'Obscure 1911 mayor\']', '[\'Obscure 1911 mayor\']', '[]', '[\'Paris is the capital of France\']'], 3, 'Frequently seen facts are recalled reliably; rare ones are where hallucinations come from.'],
  ['o', `small, big = 7.2e23, 3.8e25
print(round(big / small))`, ['50', '53', '5', '530'], 1, 'The 405B model needed about 50× the compute of the 8B model.'],
  ['o', `def quality(doc):
    words = doc.split()
    return len(words) >= 5 and sum(w.isalpha() for w in words) / len(words) > 0.7
docs = ["Buy now !!! $$$ click", "The river flooded the valley in early spring"]
print([quality(d) for d in docs])`, ['[False, False]', '[True, True]', '[False, True]', '[True, False]'], 2, 'Simple heuristics (length, share of real words) are a first quality filter before classifiers.'],
  ['t', 'Explain pretraining in a few sentences, as you would to an interviewer.', `Pretraining trains a transformer on trillions of tokens of mostly public text with one objective: predict the next token at every position, scored by cross-entropy loss.
Grammar, facts, coding and reasoning emerge because each lowers the loss on some slice of text. The result is a base model that continues documents; instruction tuning and preference training later make it an assistant.`],
  ['t', 'Why does such a simple objective produce such broad capabilities?', `Predicting real text well requires capturing whatever makes it predictable: syntax, world knowledge, argument structure, code semantics. No skill is labelled, but each reduces loss on some data, so gradient descent builds it.
At enough scale of data and parameters, this compression of the text-generating process yields general abilities that transfer to new tasks.`],
  ['t', 'Describe what a pretraining data pipeline does and why it matters.', `It starts from crawls (Common Crawl), books, papers, forums and code; extracts text; deduplicates exactly and approximately; filters for quality with heuristics and classifiers; removes personal data and unsafe content; and balances languages and domains.
Data quality is one of the biggest levers on model quality: training on junk teaches the model to reproduce boilerplate and spam, and duplicates encourage memorisation.`],
  ['t', 'Estimate the compute and cost of pretraining an 8B model on 15T tokens.', `C ≈ 6 · N · D = 6 × 8×10⁹ × 15×10¹² ≈ 7.2×10²³ FLOPs. An H100 peaks near 10¹⁵ BF16 FLOP/s; at ~40% utilisation that is ~500,000 GPU-hours of pure maths.
With overheads the reported figure is ~1.3M GPU-hours; at ~$2 per GPU-hour, a few million dollars for a small model. Frontier models need tens of times more.`],
  ['t', 'What is the difference between a base model and a chat model?', `A base model is the direct output of pretraining: it continues documents, so a question may be followed by more questions. It has knowledge but no notion of helping a user.
A chat model adds instruction tuning (SFT on prompt–response pairs) and preference training (RLHF or DPO), which teach it to answer, follow formats, refuse harmful requests and use a conversational structure.`],
  ['t', 'Why do models hallucinate rare facts more than common ones, from a pretraining perspective?', `Knowledge is spread across weights, not stored as records. Facts seen thousands of times are encoded robustly; facts seen once or twice are weakly encoded, and the model has no internal signal telling it which are which.
It still produces a fluent, confident continuation, so rare facts come out wrong but plausible. Retrieval grounds such answers.`],
  ['t', 'What is benchmark contamination and how should it change how you compare models?', `Public benchmark questions and answers can leak into web crawls, so models may have memorised them; their scores then overstate real capability.
Treat public leaderboards as rough signals and evaluate candidates on your own held-out data that cannot have been in the training crawl, ideally recent or private examples from your domain.`],
  ['t', 'A stakeholder asks whether you should train your own model. How do you answer?', `Walk down the ladder: prompting first, then RAG for knowledge, fine-tuning for behaviour and format, continued pretraining for very different domain text (a low-resource language or specialised vocabulary), and pretraining from scratch essentially never, since it costs millions and would likely be worse than open models.
State what evidence would justify each step, such as eval results plateauing on the cheaper option.`],
  ['t', 'What does pretraining teach that you did not intend, and how do labs mitigate it?', `Memorisation of text that can be regurgitated (personal data, licensed code), social biases and stereotypes from the web, toxic language, and outdated facts stated confidently.
Mitigations include deduplication (which reduces memorisation), PII and toxicity filtering, data balancing, and later alignment stages; applications add evaluation, output filters and retrieval for current facts.`],
  ['t', 'Why can’t a model know about events after its training cutoff, and what do you do about it?', `Knowledge comes only from the training data, which stops at a cutoff date; anything later (new prices, library versions, news) is simply absent, and the model may confidently state outdated facts.
Supply current information at inference time via retrieval or tools, include dates in prompts where relevant, and evaluate time-sensitive questions explicitly.`],
  ['c', 'Next-token cross-entropy', 'Write `sequence_loss(prob_rows, targets)` where `prob_rows[t]` is a dict token → probability predicted at position t and `targets[t]` is the true next token. Return the mean of −ln(p(target)). If a target has probability 0 or is missing, use 1e-12 instead. Also write `perplexity(loss)` returning exp(loss).', `def sequence_loss(prob_rows, targets):
    return 0.0

def perplexity(loss):
    return loss`, `import math
rows = [{"mat": 0.41, "rug": 0.3}, {"the": 0.5}]
assert abs(sequence_loss(rows, ["mat", "the"]) - (-math.log(0.41) - math.log(0.5)) / 2) < 1e-12
assert abs(perplexity(math.log(4)) - 4) < 1e-9
assert sequence_loss([{"a": 1.0}], ["a"]) == 0.0
assert sequence_loss([{"a": 1.0}], ["b"]) > 27`, `import math

def sequence_loss(prob_rows, targets):
    total = 0.0
    for row, t in zip(prob_rows, targets):
        p = row.get(t, 0) or 1e-12
        total += -math.log(p)
    return total / len(targets)

def perplexity(loss):
    return math.exp(loss)`],
  ['c', 'Pretraining compute estimator', 'Write `train_flops(params, tokens)` returning 6·N·D, and `gpu_hours(flops, peak=1e15, utilisation=0.4)` returning the GPU-hours needed at that sustained throughput.', `def train_flops(params, tokens):
    return params * tokens

def gpu_hours(flops, peak=1e15, utilisation=0.4):
    return flops / peak`, `assert train_flops(8e9, 15e12) == 7.2e23
assert abs(train_flops(7e9, 2e12) - 8.4e22) < 1e10
assert round(gpu_hours(7.2e23)) == 500000
assert round(gpu_hours(3.6e18, peak=1e15, utilisation=1.0)) == 1`, `def train_flops(params, tokens):
    return 6 * params * tokens

def gpu_hours(flops, peak=1e15, utilisation=0.4):
    return flops / (peak * utilisation) / 3600`],
  ['c', 'Dedupe and filter a crawl', 'Write `clean(docs, min_words=5)` that keeps documents in order, drops any whose normalised text (lowercase, whitespace collapsed) was already seen, and drops documents with fewer than `min_words` words or where fewer than 70% of words are purely alphabetic.', `def clean(docs, min_words=5):
    return docs`, `docs = ["The river flooded the valley in spring", "the  river flooded the valley in SPRING",
        "Buy now !!! $$$ $$$ click", "Too short", "Cats sleep most of the afternoon"]
assert clean(docs) == ["The river flooded the valley in spring", "Cats sleep most of the afternoon"]
assert clean([]) == []
assert clean(["a b c"], min_words=3) == ["a b c"]`, `def clean(docs, min_words=5):
    seen, out = set(), []
    for d in docs:
        key = " ".join(d.lower().split())
        if key in seen:
            continue
        seen.add(key)
        words = d.split()
        if len(words) < min_words:
            continue
        if sum(w.isalpha() for w in words) / len(words) < 0.7:
            continue
        out.append(d)
    return out`],
],
'instruction-tuning': [
  ['m', 'What gap does instruction tuning close?', ['Missing knowledge', 'Behaviour: the base model continues text instead of answering requests', 'Context length', 'Tokenizer coverage'], 1, 'Instruction tuning changes how the model responds, using knowledge it already has.'],
  ['m', 'Why is few-shot scaffolding on a base model brittle?', ['Base models cannot read examples', 'It costs more than fine-tuning', 'Every task needs its own scaffold, outputs drift out of format, and the model does not stop when it should', 'It requires a chat template'], 2, 'Change one example and the output style can flip.'],
  ['m', 'What is supervised fine-tuning (SFT)?', ['Training a reward model', 'Adding a retrieval index', 'Pretraining from scratch on chat logs', 'Continuing training on request → ideal response conversations with the same next-token loss'], 3, 'Same loss, different data: SFT teaches the shape of a helpful reply.'],
  ['m', 'What does a chat template do?', ['Wraps turns in special tokens marking speakers and turn ends', 'Styles the UI', 'Compresses the prompt', 'Sets the temperature'], 0, 'The model learns to stop after its own end token; the template is part of the model.'],
  ['m', 'A self-hosted model gives oddly poor answers with no errors. A likely cause?', ['Too many GPUs', 'A chat template mismatch between training and serving', 'Temperature 0', 'Too small a vocabulary'], 1, 'Template mismatches silently degrade quality.'],
  ['m', 'Which Hugging Face method builds the correct chat-formatted string?', ['tokenizer.encode_plus', 'model.generate', 'tokenizer.apply_chat_template', 'tokenizer.decode'], 2, 'Tokenizers ship the template as `chat_template`.'],
  ['m', 'Why are user and system tokens given the label −100 during SFT?', ['To hide them from the model', 'To mark them as errors', 'To speed up tokenization', 'So the loss ignores them and only assistant tokens are learned'], 3, 'The model still reads them as context but is not graded on predicting them.'],
  ['m', 'What goes wrong if you train on the whole conversation without masking?', ['The model also learns to write user requests and may invent the next user turn', 'Nothing', 'Training cannot start', 'The vocabulary shrinks'], 0, 'Masking focuses learning on responses.'],
  ['m', 'Roughly how many written demonstrations did InstructGPT use?', ['~130', '~13,000', '~13 million', '~1.3 billion'], 1, 'About 13,000 demonstrations.'],
  ['m', 'What did the LIMA study show?', ['SFT needs billions of examples', 'SFT is useless', 'Strong results from about 1,000 carefully chosen examples', 'Only RLHF matters'], 2, 'Quality and diversity can matter more than quantity.'],
  ['m', 'Which property matters most in an SFT dataset?', ['Length of answers only', 'Maximum number of tokens', 'Diversity of tasks, correctness of every answer and a consistent voice', 'Only refusals'], 2, 'Small, diverse, very clean data works best.'],
  ['m', 'What should you check before training on another provider’s model outputs?', ['Their font', 'The licence and terms of service, which may forbid building competing models', 'Their latency', 'Nothing'], 1, 'Some terms prohibit this use.'],
  ['m', 'Full fine-tuning of a 7B model with Adam needs roughly how much memory for weights, gradients and optimiser states?', ['~112 GB', '~14 GB', '~1 TB', '~28 GB'], 0, '~16 bytes per parameter × 7B ≈ 112 GB, more than one 80 GB GPU.'],
  ['m', 'Which technique trains a few million extra weights instead of all of them?', ['RLHF', 'RoPE', 'Quantization', 'LoRA'], 3, 'LoRA cuts memory and lets SFT fit on smaller hardware.'],
  ['m', 'Why is SFT weak at adding new knowledge?', ['It uses a different loss', 'It cannot change weights', 'Answers with facts the base model never learned mainly teach it to produce confident specifics when unsure', 'It only trains embeddings'], 2, 'That encourages hallucination; supply facts with retrieval.'],
  ['m', 'Why does SFT alone not make answers better than the demonstrations?', ['It is too short', 'The model imitates; it never learns which of two good answers is better', 'It ignores the loss', 'It uses no data'], 1, 'Preference training addresses this.'],
  ['m', 'A model tuned only on support tickets gets worse at maths. This is…', ['Catastrophic forgetting', 'Style overfitting', 'Template mismatch', 'Over-refusal'], 0, 'Too many epochs or a high learning rate degrade general skills.'],
  ['m', 'Every answer starts with “Certainly!” after SFT. This is…', ['Catastrophic forgetting', 'A tokenizer bug', 'Contamination', 'Style overfitting to the demonstrations'], 3, 'The model copies surface habits of the training answers.'],
  ['m', 'How do you detect forgetting during SFT?', ['Watch training loss only', 'Check GPU temperature', 'Run a held-out set of general tasks before and after tuning', 'Count tokens'], 2, 'If general scores drop, mix in general data or lower the learning rate.'],
  ['m', 'When is fine-tuning an instruct model again worth it?', ['Always, before prompting', 'For very consistent format or tone at high volume, or making a small model match a big one on a narrow task', 'To add today’s news', 'To increase context length'], 1, 'Only after prompting plateaus on a measured eval, with hundreds to thousands of good examples.'],
  ['o', `prompt_len, full_len = 18, 30
labels = [-100] * prompt_len + list(range(full_len - prompt_len))
print(len(labels), sum(l != -100 for l in labels))`, ['30 18', '30 12', '12 12', '30 30'], 1, 'Only the 12 assistant tokens contribute to the loss.'],
  ['o', `def render(msgs):
    out = ""
    for m in msgs:
        out += "<|" + m["role"] + "|>" + m["content"] + "<|end|>"
    return out + "<|assistant|>"
print(render([{"role": "user", "content": "Hi"}]))`, ['user: Hi', '<|user|>Hi<|assistant|>', '<|user|>Hi<|end|><|assistant|>', '<|assistant|>Hi<|end|>'], 2, 'A toy chat template; the trailing assistant header is the generation prompt.'],
  ['o', `convs, avg_tokens, epochs = 50_000, 600, 3
tokens = convs * avg_tokens * epochs
print(f"{tokens:.0e}", f"{6 * 7e9 * tokens:.1e}")`, ['9e+08 3.8e+19', '3e+07 1.3e+18', '9e+07 3.8e+17', '9e+07 3.8e+18'], 3, '90M training tokens; 6·N·D ≈ 3.8×10¹⁸ FLOPs.'],
  ['o', `flops = 3.78e18
print(round(flops / 4e14 / 3600, 1))`, ['2.6', '26.2', '0.3', '9450.0'], 0, 'About 2.6 hours of pure maths on one H100 at an effective 4×10¹⁴ FLOP/s.'],
  ['o', `params, bytes_per = 7e9, 16
print(params * bytes_per / 1e9, "GB")`, ['14.0 GB', '112.0 GB', '28.0 GB', '1120.0 GB'], 1, 'Weights, gradients and two Adam states ≈ 16 bytes per parameter.'],
  ['o', 'print(f"{90e6 / 15e12:.4%}")', ['0.0060%', '0.6000%', '0.0006%', '6.0000%'], 2, 'SFT sees a tiny fraction of the tokens pretraining did: a nudge.'],
  ['o', `answers = ["Certainly! Here...", "Certainly! The...", "Sure, ...", "Certainly! Yes"]
share = sum(a.startswith("Certainly!") for a in answers) / len(answers)
print(share)`, ['3', '0.25', '1.0', '0.75'], 3, 'If most demonstrations open the same way, the tuned model will too: style overfitting.'],
  ['o', `before = {"general": 0.71, "support": 0.62}
after = {"general": 0.58, "support": 0.88}
print({k: round(after[k] - before[k], 2) for k in before})`, ['{\'general\': -0.13, \'support\': 0.26}', '{\'general\': 0.13, \'support\': -0.26}', '{\'general\': -0.13, \'support\': 0.88}', '{\'general\': 0.58, \'support\': 0.26}'], 0, 'Support improved, but general skills dropped: catastrophic forgetting.'],
  ['o', `data = [("Summarise", "ok"), ("Write code", "ok"), ("Harmful ask", "refuse"), ("Harmless ask", "refuse")]
print(sum(1 for _, r in data if r == "refuse") / len(data))`, ['0.25', '0.5', '0.75', '2'], 1, 'Half the data are refusals; one is even a harmless ask, a recipe for over-refusal.'],
  ['o', `import math
answer_probs = [0.9, 0.8, 0.5]
loss = sum(-math.log(p) for p in answer_probs) / len(answer_probs)
print(round(loss, 3))`, ['0.5', '0.733', '0.341', '1.022'], 2, 'SFT loss is still mean next-token cross-entropy, but only over answer tokens.'],
  ['o', `served = "<|user|>Hi<|end|><|assistant|>"
trained = "[INST] Hi [/INST]"
print(served == trained, "-> silent quality drop" if served != trained else "")`, ['False -> silent quality drop', 'True', 'False', 'True -> silent quality drop'], 0, 'Serving with a different template from training gives no error, just worse output.'],
  ['o', `examples = 1000
print("LIMA-sized" if examples <= 1000 else "large", examples / 13000 < 0.1)`, ['large False', 'large True', 'LIMA-sized False', 'LIMA-sized True'], 3, '1,000 examples is under a tenth of InstructGPT’s ~13,000 demonstrations.'],
  ['t', 'Explain supervised fine-tuning (SFT) and what it teaches.', `SFT continues training a pretrained base model on conversations: a request followed by an ideal response written by a person or a stronger model. The objective is still next-token prediction, with the loss masked so only response tokens count.
After many diverse examples the model generalises to answering any request in a helpful format. It teaches behaviour and format, not new knowledge.`],
  ['t', 'What is a chat template, and why do template mismatches matter?', "A chat template turns a list of role-tagged messages into the exact token sequence the model was trained on, with special tokens marking each speaker and turn end. The model learns to stop after its own end token.\nIf you serve with a different template, the input looks unfamiliar and quality drops sharply with no error. Use the tokenizer’s `apply_chat_template` and keep training and serving templates identical."],
  ['t', 'Why is the loss masked to assistant tokens during SFT?', `Training on the full conversation would also teach the model to generate user and system text, wasting capacity and encouraging it to invent the next user turn.
Setting labels to −100 for non-assistant tokens makes cross-entropy ignore them; the model still reads them as context but is graded only on producing the response.`],
  ['t', 'Why can SFT increase hallucination when used to teach facts?', `If a demonstration contains a fact the base model never learned, the model cannot connect it to existing knowledge; what it mostly learns is to output confident specifics regardless of whether it knows them.
Applied at inference, that habit produces confident wrong answers. Teach behaviour with SFT and supply facts with retrieval.`],
  ['t', 'What does a good SFT dataset look like?', `It is small relative to pretraining (thousands to hundreds of thousands of conversations) but diverse: writing, coding, extraction, multi-turn dialogue and appropriate refusals. Every answer is correct, the voice is consistent, and the data is deduplicated and checked.
LIMA showed 1,000 carefully chosen examples can work well; licences of any model-generated data must permit the use.`],
  ['t', 'List the common failure modes of an SFT run and how to detect each.', `Catastrophic forgetting (general skills degrade): run a held-out general benchmark before and after. Style overfitting (every answer opens the same way): inspect output samples and phrase frequencies. Over-refusal (harmless requests refused): measure refusal rate on benign prompts.
Template mismatch (silent quality loss): compare serving format with training format. Mitigate with mixed general data, lower learning rates and fewer epochs.`],
  ['t', 'Why is memory, not compute, usually the constraint in full fine-tuning?', `A 7B SFT run on 90M tokens is only ~3.8×10¹⁸ FLOPs, a few GPU-hours. But Adam training stores weights, gradients and two optimiser states, about 16 bytes per parameter: ~112 GB for 7B, more than one 80 GB GPU.
Solutions are sharding across GPUs (FSDP/ZeRO) or parameter-efficient methods like LoRA that train a few million extra weights.`],
  ['t', 'Your team wants to fine-tune an instruct model. What do you ask before agreeing?', `Has prompting (with examples) plateaued on a measured eval set? Is the goal behaviour (format, tone, consistency) rather than knowledge that retrieval should supply? Is there volume or a cost reason, such as making a small model match a big one on a narrow task?
Do we have hundreds to thousands of high-quality examples and an eval set, including general tasks to catch forgetting?`],
  ['t', 'Why is SFT capped by the quality of its demonstrations, and what comes next?', `SFT is imitation: the model learns to reproduce the demonstrations, including their inconsistencies, and never learns which of two acceptable answers is better. Writing ideal answers for every prompt is slow and varies across writers.
Preference training (RLHF or DPO) uses comparisons, which are easier to collect, to push the model toward answers people prefer.`],
  ['t', 'How do base-model prompting tricks relate to instruction tuning?', `Before instruction tuning, people formatted prompts as documents the base model had seen (“Q: … A:” or few-shot examples) so the natural continuation was the answer. It worked but needed per-task scaffolding and drifted.
Instruction tuning bakes the “request → answer” pattern into the weights, so any request is naturally followed by a helpful response, with proper stopping.`],
  ['c', 'Mask the labels', 'Write `build_labels(segments)` where `segments` is a list of `(role, token_ids)` in conversation order. Return `(input_ids, labels)`: all ids concatenated, and labels equal to the ids for "assistant" segments and −100 for every other role.', `def build_labels(segments):
    ids = [t for _, seg in segments for t in seg]
    return ids, ids`, `ids, labels = build_labels([("system", [1, 2]), ("user", [3]), ("assistant", [4, 5]), ("user", [6]), ("assistant", [7])])
assert ids == [1, 2, 3, 4, 5, 6, 7]
assert labels == [-100, -100, -100, 4, 5, -100, 7]
assert build_labels([]) == ([], [])`, `def build_labels(segments):
    ids, labels = [], []
    for role, seg in segments:
        ids.extend(seg)
        labels.extend(seg if role == "assistant" else [-100] * len(seg))
    return ids, labels`],
  ['c', 'A toy chat template', 'Write `apply_template(messages, add_generation_prompt=False)` rendering each message as `<|role|>content<|end|>` concatenated, and appending `<|assistant|>` at the end when `add_generation_prompt` is True. Raise `ValueError` for roles other than system, user and assistant.', `def apply_template(messages, add_generation_prompt=False):
    return " ".join(m["content"] for m in messages)`, `m = [{"role": "system", "content": "Be brief."}, {"role": "user", "content": "Hi"}]
assert apply_template(m) == "<|system|>Be brief.<|end|><|user|>Hi<|end|>"
assert apply_template(m, True).endswith("<|end|><|assistant|>")
try:
    apply_template([{"role": "bot", "content": "x"}])
    raise SystemExit("expected ValueError")
except ValueError:
    pass`, `def apply_template(messages, add_generation_prompt=False):
    out = ""
    for m in messages:
        if m["role"] not in ("system", "user", "assistant"):
            raise ValueError("unknown role")
        out += "<|" + m["role"] + "|>" + m["content"] + "<|end|>"
    if add_generation_prompt:
        out += "<|assistant|>"
    return out`],
  ['c', 'SFT budget check', 'Write `sft_plan(params, conversations, avg_tokens, epochs, gpu_mem_gb=80)` returning a dict with `tokens` (conversations × avg_tokens × epochs), `flops` (6·params·tokens), `full_ft_gb` (params × 16 / 1e9) and `fits_one_gpu` (whether full_ft_gb ≤ gpu_mem_gb).', `def sft_plan(params, conversations, avg_tokens, epochs, gpu_mem_gb=80):
    return {}`, `p = sft_plan(7e9, 50_000, 600, 3)
assert p["tokens"] == 90_000_000
assert abs(p["flops"] - 3.78e18) < 1e12
assert p["full_ft_gb"] == 112.0 and p["fits_one_gpu"] is False
assert sft_plan(1e9, 10, 10, 1)["fits_one_gpu"] is True`, `def sft_plan(params, conversations, avg_tokens, epochs, gpu_mem_gb=80):
    tokens = conversations * avg_tokens * epochs
    gb = params * 16 / 1e9
    return {"tokens": tokens, "flops": 6 * params * tokens, "full_ft_gb": gb, "fits_one_gpu": gb <= gpu_mem_gb}`],
],
'rlhf-dpo': [
  ['m', 'Why does preference training use comparisons rather than demonstrations?', ['Comparisons need no humans', 'Comparisons are required by PPO only', 'Demonstrations cannot be tokenized', 'People judge which of two answers is better faster and more consistently than they write perfect answers'], 3, 'Learning from comparisons lets the model become better than any single example it saw.'],
  ['m', 'What is one preference record?', ['(prompt, chosen, rejected)', '(prompt, answer, score out of 10)', '(answer, label)', '(prompt, reward model)'], 0, 'Store the pair, not just the winner.'],
  ['m', 'In practice, what defines “better” in preference data?', ['The model itself', 'The labelling guidelines raters follow', 'Answer length', 'The tokenizer'], 1, 'Guidelines like “prefer honest over confident” shape the reward.'],
  ['m', 'What does a reward model output?', ['A full answer', 'A probability over tokens', 'A single scalar score for a (prompt, answer) pair', 'A preference pair'], 2, 'Usually an LLM copy with its output layer replaced by one number.'],
  ['m', 'Under Bradley–Terry, P(A preferred over B) equals…', ['r(A) / (r(A) + r(B))', 'max(r(A), r(B))', 'r(A) − r(B)', 'σ(r(A) − r(B))'], 3, 'The sigmoid of the reward difference.'],
  ['m', 'With r(A) = 2.1 and r(B) = 0.4, P(A preferred) is about…', ['85%', '50%', '62%', '99%'], 0, 'σ(1.7) ≈ 0.85.'],
  ['m', 'In RLHF, what is the “policy”?', ['The labelling guidelines', 'The model being trained, which generates answers', 'The reward model', 'The KL coefficient'], 1, 'The policy generates, the reward model scores, PPO updates the policy.'],
  ['m', 'What does the KL penalty in RLHF prevent?', ['Slow training', 'Labeller disagreement', 'The policy drifting far from the SFT model to exploit the reward model', 'Overfitting the tokenizer'], 2, 'Objective ≈ reward − β·KL(policy ‖ SFT); β sets how far it may wander.'],
  ['m', 'What was InstructGPT’s headline result?', ['GPT-3 175B beat every smaller model', 'PPO was unnecessary', 'RLHF reduced cost to zero', 'Labellers preferred the 1.3B InstructGPT over the 175B GPT-3'], 3, 'Alignment mattered more than size for perceived quality.'],
  ['m', 'After RLHF, answers got 40% longer with no quality gain. This is most likely…', ['Reward hacking via length bias', 'Catastrophic forgetting', 'A tokenizer bug', 'Too small a β'], 0, 'The policy learned that length earns reward.'],
  ['m', 'A model agrees with a user’s wrong claim because agreement was rated well. This is…', ['Sycophancy, a form of reward hacking', 'Hallucination from rare facts', 'Over-refusal', 'Template mismatch'], 0, 'Goodhart’s law: a measure that becomes a target stops being a good measure.'],
  ['m', 'How many large models does classic PPO-based RLHF keep busy?', ['One', 'Two', 'Ten', 'Four: policy, reference, reward and value models'], 3, 'That plus fresh generation every step makes it heavy and finicky.'],
  ['m', 'What does DPO remove compared with PPO-based RLHF?', ['The preference data', 'The reference model', 'The separate reward model and the sampling loop', 'The β parameter'], 2, 'DPO trains directly on pairs against a frozen reference.'],
  ['m', 'Which two models does DPO need during training?', ['Reward and value models', 'The policy and a frozen reference model', 'Only the reward model', 'The policy and a tokenizer'], 1, 'It trains like SFT with an extra reference forward pass.'],
  ['m', 'What does DPO push up for each pair?', ['The margin by which the policy raised the chosen answer’s probability more than the rejected one’s, relative to the reference', 'The chosen answer’s length', 'The reward model score', 'The KL divergence'], 0, 'Loss = −log σ(β · margin).'],
  ['m', 'What is RLAIF?', ['A tokenizer', 'RL without any feedback', 'A retrieval method', 'RL with an AI judge providing preference labels against written principles'], 3, 'Constitutional AI is an example; cheaper and more consistent, but inherits judge biases.'],
  ['m', 'How do reasoning models typically learn to think step by step?', ['Longer SFT demonstrations only', 'Bigger tokenizers', 'RL on verifiable rewards, such as checking final answers or running unit tests (e.g. with GRPO)', 'Prompt caching'], 2, 'Where correctness can be checked, the checker replaces the reward model.'],
  ['m', 'Why are verifiable rewards harder to hack?', ['They are secret', 'A checker tests actual correctness instead of a learned proxy of preferences', 'They use bigger models', 'They ignore the policy'], 1, 'There is little room to game a unit test that must pass.'],
  ['m', 'When is DPO on your own data realistic for an application team?', ['With a few thousand clean preference pairs on a narrow task and a self-hosted model', 'With a few dozen noisy thumbs-downs', 'To add missing knowledge', 'To fix a JSON format issue'], 0, 'For knowledge use RAG; for format, prompting or SFT.'],
  ['m', 'Why is raw thumbs-down data often poor preference data?', ['It is too large', 'It is always positive', 'It cannot be stored', 'A thumbs-down often means “slow” or “wrong document”, not “worse wording”'], 3, 'Noisy labels teach the wrong lesson; use pairs like “draft kept vs rewritten”.'],
  ['o', `import math
r_a, r_b = 2.1, 0.4
p = 1 / (1 + math.exp(-(r_a - r_b)))
print(round(p, 2), round(-math.log(p), 3))`, ['0.5 0.693', '0.85 0.85', '0.68 0.386', '0.85 0.168'], 3, 'Bradley–Terry probability and the reward-model loss −log σ(r_A − r_B).'],
  ['o', `import math
def sig(x): return 1 / (1 + math.exp(-x))
print(round(sig(0), 2), round(sig(-1.7), 2))`, ['0.5 0.15', '0.0 0.15', '0.5 0.85', '1.0 0.0'], 0, 'Equal rewards → 50%; reversing the difference flips 85% to 15%.'],
  ['o', `reward, kl, beta = 3.0, 12.0, 0.1
print(round(reward - beta * kl, 2))`, ['4.2', '1.8', '3.0', '-9.0'], 1, 'The KL term reduces the effective reward when the policy drifts from the SFT model.'],
  ['o', `import math
pi_c, pi_r, ref_c, ref_r, beta = -10.0, -14.0, -12.0, -13.0, 0.1
margin = (pi_c - ref_c) - (pi_r - ref_r)
loss = -math.log(1 / (1 + math.exp(-beta * margin)))
print(margin, round(loss, 3))`, ['3.0 0.693', '4.0 0.513', '3.0 0.554', '-3.0 0.854'], 2, 'The policy raised the chosen answer by 2 and lowered the rejected by 1 relative to the reference: margin 3.'],
  ['o', `import math
for m in (0, 10, -10):
    print(round(-math.log(1 / (1 + math.exp(-0.1 * m))), 3))`, [`0.5
0.731
0.269`, `0.693
1.313
0.313`, `0.0
0.313
1.313`, `0.693
0.313
1.313`], 3, 'A bigger positive margin lowers the DPO loss; a negative margin raises it.'],
  ['o', `models = ["policy", "reference", "reward", "value"]
print(len(models) * 7e9 * 2 / 1e9, "GB")`, ['56.0 GB', '14.0 GB', '28.0 GB', '112.0 GB'], 0, 'Four 7B models in BF16 (2 bytes per parameter) before optimiser state and activations.'],
  ['o', `lens_before = [120, 150, 130]
lens_after = [170, 210, 180]
growth = sum(lens_after) / sum(lens_before) - 1
print(f"{growth:.0%}")`, ['30%', '40%', '140%', '4%'], 1, 'A 40% jump in length after RLHF is a classic sign of length bias in the reward model.'],
  ['o', `pairs = [("p1", "a", "b"), ("p1", "a", "c"), ("p2", "x", "y")]
print(len({p for p, _, _ in pairs}), len(pairs))`, ['2 2', '3 3', '2 3', '3 2'], 2, 'Several comparisons can come from one prompt: 2 prompts, 3 pairs.'],
  ['o', `def checker(answer): return answer.strip() == "42"
samples = ["42", " 42 ", "forty-two", "41"]
print([1.0 if checker(s) else 0.0 for s in samples])`, ['[0.0, 0.0, 0.0, 0.0]', '[1.0, 0.0, 0.0, 0.0]', '[1.0, 1.0, 1.0, 0.0]', '[1.0, 1.0, 0.0, 0.0]'], 3, 'A verifiable reward: a program checks correctness, no reward model needed.'],
  ['o', `ranked = ["A", "C", "B"]
pairs = [(ranked[i], ranked[j]) for i in range(len(ranked)) for j in range(i + 1, len(ranked))]
print(pairs)`, ['[(\'A\', \'C\'), (\'A\', \'B\'), (\'C\', \'B\')]', '[(\'A\', \'B\'), (\'A\', \'C\'), (\'B\', \'C\')]', '[(\'A\', \'C\'), (\'C\', \'B\')]', '[(\'C\', \'A\'), (\'B\', \'A\'), (\'B\', \'C\')]'], 0, 'A ranking of k answers yields k(k−1)/2 chosen/rejected pairs.'],
  ['o', `sft, rm, ppo = 13_000, 33_000, 31_000
print(sft + rm + ppo, round(175 / 1.3))`, ['46000 135', '77000 100', '77000 135', '64000 135'], 2, 'Tens of thousands of prompts, and the preferred model was ~100× smaller than GPT-3 (175B ÷ 1.3B ≈ 135).'],
  ['o', `scores = {"a": 0.9, "b": 0.4, "c": 0.7}
best = max(scores, key=scores.get)
worst = min(scores, key=scores.get)
print((best, worst))`, ['(\'b\', \'a\')', '(\'a\', \'b\')', '(\'a\', \'c\')', '(\'c\', \'b\')'], 1, 'Best-vs-worst sampling turns scored candidates into a preference pair.'],
  ['t', 'Explain the RLHF pipeline end to end.', `Start from an SFT model. Sample several answers per prompt, have labellers pick the better one under written guidelines, and store (prompt, chosen, rejected). Train a reward model so chosen answers score higher (Bradley–Terry: P = σ(r_A − r_B)).
Then optimise the policy with RL (classically PPO) to maximise reward minus β·KL from the SFT model, generating fresh answers and scoring them each step. The KL term limits drift and reward hacking.`],
  ['t', 'What is DPO and why did it become popular?', `Direct Preference Optimization showed the RLHF objective can be optimised directly on preference pairs with a supervised-style loss: −log σ(β · margin), where the margin is how much more the policy raised the chosen answer’s log-probability than the rejected one’s, relative to a frozen reference.
It needs no reward model, value model or sampling during training, so it is cheaper, simpler and more stable than PPO; most open-model preference tuning moved to DPO variants.`],
  ['t', 'What is reward hacking? Give examples and mitigations.', `The policy exploits blind spots in the reward model, which is only a proxy for human judgement (Goodhart’s law). Examples: longer answers because raters liked thoroughness, flattery, excessive hedging, sycophantically agreeing with wrong claims.
Mitigations: the KL penalty, better and more diverse preference data, length-controlled evaluation, reward-model ensembles, held-out human evaluation, and verifiable rewards where correctness can be checked.`],
  ['t', 'Why did InstructGPT’s 1.3B model beat GPT-3 175B in human preference?', `Raw GPT-3 was a base model that continued text and often ignored the request; InstructGPT added SFT on demonstrations and RLHF on ~33k ranked comparisons, aligning outputs with what labellers wanted.
Perceived quality depends heavily on following instructions, format and tone, so alignment outweighed a 100× size advantage. It showed small preference datasets change behaviour dramatically.`],
  ['t', 'Compare SFT and preference tuning in one line each, and say when to use which.', `SFT imitates demonstrations: it teaches the format and shape of a helpful answer. Preference tuning learns from comparisons: it pushes toward answers people prefer and can exceed any single demonstration.
Use SFT when you can write good target outputs (format, tone, task behaviour); use DPO when you have clean pairs showing better vs worse answers for the same prompt.`],
  ['t', 'Why is PPO-based RLHF considered heavy and finicky?', `It keeps four large models active (policy, frozen reference, reward model, value model), generates fresh text every step, and is sensitive to learning rate, β, batch size and clipping; runs can collapse or oscillate.
That engineering and compute burden kept it largely within big labs until DPO-style methods offered a simpler alternative.`],
  ['t', 'What are RLAIF and verifiable rewards, and when are they better than human preferences?', `RLAIF uses a strong model to judge pairs against written principles (as in Constitutional AI): cheaper, faster and more consistent than people, but it inherits the judge’s biases.
Verifiable rewards use a checker, such as answer matching or unit tests, for maths and code. They are much harder to hack and power RL for reasoning models (e.g. GRPO). Use them wherever correctness can be checked automatically.`],
  ['t', 'Your app has thumbs up/down data. Can you use it for DPO? What would you check?', `Possibly, but thumbs-down often reflects latency, wrong retrieval or UI issues rather than worse wording. DPO needs pairs: two answers to the same prompt where one is clearly preferred.
Better signals are “draft kept vs rewritten” or A/B comparisons. Check label noise by sampling, deduplicate, balance topics, and hold out an eval set. Collect a few thousand clean pairs before investing, and only if you already fine-tune an open model.`],
  ['t', 'What role does β play in RLHF and DPO?', `β controls how strongly the model is kept close to the reference (SFT) model. In RLHF it weights the KL penalty; in DPO it scales the margin inside the sigmoid.
Small β allows larger departures (more reward, more risk of hacking and degraded fluency); large β keeps outputs close to the reference but limits improvement. It is tuned on held-out evaluation.`],
  ['t', 'Summarise what each stage of the LLM training stack contributes.', `Pretraining on trillions of tokens gives knowledge and general skills through next-token prediction. SFT on demonstrations gives the format of a helpful answer and instruction following.
Preference training (RLHF, DPO, RLAIF) makes answers the ones people prefer, and RL with verifiable rewards builds step-by-step reasoning. Retrieval and tools at inference supply current facts and exact computation.`],
  ['c', 'Bradley–Terry reward-model loss', 'Write `bt_prob(r_chosen, r_rejected)` returning σ(r_chosen − r_rejected), and `rm_loss(pairs)` returning the mean of −log bt_prob over a list of `(r_chosen, r_rejected)` pairs.', `def bt_prob(r_chosen, r_rejected):
    return r_chosen / (r_chosen + r_rejected)

def rm_loss(pairs):
    return 0.0`, `import math
assert abs(bt_prob(2.1, 0.4) - 1 / (1 + math.exp(-1.7))) < 1e-12
assert bt_prob(1.0, 1.0) == 0.5
assert abs(rm_loss([(1.0, 1.0)]) - math.log(2)) < 1e-12
assert rm_loss([(5.0, 0.0)]) < rm_loss([(0.0, 5.0)])`, `import math

def bt_prob(r_chosen, r_rejected):
    return 1 / (1 + math.exp(-(r_chosen - r_rejected)))

def rm_loss(pairs):
    return sum(-math.log(bt_prob(c, r)) for c, r in pairs) / len(pairs)`],
  ['c', 'DPO loss by hand', 'Write `dpo_loss(pi_c, pi_r, ref_c, ref_r, beta=0.1)` for one pair of sequence log-probabilities: margin = (pi_c − ref_c) − (pi_r − ref_r); return −log σ(beta · margin).', `def dpo_loss(pi_c, pi_r, ref_c, ref_r, beta=0.1):
    return pi_c - pi_r`, `import math
assert abs(dpo_loss(-12, -13, -12, -13) - math.log(2)) < 1e-12
assert abs(dpo_loss(-10, -14, -12, -13) - (-math.log(1 / (1 + math.exp(-0.3))))) < 1e-12
assert dpo_loss(-10, -14, -12, -13, beta=1.0) < dpo_loss(-10, -14, -12, -13, beta=0.1)
assert dpo_loss(-14, -10, -12, -13) > math.log(2)`, `import math

def dpo_loss(pi_c, pi_r, ref_c, ref_r, beta=0.1):
    margin = (pi_c - ref_c) - (pi_r - ref_r)
    return -math.log(1 / (1 + math.exp(-beta * margin)))`],
  ['c', 'Build preference pairs', 'Write `make_pairs(samples, min_gap=0.0)` where `samples` maps a prompt to a list of `(answer, score)`. For each prompt with at least two answers, emit one `(prompt, chosen, rejected)` using the highest- and lowest-scored answers (ties: first in list), only if their score gap is greater than `min_gap`. Return pairs in prompt order.', `def make_pairs(samples, min_gap=0.0):
    return []`, `s = {"p1": [("a", 0.9), ("b", 0.4), ("c", 0.7)], "p2": [("x", 0.5)], "p3": [("m", 0.6), ("n", 0.55)]}
assert make_pairs(s) == [("p1", "a", "b"), ("p3", "m", "n")]
assert make_pairs(s, min_gap=0.1) == [("p1", "a", "b")]
assert make_pairs({"q": [("u", 0.5), ("v", 0.5)]}) == []`, `def make_pairs(samples, min_gap=0.0):
    out = []
    for prompt, answers in samples.items():
        if len(answers) < 2:
            continue
        best = max(answers, key=lambda a: a[1])
        worst = min(answers, key=lambda a: a[1])
        if best[1] - worst[1] > min_gap:
            out.append((prompt, best[0], worst[0]))
    return out`],
],
'scaling-laws': [
  ['m', 'What did Kaplan et al. (2020) find about test loss as models scale?', ['It improves only when data grows, not parameters', 'It stops improving past 1B parameters', 'It falls along a power law in parameters, data and compute', 'It is unpredictable, so each run is a gamble'], 2, 'Loss follows a power law: on log–log axes the points sit on a nearly straight line across many orders of magnitude.'],
  ['m', 'On log–log axes, a power law between compute and loss looks like…', ['An exponential curve shooting upward', 'A nearly straight line', 'A step function', 'A circle'], 1, 'Taking logs of both sides of a power law gives a linear relationship, so it plots as a straight line.'],
  ['m', 'What is the practical value of a scaling law to a lab?', ['Fit small cheap runs and extrapolate to predict a big run before paying for it', 'It removes the need to evaluate the final model', 'It tells you which benchmark tasks the model will pass', 'It sets the learning rate automatically'], 0, 'Scaling laws turn "train a bigger model" into a forecast: spend X compute, expect loss Y.'],
  ['m', 'Which formula approximates training FLOPs for N parameters and D tokens?', ['C ≈ 20 · N · D', 'C ≈ 2 · N + D', 'C ≈ N² · D', 'C ≈ 6 · N · D'], 3, 'About 2 FLOPs per parameter per token forward and 4 backward: 6·N·D.'],
  ['m', 'Where does the 6 in C ≈ 6·N·D come from?', ['Six epochs over the data', '6 layers in a standard transformer block', '~2 FLOPs per parameter per token forward plus ~4 backward', 'Six bytes per parameter in mixed precision'], 2, 'Forward pass ≈ 2·N per token; the backward pass costs about twice that.'],
  ['m', 'Roughly how many training FLOPs did GPT-3 (175B params, 300B tokens) use?', ['~3×10¹⁸', '~3×10²³', '~3×10²⁸', '~5×10²⁰'], 1, '6 × 175e9 × 300e9 ≈ 3.15×10²³.'],
  ['m', 'Chinchilla’s compute-optimal rule of thumb is about…', ['20 training tokens per parameter', '1 token per parameter', '200 tokens per parameter', '2 tokens per parameter'], 0, 'Hoffmann et al. (2022) found N and D should scale together, at roughly 20 tokens per parameter.'],
  ['m', 'Chinchilla (70B, 1.4T tokens) versus Gopher (280B, 300B tokens) showed that…', ['Both scored the same on every benchmark', 'The bigger model always wins at equal compute', 'Data beyond 300B tokens adds nothing', 'The smaller model trained on more data beat the bigger one at a similar budget'], 3, 'Chinchilla beat Gopher on most benchmarks at a similar training budget, and was 4× cheaper to run.'],
  ['m', 'By the 2022 standard, GPT-3 with ~1.7 tokens per parameter was…', ['Exactly compute-optimal', 'Overtrained: far too much data', 'Undertrained: too little data for its size', 'Too small for its data'], 2, 'Far below ~20 tokens per parameter: huge model, relatively little reading.'],
  ['m', 'Under the 20-tokens rule, C = 6·N·20N = 120N². So the optimal N for budget C is…', ['C / 120', '√(C / 120)', 'C / 6', '√(C) / 20'], 1, 'Solve 120N² = C for N.'],
  ['m', 'Why are small open models like Llama 3 8B trained on ~15T tokens, far past Chinchilla-optimal?', ['More tokens make training cheaper', 'Chinchilla was shown to be wrong', 'Small models cannot learn from fewer tokens', 'A small model is cheaper to serve on every request for its whole life'], 3, 'Chinchilla minimises training compute; inference cost scales with N and is paid on every request.'],
  ['m', 'For a widely used model, total lifetime compute is usually dominated by…', ['Inference', 'Pretraining', 'Tokenizer training', 'Evaluation'], 0, 'Training is paid once; inference is paid on every one of billions of requests.'],
  ['m', 'Past the Chinchilla point, what happens to loss if you keep training?', ['It rises because of overfitting at once', 'It keeps falling, just more slowly', 'It stays exactly flat', 'It drops faster than before'], 1, 'Loss keeps improving beyond 20 tokens/param, with diminishing returns.'],
  ['m', 'Schaeffer et al. (2023) argued that many "emergent" jumps come mainly from…', ['Sudden changes in the data mix', 'Bugs in the training code', 'All-or-nothing metrics like exact match', 'Larger context windows'], 2, 'Exact match gives no partial credit; with smoother metrics progress often looks gradual.'],
  ['m', 'What do scaling laws reliably predict?', ['User satisfaction', 'The exact size at which your product’s skill appears', 'Your product’s accuracy', 'Loss on held-out text'], 3, 'They forecast loss; task-specific skills have to be measured.'],
  ['m', 'Which is a response to the finite stock of high-quality public text?', ['Synthetic data, more code and maths, and multiple passes over the best data', 'Training only on random noise', 'Shrinking the vocabulary', 'Stopping pretraining after 1B tokens'], 0, 'Labs stretch data with synthetic sources and repeated passes over high-quality data.'],
  ['m', 'Test-time compute scaling means…', ['Adding more GPUs to training', 'Letting a model think with more tokens before answering, paid per request', 'Training longer on the test set', 'Making the vocabulary bigger at test time'], 1, 'Reasoning models gain accuracy with a bigger thinking budget: a second scaling curve paid at inference.'],
  ['m', 'Which scaling knob does an application builder control directly?', ['The number of parameters in a hosted model', 'The pretraining token count', 'Test-time compute (the thinking budget)', 'The Chinchilla ratio'], 2, 'You choose a reasoning model and its budget: a dial between cost, latency and accuracy.'],
  ['m', 'What is the best question to pick a model size for your product?', ['Which model was released most recently?', 'Which model has the most parameters?', 'Which model has the lowest pretraining loss?', 'What is the smallest model that passes my eval at my latency budget?'], 3, 'Scaling laws describe average web-text loss, not your task: measure candidates on your eval.'],
  ['m', 'Every 10× more compute along a power law buys…', ['Roughly the same drop in loss each time', 'A 10× drop in loss each time', 'Nothing after the first 10×', 'A doubling of benchmark scores'], 0, 'Diminishing but steady returns: each decade of compute gives a similar log-scale improvement.'],
  ['o', 'print(f"{6 * 175e9 * 300e9:.1e}")', ['3.2e+23', '3.1e+23', '3.15e+23', '1.6e+23'], 0, '6 × 175e9 × 300e9 = 3.15e23, which formats to one decimal as 3.2e+23.'],
  ['o', `import math
n = math.sqrt(1e24 / 120)
print(round(n / 1e9))`, ['9', '83', '120', '91'], 3, '√(1e24/120) ≈ 9.13e10 = 91B parameters.'],
  ['o', 'print(round(15e12 / 8e9))', ['187', '1900', '1875', '18750'], 2, '15T tokens / 8B params = 1,875 tokens per parameter (the lesson rounds it to ~1,900).'],
  ['o', 'print(round(300e9 / 175e9, 1))', ['1.8', '1.7', '0.6', '17.1'], 1, 'GPT-3 saw about 1.7 tokens per parameter.'],
  ['o', `N = 10e9
print(int(N * 20 / 1e9), "B tokens")`, ['200 B tokens', '20 B tokens', '2000 B tokens', '200.0 B tokens'], 0, '10B × 20 = 200B; int() drops the decimal, and print separates with a space.'],
  ['o', `def flops(n, d):
    return 6 * n * d
print(flops(2, 3), flops(1e9, 1e9) == 6e18)`, ['6 True', '36 False', '11 True', '36 True'], 3, '6·2·3 = 36; 6·1e9·1e9 = 6e18 exactly in floating point.'],
  ['o', `ratios = {"gpt3": 1.7, "chinchilla": 20, "llama3_8b": 1875}
print([k for k, v in ratios.items() if v >= 20])`, ['[\'gpt3\']', '[\'llama3_8b\']', '[\'chinchilla\', \'llama3_8b\']', '[\'chinchilla\']'], 2, 'Only 20 and 1875 are ≥ 20, in insertion order.'],
  ['o', `import math
loss = [round(10 * c ** -0.05, 3) for c in (1, 10, 100)]
print(loss)`, ['[10.0, 9.5, 9.0]', '[10.0, 8.913, 7.943]', '[10, 8.913, 7.943]', '[10.0, 5.0, 2.5]'], 1, 'A power law: each 10× multiplies loss by 10^-0.05 ≈ 0.891.'],
  ['o', `a = 10 * 1 ** -0.05
b = 10 * 10 ** -0.05
c = 10 * 100 ** -0.05
print(round(a / b, 4) == round(b / c, 4))`, ['True', 'False', '0.891', 'None'], 0, 'Under a power law every 10× step shrinks loss by the same ratio.'],
  ['o', `train = 6 * 8e9 * 15e12
infer_per_tok = 2 * 8e9
print(f"{train / infer_per_tok:.0e}")`, ['3e+13', '4e+12', '5e+13', '4e+13'], 3, '7.2e23 / 1.6e10 = 4.5e13, which formats with no decimals as 4e+13 (the float sits just below 4.5e13, or ties round to even).'],
  ['o', `exact = [1 if a == b else 0 for a, b in [("1234", "1234"), ("1234", "1235"), ("99", "98")]]
partial = [sum(x == y for x, y in zip(a, b)) / len(a) for a, b in [("1234", "1234"), ("1234", "1235"), ("99", "98")]]
print(sum(exact), sum(partial))`, ['1 3', '1 2.25', '2 2.25', '1 2.5'], 1, 'Exact match gives 1; per-digit credit gives 1 + 0.75 + 0.5 = 2.25.'],
  ['o', `budget = 1e24
for tpp in (20, 100):
    n = (budget / (6 * tpp)) ** 0.5
    print(tpp, round(n / 1e9))`, [`20 41
100 91`, `20 91
100 91`, `20 91
100 41`, `20 91
100 18`], 2, 'More tokens per parameter at a fixed budget means a smaller model: √(1e24/600) ≈ 41B.'],
  ['t', 'Explain the formula C ≈ 6·N·D and use it to estimate GPT-3’s training compute.', 'C is training FLOPs, N parameters, D training tokens. Each parameter costs ~2 FLOPs per token in the forward pass and ~4 in the backward pass, so ~6 per parameter per token. GPT-3: 6 × 175e9 × 300e9 ≈ 3.2×10²³ FLOPs.'],
  ['t', 'What did the Chinchilla paper change about how labs spend a fixed compute budget?', 'Earlier work (Kaplan 2020) put most extra compute into parameters, leaving models undertrained. Chinchilla showed parameters and tokens should scale together, about 20 tokens per parameter; its 70B model on 1.4T tokens beat 280B Gopher at a similar budget and was cheaper to serve.'],
  ['t', 'Given a budget of 10²⁴ FLOPs, how big a model and how many tokens are compute-optimal? Show the steps.', 'With D = 20N, C = 6·N·20N = 120N². N = √(10²⁴/120) ≈ 91B parameters; D = 20 × 91B ≈ 1.8T tokens. Check: 6 × 91e9 × 1.8e12 ≈ 9.9×10²³, close to the budget.'],
  ['t', 'Why do labs now train small models far past the Chinchilla-optimal point?', 'Chinchilla minimises training compute only. A popular model is served billions of times and inference cost scales with model size, so extra training on a small model (which still improves, slowly) is paid once and makes every later request cheaper. Total lifetime compute is lower.'],
  ['t', 'What is a power law, and what does it imply about the returns from more compute?', 'Loss ∝ compute^(−α): plotted on log–log axes it is a straight line. Returns diminish but are steady: each 10× more compute buys roughly the same multiplicative drop in loss, so progress is predictable but increasingly expensive.'],
  ['t', 'Summarise the debate about "emergent" abilities.', 'Some benchmarks show near-zero accuracy until a size, then a sharp jump, which was called emergence. Schaeffer et al. (2023) argued much of this comes from all-or-nothing metrics like exact match; with partial-credit metrics progress looks gradual. Loss improves smoothly either way.'],
  ['t', 'Why can’t you use a scaling law to decide whether a model will handle your product’s task?', 'Scaling laws predict average loss on held-out web text, not accuracy on a specific skill. Whether your task works at a given size has to be measured with your own eval, ideally on two or three candidate models at your latency and cost budget.'],
  ['t', 'What are the two main directions scaling is taking as high-quality text runs out?', 'Data: synthetic data, more code and maths, and multiple passes over the best data, since public text is finite (tens of trillions of tokens). Test-time compute: reasoning models spend more thinking tokens per request, a second scaling curve paid at inference.'],
  ['t', 'An interviewer asks "should we use the 8B or the 70B model?" How do you answer?', 'Frame the trade-off: the 70B is usually better on hard, broad tasks but costs more and is slower; the 8B with good retrieval, prompts or a fine-tune often matches on narrow tasks. Then propose running both on our eval at our latency budget and choosing the smallest that passes.'],
  ['t', 'Why is test-time compute described as a dial for builders?', 'With a reasoning model you choose how many tokens it may think before answering. More thinking raises accuracy on hard problems but adds latency and cost per request, so you set the budget per use case, unlike training compute which is fixed by the lab.'],
  ['c', 'Compute-optimal planner', 'Write `plan(budget, tokens_per_param=20)` returning `(n_params, n_tokens)` that use the whole budget under C = 6·N·D with D = tokens_per_param·N. Both values are floats.', `def plan(budget, tokens_per_param=20):
    return 0.0, 0.0`, `import math
n, d = plan(1e24)
assert abs(n - math.sqrt(1e24 / 120)) / n < 1e-9
assert abs(d - 20 * n) / d < 1e-9
assert abs(6 * n * d - 1e24) / 1e24 < 1e-9
n2, d2 = plan(1e24, tokens_per_param=100)
assert n2 < n and abs(d2 / n2 - 100) < 1e-6`, `import math

def plan(budget, tokens_per_param=20):
    n = math.sqrt(budget / (6 * tokens_per_param))
    return n, tokens_per_param * n`],
  ['c', 'Label training regimes', 'Write `regime(n_params, n_tokens)` returning "undertrained" if tokens per parameter is below 15, "compute-optimal" if it is from 15 to 30 inclusive, and "overtrained" above 30.', `def regime(n_params, n_tokens):
    return "compute-optimal"`, `assert regime(175e9, 300e9) == "undertrained"
assert regime(70e9, 1.4e12) == "compute-optimal"
assert regime(8e9, 15e12) == "overtrained"
assert regime(1e9, 15e9) == "compute-optimal"
assert regime(1e9, 30e9) == "compute-optimal"`, `def regime(n_params, n_tokens):
    r = n_tokens / n_params
    if r < 15:
        return "undertrained"
    if r <= 30:
        return "compute-optimal"
    return "overtrained"`],
  ['c', 'Fit a power law', 'Write `fit_power_law(xs, ys)` that fits y = a · x^b by least squares on log10 values and returns `(a, b)`. Use only the standard library.', `def fit_power_law(xs, ys):
    return 1.0, 0.0`, `xs = [1, 10, 100, 1000]
ys = [10 * x ** -0.05 for x in xs]
a, b = fit_power_law(xs, ys)
assert abs(a - 10) < 1e-6 and abs(b + 0.05) < 1e-9
a2, b2 = fit_power_law([2, 4, 8], [3 * 2 ** 2, 3 * 4 ** 2, 3 * 8 ** 2])
assert abs(a2 - 3) < 1e-6 and abs(b2 - 2) < 1e-9`, `import math

def fit_power_law(xs, ys):
    lx = [math.log10(x) for x in xs]
    ly = [math.log10(y) for y in ys]
    n = len(lx)
    mx, my = sum(lx) / n, sum(ly) / n
    b = sum((x - mx) * (y - my) for x, y in zip(lx, ly)) / sum((x - mx) ** 2 for x in lx)
    a = 10 ** (my - b * mx)
    return a, b`],
],
'hallucinations': [
  ['m', 'What is a hallucination?', ['Any output with a typo', 'Output that sounds right but is not supported by facts or the given sources', 'A refusal to answer', 'A response longer than the context window'], 1, 'Plausible-looking text that is not true or not grounded.'],
  ['m', 'A summary says "60 days" when its source says "30 days". This is…', ['Not a hallucination', 'An extrinsic hallucination', 'An intrinsic hallucination', 'A tokenization error'], 2, 'It contradicts the source it was given.'],
  ['m', 'An answer adds a statistic that no provided source mentions. This is…', ['Correct behaviour', 'An intrinsic hallucination', 'A reasoning error only', 'An extrinsic hallucination'], 3, 'Extrinsic: adds claims nothing supports.'],
  ['m', 'Why are URLs, DOIs and paper titles a favourite thing to fabricate?', ['Their format is regular and easy to imitate', 'They are always in the training data', 'Tokenizers cannot split them', 'Models are trained to invent links'], 0, 'A well-shaped reference is easy to produce whether or not it is real.'],
  ['m', 'Why does pretraining lead to confident wrong answers?', ['It trains on deliberately false data', 'It rewards text that looks like the data, with no step that checks facts', 'It uses a high temperature', 'It removes all rare facts'], 1, 'Plausible and true usually coincide, but nothing in the objective checks truth.'],
  ['m', 'What happens inside a model when it lacks a fact?', ['It returns an empty string', 'It raises an exception', 'It produces a guess; there is no "lookup failed" error', 'It always says it does not know'], 2, 'Missing knowledge becomes a fluent guess, not an error.'],
  ['m', 'Which facts are most likely to be hallucinated?', ['The names of the days of the week', 'Facts repeated thousands of times', 'Basic arithmetic facts', 'Long-tail facts seen once or twice in training'], 3, 'Rarely seen facts leave weak traces the model cannot distinguish from strong ones.'],
  ['m', 'Why do accuracy-only benchmarks encourage hallucination?', ['"I don’t know" scores the same as a wrong answer, so guessing pays', 'They run too slowly', 'They use temperature 1', 'They only test long answers'], 0, 'Like a multiple-choice exam with no penalty for wrong answers.'],
  ['m', 'How can SFT data teach a model to hallucinate?', ['SFT always lowers accuracy', 'Examples containing facts it did not know teach it to answer confidently anyway', 'SFT removes the system prompt', 'SFT trains only on refusals'], 1, 'The model learns the confident form even where it lacks the knowledge.'],
  ['m', 'In Mata v. Avianca (2023), what went wrong?', ['A model refused to answer a judge', 'A chatbot leaked customer data', 'Lawyers filed a brief citing court cases ChatGPT invented', 'An airline’s website crashed'], 2, 'Six cited decisions did not exist; the court fined the lawyers and firm $5,000.'],
  ['m', 'In Moffatt v. Air Canada (2024), the tribunal decided that…', ['The customer should have ignored the chatbot', 'The chatbot was a separate legal entity', 'The airline was responsible for what its chatbot said', 'Chatbots cannot give policy information'], 2, 'Air Canada was ordered to pay about C$800.'],
  ['m', 'What do the Avianca and Air Canada cases have in common?', ['Both used temperature 0', 'No grounding in a real source and no check before the answer was used', 'Both models were fine-tuned on legal text', 'Both answers were in a language the user did not speak'], 1, 'Missing grounding plus missing verification.'],
  ['m', 'Why does RAG with "answer only from these documents" reduce hallucination?', ['It turns an open recall problem into a reading problem', 'It makes the model bigger', 'It lowers the temperature automatically', 'It removes rare tokens from the vocabulary'], 0, 'Models are far better at reading a provided source than recalling a weak memory.'],
  ['m', 'Which instruction most helps a grounded assistant avoid guessing?', ['"Never refuse"', '"Be creative"', '"Answer in one word"', 'An explicit approved way out: "say you can’t find it in the documents"'], 3, 'An allowed abstention cuts guessing sharply.'],
  ['m', 'Self-consistency detects uncertainty by…', ['Asking the model "are you sure?"', 'Running the prompt at temperature 0 once', 'Sampling several answers and checking whether they agree', 'Counting tokens in the answer'], 2, 'Disagreement among samples signals the model is unsure.'],
  ['m', 'What does temperature 0 do to a hallucination?', ['Removes it', 'Makes the same wrong guess deterministic', 'Turns it into a refusal', 'Adds a citation'], 1, 'Temperature controls randomness, not truthfulness.'],
  ['m', 'Why is asking the model "are you sure?" unreliable?', ['It often confirms its own wrong answer', 'It always changes the answer', 'It costs too many tokens', 'It is blocked by providers'], 0, 'The Avianca lawyers asked; the chatbot said the cases were real.'],
  ['m', 'Where should verification effort be concentrated?', ['Only on long outputs', 'Brainstorming and fiction', 'Every output equally', 'High-risk outputs: legal, medical, financial, policy and actions'], 3, 'Tune effort to risk; creative drafts need far less.'],
  ['m', 'Which is a sound verification step after generation?', ['Increase max tokens', 'Re-run the same prompt and keep the longer answer', 'Split the answer into claims and check each against the sources', 'Remove all numbers from the answer'], 2, 'Claim-level checks with an NLI model or LLM judge catch unsupported statements.'],
  ['m', 'For maths and exact lookups, the best mitigation is to…', ['Ask for more confidence', 'Route them to tools instead of relying on recall', 'Use a longer prompt', 'Use a smaller model'], 1, 'Tools compute and look up; recall guesses.'],
  ['o', `answer = "Refunds within 60 days."
source = "Refunds are accepted within 30 days."
nums = [w for w in answer.replace(".", "").split() if w.isdigit()]
print([n for n in nums if n not in source])`, ['[\'30\']', '[\'60\']', '[]', '[\'60\', \'30\']'], 1, '60 does not appear in the source: an intrinsic contradiction.'],
  ['o', `def score(results, abstain_credit=0.0):
    return sum(1 if r == "right" else abstain_credit if r == "idk" else 0 for r in results)
r = ["right", "idk", "wrong", "idk"]
print(score(r), score(r, 0.5))`, ['2 2.0', '1 1.5', '1.0 2.0', '1 2.0'], 2, 'Accuracy-only gives 1.0 (the sum is a float because abstain_credit is 0.0); crediting abstention at 0.5 gives 2.0.'],
  ['o', `samples = ["Paris", "Paris", "Lyon", "Paris", "Paris"]
top = max(set(samples), key=samples.count)
print(top, samples.count(top) / len(samples))`, ['Paris 0.6', 'Paris 4', 'Lyon 0.2', 'Paris 0.8'], 3, 'Self-consistency: 4 of 5 samples agree.'],
  ['o', `known = {"Mata v. Avianca", "Moffatt v. Air Canada"}
cited = ["Mata v. Avianca", "Varghese v. China Southern", "Moffatt v. Air Canada"]
print([c for c in cited if c not in known])`, ['[\'Varghese v. China Southern\']', '[]', '[\'Mata v. Avianca\']', '[\'Moffatt v. Air Canada\']'], 0, 'Validate every citation against a real index; unknown ones are flagged.'],
  ['o', `claims = [{"claim": "a", "supported": True}, {"claim": "b", "supported": False}, {"claim": "c", "supported": False}]
bad = [c["claim"] for c in claims if not c["supported"]]
print(len(bad) == 0, bad)`, ['True []', 'False [\'b\', \'c\']', 'False [\'a\']', 'True [\'b\', \'c\']'], 1, 'Two unsupported claims, so the answer is not grounded.'],
  ['o', `import random
random.seed(0)
probs = {"real": 0.3, "fake": 0.7}
print(max(probs, key=probs.get))`, ['0.7', 'real', 'fake', '{\'fake\': 0.7}'], 2, 'Greedy (temperature 0) picks the most likely token, even if it is the fabricated one.'],
  ['o', `counts = {"common": 5000, "rare_a": 1, "rare_b": 2, "rare_c": 1}
once = sum(1 for v in counts.values() if v == 1)
print(once, once / len(counts))`, ['1 0.25', '3 0.75', '2 2', '2 0.5'], 3, 'Two of four facts appear once: a rough lower bound on hallucination rate for such facts.'],
  ['o', `RISK = {"legal": "high", "medical": "high", "brainstorm": "low"}
def needs_check(kind):
    return RISK.get(kind, "high") == "high"
print(needs_check("brainstorm"), needs_check("unknown"))`, ['False True', 'False False', 'True True', 'True False'], 0, 'Unknown kinds default to high risk, which is the safe default.'],
  ['o', "prompt = \"Q: {q}\\nSOURCES: {s}\".replace(\"{q}\", \"Fee?\").replace(\"{s}\", \"No fee.\")\nprint(prompt.count(\"\\n\"), \"No fee.\" in prompt)", ['0 True', '1 True', '1 False', '2 True'], 1, 'One newline in the template, and the source was substituted in.'],
  ['o', `def verdict(answers):
    return "unsure" if len(set(answers)) > 1 else answers[0]
print(verdict(["42", "42"]), verdict(["42", "41", "42"]))`, ['42 42', 'unsure unsure', '42 unsure', 'unsure 42'], 2, 'Agreement returns the answer; any disagreement flags uncertainty.'],
  ['o', `results = ["right"] * 6 + ["wrong"] * 2 + ["idk"] * 2
acc = results.count("right") / len(results)
penal = (results.count("right") - results.count("wrong")) / len(results)
print(acc, penal)`, ['0.6 0.4', '0.6 0.6', '0.8 0.4', '0.6 0.2'], 0, 'Penalising wrong answers makes guessing cost something; abstaining costs nothing.'],
  ['o', `answer = "See https://example.com/a and https://example.com/zz"
allowed = {"https://example.com/a"}
urls = [w for w in answer.split() if w.startswith("http")]
print(all(u in allowed for u in urls))`, ['None', 'True', '[\'https://example.com/zz\']', 'False'], 3, 'One cited URL is not in the allowed set.'],
  ['t', 'Explain the difference between intrinsic and extrinsic hallucinations, with an example of each.', 'Intrinsic: the output contradicts the source it was given, e.g. a summary says 60 days when the document says 30. Extrinsic: the output adds claims no source supports, e.g. an invented court case or made-up API parameter. Intrinsic points to generation; extrinsic often to missing retrieval.'],
  ['t', 'Give the three training-related causes of hallucination covered in the lesson.', '1) Pretraining rewards plausible text with no fact-check step, so missing knowledge becomes a guess. 2) Facts seen once or twice are stored weakly and the model cannot tell weak from strong memories. 3) SFT on unknown facts and accuracy-only evals reward confident guessing over abstaining.'],
  ['t', 'Why does temperature 0 not stop hallucinations?', 'Temperature only controls randomness in sampling. At 0 the model always picks the most likely token, so if the most likely continuation is a fabricated citation, it produces that same fabrication every time. Truthfulness is unaffected.'],
  ['t', 'Describe the Mata v. Avianca case and the lesson for system design.', 'In 2023 lawyers filed a brief citing six court decisions ChatGPT invented; when they asked the chatbot whether the cases were real it said yes. The court fined them $5,000. Lesson: ground answers in real sources and verify citations externally; never ask the model to check itself.'],
  ['t', 'How should an eval be scored so it does not reward guessing?', 'Give abstention ("I don’t know") more credit than a wrong answer, or penalise wrong answers. Accuracy-only scoring makes a guess strictly better than abstaining, so models tuned to it learn to guess confidently.'],
  ['t', 'Outline a grounded-answering design that reduces hallucinations in a support bot.', 'Retrieve the relevant policy documents (RAG), instruct the model to answer only from them with a citation per claim, and explicitly allow "I can’t find that in the provided documents". Then verify claims against the sources and validate links before the answer is shown.'],
  ['t', 'What is a post-generation verification step, and what can it check?', 'A second pass after the answer is drafted: split it into claims and check each against the sources with an NLI model or LLM judge; confirm every cited URL, case or ID exists; route maths and lookups to tools; and use self-consistency for open questions, flagging or declining when samples disagree.'],
  ['t', 'List fixes that sound right but are not enough on their own, and why.', 'Temperature 0 makes the guess deterministic, not true. "Do not hallucinate" in the prompt changes little because the model cannot detect weak memories. A bigger model still invents long-tail facts. Asking "are you sure?" usually gets a confirmation. Mitigation must come from outside the model.'],
  ['t', 'When is hallucination acceptable, and how should you set verification effort?', 'For brainstorming, fiction, marketing drafts, rewording and naming, inventing is the job and heavy checks only add cost and latency. Spend verification by risk: legal, medical, financial, policy and action-triggering outputs need grounding and checks; drafts a person will edit need far less.'],
  ['t', 'How would you answer "how do you prevent hallucinations?" in an interview?', 'Name the causes (plausibility objective, weak long-tail memory, rewards for guessing), then the system fixes: grounding with RAG and citations, post-generation verification, an allowed abstention, tools for maths and lookups, and evals that reward "I don’t know". Tune the effort to the risk of the use case.'],
  ['c', 'Find unsupported numbers', 'Write `unsupported_numbers(answer, sources)` returning the list of numbers (runs of digits) that appear in `answer` but in none of the `sources` strings, in order of first appearance, without duplicates.', `def unsupported_numbers(answer, sources):
    return []`, `assert unsupported_numbers("Refunds within 60 days, fee 5.", ["Refunds within 30 days.", "Fee is 5 EUR."]) == ["60"]
assert unsupported_numbers("Open 9 to 17, 7 days.", ["Open 9 to 17 every day."]) == ["7"]
assert unsupported_numbers("3 and 3 and 4", []) == ["3", "4"]
assert unsupported_numbers("No numbers here", ["1"]) == []`, "import re\n\ndef unsupported_numbers(answer, sources):\n    known = set()\n    for s in sources:\n        known.update(re.findall(r\"\\d+\", s))\n    out = []\n    for n in re.findall(r\"\\d+\", answer):\n        if n not in known and n not in out:\n            out.append(n)\n    return out"],
  ['c', 'Self-consistency vote', 'Write `vote(samples, threshold=0.6)` returning the most common answer if its share of `samples` is at least `threshold`, else the string `I don\'t know`. Break ties by first appearance.', `def vote(samples, threshold=0.6):
    return samples[0]`, `assert vote(["Paris", "Paris", "Lyon", "Paris", "Paris"]) == "Paris"
assert vote(["a", "b", "c"]) == "I don't know"
assert vote(["a", "b", "a", "b"], threshold=0.5) == "a"
assert vote(["x", "x", "y"], threshold=0.7) == "I don't know"`, `def vote(samples, threshold=0.6):
    best = max(samples, key=lambda s: (samples.count(s), -samples.index(s)))
    if samples.count(best) / len(samples) >= threshold:
        return best
    return "I don't know"`],
  ['c', 'Abstention-aware eval score', 'Write `eval_score(results, wrong_penalty=1.0)` where each result is "right", "wrong" or "idk". Right scores +1, idk scores 0, wrong scores −wrong_penalty. Return the mean score as a float (0.0 for an empty list).', `def eval_score(results, wrong_penalty=1.0):
    return results.count("right") / max(len(results), 1)`, `r = ["right"] * 6 + ["wrong"] * 2 + ["idk"] * 2
assert abs(eval_score(r) - 0.4) < 1e-9
assert abs(eval_score(r, wrong_penalty=0.0) - 0.6) < 1e-9
assert eval_score([]) == 0.0
assert eval_score(["idk", "idk"]) > eval_score(["wrong", "right"], wrong_penalty=2.0)`, `def eval_score(results, wrong_penalty=1.0):
    if not results:
        return 0.0
    total = 0.0
    for r in results:
        if r == "right":
            total += 1
        elif r == "wrong":
            total -= wrong_penalty
    return total / len(results)`],
],
};
