// Test Yourself · Module 01 · LLM Foundations
export default {
'tokens': [
  ['m', 'Why does an LLM work on tokens instead of raw text?', ['Tokens compress text so it can be encrypted', 'A neural network only does arithmetic on numbers, so text must become integer IDs first', 'Tokens make the model forget spelling on purpose', 'Providers need tokens only for billing'], 1, 'The model never sees characters. The tokenizer turns text into token IDs, and everything downstream (limits, cost, speed) is measured in tokens.'],
  ['m', 'What is the main weakness of a word-level vocabulary (one ID per word)?', ['Sequences become 4–5× longer', 'It cannot represent punctuation at all', 'New words, names, typos and code have no ID, and the vocabulary explodes', 'It is slower to look up'], 2, 'Word vocabularies cannot cover every word that will ever appear; they hit out-of-vocabulary problems.'],
  ['m', 'What is the main weakness of a character-level vocabulary?', ['It cannot represent emoji', 'It needs a separate tokenizer per language', 'It has too many unknown tokens', 'Every text becomes a very long sequence and the model must relearn spelling'], 3, 'One step per character makes sequences several times longer, which costs compute and context.'],
  ['m', 'How does Byte-Pair Encoding (BPE) decide which new token to create next?', ['It merges the most frequent pair of neighbouring symbols in the training text', 'It picks the longest word in the dictionary', 'It splits words at vowels', 'It asks the model which piece is most useful'], 0, 'BPE starts from bytes and repeatedly merges the most frequent adjacent pair into a new symbol.'],
  ['m', 'Why does a byte-level BPE tokenizer never meet an “unknown word”?', ['It has every word in its vocabulary', 'It can always fall back to individual bytes, using more tokens for rare text', 'It drops unknown words silently', 'It replaces them with a special <unk> token'], 1, 'Every possible text is a sequence of bytes, so rare words just split into smaller pieces.'],
  ['m', 'For English prose, which rule of thumb is about right?', ['1 token ≈ 1 character', '1 token ≈ 2 words', '1 token ≈ 4 characters ≈ ¾ of a word', '1 token ≈ 1 sentence'], 2, 'About 4 characters or ¾ of a word per token, so 100 tokens ≈ 75 words.'],
  ['m', 'Roughly how many tokens is a 3,000-word English article?', ['~750', '~2,250', '~12,000', '~4,000'], 3, 'Words ÷ 0.75 ≈ tokens: 3,000 ÷ 0.75 = 4,000.'],
  ['m', 'Why can `Hello`, ` hello` and `HELLO` be three different tokens?', ['Case, and a leading space, are part of the piece, so each spelling maps to its own entry', 'Tokenizers lowercase everything', 'Only the first one is valid', 'Tokenizers ignore spaces'], 0, 'The leading space is usually glued to the following word, and capitalisation changes the byte sequence.'],
  ['m', 'A support bot answers in Telugu instead of English. What usually happens to cost?', ['It stays the same, since meaning is the same', 'It rises, because the same meaning often takes 2–4× more tokens', 'It falls, because Telugu words are shorter', 'Providers charge per word, so nothing changes'], 1, 'Tokenizers are trained mostly on English, so other scripts split into more tokens: higher cost, slower answers, less context room.'],
  ['m', 'Why did older models answer “2” to “How many r’s are in strawberry?”', ['Their temperature was too high', 'The word is not in their training data', 'They see a few tokens like `str` + `aw` + `berry`, not individual letters', 'They round all counts down'], 2, 'Letters are hidden inside tokens, so character-level questions are hard; let the model call code for exact character work.'],
  ['m', 'Why do output tokens usually cost more than input tokens?', ['They are longer words', 'Providers add a profit margin only on output', 'They are generated one at a time, while input tokens are processed in parallel', 'Output tokens include the system prompt'], 2, 'Generation is sequential, one forward pass per token, so output is the expensive side; typically 3–5× the input price.'],
  ['m', 'Which of these is measured in tokens?', ['Only the bill', 'The bill, the context window and rate limits like tokens per minute', 'Only the context window', 'Only latency'], 1, 'Cost, context limits and throughput limits are all counted in tokens.'],
  ['m', 'You count a prompt with model A’s tokenizer, then send it to model B. What can go wrong?', ['The count can be 10–35% off, breaking tight limits or budgets', 'Nothing; all tokenizers agree', 'Model B rejects foreign token IDs', 'The text is encrypted differently'], 0, 'Each model family has its own vocabulary, so counts differ; use the target model’s tokenizer or the provider’s counting API.'],
  ['m', 'Which change is often the easiest 20–40% token saving on a data-heavy prompt?', ['Raising temperature', 'Adding more examples', 'Switching to uppercase text', 'Minifying JSON and dropping fields the model does not need'], 3, 'Pretty-printed JSON, whitespace runs and unused fields all cost tokens.'],
  ['m', 'When is the 4-characters-per-token estimate NOT good enough?', ['Comparing two design options', 'Napkin maths for a proposal', 'Enforcing a hard budget near the context limit or billing customers per token', 'Estimating a monthly order of magnitude'], 2, 'Count exactly when the number has consequences: near limits, per-token billing, or budget enforcement in code.'],
  ['m', 'Why is `len(text.split())` a bad token counter?', ['It is too slow', 'Words are not tokens: punctuation, rare words and non-English text split differently', 'It counts characters, not words', 'It only works on lists'], 1, 'Whitespace splitting ignores subword pieces entirely.'],
  ['m', 'What is a typical vocabulary size for a modern LLM tokenizer?', ['~50k–200k pieces', '~500 pieces', '~10 million pieces', 'Unlimited; it grows during use'], 0, 'Modern vocabularies are tens to a couple of hundred thousand entries, fixed after training.'],
  ['m', 'When is a model’s tokenizer learned?', ['Continuously, from each user’s prompts', 'Only during fine-tuning', 'Fresh for every API call', 'Once, from a large text sample, then frozen with the model'], 3, 'The tokenizer is built before model training and must stay identical afterwards, or the IDs would mean different things.'],
  ['m', 'Why do models often fumble long-number arithmetic like 1234567 × 89?', ['They have no maths training', 'Numbers are removed by the tokenizer', 'Numbers split into irregular token chunks, hiding digit positions', 'Temperature randomises digits'], 2, 'Irregular digit splits make column-wise arithmetic hard; a calculator tool is the reliable fix.'],
  ['m', 'Which input is most likely to “bloat” a prompt’s token count?', ['A short plain-English question', 'A base64-encoded image pasted as text', 'A one-line system prompt', 'A list of five keywords'], 1, 'Base64, long URLs and random strings tokenize poorly, often near one token per 1–3 characters.'],
  ['o', `def cost(in_tok, out_tok, in_price=3.0, out_price=15.0):
    return in_tok / 1e6 * in_price + out_tok / 1e6 * out_price
print(f"{cost(2000, 500):.4f}")`, ['0.0060', '0.0135', '0.0075', '0.0210'], 1, '2,000 × $3/M = $0.006 plus 500 × $15/M = $0.0075, total $0.0135.'],
  ['o', `text = "Unbelievable results!"
print(len(text), len(text) // 4)`, ['21 4', '22 5', '21 5', '2 21'], 2, '21 characters ÷ 4 ≈ 5 tokens, which matches the real tokenizer here.'],
  ['o', 'print(len("hello".encode("utf-8")), len("नमस्ते".encode("utf-8")))', ['5 6', '10 18', '5 12', '5 18'], 3, 'Devanagari code points take 3 bytes each in UTF-8; byte-level tokenizers start from these bytes, one reason Indic text costs more tokens.'],
  ['o', `from collections import Counter
words = ["l o w", "l o w e r", "l o w e s t"]
pairs = Counter()
for w in words:
    s = w.split()
    for a, b in zip(s, s[1:]):
        pairs[(a, b)] += 1
print(pairs.most_common(1))`, ['[((\'l\', \'o\'), 3)]', '[((\'o\', \'w\'), 2)]', '[((\'w\', \'e\'), 2)]', '[((\'l\', \'o\'), 1)]'], 0, 'Both (l, o) and (o, w) appear 3 times; Counter keeps insertion order for ties, so (l, o) comes first. This is the first BPE merge.'],
  ['o', `def merge(tokens, pair):
    out, i = [], 0
    while i < len(tokens):
        if i + 1 < len(tokens) and (tokens[i], tokens[i + 1]) == pair:
            out.append(tokens[i] + tokens[i + 1]); i += 2
        else:
            out.append(tokens[i]); i += 1
    return out
print(merge(list("lower"), ("l", "o")))`, ['[\'l\', \'o\', \'w\', \'e\', \'r\']', '[\'lo\', \'w\', \'e\', \'r\']', '[\'low\', \'e\', \'r\']', '[\'lower\']'], 1, 'One merge step replaces each occurrence of the pair with a joined symbol.'],
  ['o', `import json
d = {"id": 7, "tags": ["a", "b"]}
print(len(json.dumps(d, indent=2)), len(json.dumps(d, separators=(",", ":"))))`, ['39 25', '25 47', '47 25', '47 47'], 2, 'Pretty-printing adds newlines and indentation; compact separators strip every optional space. Fewer characters means fewer tokens.'],
  ['o', `words = 750
print(round(words / 0.75), round(words * 4 / 3 * 4))`, ['750 3000', '563 4000', '1000 3000', '1000 4000'], 3, '750 words ≈ 1,000 tokens ≈ 4,000 characters.'],
  ['o', `vocab = {"Hello": 1, " hello": 2, "HELLO": 3}
print([vocab[t] for t in ["HELLO", " hello", "Hello"]])`, ['[3, 2, 1]', '[1, 1, 1]', '[1, 2, 3]', '[3, 3, 3]'], 0, 'Each spelling, including the leading space, is a separate vocabulary entry with its own ID.'],
  ['o', `calls = 10_000
in_tok, out_tok = 1_500, 300
total = calls * (in_tok * 3 + out_tok * 15) / 1e6
print(total)`, ['45.0', '90.0', '180.0', '9.0'], 1, 'Per call: 1,500 × 3 + 300 × 15 = 9,000 micro-dollars = $0.009; × 10,000 calls = $90.'],
  ['o', `window, prompt = 200_000, 197_500
print(window - prompt)`, ['-2500', '197500', '2500', '0'], 2, 'Input and output share the window: only 2,500 tokens remain for the answer.'],
  ['o', `vocab = {"un", "believ", "able", "u", "n", "b", "e", "l", "i", "v", "a"}
def greedy(word):
    out = []
    while word:
        for n in range(len(word), 0, -1):
            if word[:n] in vocab:
                out.append(word[:n]); word = word[n:]; break
    return out
print(greedy("unbelievable"))`, ['[\'un\', \'believ\', \'able\']', '[\'u\', \'n\', \'believ\', \'able\']', '[\'unbelievable\']', '[\'un\', \'b\', \'e\', \'l\', \'i\', \'e\', \'v\', \'able\']'], 0, 'Longest-match-first finds the largest known piece at each position.'],
  ['o', `prices = {"in": 3.0, "out": 15.0}
print(prices["out"] / prices["in"])`, ['3.0', '0.2', '12.0', '5.0'], 3, 'Here output tokens cost 5× input tokens, a common ratio.'],
  ['t', 'Explain BPE tokenization in a few sentences, as you would in an interview.', `BPE builds a vocabulary from a large text sample before the model is trained. It starts from single bytes, counts every pair of neighbouring symbols, merges the most frequent pair into a new symbol, and repeats tens of thousands of times.
The result: frequent words become one token, rare words split into familiar pieces, and anything can fall back to bytes, so there are no unknown words, only more tokens.`],
  ['t', 'Why are tokens, not words, the unit you should design around in an LLM application?', `Price (per input and output token), context window size, rate limits (tokens per minute) and latency (output is generated token by token) are all measured in tokens.
Words map unevenly to tokens: prose is ~1.3 tokens per word, but code, numbers, JSON and non-English text can be far more. Budgeting in words gives wrong cost and limit estimates.`],
  ['t', 'Your product is launching in Hindi and Tamil. What token-related risks do you flag, and how do you plan for them?', `The same meaning can take 2–4× more tokens in these scripts, so cost per conversation, latency and context usage all rise, and limits are hit sooner.
Measure real token counts per language with the target model’s tokenizer on sample conversations, budget per language, consider models whose tokenizers handle Indic scripts better, and keep prompts and retrieved context lean.`],
  ['t', 'Why do LLMs struggle with “count the letters” or “reverse this word” tasks, and what is the robust fix?', `The model sees token IDs, not characters: “strawberry” may be three tokens, so the letters are hidden inside opaque units. Character-level operations require it to know each token’s spelling, which it only partially learned.
The robust fix is to give the model a code tool (or do it in code yourself) for exact character, string and arithmetic work, rather than hoping the model guesses correctly.`],
  ['t', 'When is a rough token estimate fine, and when must you count exactly? How do you count exactly?', `Estimates (1 token ≈ 4 characters ≈ ¾ word) are fine for design choices, cost forecasts and comparing options; they are within roughly 20% for English prose.
Count exactly near the context limit, when billing customers per token, or when code enforces a budget. Use the model’s own tokenizer (e.g. tiktoken for OpenAI models) or the provider’s token-counting endpoint; never split on spaces.`],
  ['t', 'Why do output tokens typically cost more than input tokens?', `Input tokens are processed in one parallel forward pass (prefill), so the GPU handles thousands of them at once efficiently.
Output tokens are generated one at a time, each needing its own forward pass that is limited by memory bandwidth, so each output token takes far more GPU time. Pricing reflects that, often at 3–5× the input rate.`],
  ['t', 'List three hidden sources of token bloat in prompts and how you would cut them.', `Pretty-printed JSON and long whitespace runs: minify and drop unused fields.
Base64 blobs, long URLs and random IDs: remove them or replace with short references.
Verbose boilerplate and repeated instructions: deduplicate, and move stable text into a cached prefix. Measure before and after with the real tokenizer.`],
  ['t', 'Compare word-level, character-level and subword tokenization.', `Word-level gives short sequences but a huge vocabulary that still misses new words, names and typos.
Character-level has a tiny vocabulary and no unknowns, but sequences become 4–5× longer and the model must learn spelling from scratch.
Subword (BPE, WordPiece, unigram) is the compromise: common words are single tokens, rare ones split into reusable pieces, and byte fallback covers everything.`],
  ['t', 'A teammate counted tokens with one model’s tokenizer and the request to another provider failed with a context-length error. Explain and fix.', `Different model families have different vocabularies, so the same text can differ by 10–35% in token count. The prompt fitted by the first count but not the second.
Count with the target model’s tokenizer or its counting API, reserve space for output and a safety margin, and handle the error by trimming or summarising context rather than retrying unchanged.`],
  ['t', 'Why can’t you swap a model’s tokenizer after the model is trained?', `The model learned an embedding and output row for each token ID. If the tokenizer changes, the same text produces different IDs, so the model receives meaningless inputs and its output probabilities map to the wrong pieces.
Tokenizer and model are a matched pair; changing the vocabulary requires at least retraining the embedding layers, in practice much more.`],
  ['c', 'One BPE merge step', 'Write `most_frequent_pair(words)` that takes a list of token lists and returns the most frequent adjacent pair as a tuple (ties: the pair seen first wins), and `merge(tokens, pair)` that returns a new list where every occurrence of the pair is joined into one string.', `def most_frequent_pair(words):
    return None

def merge(tokens, pair):
    return tokens`, `ws = [list("low"), list("lower"), list("newest")]
assert most_frequent_pair(ws) == ("l", "o")
assert merge(list("lower"), ("l", "o")) == ["lo", "w", "e", "r"]
assert merge(["a", "a", "a"], ("a", "a")) == ["aa", "a"]
assert most_frequent_pair([list("abab")]) == ("a", "b")
assert merge(list("xyz"), ("q", "r")) == ["x", "y", "z"]`, `def most_frequent_pair(words):
    counts = {}
    for w in words:
        for a, b in zip(w, w[1:]):
            counts[(a, b)] = counts.get((a, b), 0) + 1
    best = None
    for p, n in counts.items():
        if best is None or n > counts[best]:
            best = p
    return best

def merge(tokens, pair):
    out, i = [], 0
    while i < len(tokens):
        if i + 1 < len(tokens) and (tokens[i], tokens[i + 1]) == pair:
            out.append(tokens[i] + tokens[i + 1])
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out`],
  ['c', 'Napkin token and cost estimator', 'Write `estimate_tokens(text)` returning `ceil(len(text) / 4)` (0 for empty text), and `call_cost(prompt, out_tokens, in_price, out_price)` returning the dollar cost using the estimate for input; prices are per 1M tokens.', `def estimate_tokens(text):
    return len(text.split())

def call_cost(prompt, out_tokens, in_price, out_price):
    return 0`, `assert estimate_tokens("") == 0
assert estimate_tokens("abcd") == 1
assert estimate_tokens("abcde") == 2
assert estimate_tokens("Unbelievable results!") == 6
c = call_cost("x" * 4000, 500, 3.0, 15.0)
assert abs(c - (1000 * 3 + 500 * 15) / 1e6) < 1e-12`, `import math

def estimate_tokens(text):
    return math.ceil(len(text) / 4)

def call_cost(prompt, out_tokens, in_price, out_price):
    return estimate_tokens(prompt) / 1e6 * in_price + out_tokens / 1e6 * out_price`],
  ['c', 'Longest-match tokenizer', 'Write `tokenize(text, vocab)` that splits `text` greedily: at each position take the longest piece in `vocab`; if no piece matches, emit the single character. Return the list of pieces.', `def tokenize(text, vocab):
    return text.split()`, `v = {"un", "believ", "able", " res", "ults", "!"}
assert tokenize("unbelievable", v) == ["un", "believ", "able"]
assert tokenize("unbelievable results!", v) == ["un", "believ", "able", " res", "ults", "!"]
assert tokenize("xyz", v) == ["x", "y", "z"]
assert tokenize("", v) == []`, `def tokenize(text, vocab):
    out, i = [], 0
    while i < len(text):
        for n in range(len(text) - i, 0, -1):
            if text[i:i + n] in vocab:
                out.append(text[i:i + n])
                i += n
                break
        else:
            out.append(text[i])
            i += 1
    return out`],
],
'embeddings': [
  ['m', 'What does a token ID such as 10,447 tell the model about meaning?', ['That the token is royal', 'Nothing: IDs are arbitrary labels', 'Its frequency rank in English', 'Its part of speech'], 1, 'IDs identify pieces of text; meaning lives in the learned embedding vectors, not the ID numbers.'],
  ['m', 'What is an embedding?', ['A compressed copy of the text', 'A hash of the text', 'A learned vector of numbers that places text as a point in a high-dimensional space', 'A list of token IDs'], 2, 'Embeddings map tokens or whole texts to vectors, so that meaning becomes geometry.'],
  ['m', 'Which idea best explains why “coffee” and “tea” get similar vectors?', ['They have similar spellings', 'A human labelled them as similar', 'They have nearby token IDs', 'They appear in similar contexts (“a word is known by the company it keeps”)'], 3, 'Training nudges tokens used in similar contexts toward similar vectors.'],
  ['m', 'What does the classic “king − man + woman ≈ queen” show?', ['Relationships like gender appear as consistent directions in the space', 'Embeddings store dictionary definitions', 'Vectors can be added only for royal words', 'Embedding models perform symbolic reasoning'], 0, 'Differences between vectors encode relations (gender, tense, country→capital) that transfer across words.'],
  ['m', 'What does a sentence embedding model produce for a whole paragraph?', ['One vector per character', 'One vector for the whole text', 'A summary in plain text', 'A probability for each token'], 1, 'Models like text-embedding-3, Cohere Embed, BGE or E5 output a single vector per input text.'],
  ['m', '“How do I reset my password?” and “I forgot my login” share no words. Their sentence embeddings are likely…', ['Far apart', 'Identical', 'Close together, because they mean the same thing', 'Incomparable'], 2, 'Good sentence embeddings capture paraphrase and intent, not shared words.'],
  ['m', 'How are sentence embedding models usually trained?', ['On next-token prediction only', 'With hand-written similarity rules', 'By clustering a dictionary', 'Contrastively: pull matching pairs together and push unrelated texts in the batch apart'], 3, 'Contrastive training over many (query, match) pairs makes “close” mean “a good match for”.'],
  ['m', 'Why might a general embedding model not know that two of your product codes are related?', ['Similarity is defined by its training pairs, which never included your domain’s relations', 'Product codes are too short to embed', 'Embeddings ignore numbers entirely', 'It needs a higher temperature'], 0, 'What counts as “similar” comes from training data; domain-specific relations may be missing.'],
  ['m', 'How much memory do 1M float32 vectors of 1,536 dimensions need (raw)?', ['~600 MB', '~6 GB', '~60 GB', '~1.5 GB'], 1, '1,000,000 × 1,536 × 4 bytes ≈ 6.1 GB, before index overhead.'],
  ['m', 'What is Matryoshka representation learning useful for?', ['Encrypting vectors', 'Training without data', 'Truncating vectors to fewer dimensions with only a small quality loss', 'Making vectors sparse'], 2, 'Matryoshka-trained models put the most important information in the first dimensions, so you can cut storage and search cost.'],
  ['m', 'You switch from one embedding model to another. What must you do?', ['Nothing; vectors are universal', 'Only embed new documents with the new model', 'Re-embed all documents, because vectors from different models are not comparable', 'Normalise the old vectors'], 2, 'Each model defines its own space; never mix models in one index.'],
  ['m', 'Which pair is a classic failure case for embeddings?', ['“car” vs “automobile”', '“I am happy” vs “I am not happy”', '“reset password” vs “forgot login”', '“dog” vs “puppy”'], 1, 'Negations share words and topic, so they often embed close together despite opposite meanings.'],
  ['m', 'A user searches for error code “ERR-4012”. Why may pure embedding search fail?', ['Embeddings treat “ERR-4012” and “ERR-4021” as near-identical; exact IDs need keyword search', 'Codes cannot be embedded', 'Error codes are stop words', 'Embedding models reject hyphens'], 0, 'Exact identifiers are matched far better by lexical search; hybrid search combines both.'],
  ['m', 'Which question belongs in SQL rather than embedding search?', ['“Articles about refund policy”', '“How do I cancel?”', '“Docs similar to this one”', '“Orders over ₹5,000 placed last week”'], 3, 'Structured filters on numbers and dates are database queries, not semantic similarity.'],
  ['m', 'At $0.02 per million tokens, embedding 500M tokens costs about…', ['$0.10', '$1,000', '$10', '$100,000'], 2, '500 × $0.02 = $10, usually the cheapest part of a RAG system.'],
  ['m', 'At scale, which RAG cost usually grows larger than embedding the corpus?', ['The tokenizer', 'Vector storage and index memory', 'Prompt templates', 'Temperature tuning'], 1, 'Embedding is a one-off cheap job; storing and serving vectors in RAM-heavy indexes dominates.'],
  ['m', 'Typical embedding dimensionalities are…', ['384–3,072', '2–3', '100k–200k', 'Exactly 512 always'], 0, 'Common sizes: 384, 768, 1,024, 1,536, 3,072.'],
  ['m', 'Embedding vectors of a 2D chart in a lesson are…', ['The real vectors', 'The token IDs plotted', 'Random positions', 'A projection of hundreds of dimensions down to two, so a simplified view'], 3, 'Visualisations use projections (PCA, t-SNE, UMAP) that lose information.'],
  ['m', 'Why do embeddings transfer well to new tasks like clustering or classification?', ['They are retrained per task', 'They include labels', 'They encode general relations and topic, which many tasks reuse', 'They are sparse'], 2, 'A single general-purpose space supports search, clustering, deduplication and classification features.'],
  ['m', 'Halving embedding dimensions from 1,536 to 768 roughly…', ['Doubles storage', 'Halves storage and speeds up comparisons', 'Has no effect on storage', 'Makes vectors incompatible with cosine'], 1, 'Storage and distance-computation cost scale linearly with dimension.'],
  ['o', `import math
def cos(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))
print(round(cos([1, 0], [1, 1]), 3))`, ['1.0', '0.707', '0.5', '0.0'], 1, 'The angle is 45°, and cos 45° ≈ 0.707.'],
  ['o', `king, man, woman = [0.9, 0.8], [0.1, 0.8], [0.1, 0.2]
v = [k - m + w for k, m, w in zip(king, man, woman)]
print([round(x, 1) for x in v])`, ['[0.7, 0.2]', '[1.1, 1.8]', '[0.9, 0.2]', '[0.9, 1.4]'], 2, 'king − man + woman: 0.9 − 0.1 + 0.1 = 0.9 and 0.8 − 0.8 + 0.2 = 0.2, the “queen” region in this toy space.'],
  ['o', `vectors, dims, bytes_per = 1_000_000, 1536, 4
print(round(vectors * dims * bytes_per / 1e9, 1), "GB")`, ['0.6 GB', '1.5 GB', '61.4 GB', '6.1 GB'], 3, '1M × 1,536 × 4 bytes = 6.144 GB.'],
  ['o', `tokens = 1_000_000 * 500
print(tokens / 1e6 * 0.02)`, ['10.0', '0.01', '1000.0', '100.0'], 0, '500M tokens at $0.02 per million = $10.'],
  ['o', `docs = {"refund": [0.9, 0.1], "shipping": [0.1, 0.9], "returns": [0.8, 0.3]}
q = [1.0, 0.2]
score = {k: sum(a * b for a, b in zip(v, q)) for k, v in docs.items()}
print(max(score, key=score.get), round(score["returns"], 2))`, ['returns 0.86', 'refund 0.86', 'refund 0.92', 'shipping 0.28'], 1, 'Dot products: refund 0.92, returns 0.86, shipping 0.28; refund wins.'],
  ['o', `v = [3.0, 4.0]
n = sum(x * x for x in v) ** 0.5
print(n, [x / n for x in v])`, ['25.0 [0.12, 0.16]', '7.0 [0.43, 0.57]', '5.0 [0.6, 0.8]', '5.0 [3.0, 4.0]'], 2, 'The length is 5; dividing by it gives a unit vector.'],
  ['o', `full = [0.5, 0.5, 0.5, 0.5, 0.1, 0.1]
short = full[:3]
print(len(full), len(short), len(short) * 4, "bytes")`, ['3 6 12 bytes', '6 3 24 bytes', '6 6 24 bytes', '6 3 12 bytes'], 3, 'Truncating (Matryoshka-style) keeps the first dimensions; 3 float32 values = 12 bytes.'],
  ['o', `a = {"happy": 1, "i": 1, "am": 1}
b = {"happy": 1, "i": 1, "am": 1, "not": 1}
shared = len(a.keys() & b.keys())
print(shared, round(shared / len(a.keys() | b.keys()), 2))`, ['3 0.75', '4 1.0', '3 1.0', '0 0.0'], 0, 'Overlap is 3 of 4 words: texts with opposite meanings look 75% the same by words, which is why negation trips similarity.'],
  ['o', `index = {"model": "small-v1", "dim": 3}
new_vec = [0.1, 0.2, 0.3, 0.4]
try:
    assert len(new_vec) == index["dim"], "dimension mismatch"
except AssertionError as e:
    print("rejected:", e)`, ['rejected:', 'rejected: dimension mismatch', 'AssertionError: dimension mismatch', '(no output)'], 1, 'A vector from a different model often has a different dimension; guard the index so models never mix.'],
  ['o', `import math
a, b = [1, 2, 3], [2, 4, 6]
dot = sum(x * y for x, y in zip(a, b))
print(dot, round(dot / (math.hypot(*a) * math.hypot(*b)), 3))`, ['14 1.0', '28 0.5', '28 1.0', '28 2.0'], 2, 'b points the same way as a (twice as long), so cosine is 1 though the dot product is 28.'],
  ['o', `pts = {"apple": (1, 1), "banana": (1, 2), "truck": (9, 9)}
def d(p, q): return ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2) ** 0.5
print(sorted(pts, key=lambda k: d(pts[k], (1, 1.4))))`, ['[\'apple\', \'banana\', \'truck\']', '[\'banana\', \'apple\', \'truck\']', '[\'truck\', \'banana\', \'apple\']', '[\'apple\', \'truck\', \'banana\']'], 0, 'Distance to (1, 1.4): apple 0.4, banana 0.6, truck far away.'],
  ['o', `dims = [384, 768, 1536, 3072]
print([d * 4 // 1024 for d in dims])`, ['[4, 8, 16, 32]', '[1, 2, 6, 12]', '[384, 768, 1536, 3072]', '[1, 3, 6, 12]'], 3, 'Kilobytes per float32 vector, rounded down: 1.5 → 1, 3, 6, 12.'],
  ['t', 'Explain embeddings to a non-ML engineer and say why they make semantic search possible.', `An embedding model turns a piece of text into a list of numbers, a point in a space with hundreds or thousands of dimensions. It is trained so that texts with similar meaning land close together, even when they share no words.
Search by meaning then becomes “find the nearest points”: embed documents once, embed each query, and return the closest documents. Vector indexes make that fast at scale.`],
  ['t', 'What do embeddings capture well, what do they miss, and how do you cover the gaps?', `They capture topic, paraphrase and intent well: “reset password” matches “forgot login”.
They miss negation (“happy” vs “not happy”), exact identifiers (SKUs, error codes, names), numbers and structured constraints. Cover the gaps with hybrid search (add BM25 keyword matching), metadata filters or SQL for structured conditions, and a reranker; and test retrieval on those hard cases.`],
  ['t', 'How are sentence embedding models trained, and why does that matter when you choose one?', `They are trained contrastively on pairs that should match (question and answer, title and article, paraphrases): matched vectors are pulled together and other texts in the batch pushed apart.
So “similar” means whatever the training pairs taught. A model trained on web Q&A may rank your domain poorly; benchmark candidate models on your own queries and documents before choosing, and consider fine-tuning on in-domain pairs.`],
  ['t', 'Your team wants to upgrade the embedding model. What is the migration plan?', `Vectors from different models live in different spaces, so every document must be re-embedded; mixing models in one index breaks similarity.
Build a new index in parallel (backfill with a batch job), evaluate retrieval quality on a labelled query set against the old one, switch reads atomically (alias or config flag), keep the old index for rollback, then delete it. Store the model name and version with each index.`],
  ['t', 'How do dimensionality choices affect cost and quality? Mention Matryoshka embeddings.', `More dimensions can capture finer distinctions, but storage, RAM and distance computation all grow linearly: 1,536 float32 dims is 6 KB per vector, about 6 GB per million vectors.
Matryoshka-trained models put the most useful information in the leading dimensions, so you can truncate to 512 or 256 with a small quality loss, cutting memory and latency. Measure recall on your data before choosing.`],
  ['t', 'Estimate the cost of embedding and storing a 1M-chunk knowledge base. Where does the money go?', `At ~500 tokens per chunk, 500M tokens at $0.02 per million costs about $10, once. Each query adds a tiny embedding call.
Storage is the larger, ongoing cost: 1M × 1,536 × 4 bytes ≈ 6 GB raw, more with index overhead, often held in RAM. Truncating dimensions or quantizing vectors reduces it.`],
  ['t', 'What is the difference between a token embedding inside an LLM and a sentence embedding from an embedding model?', `A token embedding is the input vector for one token, looked up from the LLM’s embedding table; it is static (the same for “bank” in every sentence) and is then transformed by attention layers.
A sentence embedding is a single vector for a whole text, produced by a model trained specifically (usually contrastively) so that distances between texts reflect how well they match. That is what retrieval uses.`],
  ['t', 'When would you NOT use embeddings for a retrieval or classification problem?', `For exact identifiers (order numbers, SKUs, error codes), keyword search is more precise. For structured questions over numbers and dates, use SQL.
For a handful of fixed labels with plenty of examples, a small trained classifier or an LLM prompt may beat nearest-neighbour on embeddings. Often the answer is a combination, such as hybrid search.`],
  ['t', 'Why must every vector in one index come from the same embedding model?', `Each model learns its own coordinate system: dimension 17 of one model has no relation to dimension 17 of another, and even dimensionalities differ.
Comparing vectors across models produces meaningless scores, so retrieval silently degrades. Record the model and version alongside each index and re-embed everything on a change.`],
  ['t', 'Explain how vector arithmetic like king − man + woman ≈ queen arises, and why it matters practically.', `During training, consistent relationships between words appear in many contexts, so the model learns them as consistent offsets: the man→woman step points the same way as king→queen.
Practically this shows embeddings encode relations, not just closeness, which is why one general-purpose space transfers to search, clustering, analogy and classification tasks. Real spaces are noisy, so analogies hold approximately.`],
  ['c', 'Cosine similarity and top-k', 'Write `cosine(a, b)` (return 0.0 if either vector has zero length) and `top_k(query, docs, k)` where `docs` is a dict of name → vector; return the k names with the highest cosine to `query`, best first (ties: name order).', `def cosine(a, b):
    return sum(x * y for x, y in zip(a, b))

def top_k(query, docs, k):
    return list(docs)[:k]`, `import math
assert abs(cosine([1, 0], [1, 1]) - 1 / math.sqrt(2)) < 1e-9
assert cosine([0, 0], [1, 1]) == 0.0
assert abs(cosine([1, 2], [2, 4]) - 1.0) < 1e-9
docs = {"a": [0, 1], "b": [1, 0.1], "c": [1, 1]}
assert top_k([1, 0], docs, 2) == ["b", "c"]
assert top_k([0, 1], docs, 1) == ["a"]`, `import math

def cosine(a, b):
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return sum(x * y for x, y in zip(a, b)) / (na * nb)

def top_k(query, docs, k):
    return sorted(docs, key=lambda n: (-cosine(query, docs[n]), n))[:k]`],
  ['c', 'Normalise and truncate', 'Write `normalize(v)` returning a unit-length copy of `v` (a zero vector stays as zeros), and `truncate(v, d)` returning the first `d` dimensions re-normalised to unit length, as you would with Matryoshka embeddings.', `def normalize(v):
    return v

def truncate(v, d):
    return v[:d]`, `import math
n = normalize([3, 4])
assert abs(n[0] - 0.6) < 1e-9 and abs(n[1] - 0.8) < 1e-9
assert normalize([0, 0]) == [0, 0]
t = truncate([3, 4, 100], 2)
assert abs(t[0] - 0.6) < 1e-9 and len(t) == 2
assert abs(math.hypot(*truncate([1, 2, 3, 4], 3)) - 1) < 1e-9`, `import math

def normalize(v):
    n = math.sqrt(sum(x * x for x in v))
    if n == 0:
        return [0 for _ in v]
    return [x / n for x in v]

def truncate(v, d):
    return normalize(v[:d])`],
  ['c', 'Guard an index against mixed models', 'Write a class `Index(model, dim)` with `add(name, vec, model)` that raises `ValueError` if `model` differs from the index model or `len(vec) != dim`, and `search(vec, model)` that applies the same check and returns the name of the stored vector with the highest dot product (None if empty).', `class Index:
    def __init__(self, model, dim):
        self.items = {}

    def add(self, name, vec, model):
        self.items[name] = vec

    def search(self, vec, model):
        return None`, `ix = Index("e5", 2)
ix.add("a", [1, 0], "e5")
ix.add("b", [0, 1], "e5")
assert ix.search([0.2, 0.9], "e5") == "b"
for bad in [lambda: ix.add("c", [1, 0], "bge"), lambda: ix.add("c", [1, 0, 0], "e5"), lambda: ix.search([1, 0], "bge")]:
    try:
        bad()
        raise SystemExit("no error")
    except ValueError:
        pass
assert Index("e5", 2).search([1, 0], "e5") is None`, `class Index:
    def __init__(self, model, dim):
        self.model, self.dim, self.items = model, dim, {}

    def _check(self, vec, model):
        if model != self.model or len(vec) != self.dim:
            raise ValueError("vector does not match this index")

    def add(self, name, vec, model):
        self._check(vec, model)
        self.items[name] = vec

    def search(self, vec, model):
        self._check(vec, model)
        best, score = None, None
        for n, v in self.items.items():
            s = sum(a * b for a, b in zip(vec, v))
            if score is None or s > score:
                best, score = n, s
        return best`],
],
'attention': [
  ['m', 'Why isn’t a static token embedding enough to understand “bank” in “river bank”?', ['The embedding is too short', 'It has no position', 'Banks are rare tokens', 'It is the same vector in every sentence; context must update it'], 3, 'Static embeddings know what a word can mean; attention works out what it means here.'],
  ['m', 'What problem did RNNs have that attention solves?', ['They squeezed everything into one memory vector read left to right, losing long-distance links', 'They could not process numbers', 'They were too parallel', 'They had no vocabulary'], 0, 'Attention lets any token link directly to any other, however far apart.'],
  ['m', 'In attention, the query of a token represents…', ['The information it passes on', 'What it is looking for', 'Its position only', 'Its token ID'], 1, 'Queries are compared with keys (what each token offers); values carry the information that gets mixed.'],
  ['m', 'Which formula is scaled dot-product attention?', ['softmax(Q + K) · V', 'Q·K·V / d', 'softmax(Q·Kᵀ / √d) · V', 'sigmoid(Q·V) · K'], 2, 'Query–key scores, scaled by √d, softmaxed into weights, which then mix the values.'],
  ['m', 'Why divide the scores by √d?', ['To make them integers', 'To apply the causal mask', 'To normalise the values', 'To keep dot products from growing with dimension and saturating the softmax'], 3, 'Large dot products push softmax toward one-hot, giving tiny gradients; scaling keeps them in a useful range.'],
  ['m', 'After softmax, each row of attention weights…', ['Sums to 1', 'Sums to the number of tokens', 'Contains only 0s and 1s', 'Is the same for every token'], 0, 'Each token distributes 100% of its attention across the tokens it can see.'],
  ['m', 'In “The animal didn’t cross the street because it was too tired”, “it” attends mostly to…', ['street', 'animal', 'tired', 'because'], 1, 'Its query matches “animal” strongly; change “tired” to “wide” and the focus shifts to “street”.'],
  ['m', 'Who wrote the rule that “it” refers to the street when the street is “too wide”?', ['A linguist, as a grammar rule', 'The tokenizer', 'Nobody: the weights learned it from billions of sentences', 'The system prompt'], 2, 'Attention patterns are computed fresh per input from learned weights.'],
  ['m', 'What is multi-head attention?', ['One head repeated for each layer', 'Attention with multiple softmaxes per row', 'Attention over multiple documents', 'Several attention computations in parallel, each free to track different relations'], 3, 'Heads can specialise in references, syntax, position and more; their outputs are combined.'],
  ['m', 'A transformer layer consists of…', ['Attention followed by a feed-forward network (with residuals and normalisation)', 'Only attention', 'Tokenizer then embedding', 'A recurrent cell'], 0, 'Layers stack attention + feed-forward blocks; large models have ~32–128 of them.'],
  ['m', 'Without position information, attention would treat “dog bites man” and “man bites dog”…', ['Alike, since it compares a set of vectors', 'Differently', 'As errors', 'As the same token'], 0, 'Attention itself is order-agnostic; positions (today usually RoPE) are added in.'],
  ['m', 'What does RoPE (rotary position embedding) do?', ['Adds random noise to tokens', 'Removes positional information', 'Sorts tokens by position', 'Rotates queries and keys by a position-dependent angle so scores reflect relative distance'], 3, 'Rotation makes the query–key dot product depend on how far apart tokens are.'],
  ['m', 'What does the causal mask in a GPT-style model do?', ['Hides rare tokens', 'Masks the system prompt', 'Lets each token attend only to itself and earlier tokens', 'Randomly drops attention weights'], 2, 'It prevents peeking at the future, matching next-token prediction training.'],
  ['m', 'What does the final layer produce at the last position?', ['The full answer', 'A probability for every token in the vocabulary', 'The attention weights', 'A sentence embedding'], 1, 'Generation picks one token from that distribution, appends it and runs again.'],
  ['m', 'Going from 11 to 100,000 tokens, attention pairs per head per layer grow from 121 to…', ['~10 billion', '~1 million', '~100,000', '~1 trillion'], 0, 'n² pairs: 100,000² = 10¹⁰.'],
  ['m', 'Doubling the prompt length roughly does what to attention work?', ['Doubles it', 'Halves it', 'Leaves it unchanged', 'Quadruples it'], 3, 'Attention is quadratic in sequence length.'],
  ['m', 'Which techniques help long-context models cope with attention cost?', ['Higher temperature and top-p', 'Bigger tokenizers', 'FlashAttention and KV caching', 'Removing the softmax'], 2, 'FlashAttention computes attention memory-efficiently; the KV cache avoids recomputing past keys and values.'],
  ['m', 'A long prompt’s model follows the first rule and forgets the last. A likely cause is…', ['Temperature too low', 'Attention dilution across a huge context', 'Tokenizer mismatch', 'Too few heads'], 1, 'Spreading attention over many tokens and distractors weakens any one instruction; shorter, focused context helps most.'],
  ['m', 'For an application developer calling a hosted model, the most useful attention knowledge is…', ['Its consequences: long prompts cost more, start slower, and relevant text should be short and well placed', 'How to edit attention heads', 'How to retrain RoPE', 'Writing custom CUDA kernels'], 0, 'You rarely touch attention itself; you manage what goes into the context.'],
  ['m', 'Why can a question placed after a long document still use the document?', ['Because of the system prompt', 'Because attention runs backwards', 'Because the document is cached', 'The causal mask lets later tokens attend to all earlier ones'], 3, 'Tokens look back; that is also why an early instruction cannot see text that comes after it.'],
  ['o', `import math
def softmax(xs):
    m = max(xs)
    e = [math.exp(x - m) for x in xs]
    s = sum(e)
    return [round(v / s, 2) for v in e]
print(softmax([2.0, 1.0, 0.0]))`, ['[0.33, 0.33, 0.33]', '[0.5, 0.33, 0.17]', '[1.0, 0.0, 0.0]', '[0.67, 0.24, 0.09]'], 3, 'Softmax turns scores into weights that sum to 1, exaggerating the top score.'],
  ['o', `for n in (11, 1_000, 100_000):
    print(n, n * n)`, [`11 121
1000 1000000
100000 10000000000`, `11 22
1000 2000
100000 200000`, `11 121
1000 100000
100000 1000000000`, `11 121
1000 1000000
100000 1000000000`], 0, 'Attention compares every token with every token: n² pairs.'],
  ['o', `import math
q = [1.0, 0.0]
keys = {"animal": [2.0, 0.0], "street": [0.0, 2.0]}
scores = {k: sum(a * b for a, b in zip(q, v)) / math.sqrt(2) for k, v in keys.items()}
print({k: round(s, 3) for k, s in scores.items()})`, ['{\'animal\': 2.0, \'street\': 0.0}', '{\'animal\': 1.414, \'street\': 0.0}', '{\'animal\': 1.0, \'street\': 0.0}', '{\'animal\': 0.707, \'street\': 0.707}'], 1, 'Scaled dot product: 2 ÷ √2 ≈ 1.414 for animal, 0 for street.'],
  ['o', `n = 4
mask = [[1 if j <= i else 0 for j in range(n)] for i in range(n)]
for row in mask:
    print(row)`, [`[1, 1, 1, 1]
[1, 1, 1, 1]
[1, 1, 1, 1]
[1, 1, 1, 1]`, `[1, 1, 1, 1]
[0, 1, 1, 1]
[0, 0, 1, 1]
[0, 0, 0, 1]`, `[1, 0, 0, 0]
[1, 1, 0, 0]
[1, 1, 1, 0]
[1, 1, 1, 1]`, `[0, 0, 0, 0]
[1, 0, 0, 0]
[1, 1, 0, 0]
[1, 1, 1, 0]`], 2, 'A causal mask is lower-triangular: token i sees tokens 0..i.'],
  ['o', `weights = [0.71, 0.08, 0.21]
values = [[1.0, 0.0], [0.0, 1.0], [0.5, 0.5]]
mix = [round(sum(w * v[d] for w, v in zip(weights, values)), 3) for d in range(2)]
print(mix, round(sum(weights), 2))`, ['[0.815, 0.185] 0.99', '[0.71, 0.08] 1.0', '[1.0, 1.0] 1.0', '[0.815, 0.185] 1.0'], 3, 'The output is a weighted mix of values: mostly “animal”.'],
  ['o', `import math
def softmax(xs):
    e = [math.exp(x) for x in xs]
    return [round(v / sum(e), 3) for v in e]
print(softmax([1.0, 0.0]), softmax([10.0, 0.0]))`, ['[0.731, 0.269] [1.0, 0.0]', '[0.5, 0.5] [0.5, 0.5]', '[0.731, 0.269] [0.731, 0.269]', '[1.0, 0.0] [1.0, 0.0]'], 0, 'Large scores saturate softmax toward one-hot; that is why scores are scaled by √d.'],
  ['o', `import math
print(round(math.sqrt(64), 1), round(math.sqrt(128), 1))`, ['8.0 16.0', '8.0 11.3', '64.0 128.0', '4.0 8.0'], 1, 'Head dimension 64 → divide scores by 8; 128 → by ≈11.3.'],
  ['o', `layers, heads, n = 80, 64, 8_000
print(f"{layers * heads * n * n:,}")`, ['5,120,000,000', '40,960,000', '327,680,000,000', '327,680,000'], 2, '80 × 64 × 8,000² ≈ 3.3 × 10¹¹ query–key scores for one forward pass over the prompt.'],
  ['o', `import math
xs = [3.0, 1.0]
m = max(xs)
e = [math.exp(x - m) for x in xs]
print([round(v / sum(e), 3) for v in e])`, ['[0.5, 0.5]', '[0.75, 0.25]', '[1.0, 0.0]', '[0.881, 0.119]'], 3, 'Subtracting the max does not change softmax but avoids overflow.'],
  ['o', `tokens = ["The", "cat", "sat"]
for i, t in enumerate(tokens):
    print(t, "sees", tokens[:i + 1])`, [`The sees ['The']
cat sees ['The', 'cat']
sat sees ['The', 'cat', 'sat']`, `The sees ['The', 'cat', 'sat']
cat sees ['The', 'cat', 'sat']
sat sees ['The', 'cat', 'sat']`, `The sees []
cat sees ['The']
sat sees ['The', 'cat']`, `The sees ['sat']
cat sees ['cat', 'sat']
sat sees ['The', 'cat', 'sat']`], 0, 'Under a causal mask each token attends to itself and everything before it.'],
  ['o', `a, b = 4_000, 8_000
print(b * b / (a * a))`, ['8.0', '2.0', '4.0', '16.0'], 2, 'Twice the tokens, four times the attention work.'],
  ['o', `heads, d_model = 32, 4096
print(d_model // heads)`, ['64', '128', '4096', '32'], 1, 'Each head typically works in d_model ÷ heads dimensions: 4096 ÷ 32 = 128.'],
  ['t', 'Explain queries, keys and values using the sentence “The animal didn’t cross the street because it was too tired.”', `Each token produces a query (what it is looking for), a key (what it offers to others) and a value (the information it passes on). For “it”, its query is compared with every token’s key; the scores are scaled and softmaxed into weights that sum to 1.
“animal” matches strongly (say 71%), “street” weakly, so the new vector for “it” is mostly the value of “animal”: “it” now means the animal. Change “tired” to “wide” and the weights shift to “street”, with no rule written by anyone.`],
  ['t', 'Why is attention quadratic in sequence length, and what does that mean for application builders?', `Every token computes a score against every token it can see: n tokens produce about n² scores per head per layer, so doubling the prompt roughly quadruples that work (and the memory for the scores, unless optimised).
For builders: long prompts are slower to start and cost more, so send what is needed, not everything; and long-context serving relies on optimisations like FlashAttention and the KV cache.`],
  ['t', 'What is the causal mask and why do GPT-style models need it?', `It is a lower-triangular mask applied to attention scores so token i can attend only to tokens 0..i; future positions get −∞ before softmax.
GPT-style models are trained to predict the next token at every position in parallel. Without the mask, each position could see the answer it is supposed to predict. A consequence: instructions early in a prompt cannot see text that comes after them.`],
  ['t', 'How does a transformer know word order if attention compares a set of vectors?', `Attention is permutation-invariant on its own, so position information is injected. Early transformers added sinusoidal or learned position embeddings; most modern LLMs use RoPE, rotating query and key vectors by angles that depend on position so that their dot product reflects relative distance.
Position schemes also limit length: positions far beyond those seen in training make attention unreliable unless the scheme is scaled or extended.`],
  ['t', 'Why have multiple heads and many layers rather than one big attention operation?', `Different heads can attend for different reasons at the same time: one tracks references, another syntax, another nearby tokens. A single head would have to average these patterns into one set of weights.
Stacking layers (attention plus feed-forward, with residual connections) lets each layer refine the representations from the previous one, building increasingly abstract features. Capability emerges from this depth.`],
  ['t', 'Describe the generation loop of a decoder-only LLM.', `The prompt is run through the transformer; at the final position the output vector is projected to logits over the whole vocabulary and turned into probabilities.
A sampler picks one token, it is appended to the sequence, and the model runs again to produce the next distribution. This repeats until a stop token or the max-token limit. With a KV cache, each new step only processes the newest token against cached keys and values.`],
  ['t', 'What are the practical failure modes of attention over very long contexts?', `Dilution: with 100k tokens, attention spread over many tokens means any one relevant sentence gets little weight, and lookalike distractors steal it. Length limits: positions far beyond the trained length degrade. Order effects: an instruction can work at the end of a prompt but be weaker at the start of a very long one.
In applications this looks like forgotten rules or a plausible but wrong passage being used; shorter, focused context fixes more of these than rewording.`],
  ['t', 'Why is the score divided by √d before softmax?', `For random vectors, the dot product’s variance grows with dimension d, so raw scores get large as heads get wider.
Large inputs push softmax toward a one-hot distribution, where gradients are tiny and training stalls. Dividing by √d keeps the scores’ scale roughly constant, keeping attention soft and trainable.`],
  ['t', 'How deep should an AI application engineer go on attention, and when should they go deeper?', `For calling hosted models, know the consequences: cost and latency grow with context, the model’s “memory” is only the current context, placement and focus of relevant text matter, and attention explains lost-in-the-middle effects.
Go deeper (heads, RoPE scaling, FlashAttention, KV cache memory) when self-hosting, fine-tuning, optimising inference, or interviewing for model-level roles.`],
  ['t', 'Contrast an RNN with a transformer for long-range dependencies and training speed.', `An RNN reads tokens one by one and carries a fixed-size hidden state, so information from far back must survive many updates and is often lost; training is sequential.
A transformer lets each token attend directly to any earlier token in one step, so long-range links are easy, and all positions are processed in parallel during training, which made scaling to huge datasets practical. The cost is quadratic attention in sequence length.`],
  ['c', 'Softmax that never overflows', 'Write `softmax(xs)` that returns probabilities summing to 1 and works for large inputs like `[1000, 1000]` (subtract the max first). An empty list returns `[]`.', `import math

def softmax(xs):
    e = [math.exp(x) for x in xs]
    return [v / sum(e) for v in e]`, `r = softmax([1000.0, 1000.0])
assert abs(r[0] - 0.5) < 1e-9
r = softmax([2.0, 1.0, 0.0])
assert abs(sum(r) - 1) < 1e-9 and r[0] > r[1] > r[2]
assert softmax([]) == []
assert abs(softmax([5.0])[0] - 1.0) < 1e-12`, `import math

def softmax(xs):
    if not xs:
        return []
    m = max(xs)
    e = [math.exp(x - m) for x in xs]
    s = sum(e)
    return [v / s for v in e]`],
  ['c', 'Scaled dot-product attention', 'Write `attention(Q, K, V, causal=False)` with lists of vectors. For each query i, score every key j as dot(Q[i], K[j]) / sqrt(d); if `causal`, ignore keys with j > i; softmax the scores; return the list of output vectors (weighted sums of V).', `def attention(Q, K, V, causal=False):
    return V`, `out = attention([[1, 0]], [[1, 0], [0, 1]], [[10, 0], [0, 10]])
assert out[0][0] > out[0][1]
c = attention([[0, 0], [0, 0]], [[0, 0], [0, 0]], [[2, 0], [0, 4]], causal=True)
assert c[0] == [2.0, 0.0]
assert abs(c[1][0] - 1.0) < 1e-9 and abs(c[1][1] - 2.0) < 1e-9
nc = attention([[0, 0]], [[0, 0], [0, 0]], [[2, 0], [0, 4]])
assert abs(nc[0][0] - 1.0) < 1e-9`, `import math

def attention(Q, K, V, causal=False):
    d = len(Q[0])
    out = []
    for i, q in enumerate(Q):
        js = [j for j in range(len(K)) if not causal or j <= i]
        s = [sum(a * b for a, b in zip(q, K[j])) / math.sqrt(d) for j in js]
        m = max(s)
        e = [math.exp(x - m) for x in s]
        t = sum(e)
        w = [x / t for x in e]
        out.append([sum(w[n] * V[j][c] for n, j in enumerate(js)) for c in range(len(V[0]))])
    return out`],
  ['c', 'Attention cost calculator', 'Write `attention_scores(n_tokens, layers, heads, causal=False)` returning how many query–key scores one forward pass computes: n² per head per layer, or n·(n+1)/2 when causal (only j ≤ i). Return an int.', `def attention_scores(n_tokens, layers, heads, causal=False):
    return n_tokens * layers * heads`, `assert attention_scores(11, 1, 1) == 121
assert attention_scores(4, 1, 1, causal=True) == 10
assert attention_scores(1000, 2, 3) == 6_000_000
assert attention_scores(100_000, 1, 1) == 10_000_000_000
assert isinstance(attention_scores(3, 1, 1, causal=True), int)`, `def attention_scores(n_tokens, layers, heads, causal=False):
    per = n_tokens * (n_tokens + 1) // 2 if causal else n_tokens * n_tokens
    return per * layers * heads`],
],
'sampling': [
  ['m', 'What does the model output at each generation step?', ['One chosen word', 'A sentence embedding', 'A score (logit) for every token in the vocabulary, turned into probabilities', 'The top-3 tokens only'], 2, 'The model scores all options; a separate sampling step picks one.'],
  ['m', 'What is greedy decoding?', ['Picking randomly in proportion to probability', 'Always picking the single most likely token (temperature 0)', 'Picking from the top 40 tokens', 'Generating several answers and voting'], 1, 'Greedy takes the argmax every step: consistent, but can be bland or repetitive.'],
  ['m', 'Which task suits temperature 0–0.2?', ['JSON extraction or classification with one right answer', 'Brainstorming ten taglines', 'Writing poetry', 'Generating varied test data'], 0, 'Low temperature favours the most likely tokens, which suits tasks with a single correct output.'],
  ['m', 'You ask for ten taglines at temperature 0 in ten separate calls. What do you likely get?', ['Ten different taglines', 'Random nonsense', 'An error', 'Essentially the same tagline ten times'], 3, 'Greedy decoding returns the same most-likely sequence each time.'],
  ['m', 'How does temperature change the distribution?', ['It adds noise to the output text', 'It removes tokens below a threshold', 'It divides the logits before softmax: low T sharpens, high T flattens', 'It changes the model’s weights'], 2, 'p = softmax(z / T).'],
  ['m', 'As temperature approaches 0, sampling becomes…', ['Uniform random', 'Greedy: the top token’s share goes to 100%', 'Top-p 0.9', 'Undefined in practice and always errors'], 1, 'Dividing by a tiny T magnifies the gaps between logits.'],
  ['m', 'Logits are 2.0 and 1.0. Raising temperature from 1 to 2 makes the top token…', ['Less likely', 'More likely', 'Exactly 50% likely', 'Unchanged'], 0, 'A larger T shrinks the gap, so probabilities move toward each other.'],
  ['m', 'What does top-k = 40 do?', ['Keeps tokens with probability above 40%', 'Lowers temperature by 40%', 'Generates 40 tokens', 'Keeps only the 40 most likely tokens, then samples among them'], 3, 'Top-k truncates the tail to a fixed count.'],
  ['m', 'What does top-p = 0.9 (nucleus sampling) keep?', ['The 90 most likely tokens', 'Tokens with probability ≥ 0.9', 'The smallest set of most likely tokens whose probabilities add up to at least 0.9', '90% of the vocabulary'], 2, 'The nucleus adapts: few tokens when the model is sure, many when it is not.'],
  ['m', 'Why is top-p often preferred over top-k?', ['It is faster', 'It adapts the number of candidates to how confident the model is', 'It is deterministic', 'It works without logits'], 1, 'A fixed k is too many when one token dominates and too few when many are plausible.'],
  ['m', 'A common creative setting is…', ['Temperature 0, top-p 0.1', 'Temperature 1.5, top-k 1', 'Temperature 2.0, top-p 1.0', 'Temperature 0.7–1.0 with top-p 0.9–0.95'], 3, 'Moderate temperature plus a nucleus cut gives variety without the long tail.'],
  ['m', 'What is the usual advice on tuning temperature and top-p?', ['Tune one or the other, not both, so behaviour stays predictable', 'Always set both to their maximum', 'Set top-p to 0 whenever temperature is 0', 'Only top-k matters'], 0, 'Both reshape the same distribution; changing both makes effects hard to reason about.'],
  ['m', 'What usually happens above temperature ~1.2 on factual tasks?', ['Accuracy improves', 'Unlikely tail tokens get picked, introducing made-up details and derailments', 'Outputs become shorter', 'Nothing changes'], 1, 'One odd token can derail everything after it.'],
  ['m', 'Your JSON parser fails occasionally at temperature 1.0. The likely cause and fix?', ['The tokenizer; switch models', 'top-p is too low', 'A rare token like a stray quote got sampled; use low temperature (and structured output)', 'The context window is too small'], 2, 'Structured output needs the most likely tokens; a single unlikely one breaks the syntax.'],
  ['m', 'Why can temperature 0 still return different outputs on a hosted API?', ['It secretly uses temperature 1', 'Top-p overrides it', 'The model is retrained every call', 'Near-ties, GPU floating-point maths and batching can flip a choice'], 3, 'Do not rely on temperature 0 for exact reproducibility; store outputs you need.'],
  ['m', 'How do many recent reasoning models treat sampling parameters?', ['They often fix sampling internally and may ignore or reject temperature', 'They require temperature 2', 'They only support top-k', 'They sample per word'], 0, 'Check the docs; control quality with the reasoning-effort setting and the prompt.'],
  ['m', 'Long outputs at low temperature start repeating a phrase. Which control helps where offered?', ['Raising max_tokens', 'Frequency or presence penalties', 'Lowering top-p to 0.1', 'Using a bigger tokenizer'], 1, 'Penalties discourage tokens that have already appeared.'],
  ['m', 'You want five varied product names. What is often better than five calls at high temperature?', ['Top-k 1', 'Temperature 0 in five calls', 'One call asking for five distinct names', 'A larger context window'], 2, 'Asking for distinct items in one call gives variety the model can coordinate, at lower cost.'],
  ['m', 'Answers are factually wrong. Is raising or lowering temperature the main fix?', ['Yes, always lower it to 0', 'Yes, set top-p to 1', 'Yes, raise it for creativity', 'Rarely: better context, examples or a stronger model fix more'], 3, 'Sampling only chooses among the model’s options; wrong knowledge needs better inputs or a better model.'],
  ['m', 'Where should sampling settings be recorded?', ['In the versioned prompt config, so a change is visible and testable', 'Nowhere; defaults are fine', 'Only in logs', 'In the user’s browser'], 0, 'Sampling settings change behaviour as much as the prompt text does.'],
  ['o', `import math
def probs(logits, t):
    e = [math.exp(z / t) for z in logits]
    return [round(x / sum(e), 2) for x in e]
print(probs([2.0, 1.4, 1.0], 1.0))`, ['[0.52, 0.29, 0.19]', '[0.7, 0.21, 0.09]', '[0.43, 0.32, 0.26]', '[0.45, 0.31, 0.24]'], 0, 'At T = 1 the logits 2.0, 1.4, 1.0 give 52% / 29% / 19%.'],
  ['o', `import math
def probs(logits, t):
    e = [math.exp(z / t) for z in logits]
    return [round(x / sum(e), 2) for x in e]
print(probs([2.0, 1.4, 1.0], 0.5), probs([2.0, 1.4, 1.0], 2.0))`, ['[1.0, 0.0, 0.0] [0.33, 0.33, 0.33]', '[0.43, 0.32, 0.26] [0.7, 0.21, 0.09]', '[0.52, 0.29, 0.19] [0.52, 0.29, 0.19]', '[0.7, 0.21, 0.09] [0.43, 0.32, 0.26]'], 3, 'Low T sharpens toward “dose”; high T nearly evens the three out.'],
  ['o', `probs = {"dose": 0.41, "grind": 0.22, "ritual": 0.15, "cup": 0.12, "giraffe": 0.10}
print(max(probs, key=probs.get))`, ['grind', 'giraffe', 'dose', 'cup'], 2, 'Greedy decoding takes the argmax.'],
  ['o', `probs = [("a", 0.5), ("b", 0.3), ("c", 0.15), ("d", 0.05)]
keep, total = [], 0.0
for tok, p in probs:
    keep.append(tok)
    total += p
    if total >= 0.9:
        break
print(keep)`, ['[\'a\', \'b\']', '[\'a\', \'b\', \'c\']', '[\'a\', \'b\', \'c\', \'d\']', '[\'a\']'], 1, 'Top-p 0.9 keeps the smallest prefix whose sum reaches 0.9: 0.5 + 0.3 + 0.15 = 0.95.'],
  ['o', `probs = [("a", 0.95), ("b", 0.03), ("c", 0.02)]
keep, total = [], 0.0
for tok, p in probs:
    keep.append(tok)
    total += p
    if total >= 0.9:
        break
print(keep)`, ['[\'a\']', '[\'a\', \'b\']', '[\'a\', \'b\', \'c\']', '[]'], 0, 'When the model is confident, the nucleus shrinks to a single token.'],
  ['o', `probs = {"x": 0.4, "y": 0.3, "z": 0.2, "w": 0.1}
top2 = sorted(probs, key=probs.get, reverse=True)[:2]
s = sum(probs[t] for t in top2)
print(top2, {t: round(probs[t] / s, 3) for t in top2})`, ['[\'x\', \'y\'] {\'x\': 0.5, \'y\': 0.5}', '[\'x\', \'y\'] {\'x\': 0.4, \'y\': 0.3}', '[\'w\', \'z\'] {\'w\': 0.333, \'z\': 0.667}', '[\'x\', \'y\'] {\'x\': 0.571, \'y\': 0.429}'], 3, 'Top-k keeps the k best and renormalises them to sum to 1.'],
  ['o', `import math
a, b = 2.0, 1.0
for t in (1.0, 0.5, 0.1):
    pa = math.exp(a / t) / (math.exp(a / t) + math.exp(b / t))
    print(t, round(pa, 3))`, [`1.0 0.5
0.5 0.5
0.1 0.5`, `1.0 0.731
0.5 0.622
0.1 0.525`, `1.0 0.731
0.5 0.881
0.1 1.0`, `1.0 0.731
0.5 0.881
0.1 0.99`], 2, 'As T shrinks the top token’s share approaches 100%: greedy decoding.'],
  ['o', `import random
rng = random.Random(0)
picks = [rng.choices(["a", "b"], weights=[1, 0])[0] for _ in range(5)]
print(picks)`, ['[\'a\', \'b\', \'a\', \'b\', \'a\']', '[\'a\', \'a\', \'a\', \'a\', \'a\']', '[\'b\', \'b\', \'b\', \'b\', \'b\']', '[\'a\', \'a\', \'b\', \'a\', \'a\']'], 1, 'A token with zero weight can never be sampled, which is what truncation (top-k / top-p) does to the tail.'],
  ['o', `outputs = ["Brew bold.", "Brew bold.", "Brew bold.", "Wake up right.", "Brew bold."]
print(len(set(outputs)), "unique of", len(outputs))`, ['2 unique of 5', '5 unique of 5', '1 unique of 5', '4 unique of 5'], 0, 'Low-temperature runs mostly repeat the same top answer.'],
  ['o', `config = {"temperature": 0.9}
task = "extract_json"
if task.startswith("extract") and config["temperature"] > 0.2:
    config["temperature"] = 0.0
print(config)`, ['{\'temperature\': 0}', '{\'temperature\': 0.9}', '{\'temperature\': 0.2}', '{\'temperature\': 0.0}'], 3, 'Extraction tasks are pinned to low temperature; 0.0 is a float, so it prints as 0.0.'],
  ['o', `logits = [3.0, 3.0, 1.0]
best = max(range(len(logits)), key=lambda i: logits[i])
print(best)`, ['1', '0', '2', '3.0'], 1, 'With an exact tie, max returns the first index; tiny numerical changes on a GPU can flip near-ties like this.'],
  ['o', `import math
z = [1.0, 2.0, 3.0]
p1 = [math.exp(x) for x in z]
p2 = [math.exp(x - 3.0) for x in z]
print(round(p1[2] / sum(p1), 4) == round(p2[2] / sum(p2), 4))`, ['0.6652', 'False', 'True', 'OverflowError: math range error'], 2, 'Subtracting a constant from all logits does not change softmax.'],
  ['t', 'Walk through how one token is chosen, from logits to output.', `The model produces a logit for every vocabulary token. The logits are divided by the temperature and passed through softmax to get probabilities.
Optionally the tail is cut with top-k (keep k best) or top-p (keep the smallest set reaching probability p), the remainder is renormalised, and one token is sampled. At temperature 0 the step is simply argmax (greedy). The chosen token is appended and the loop repeats.`],
  ['t', 'Which sampling settings do you use for extraction versus creative writing, and why?', `Extraction, classification, SQL and code: temperature 0–0.2, because there is one right answer and the most likely tokens are usually it; high temperature risks broken JSON and invented values.
Creative work: temperature ~0.7–1.0 with top-p 0.9–0.95 for variety without the nonsense tail. Tune one knob, not both, and judge on real outputs. Some reasoning models fix sampling, so use their effort setting instead.`],
  ['t', 'Explain the difference between top-k and top-p sampling.', `Top-k keeps a fixed number of the most likely tokens regardless of their probabilities. Top-p (nucleus) keeps the smallest set whose cumulative probability reaches p.
Top-p adapts to the model’s confidence: when one token has 95% probability it keeps just that one; when the distribution is flat it keeps many. Top-k can be too permissive when the model is sure and too strict when it is unsure.`],
  ['t', 'A stakeholder says “set temperature to 0 so the output is reproducible.” What do you tell them?', `Temperature 0 makes decoding greedy, but hosted APIs can still vary: near-tied logits flip with GPU floating-point non-determinism and batching, models get updated, and some reasoning models ignore sampling settings.
If exact reproducibility matters, store the outputs (with prompt version and model id), pin model snapshots, and test with several runs rather than assuming determinism.`],
  ['t', 'Why does greedy decoding produce bland or repetitive text?', `Picking the most likely token every step produces the most average continuation; the second or third choice is often the more interesting word.
Once a phrase is generated, repeating it can become the most likely continuation, so greedy text can loop. Sampling with temperature and top-p, or repetition penalties, breaks the pattern.`],
  ['t', 'Show how temperature changes probabilities using a small numeric example.', `With logits 2.0, 1.4 and 1.0: at T = 1 softmax gives about 52% / 29% / 19%. At T = 0.5 the logit gaps double before softmax, giving about 70% / 21% / 9%. At T = 2 they halve, giving 43% / 32% / 26%.
So low temperature exaggerates differences toward greedy decoding; high temperature erases them toward uniform.`],
  ['t', 'List sampling-related bugs you have seen or would expect in production.', `High temperature breaking structured output (a stray quote invalidates JSON). Repetition loops on long outputs at low temperature. Tuning temperature and top-p together, making behaviour hard to predict.
Settings silently ignored or rejected by reasoning models, and sampling parameters changed without a prompt-version bump, so quality drops with no visible change. Pin and version the settings and evaluate after any change.`],
  ['t', 'When is changing sampling settings the wrong fix?', `When answers are factually wrong or miss information: the model is picking among bad options, so add better context, examples or a stronger model.
When you want diverse items, one call asking for N distinct items usually beats N high-temperature calls. When you need reproducibility, store outputs. With reasoning models, tune the effort setting and prompt instead.`],
  ['t', 'Why does subtracting the maximum logit before softmax not change the result, and why do it?', `Softmax is invariant to adding a constant to every input: e^(z−c) / Σ e^(z−c) = e^z / Σ e^z, because the common e^(−c) factor cancels.
Subtracting the max keeps every exponent ≤ 0, so e^x never overflows for large logits. It is the standard numerically stable implementation.`],
  ['t', 'How would you generate diverse but safe candidate answers for a user to choose from?', `Ask the model in one call for N clearly distinct options (with a short rationale each), at a moderate temperature like 0.7–0.9 with top-p ~0.9; this lets the model coordinate diversity.
Validate each candidate (schema, policy, length), deduplicate near-identical ones, and fall back to a regeneration if too few survive. Keep factual content grounded in provided context rather than relying on high temperature.`],
  ['c', 'Temperature softmax', 'Write `apply_temperature(logits, t)` returning a probability list. If `t == 0`, return a one-hot list at the first maximum logit. Otherwise compute softmax(logits / t) in a numerically stable way.', `import math

def apply_temperature(logits, t):
    e = [math.exp(z) for z in logits]
    return [x / sum(e) for x in e]`, `p = apply_temperature([2.0, 1.4, 1.0], 0.5)
assert [round(x, 2) for x in p] == [0.7, 0.21, 0.09]
assert apply_temperature([1.0, 3.0, 3.0], 0) == [0, 1, 0]
p = apply_temperature([1000.0, 999.0], 1.0)
assert abs(p[0] - 0.7310585786) < 1e-6`, `import math

def apply_temperature(logits, t):
    if t == 0:
        best = logits.index(max(logits))
        return [1 if i == best else 0 for i in range(len(logits))]
    z = [x / t for x in logits]
    m = max(z)
    e = [math.exp(x - m) for x in z]
    s = sum(e)
    return [x / s for x in e]`],
  ['c', 'Nucleus filter', 'Write `top_p_filter(probs, p)` where `probs` is a dict token → probability. Keep the smallest set of most likely tokens whose total reaches at least `p` (ties broken by token name), renormalise, and return a dict.', `def top_p_filter(probs, p):
    return probs`, `r = top_p_filter({"a": 0.5, "b": 0.3, "c": 0.15, "d": 0.05}, 0.9)
assert set(r) == {"a", "b", "c"}
assert abs(sum(r.values()) - 1) < 1e-9 and abs(r["a"] - 0.5 / 0.95) < 1e-9
assert top_p_filter({"x": 0.95, "y": 0.05}, 0.9) == {"x": 1.0}
assert set(top_p_filter({"b": 0.5, "a": 0.5}, 0.5)) == {"a"}`, `def top_p_filter(probs, p):
    order = sorted(probs, key=lambda t: (-probs[t], t))
    keep, total = [], 0.0
    for t in order:
        keep.append(t)
        total += probs[t]
        if total >= p:
            break
    s = sum(probs[t] for t in keep)
    return {t: probs[t] / s for t in keep}`],
  ['c', 'Settings per task', 'Write `sampling_for(task)` returning a dict. For tasks "extract", "classify" and "sql": `{"temperature": 0.0}`. For "creative": `{"temperature": 0.8, "top_p": 0.95}`. For anything else: `{"temperature": 0.3}`. Never set both temperature above 0.5 and top_p below 0.9.', `def sampling_for(task):
    return {"temperature": 1.0, "top_p": 0.5}`, `for t in ("extract", "classify", "sql"):
    assert sampling_for(t) == {"temperature": 0.0}
assert sampling_for("creative") == {"temperature": 0.8, "top_p": 0.95}
assert sampling_for("summarise") == {"temperature": 0.3}
for t in ("extract", "creative", "x"):
    c = sampling_for(t)
    assert not (c["temperature"] > 0.5 and c.get("top_p", 1.0) < 0.9)`, `def sampling_for(task):
    if task in ("extract", "classify", "sql"):
        return {"temperature": 0.0}
    if task == "creative":
        return {"temperature": 0.8, "top_p": 0.95}
    return {"temperature": 0.3}`],
],
'context-window': [
  ['m', 'What does the context window contain on a single call?', ['Only the user’s latest message', 'Everything the model sees: system prompt, history, documents, tool results, the new question, plus room for the answer', 'Only the system prompt', 'The model’s weights'], 1, 'The window is the whole block of input tokens plus the output it generates.'],
  ['m', 'A prompt uses 199k tokens of a 200k window. How long can the answer be?', ['200k tokens', 'Unlimited, output is separate', 'At most ~1k tokens', '199k tokens'], 2, 'Input and output share the window.'],
  ['m', 'What does “LLM APIs are stateless” mean?', ['They cannot store files', 'They cannot stream', 'They return no metadata', 'The model remembers nothing between calls; your app re-sends the history each turn'], 3, 'Chat memory is an illusion created by re-sending the conversation.'],
  ['m', 'On turn 20 of a chat, what do you pay for?', ['Turns 1–19 again plus turn 20, as input tokens', 'Only turn 20’s new message', 'Nothing, history is free', 'Only the output'], 0, 'History is re-sent and re-billed every call.'],
  ['m', 'If every turn adds a fixed number of tokens, how does total input cost over n turns grow?', ['Linearly in n', 'Roughly with n² (the square of the number of turns)', 'Logarithmically', 'It stays constant'], 1, 'Turn k sends ~k units, and the sum 1 + 2 + … + n ≈ n²/2.'],
  ['m', 'With 1,200 tokens per turn, about how many input tokens does turn 30 send?', ['1,200', '558,000', '36,000', '3,600'], 2, '1.2k × 30 = 36k tokens on that single call.'],
  ['m', 'What usually causes “it forgot what I told it at the start” bugs in long chats?', ['Temperature drift', 'The model’s memory decaying over time', 'A tokenizer bug', 'Silent truncation of the oldest messages when the window fills'], 3, 'Frameworks often drop the oldest turns, including the one with key facts; decide explicitly what to drop.'],
  ['m', 'What did the “Lost in the Middle” research find?', ['Facts buried in the middle of long contexts are recalled less reliably than those at the start or end', 'Models ignore the start of prompts', 'Middle tokens are cheaper', 'Long contexts always improve accuracy'], 0, 'Place instructions and key material at the start or end.'],
  ['m', 'What is a running summary in chat memory?', ['A transcript of every message', 'A short text replacing older turns with the facts that matter, while recent turns stay verbatim', 'The model’s hidden state', 'A cached system prompt'], 1, 'A ~500-token summary can replace tens of thousands of tokens of old chat.'],
  ['m', 'Which facts should be pinned so they are never dropped?', ['The last assistant reply', 'Greetings', 'User name, goals and constraints that must hold all conversation', 'Tool call IDs'], 2, 'Pin durable facts in the system prompt or a memory block.'],
  ['m', 'A user attaches three long PDFs and asks many questions. A context-efficient approach is…', ['Paste all PDFs into every call', 'Raise temperature', 'Index them and retrieve the 4–8 relevant chunks per question (RAG)', 'Use a smaller model'], 2, 'The best context is the smallest context that contains the answer.'],
  ['m', 'What does prompt caching reuse?', ['The model’s answers', 'An identical prompt prefix, billed at a fraction of the normal input price', 'The user’s embeddings', 'Random seeds'], 1, 'Cached input tokens are typically billed around 10% of the normal rate.'],
  ['m', 'For prompt caching to work best, how should you order the prompt?', ['Stable content first (system prompt, manual), changing content last', 'Changing content first, stable content last', 'Alphabetically', 'It does not matter'], 0, 'Caches match on an identical prefix; anything that changes early breaks the match.'],
  ['m', 'How do you reserve space for the answer when trimming history?', ['You cannot', 'Use the whole window for input', 'Set temperature to 0', 'budget = window − max_tokens − safety margin − system − question'], 3, 'Reserve output space explicitly, then fit history into what is left.'],
  ['m', 'How can you detect that an answer was cut off by the token limit?', ['Count the words', 'It is impossible', 'Check the stop reason (for example `length` or `max_tokens`)', 'The answer ends with a period'], 2, 'APIs report why generation stopped; handle truncation explicitly.'],
  ['m', 'When is sending a big document in full better than building RAG?', ['Never', 'When one long document must be read as a whole, like reviewing a single 60-page contract', 'When there are thousands of documents', 'When the document changes every minute'], 1, 'For one document read as a whole, a large window wins; cache it if you will ask several questions.'],
  ['m', 'Which is a pricing gotcha with very long prompts at some providers?', ['A higher per-token price once a prompt passes a size threshold', 'Shorter prompts cost more', 'Output becomes free', 'Cached tokens cost more'], 0, 'Some providers tier pricing for long contexts; check before relying on huge prompts.'],
  ['m', 'A long contract goes first and the question last. Why that order?', ['Questions must always be first', 'The model reads backwards', 'It reduces cost to zero', 'The question placed after the document can attend to all of it and sits at the well-recalled end'], 3, 'End-of-prompt placement plus causal attention make this the reliable layout.'],
  ['m', 'Which metaphor best captures how to treat the context window?', ['A hard disk: store everything', 'A cache that clears itself', 'RAM: precious, paid per token, keep only what this call needs', 'A log file'], 2, 'Every token costs money and attention.'],
  ['m', 'Chat history alone costs 558k input tokens per 30-turn chat at $3/M. For 50,000 chats per month that is about…', ['$840', '$84,000', '$8.4M', '$1.67'], 1, '558k × $3/M ≈ $1.67 per chat × 50,000 ≈ $84k.'],
  ['o', `per_turn = 1200
total = sum(per_turn * n for n in range(1, 31))
print(total, round(total / 1e6 * 3, 2))`, ['36000 0.11', '558000 1.67', '558000 16.74', '1116000 3.35'], 1, '1.2k × (1 + … + 30) = 1.2k × 465 = 558k tokens, about $1.67 at $3 per million.'],
  ['o', `per_turn = 1200
calls = [per_turn * n for n in range(1, 31)]
last9 = sum(calls[-9:])
print(round(last9 / sum(calls), 2))`, ['0.25', '0.3', '0.5', '0.7'], 2, 'The last 9 turns send 1.2k × (22 + … + 30) = 1.2k × 234, about half of the total: cost is back-loaded.'],
  ['o', `window, max_out, margin = 200_000, 4_000, 2_000
system, question = 1_500, 500
print(window - max_out - margin - system - question)`, ['196000', '194000', '200000', '192000'], 3, 'This is the budget left for history and documents.'],
  ['o', `history = [300, 500, 800, 400, 200]
budget, kept = 1000, []
for t in reversed(history):
    if sum(kept) + t > budget:
        break
    kept.insert(0, t)
print(kept)`, ['[400, 200]', '[300, 500]', '[800, 200]', '[500, 400, 200]'], 0, 'Newest first: 200, then 400 (600 total); 800 would exceed 1,000, so stop.'],
  ['o', `prefix, suffix, calls = 40_000, 2_000, 100
full = (prefix + suffix) * calls * 3 / 1e6
cached = (prefix * 0.1 + suffix) * calls * 3 / 1e6
print(round(full, 2), round(cached, 2))`, ['12.6 12.6', '12.6 1.8', '1.8 12.6', '12.6 0.6'], 1, 'Reading the 40k prefix at ~10% of the price cuts input cost from $12.60 to $1.80 over 100 calls (ignoring the one-time cache write).'],
  ['o', `window = 200_000
used = 194_000
print(f"{used / window:.0%}", window - used)`, ['97% 194000', '0.97 6000', '97% 6000', '3% 6000'], 2, 'The window is 97% full: room for only 6,000 more tokens, input or output.'],
  ['o', `msgs = ["name=Priya", "plan=Pro", "q1", "q2", "q3", "q4"]
keep_last = 3
print(msgs[-keep_last:])`, ['[\'q4\']', '[\'name=Priya\', \'plan=Pro\', \'q1\']', '[\'q1\', \'q2\', \'q3\', \'q4\']', '[\'q2\', \'q3\', \'q4\']'], 3, 'Naively keeping the last N turns drops the user’s name and plan; pin those facts separately.'],
  ['o', `pinned = ["name=Priya", "plan=Pro"]
recent = ["q3", "q4"]
summary = "summary: asked about refunds"
print(pinned + [summary] + recent)`, ['[\'name=Priya\', \'plan=Pro\', \'summary: asked about refunds\', \'q3\', \'q4\']', '[\'q3\', \'q4\', \'name=Priya\', \'plan=Pro\']', '[\'summary: asked about refunds\', \'q3\', \'q4\']', '[\'name=Priya\', \'plan=Pro\', \'q3\', \'q4\']'], 0, 'Pinned facts, a running summary and recent turns verbatim: the standard compaction layout.'],
  ['o', `response = {"stop_reason": "max_tokens", "text": "The three steps are: first"}
if response["stop_reason"] in ("max_tokens", "length"):
    print("truncated:", response["text"][-5:])
else:
    print("complete")`, ['complete', 'truncated: first', 'truncated: The three steps are: first', 'truncated:'], 1, 'Check the stop reason: the answer was cut off by the output limit.'],
  ['o', `turns = 30
tokens = [1200 * n for n in range(1, turns + 1)]
print(tokens[0], tokens[9], tokens[-1])`, ['1200 12000 34800', '1200 10800 36000', '1200 12000 36000', '0 12000 36000'], 2, 'Turn 1: 1.2k; turn 10: 12k; turn 30: 36k.'],
  ['o', `def fits(prompt_tokens, max_out, window=128_000):
    return prompt_tokens + max_out <= window
print(fits(120_000, 8_000), fits(120_000, 8_001))`, ['True False', 'False False', 'True True', 'False True'], 0, '128,000 exactly fits; one token more does not.'],
  ['o', `chunks = {"refund policy": 600, "shipping": 500, "careers": 700, "warranty": 650}
relevant = ["refund policy", "warranty"]
print(sum(chunks.values()), sum(chunks[c] for c in relevant))`, ['2450 1200', '2450 2450', '1250 2450', '2450 1250'], 3, 'Retrieving only relevant chunks sends half the tokens here, and far less with real document sets.'],
  ['t', 'Explain why LLM APIs are stateless and what that means for cost in a long chat.', `The model keeps no memory between requests; the application stores the conversation and re-sends it on every call. So turn n sends roughly n turns of history as input tokens.
Total input over a conversation grows with the square of the number of turns: with 1.2k tokens per turn, a 30-turn chat sends ~558k input tokens, and half the money is spent on the last third of the turns. Long chats need trimming, summarising, retrieval or caching.`],
  ['t', 'Describe four strategies for keeping long conversations inside the context window, with trade-offs.', `Trim: keep the last N turns verbatim; simple, but drops early facts unless important ones are pinned.
Summarise: replace older turns with a running summary; cheap and compact, but lossy.
Retrieve: store old turns or documents and pull in only relevant pieces; scales well but can miss context.
Cache: keep stable prefixes (system prompt, manuals) cached for cheaper, faster re-reads; it reduces cost, not length. Most systems combine them.`],
  ['t', 'What is “lost in the middle” and how do you design prompts around it?', `Models recall information at the start and end of long contexts more reliably than information buried in the middle; newer models are better but long contexts still dilute attention.
Put instructions and the most important material at the start or end, put the question after long documents, keep context focused (retrieve rather than dump), and test recall with facts placed at different depths.`],
  ['t', 'How do you budget a request so the answer is never cut off?', `Treat the window as a budget shared by input and output: available input = window − max output tokens − safety margin − system prompt − question. Fit history and documents into that, using the target model’s tokenizer.
At runtime, check the stop reason; if it shows a length cut-off, continue the answer, raise max tokens or reduce input, and alert if it happens often.`],
  ['t', 'When would you send a whole long document instead of building RAG?', `When one document must be read as a whole and fits comfortably: reviewing a single contract, summarising one report, reasoning about one code file. Chunking would lose cross-references and adds engineering.
Put the document first and the question last, and enable prompt caching if you will ask several questions. Keep RAG for libraries of documents, frequently changing content, or corpora larger than the window.`],
  ['t', 'Why do “it forgot what I said” bugs happen, and how do you prevent them?', `Usually the window filled up and the framework silently dropped the oldest messages, which contained the user’s name or constraints; sometimes the fact was still present but buried mid-context.
Prevent it by choosing what to drop: pin durable facts (name, goals, constraints) in the system prompt or a memory block, summarise older turns, keep recent turns verbatim, and log when trimming happens.`],
  ['t', 'How does prompt caching work and how do you structure prompts to benefit?', `Providers can reuse the processed form of an identical prompt prefix across calls, billing cached reads at a fraction of the normal input price (often ~10%) and cutting time to first token.
Put stable content first (system prompt, tool definitions, long reference documents) and changing content (history, the new question) last; avoid timestamps or per-user values early in the prompt, which break the prefix match.`],
  ['t', 'Estimate the monthly history cost of a chatbot and explain how you would reduce it.', `Example: 1.2k tokens per turn, 30 turns: input across the chat ≈ 1.2k × 465 ≈ 558k tokens, about $1.67 at $3/M; 50,000 chats a month is ~$84k for history alone.
Reduce it with a running summary plus the last few turns, retrieval of older turns only when relevant, caching the stable prefix, capping conversation length, and moving long reference material behind retrieval.`],
  ['t', 'What production failures relate to context limits, and how do you detect each?', `Truncated answers when the prompt leaves too little output room (detect via stop reason). Silently dropped constraints from framework trimming (log trims and test with long sessions). Request errors when input exceeds the window (monitor error codes). Higher prices past long-context thresholds (cost dashboards per request size).
And miscounts from using the wrong tokenizer; count with the target model’s tokenizer.`],
  ['t', 'Compare a bigger context window with retrieval for a support assistant over 5,000 help articles.', `5,000 articles will not fit, and even a slice would be slow, expensive and diluted; retrieval sends the 4–8 most relevant chunks per question, keeping cost and latency low and answers focused.
A big window still helps: room for retrieved chunks, the conversation and tool results. Use retrieval for the library and the window for the working set; consider full-document context only when one article must be read as a whole.`],
  ['c', 'Fit history into a budget', 'Write `fit_history(history, budget)` where `history` is a list of `(text, tokens)` pairs, oldest first. Keep the newest turns whose total tokens stay within `budget`, stop at the first turn that does not fit, and return them oldest first.', `def fit_history(history, budget):
    return history[:2]`, `h = [("a", 300), ("b", 500), ("c", 800), ("d", 400), ("e", 200)]
assert fit_history(h, 1000) == [("d", 400), ("e", 200)]
assert fit_history(h, 100) == []
assert fit_history(h, 10_000) == h
assert fit_history([], 50) == []`, `def fit_history(history, budget):
    kept, used = [], 0
    for text, tokens in reversed(history):
        if used + tokens > budget:
            break
        kept.insert(0, (text, tokens))
        used += tokens
    return kept`],
  ['c', 'Input budget calculator', 'Write `input_budget(window, max_out, system, question, margin=0)` returning how many tokens are left for history and documents. Raise `ValueError` if the fixed parts alone (max_out + system + question + margin) exceed the window.', `def input_budget(window, max_out, system, question, margin=0):
    return window - system - question`, `assert input_budget(200_000, 4_000, 1_500, 500, 2_000) == 192_000
assert input_budget(8_000, 1_000, 500, 500) == 6_000
assert input_budget(1_000, 1_000, 0, 0) == 0
try:
    input_budget(1_000, 900, 200, 0)
    raise SystemExit("expected ValueError")
except ValueError:
    pass`, `def input_budget(window, max_out, system, question, margin=0):
    left = window - max_out - system - question - margin
    if left < 0:
        raise ValueError("fixed parts exceed the context window")
    return left`],
  ['c', 'Chat cost curve', 'Write `chat_input_tokens(system, per_turn, turns)` returning total input tokens over a chat where call n (1-based) sends the system prompt plus n turns of history including the new one, and `costliest_share(per_turn, turns, last)` returning the share (0–1) of history tokens sent in the final `last` calls (ignore the system prompt there).', `def chat_input_tokens(system, per_turn, turns):
    return system + per_turn * turns

def costliest_share(per_turn, turns, last):
    return last / turns`, `assert chat_input_tokens(0, 1200, 30) == 558_000
assert chat_input_tokens(1000, 100, 3) == 3000 + 600
assert abs(costliest_share(1200, 30, 9) - 234 / 465) < 1e-12
assert costliest_share(10, 4, 4) == 1.0`, `def chat_input_tokens(system, per_turn, turns):
    return sum(system + per_turn * n for n in range(1, turns + 1))

def costliest_share(per_turn, turns, last):
    calls = [per_turn * n for n in range(1, turns + 1)]
    return sum(calls[-last:]) / sum(calls)`],
],
};
