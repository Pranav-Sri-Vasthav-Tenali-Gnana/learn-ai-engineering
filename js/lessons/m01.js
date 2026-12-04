// Module 01 · LLM Foundations
export default {
'tokens': {
  min: 12,
  learn: ['Explain why models read tokens, not words or letters', 'See how subword tokenization (BPE) splits text', 'Estimate tokens from characters and words', 'Spot where tokens cost you: languages, spelling, billing', 'Count tokens before you call a model'],
  met: ['Characters', 'Tokens', 'Chars / token', 'Cost / 1M input'],
  nodes: {
    input: { k: 'text', x: 190, y: 110, w: 260, l: 'YOUR TEXT', t: 'Unbelievable results!' },
    model: { x: 820, y: 110, l: 'LLM', i: 'llm', sub: 'reads numbers only', w: 170 },
    tok: { x: 500, y: 110, l: 'Tokenizer', i: 'cut', sub: 'vocab: 200k pieces', w: 170 },
    pieces: { k: 'chips', x: 500, y: 270, w: 330, l: 'TOKENS', c: ['Un', 'believ', 'able', ' results', '!'] },
    ids: { k: 'chips', x: 500, y: 390, w: 330, l: 'TOKEN IDS', c: ['1844', '32737', '481', '3135', '0'], mono: true },
  },
  steps: [
    { tag: 'SETUP', n: 'Text in', h: 'You send text. The model can’t read it.',
      p: ['A neural network only does arithmetic on numbers. Before your prompt reaches the model, something has to turn "Unbelievable results!" into numbers.', 'That something is the **tokenizer**, and the units it produces are **tokens**.'],
      c: ['key', 'Everything about an LLM, from its limits and its price to its speed, is measured in **tokens**, not words or characters.'],
      show: ['input', 'model'], f: [['input', 'model', 'dim']], m: ['21', '?', '?', '$3.00'] },
    { tag: 'PROBLEM', n: 'Words or letters?', h: 'Whole words or single letters? Both fail.',
      p: ['**One number per word**: English alone has hundreds of thousands of words, plus names, typos, code and new words like "ungoogleable". The vocabulary explodes and still misses things.', '**One number per letter**: every word becomes many steps, so texts get very long and the model must re-learn spelling.'],
      c: ['warn', 'Word vocabularies can’t handle new words; character vocabularies make sequences 4–5× longer.'],
      d: ['- Word-level: unknown words', '- Character-level: very long sequences'] },
    { tag: 'SOLUTION', n: 'Subwords', h: 'Split into frequent pieces: subword tokens',
      p: ['Modern tokenizers use **Byte-Pair Encoding (BPE)** or similar: start from bytes, then repeatedly merge the most frequent neighbouring pairs into new tokens.', 'Common words become one token; rare words split into familiar pieces: "Unbelievable" → `Un` + `believ` + `able`.'],
      c: ['key', 'A tokenizer is a fixed lookup table of ~50k–200k pieces, learned once from a big text corpus and frozen with the model.'],
      add: ['tok', 'pieces'], f: [['input', 'tok', 'good'], ['tok', 'pieces', 'good', 'split']],
      d: ['+ 21 characters → 5 tokens'], m: ['21', '5', '4.2', '$3.00'] },
    { tag: 'SOLUTION', n: 'Token IDs', h: 'Each piece becomes an ID',
      p: ['Every token has an integer ID in the vocabulary. The model receives the list `[1844, 32737, 481, 3135, 0]` and never sees your letters.', 'Note the leading space: ` results` (with a space) is a different token from `results`.'],
      c: ['tip', 'Spaces, capitals and punctuation change tokenization. `Hello`, ` hello` and `HELLO` can be three different tokens.'],
      add: ['ids'], f: [['input', 'tok', 'good'], ['tok', 'pieces', 'good', 'split'], ['pieces', 'ids', 'good', 'lookup'], ['ids', 'model', 'good', 'IDs']],
      d: ['+ Tokens mapped to integer IDs'] },
    { tag: 'CONCEPT', n: 'How BPE learns', h: 'How the vocabulary is built: merge the most common pair',
      p: ['BPE learns its vocabulary from a large text sample before the model is trained. Start with single bytes. Count every pair of neighbouring symbols, merge the most frequent pair into a new symbol, and repeat.', 'In a corpus full of "low", "lower" and "lowest", the pair `l`+`o` is common, so `lo` becomes a token; then `lo`+`w` becomes `low`; later `low`+`er`. After tens of thousands of merges, frequent words are single tokens and rare words fall back to smaller pieces, down to raw bytes, so **any** text can be encoded.'],
      c: ['tip', 'Because it can always fall back to bytes, a BPE tokenizer never meets an "unknown word". It just uses more tokens for it.'],
      o: { input: { t: 'low · lower · lowest · slow' }, pieces: { c: ['l+o → lo', 'lo+w → low', 'low+er → lower', 'e+s → es', 'es+t → est'], hl: [1] }, ids: { c: ['merge 1', 'merge 2', 'merge 3', '… 200k merges'] } },
      f: [['input', 'tok', 'good', 'count pairs'], ['tok', 'pieces', 'acc2', 'merge most common'], ['pieces', 'ids', 'dim']],
      d: ['+ Vocabulary = bytes + learned merges'], m: ['22', '—', '—', '$3.00'] },
    { tag: 'CONCEPT', n: 'Rule of thumb', h: 'How many tokens is my text?',
      p: ['For English: **1 token ≈ 4 characters ≈ ¾ of a word**. So 100 tokens ≈ 75 words, and a 10-page document is roughly 5,000 tokens.', 'Code, numbers and unusual words split into more tokens than ordinary prose.'],
      c: ['tip', 'For real numbers, count with the model’s own tokenizer (`tiktoken`, or the provider’s token-counting API). Estimates are for napkin math.'],
      o: { input: { t: 'A 10-page report: ~20,000 characters, ~3,750 words' }, pieces: { c: ['~5,000 tokens'] }, ids: { c: ['[ 791, 12, 3307, … ]'] } },
      m: ['20,000', '~5,000', '4.0', '$3.00'] },
    { tag: 'TRADE-OFF', n: 'Other languages', h: 'Not every language is equally cheap',
      p: ['Tokenizers are trained mostly on English text. Text in Hindi, Telugu or Tamil often splits into **2–4× more tokens** for the same meaning.', 'Same message, more tokens: higher cost, slower answers and less room in the context window.'],
      c: ['warn', 'Budget token costs per language. A support bot in Telugu can cost several times more than the same bot in English.'],
      o: { input: { t: 'नमस्ते, आप कैसे हैं? (Hello, how are you?)' }, pieces: { c: ['न', 'म', 'स्', 'ते', ',', ' आप', ' क', 'ैसे', ' हैं', '?'] }, ids: { c: ['10 tokens vs 6 in English'] } },
      d: ['~ Same meaning: 6 → 10 tokens'], m: ['18', '!10', '!1.8', '$3.00'] },
    { tag: 'CASE', n: 'Spelling', h: 'Case: "How many r’s in strawberry?"',
      p: ['Older models famously answered "2". They never see letters, only tokens like `str` + `aw` + `berry`. Counting letters inside a token is hard for them.', 'The same blind spot affects reversing words, counting characters and some arithmetic on long numbers.'],
      c: ['tip', 'For exact character work (counting, slicing, maths), let the model call code instead of guessing.'],
      o: { input: { t: 'How many r’s are in "strawberry"?' }, pieces: { c: ['str', 'aw', 'berry'], hl: [0, 2] }, ids: { c: ['496', '675', '15717'] } },
      m: ['10', '3', '3.3', '$3.00'] },
    { tag: 'CONCEPT', n: 'Billing', h: 'Tokens are the unit of cost and limits',
      p: ['Providers charge per **input** token and per **output** token. Output tokens usually cost **3–5× more** because they are generated one at a time.', 'Context windows are measured in tokens, and so are rate limits (tokens per minute).'],
      c: ['key', 'Cost ≈ input tokens × input price + output tokens × output price. Long prompts and long answers both add up.'],
      o: { input: { t: '2,000-token prompt + 500-token answer' }, pieces: { c: ['in: 2,000 × $3/M = $0.006', 'out: 500 × $15/M = $0.0075'] }, ids: { c: ['≈ $0.0135 per call · $13.50 per 1,000 calls'] } },
      m: ['—', '2,500', '—', '$3 in / $15 out'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'Where token counts go wrong',
      p: ['**Wrong tokenizer**: every model family has its own vocabulary, so the same text can be 10–35% more or fewer tokens on another model. Counting with one model’s tokenizer and sending to another breaks tight limits. **Hidden bloat**: pretty-printed JSON, long whitespace runs, base64 images in text and long URLs eat tokens fast.', '**Odd splits**: numbers like `1234567` may split into irregular chunks, which is part of why models fumble long arithmetic.'],
      c: ['warn', 'Minify JSON you send to a model and drop fields it does not need. It is often the easiest 20–40% saving on a prompt.'],
      o: { input: { t: '{\n  "customer_id":   "C-00042",\n  "notes":   ""\n}' }, pieces: { c: ['{', '\\n', '  "', 'customer', '_id', '":', '   ', '"C', '-000', '42', '",', '…'], hl: [], bad: [1, 2, 6] }, ids: { c: ['pretty JSON: 31 tokens', 'minified: 19 tokens'] } },
      f: [['input', 'tok', 'bad', 'whitespace'], ['tok', 'pieces', 'bad'], ['pieces', 'ids', 'good']],
      d: ['- Whitespace and formatting cost tokens'], m: ['48', '!31', '!1.5', '$3.00'] },
    { tag: 'CONCEPT', n: 'When not to count', h: 'When estimates are good enough',
      p: ['You don’t need exact counts to design a feature or compare options: "1 token ≈ 4 characters" gets you within ~20% for English prose. Count exactly only when it matters: close to the **context limit**, when **billing** customers per token, or when enforcing a **budget** in code.', 'And never count by splitting on spaces. Words are not tokens.'],
      c: ['tip', 'Interview angle: explain BPE in two sentences, give the 4-characters rule, and name one place tokens bite (non-English text, JSON, counting letters).'],
      o: { input: { t: 'Design doc: "~800 words per ticket" → ~1,070 tokens. Good enough.' }, pieces: { c: ['estimate for design', 'exact near limits', 'exact for billing'], hl: [0], bad: [] }, ids: { c: ['words ≠ tokens'] } },
      f: [['input', 'tok', 'dim', 'skip for estimates'], ['pieces', 'ids', 'dim']],
      table: [['Situation', 'Estimate or count?'], ['Early design, cost napkin maths', 'Estimate (÷ 4 chars)'], ['Prompt near the context limit', 'Count with the model’s tokenizer'], ['Billing users per token', 'Use the provider’s usage numbers'], ['Budget enforcement in code', 'Count before sending']], m: ['—', '~1,070', '4.0', '$3.00'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: tokens',
      table: [['', 'Detail'], ['What', 'Subword pieces from a fixed vocabulary'], ['How', 'BPE: merge frequent byte pairs'], ['English', '1 token ≈ 4 chars ≈ ¾ word'], ['Other scripts', 'Often 2–4× more tokens'], ['Weak at', 'Spelling, letter counting'], ['Billing', 'Per input + output token']],
      c: ['tip', 'Whenever you think "how long is this?", think in tokens, and measure with the real tokenizer.'],
      o: { input: { t: 'Unbelievable results!' }, pieces: { c: ['Un', 'believ', 'able', ' results', '!'], hl: [] }, ids: { c: ['1844', '32737', '481', '3135', '0'] } },
      m: ['21', '5', '4.2', '$3.00'] },
  ],
  code: { title: 'PYTHON · TIKTOKEN', src: `import tiktoken

enc = tiktoken.get_encoding("o200k_base")        # a modern BPE vocabulary
ids = enc.encode("Unbelievable results!")
print(ids)                                       # list of token IDs
print([enc.decode([i]) for i in ids])            # the pieces
print(len(ids), "tokens")

# napkin math for cost
def cost(in_tok, out_tok, in_price=3.0, out_price=15.0):   # $ per 1M tokens
    return in_tok / 1e6 * in_price + out_tok / 1e6 * out_price
print(f"\${cost(2000, 500):.4f} per call")` },
  quiz: [
    ['Roughly how many tokens is 750 English words?', ['~250', '~1,000', '~3,000'], 1, '1 token ≈ ¾ of a word, so 750 words ≈ 1,000 tokens.'],
    ['Why do LLMs struggle to count letters in a word?', ['They see tokens, not letters', 'They have no memory', 'Temperature is too high'], 0, 'A word like "strawberry" arrives as a few token IDs; the letters are hidden inside them.'],
    ['How does BPE build its vocabulary?', ['From a dictionary of English words', 'By repeatedly merging the most frequent neighbouring pair', 'By splitting on spaces'], 1, 'Merges are learned from data, starting from bytes.'],
  ],
},

'embeddings': {
  min: 11,
  learn: ['Explain why token IDs carry no meaning', 'Describe an embedding as a point in space', 'See how direction encodes relationships', 'Know what sentence embeddings are used for', 'Recognise where similarity misleads'],
  met: ['Dimensions', 'Neighbours', 'Similarity', 'Use'],
  nodes: {
    word: { k: 'text', x: 170, y: 100, w: 230, l: 'INPUT', t: '"king"' },
    emb: { x: 170, y: 250, l: 'Embedding', i: 'grid', sub: 'lookup / model', w: 170 },
    vec: { k: 'chips', x: 170, y: 400, w: 270, l: 'VECTOR', c: ['0.21', '-0.83', '0.05', '0.67', '…', '0.12'], mono: true },
    plot: { k: 'plot', x: 680, y: 260, w: 520, h: 400, l: 'MEANING SPACE (2D view of many dimensions)', pts: [[20, 80, 'king', 'b'], [35, 82, 'queen', 'b'], [18, 55, 'man'], [33, 57, 'woman'], [75, 25, 'apple', 'y'], [82, 32, 'banana', 'y'], [70, 70, 'car'], [80, 75, 'truck']] },
  },
  steps: [
    { tag: 'SETUP', n: 'IDs', h: 'Token IDs are just labels',
      p: ['After tokenization, "king" might be ID 10,447 and "queen" ID 52,011. The numbers are arbitrary, like seat numbers in a stadium.', 'Nothing in 10,447 says "royal" or "male". The model needs a representation where **meaning** is visible.'],
      c: ['key', 'A token ID identifies a piece of text. It says nothing about what that text means.'],
      show: ['word', 'emb'], o: { word: { t: '"king" → ID 10447\n"queen" → ID 52011' } }, f: [['word', 'emb', 'dim']], m: ['1', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Vectors', h: 'Give every token a vector',
      p: ['An **embedding** maps each token to a list of numbers, a vector with hundreds or thousands of dimensions.', 'These numbers are **learned** during training, nudged so that tokens used in similar contexts end up with similar vectors.'],
      c: ['key', '"You shall know a word by the company it keeps." Words that appear in similar sentences get similar vectors.'],
      add: ['vec'], o: { word: { t: '"king"' } }, f: [['word', 'emb', 'good'], ['emb', 'vec', 'good', 'vector']],
      d: ['+ "king" → 1,536 numbers'], m: ['1,536', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Space', h: 'Similar meanings land close together',
      p: ['Treat each vector as a point in space. Royals cluster together, fruits cluster together, vehicles cluster together.', 'Distance in this space ≈ difference in meaning. That’s what makes search by meaning possible.'],
      c: ['tip', 'Real spaces have 384–3,072 dimensions. The 2D view here is a projection, so it’s simplified.'],
      add: ['plot'], f: [['word', 'emb', 'good'], ['emb', 'vec', 'good'], ['vec', 'plot', 'good', 'plot it']],
      o: { plot: { pts: [[20, 80, 'king', 'q'], [35, 82, 'queen', 'hl'], [18, 55, 'man'], [33, 57, 'woman'], [75, 25, 'apple', 'y'], [82, 32, 'banana', 'y'], [70, 70, 'car'], [80, 75, 'truck']], ring: [27, 80, 12] } },
      d: ['+ Nearest to "king": queen'], m: ['1,536', 'queen', '0.81', '—'] },
    { tag: 'CONCEPT', n: 'Directions', h: 'Directions encode relationships',
      p: ['The step from "man" to "woman" points roughly the same way as the step from "king" to "queen".', 'The classic example is **king − man + woman ≈ queen**. Relationships like gender, tense or country→capital show up as consistent directions.'],
      c: ['key', 'Embeddings capture *relations*, not just similarity. That’s why they transfer so well to new tasks.'],
      o: { plot: { ring: null, pts: [[20, 80, 'king', 'b'], [35, 82, 'queen', 'hl'], [18, 55, 'man', 'b'], [33, 57, 'woman', 'hl'], [75, 25, 'apple'], [82, 32, 'banana'], [70, 70, 'car'], [80, 75, 'truck']] } },
      d: ['~ king − man + woman ≈ queen'] },
    { tag: 'SOLUTION', n: 'Sentences', h: 'Embedding whole sentences',
      p: ['**Embedding models** (for example OpenAI `text-embedding-3`, Cohere Embed, or open-source BGE and E5) turn a whole sentence or paragraph into **one** vector.', 'Two texts that mean the same thing get close vectors even with no words in common: "How do I reset my password?" ≈ "I forgot my login".'],
      c: ['tip', 'This is the engine of semantic search and RAG: embed your documents once, embed each question, find the nearest.'],
      o: { word: { t: '"How do I reset my password?"' }, emb: { l: 'Embedding\nmodel', sub: null }, vec: { c: ['0.04', '0.77', '-0.31', '…'] },
        plot: { pts: [[30, 70, 'reset password?', 'q'], [38, 66, 'I forgot my login', 'hl'], [26, 60, 'change account email'], [75, 25, 'shipping times', 'y'], [82, 32, 'return policy', 'y'], [70, 80, 'careers page']], ring: [33, 68, 10] } },
      d: ['+ Sentence → one vector', '+ Nearest: "I forgot my login"'], m: ['1,536', 'forgot login', '0.88', 'Search'] },
    { tag: 'CONCEPT', n: 'How they learn', h: 'How sentence embedding models are trained',
      p: ['Sentence embedding models are trained **contrastively**: show the model pairs that should match (a question and its answer, a title and its article, two paraphrases) and pull their vectors together, while pushing apart the vectors of unrelated texts in the same batch.', 'After hundreds of millions of such pairs, "closeness" in the space comes to mean "would be a good match for", which is exactly what search needs.'],
      c: ['key', 'What counts as "similar" is defined by the training pairs. A model trained on web Q&A may not know that two of *your* product codes are related.'],
      o: { word: { t: 'pair: "reset password?" ↔ "Click Forgot password on the login page"' }, plot: { pts: [[30, 70, 'question', 'q'], [36, 67, 'its answer', 'hl'], [75, 25, 'unrelated', 'bad'], [82, 75, 'unrelated', 'bad']], ring: [33, 68, 9] } },
      f: [['word', 'emb', 'good', 'pairs'], ['emb', 'vec', 'good']], d: ['+ Pull matches together, push others apart'], m: ['1,536', 'its answer', '0.86', 'Training'] },
    { tag: 'CONCEPT', n: 'Dimensions', h: 'How many dimensions, and what they cost',
      p: ['Common sizes are **384**, **768**, **1,024**, **1,536** and **3,072**. More dimensions can capture finer distinctions, but every vector costs memory and comparison time in proportion to its length.', 'Some models (OpenAI’s `text-embedding-3` family, several open models) are trained so you can **truncate** vectors to fewer dimensions with only a small loss in quality, a technique called Matryoshka representation learning.'],
      c: ['tip', 'Store float32 vectors at 4 bytes per dimension: 1,536 dims = 6 KB per vector. Halving dimensions halves storage and speeds search.'],
      o: { vec: { c: ['1,536 dims', '× 4 bytes', '= 6 KB'], mono: true }, emb: { l: 'Embedding\nmodel', sub: '384 → 3,072 dims' } },
      f: [['word', 'emb', 'good'], ['emb', 'vec', 'acc2', 'size matters']], m: ['384–3,072', '—', '—', 'Storage'] },
    { tag: 'CASE', n: 'Numbers', h: 'Case: embedding a million chunks',
      p: ['A help centre is split into **1,000,000 chunks** of ~500 tokens: 500M tokens. With a small hosted model at **$0.02 per million tokens** (the list price of `text-embedding-3-small`), embedding everything costs about **$10**, once.', 'Storage: 1M vectors × 1,536 dims × 4 bytes ≈ **6.1 GB** of raw floats, before index overhead. At 512 dims (truncated) it is ~2 GB. Each search query is one more tiny embedding call, a fraction of a cent.'],
      c: ['tip', 'Embedding is usually the cheapest step of a RAG system. Storage and index memory become the bigger costs at scale (Module 03).'],
      o: { word: { t: '1,000,000 help-centre chunks × ~500 tokens' }, vec: { c: ['500M tokens', '≈ $10 once', '≈ 6.1 GB'], mono: true }, plot: { pts: [[20, 80, 'billing', 'b'], [25, 75, 'refunds', 'b'], [70, 30, 'login', 'y'], [76, 35, 'password', 'y'], [60, 75, 'shipping'], [66, 70, 'returns']], ring: null } },
      table: [['Item', 'Value'], ['Chunks × tokens', '1M × 500 = 500M tokens'], ['Embedding cost at $0.02/M', '≈ $10, one time'], ['Storage at 1,536 dims (float32)', '≈ 6.1 GB'], ['Storage at 512 dims', '≈ 2.0 GB'], ['Uses', 'Search, clustering, dedupe, recommendations']],
      m: ['1,536', '—', '—', 'Search · cluster · dedupe'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Close in space ≠ correct answer',
      p: ['"I am happy" and "I am not happy" often sit very close: same words, same topic. Embeddings capture **topic** better than **logic** or negation.', 'Also: vectors from different embedding models are **not compatible**. Change models and you must re-embed everything.'],
      c: ['warn', 'Never mix embedding models in one index, and test retrieval on negations, numbers and exact IDs (where keyword search may win).'],
      o: { word: { t: '"I am not happy with this"' }, vec: { c: ['0.31', '-0.12', '0.44', '…'] }, plot: { pts: [[40, 60, 'not happy', 'q'], [44, 63, 'I am happy', 'bad'], [60, 40, 'disappointed', 'hl'], [80, 80, 'pricing']], ring: [42, 61, 8] } },
      d: ['- Nearest neighbour has the opposite meaning'], m: ['1,536', '!I am happy', '0.91', '—'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When embeddings are the wrong tool',
      p: ['**Exact identifiers**: order numbers, SKUs, error codes and names are matched far better by keyword search; embeddings treat "ERR-4012" and "ERR-4021" as near-identical. **Structured questions** ("orders over ₹5,000 last week") belong in SQL. **A handful of fixed labels** with plenty of examples may be classified better by a small trained classifier or an LLM prompt.', 'Many production systems combine embeddings with keyword search (hybrid search, Module 03).'],
      c: ['tip', 'Interview angle: say what embeddings capture (topic, paraphrase), what they miss (negation, exact IDs, numbers), and how you would cover the gap.'],
      o: { word: { t: '"Status of order ERR-4012?"' }, plot: { pts: [[40, 60, 'ERR-4012', 'q'], [43, 62, 'ERR-4021', 'bad'], [46, 58, 'ERR-4102', 'bad'], [80, 80, 'pricing']], ring: [43, 60, 8] } },
      f: [['word', 'emb', 'dim', 'use keyword search'], ['emb', 'vec', 'dim']],
      table: [['Query type', 'Better tool'], ['Paraphrase, meaning', 'Embeddings'], ['Exact IDs, codes, names', 'Keyword (BM25)'], ['Filters, totals, ranges', 'SQL'], ['Few fixed labels', 'Classifier or prompt']], m: ['1,536', '!ERR-4021', '0.97', 'Keyword'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: embeddings',
      table: [['', 'Token IDs', 'Embeddings'], ['Form', 'One integer', 'Vector of 384–3,072 floats'], ['Meaning', 'None', 'Position in space'], ['Compare', 'Equal / not', 'Similarity score'], ['Granularity', 'Token', 'Token, sentence or doc'], ['Weak at', '—', 'Negation, exact IDs']],
      c: ['tip', 'Embeddings turn "find text that means this" into "find nearby points", which a database can do fast.'],
      o: { word: { t: '"king"' }, emb: { l: 'Embedding', sub: 'lookup / model' }, vec: { c: ['0.21', '-0.83', '0.05', '0.67', '…', '0.12'] }, plot: { pts: [[20, 80, 'king', 'b'], [35, 82, 'queen', 'b'], [18, 55, 'man'], [33, 57, 'woman'], [75, 25, 'apple', 'y'], [82, 32, 'banana', 'y'], [70, 70, 'car'], [80, 75, 'truck']], ring: null } }, m: ['1,536', '—', '—', 'Search · cluster · dedupe'] },
  ],
  code: { title: 'LANGCHAIN', src: `from langchain_openai import OpenAIEmbeddings
import numpy as np

emb = OpenAIEmbeddings(model="text-embedding-3-small")    # 1,536 dimensions
a = emb.embed_query("How do I reset my password?")
b = emb.embed_query("I forgot my login")
c = emb.embed_query("What are your shipping times?")

cos = lambda x, y: np.dot(x, y) / (np.linalg.norm(x) * np.linalg.norm(y))
print(cos(a, b))   # high, same intent
print(cos(a, c))   # low, different topic` },
  quiz: [
    ['You switch to a new embedding model. What must you do?', ['Nothing', 'Re-embed all documents', 'Only re-embed new documents'], 1, 'Vectors from different models live in different spaces and can’t be compared.'],
    ['Which is embeddings’ classic weak spot?', ['Synonyms', 'Negation like "not happy"', 'Paraphrases'], 1, 'Negated sentences share words and topic, so they often embed close together.'],
    ['1M vectors of 1,536 float32 dimensions need about…', ['600 MB', '6 GB', '60 GB'], 1, '1M × 1,536 × 4 bytes ≈ 6.1 GB.'],
  ],
},

'attention': {
  min: 12,
  learn: ['Explain why context changes a word’s meaning', 'Describe queries, keys and values', 'See how attention weights resolve references', 'Understand multi-head attention and layers', 'Know why long inputs get expensive'],
  met: ['Tokens', 'Attention pairs', 'Layers', 'Focus of "it"'],
  nodes: {
    sent: { k: 'chips', x: 500, y: 90, w: 820, l: 'INPUT TOKENS', c: ['The', 'animal', 'didn’t', 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'tired'] },
    q: { x: 230, y: 250, l: 'Query', i: 'search', sub: '"what am I looking for?"', w: 200 },
    k: { x: 500, y: 250, l: 'Keys', i: 'key', sub: '"what do I contain?"', w: 200 },
    v: { x: 770, y: 250, l: 'Values', i: 'layers', sub: '"what do I pass on?"', w: 200 },
    out: { k: 'text', x: 500, y: 420, w: 560, l: 'NEW VECTOR FOR "it"', t: '≈ 0.71 × animal + 0.08 × street + 0.21 × others' },
  },
  steps: [
    { tag: 'SETUP', n: 'Context', h: 'One word, many meanings',
      p: ['After embedding, each token has a vector, but it’s the **same** vector for "bank" in "river bank" and "bank account".', 'To understand text, each token’s vector must be updated using the words around it.'],
      c: ['key', 'Static embeddings know what a word *can* mean. Attention works out what it means *here*.'],
      show: ['sent'], m: ['11', '—', '—', '?'] },
    { tag: 'PROBLEM', n: 'Ambiguity', h: 'What does "it" refer to?',
      p: ['"The animal didn’t cross the street because **it** was too tired." Humans know "it" is the animal, since streets don’t get tired.', 'Older models (RNNs) read left to right and squeezed everything into one memory vector, so they often lost track over long distances.'],
      c: ['warn', 'Meaning depends on words that may be far away. A model must link any token to any other token.'],
      o: { sent: { hl: [7], dim: [] } }, d: ['~ "it" could be the animal or the street'] },
    { tag: 'SOLUTION', n: 'Q, K, V', h: 'Attention: every token asks every other token',
      p: ['Each token produces three vectors: a **query** (what it’s looking for), a **key** (what it offers) and a **value** (the information it passes on).', '"it" compares its query with every token’s key. High match = high **attention weight**.'],
      c: ['key', 'Attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V. Similarity scores become weights, and weights mix the values.'],
      add: ['q', 'k', 'v'], f: [['sent', 'q', 'acc2', '"it"'], ['sent', 'k', 'good', 'all tokens'], ['sent', 'v', 'good']],
      d: ['+ Q, K, V computed for every token'], m: ['11', '121', '1', '?'] },
    { tag: 'SOLUTION', n: 'Weights', h: '"it" pays most attention to "animal"',
      p: ['The query from "it" matches the key of "animal" strongly (71%) and "street" weakly (8%).', 'The new vector for "it" is a weighted mix of the values: mostly "animal". Now "it" *means* the animal.'],
      c: ['tip', 'Attention weights in each row sum to 1. It’s a soft, learned lookup, not a hard rule.'],
      add: ['out'], o: { sent: { hl: [1, 7], dim: [0, 2, 3, 4, 6, 8, 9, 10] } },
      f: [['q', 'k', 'acc2', 'compare'], ['k', 'v', 'good', 'weights'], ['v', 'out', 'good', 'mix']],
      d: ['+ animal 71% · street 8% · others 21%'], m: ['11', '121', '1', '+animal (71%)'] },
    { tag: 'CASE', n: 'Change a word', h: 'Change one word, attention shifts',
      p: ['"The animal didn’t cross the street because it was too **wide**." Now "it" attends mostly to "street".', 'Nobody wrote that rule. The weights learned it from billions of sentences.'],
      c: ['key', 'Attention is computed fresh for every input, so the same model resolves meaning differently in each sentence.'],
      o: { sent: { c: ['The', 'animal', 'didn’t', 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'wide'], hl: [5, 7], dim: [0, 1, 2, 3, 4, 6, 8, 9] }, out: { t: '≈ 0.66 × street + 0.12 × animal + 0.22 × others' } },
      d: ['~ "tired" → "wide"', '~ Focus animal → street'], m: ['11', '121', '1', '+street (66%)'] },
    { tag: 'SOLUTION', n: 'Heads & layers', h: 'Many heads, many layers',
      p: ['A **transformer** runs many attention "heads" in parallel. One head may track references, another grammar, another position.', 'Then it stacks dozens of layers: attention, then a feed-forward network, repeated. Each layer refines every token’s vector.'],
      c: ['tip', 'Large models have ~32–128 layers and dozens of heads per layer. "Understanding" emerges from this stack.'],
      o: { q: { p: '× 32 heads' }, v: { p: '× 80 layers' } }, d: ['+ 32 heads per layer', '+ 80 layers deep'], m: ['11', '121', '80', '+animal (71%)'] },
    { tag: 'CONCEPT', n: 'Position & masking', h: 'Word order and looking only backwards',
      p: ['Attention on its own ignores order: it compares a set of vectors, so "dog bites man" and "man bites dog" would look alike. Models add **position information**, today usually **RoPE** (rotary position embeddings), which rotates queries and keys by an angle that depends on position, so attention scores reflect how far apart two tokens are.', 'GPT-style models also use a **causal mask**: each token may attend only to tokens *before* it, never after. That is what lets the model be trained to predict the next token without peeking.'],
      c: ['key', 'Causal masking is why instructions placed *after* a long document can still use it, but a token early in the prompt can never see what comes later.'],
      o: { sent: { hl: [0, 1, 2, 3, 4, 5, 6, 7], dim: [8, 9, 10] }, k: { sub: 'only earlier tokens' }, out: { t: '"it" may attend to The … because, never to "was too tired".' }, q: { p: null }, v: { p: null } },
      f: [['sent', 'q', 'acc2', '"it"'], ['sent', 'k', 'good', 'tokens 1–8 only'], ['sent', 'v', 'good']],
      d: ['+ Positions via RoPE', '+ Causal mask: look back only'] },
    { tag: 'CONCEPT', n: 'Next token', h: 'The output: predict the next token',
      p: ['After the last layer, the vector at the final position is turned into a probability for every token in the vocabulary.', 'The model picks one, appends it, and runs again. Generation is this loop, one token at a time.'],
      c: ['key', 'A GPT-style LLM is a transformer trained on one task: **predict the next token**. Chat, code and reasoning all come from that.'],
      o: { sent: { c: ['…', 'because', 'it', 'was', 'too', 'tired', '→', '.', '(p=0.62)'], hl: [7], dim: [] }, out: { t: 'Next token: "." 62% · "to" 14% · "and" 9% …' } },
      d: ['+ Output: a probability for every token in the vocabulary'] },
    { tag: 'TRADE-OFF', n: 'Quadratic cost', h: 'Every token × every token',
      p: ['Attention compares every token with every other: 11 tokens = 121 pairs; 100,000 tokens = **10 billion** pairs per head, per layer.', 'That’s why long prompts are slower and costlier, and why long-context models rely on optimisations such as FlashAttention and KV caching.'],
      c: ['warn', 'Doubling the prompt length roughly quadruples the attention work. Send what’s needed, not everything.'],
      o: { sent: { c: ['100,000 tokens'], hl: [], dim: [] }, out: { t: '100,000² = 10,000,000,000 comparisons per head per layer' } },
      d: ['~ 11 → 100,000 tokens', '- Attention pairs 121 → 10 billion'], m: ['!100,000', '!10B', '80', '—'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'Where attention lets you down',
      p: ['**Dilution**: with 100k tokens of context, the attention weight available for any one relevant sentence is spread thin, and distractors that look relevant steal it. **Beyond the trained length**: positions far past what the model saw in training make attention patterns unreliable. **Order effects**: because of causal masking, the same instruction can work at the end of a prompt and be weaker at the start of a very long one.'],
      c: ['warn', 'Symptoms in apps: a long prompt where the model follows the first rule and forgets the last, or picks a plausible but wrong passage. Shorter, focused context fixes more of these than prompt wording does.'],
      o: { sent: { c: ['rule 1', '… 80,000 tokens of documents …', 'rule 2', 'question'], hl: [3], bad: [2], dim: [] }, out: { s: 'bad', t: 'Attention spread over 80k tokens: rule 2 gets little weight.' } },
      f: [['sent', 'q', 'acc2'], ['sent', 'k', 'bad', 'many distractors'], ['v', 'out', 'bad']],
      d: ['- Dilution, length limits, order effects'], m: ['80,000', '6.4B', '80', '!diluted'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'How deep do app builders need to go?',
      p: ['You will rarely change attention yourself: it is fixed inside the model you call. What you need are its **consequences**: long prompts cost more and take longer to start, relevant text should be short and clearly placed, and the model’s "memory" of a conversation is only what is in this call’s context.', 'Go deeper (heads, RoPE scaling, FlashAttention) when you self-host, fine-tune, or interview for model-level roles.'],
      c: ['tip', 'Interview angle: explain Q, K, V with the "it" example, write softmax(QKᵀ/√d)·V, and connect the quadratic cost to why long context is expensive.'],
      o: { sent: { c: ['The', 'animal', 'didn’t', 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'tired'], hl: [1, 7], bad: [], dim: [] }, out: { s: '', t: 'For apps: keep context focused; cost and latency grow with length.' }, k: { sub: '"what do I contain?"' } },
      f: [['sent', 'q', 'acc2'], ['sent', 'k', 'good'], ['sent', 'v', 'good'], ['v', 'out', 'good']], m: ['11', '121', '80', '+animal (71%)'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: attention & transformers',
      table: [['Piece', 'Role'], ['Query', 'What a token looks for'], ['Key', 'What a token offers'], ['Value', 'Info it passes on'], ['Head', 'One attention pattern'], ['Layer', 'Attention + feed-forward'], ['Output', 'Next-token probabilities']],
      c: ['tip', 'Attention lets any token use any other token as context, at a cost that grows with the square of the length.'],
      o: { sent: { c: ['The', 'animal', 'didn’t', 'cross', 'the', 'street', 'because', 'it', 'was', 'too', 'tired'], hl: [1, 7], dim: [] }, out: { t: '≈ 0.71 × animal + 0.08 × street + 0.21 × others' } }, m: ['11', '121', '80', '+animal (71%)'] },
  ],
  quiz: [
    ['In attention, what decides how much token A uses token B?', ['Their distance in the sentence', 'Similarity of A’s query and B’s key', 'B’s token ID'], 1, 'Query·key scores, after softmax, become the attention weights.'],
    ['Why do very long prompts get expensive?', ['Attention compares all token pairs', 'Tokenizers slow down', 'Embeddings grow'], 0, 'Work grows roughly with the square of the sequence length.'],
    ['What does the causal mask do in a GPT-style model?', ['Hides rare tokens', 'Lets each token attend only to earlier tokens', 'Removes position information'], 1, 'It prevents peeking at future tokens, matching next-token prediction.'],
  ],
  code: { title: 'PYTHON · NUMPY · SCALED DOT-PRODUCT ATTENTION', src: `import numpy as np

def attention(Q, K, V, causal=True):
    d = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(d)                 # how well each query matches each key
    if causal:                                    # token i may only look at tokens 0..i
        scores = np.where(np.tril(np.ones_like(scores)) == 1, scores, -np.inf)
    w = np.exp(scores - scores.max(-1, keepdims=True))
    w = w / w.sum(-1, keepdims=True)              # softmax: each row sums to 1
    return w @ V, w                               # mix the values by the weights

n, d = 11, 64                                     # 11 tokens, 64-dim head
rng = np.random.default_rng(0)
X = rng.normal(size=(n, d))
Wq, Wk, Wv = (rng.normal(size=(d, d)) / np.sqrt(d) for _ in range(3))
out, w = attention(X @ Wq, X @ Wk, X @ Wv)
print(out.shape, w[7].round(2))                   # row 7 = how token "it" spreads its attention` },
},

'sampling': {
  min: 11,
  learn: ['Read the model’s output as a probability distribution', 'Explain greedy decoding and its weaknesses', 'Use temperature to sharpen or flatten choices', 'Use top-k and top-p to cut the long tail', 'Pick settings per task'],
  met: ['Temperature', 'Top-p', 'Picked', 'Variety'],
  nodes: {
    prompt: { k: 'text', x: 170, y: 110, w: 260, l: 'PROMPT', t: 'Write a tagline for a coffee shop: "Your daily…"' },
    model: { x: 170, y: 290, l: 'LLM', i: 'llm', sub: 'next-token probabilities', w: 180 },
    dist: { k: 'chips', x: 620, y: 120, w: 520, l: 'NEXT-TOKEN PROBABILITIES', c: ['dose 41%', 'grind 22%', 'ritual 15%', 'brew 9%', 'escape 5%', 'spark 3%', 'giraffe 0.1%', '…50k more'] },
    pick: { k: 'text', x: 620, y: 300, w: 400, l: 'OUTPUT', t: 'Your daily dose' },
    knobs: { x: 620, y: 440, l: 'Sampler', i: 'gear', sub: 'temperature 1.0 · top-p 1.0', w: 260 },
  },
  steps: [
    { tag: 'SETUP', n: 'Probabilities', h: 'The model outputs odds, not a word',
      p: ['For every position the model returns a probability for **every** token in its vocabulary: "dose" 41%, "grind" 22%, "ritual" 15%…', 'Something still has to choose one token. That step is **sampling** (or decoding).'],
      c: ['key', 'The model scores the options; the sampler decides. You control the sampler.'],
      show: ['prompt', 'model', 'dist'], f: [['prompt', 'model', 'good'], ['model', 'dist', 'good']], m: ['—', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Greedy', h: 'Greedy: always take the top token',
      p: ['Simplest strategy: pick the most likely token every time. That’s **temperature 0** (greedy decoding).', 'It’s consistent and great for extraction, classification and code.'],
      c: ['tip', 'For tasks with one right answer, such as JSON extraction, labels or SQL, use temperature 0–0.2.'],
      add: ['pick', 'knobs'], o: { dist: { hl: [0] }, knobs: { sub: 'temperature 0 (greedy)' } },
      f: [['prompt', 'model', 'good'], ['model', 'dist', 'good'], ['dist', 'knobs', 'good'], ['knobs', 'pick', 'good', 'top-1']],
      d: ['+ Picked "dose" (41%)'], m: ['0', '—', 'dose', 'None'] },
    { tag: 'PROBLEM', n: 'Boring', h: 'Greedy gets repetitive',
      p: ['Ask for ten taglines at temperature 0 and you get the same one ten times. For creative work, greedy text also tends to be bland and can loop: "the best coffee, the best coffee…"', 'Sometimes the 2nd or 3rd choice is the better word.'],
      c: ['warn', 'Deterministic ≠ best. Always picking the most likely token gives the most *average* text.'],
      o: { pick: { t: 'Your daily dose. Your daily dose. Your daily dose.', s: 'bad', l: '10 × SAME' } }, d: ['- 10 requests → 1 unique tagline'], m: ['0', '—', 'dose', '!1 / 10 unique'] },
    { tag: 'SOLUTION', n: 'Temperature', h: 'Temperature reshapes the odds',
      p: ['Sampling picks randomly **in proportion** to probability. **Temperature** divides the model’s raw scores before they become probabilities.', '**Low (<1)** sharpens the distribution toward the top token. **High (>1)** flattens it so unlikely tokens get a real chance.'],
      c: ['key', 'Temperature doesn’t make the model smarter or dumber. It changes how adventurous the choices are.'],
      o: { knobs: { sub: 'temperature 0.8' }, dist: { c: ['dose 48%', 'grind 23%', 'ritual 14%', 'brew 8%', 'escape 4%', 'spark 2%', 'giraffe 0.0%', '…'], hl: [1] }, pick: { t: 'Your daily grind', s: 'good', l: 'OUTPUT' } },
      d: ['~ Temperature 0 → 0.8', '+ 10 requests → 7 unique taglines'], m: ['0.8', '—', 'grind', '+7 / 10 unique'] },
    { tag: 'CASE', n: 'The maths', h: 'Case: temperature on three real numbers',
      p: ['The model actually outputs **logits**, raw scores, which softmax turns into probabilities: p = e^(z/T) ÷ Σ e^(z/T). Take three candidates with logits dose 2.0, grind 1.4, ritual 1.0.', 'At **T = 1**: 52% / 29% / 19%. At **T = 0.5** the gaps double before softmax: 70% / 21% / 9%, so "dose" dominates. At **T = 2** they halve: 43% / 32% / 26%, almost a three-way tie. As T → 0 the top token’s share goes to 100%: that is greedy decoding.'],
      c: ['key', 'Temperature divides the logits. Small T exaggerates differences; large T erases them.'],
      o: { knobs: { sub: 'T = 0.5 · 1 · 2' }, dist: { c: ['dose  z = 2.0', 'grind  z = 1.4', 'ritual  z = 1.0'], hl: [0], bad: [] }, pick: { s: '', l: 'SOFTMAX', t: 'T=0.5: 70/21/9 · T=1: 52/29/19 · T=2: 43/32/26' } },
      table: [['Temperature', 'dose', 'grind', 'ritual'], ['0.5', '70%', '21%', '9%'], ['1.0', '52%', '29%', '19%'], ['2.0', '43%', '32%', '26%'], ['→ 0 (greedy)', '100%', '0%', '0%']],
      f: [['prompt', 'model', 'good'], ['model', 'dist', 'good', 'logits'], ['dist', 'knobs', 'acc2', '÷ T, softmax'], ['knobs', 'pick', 'good']], m: ['0.5–2', '—', '—', 'Shape'] },
    { tag: 'TRADE-OFF', n: 'Too hot', h: 'Too hot: nonsense creeps in',
      p: ['At temperature 1.8 the long tail is flattened so much that "giraffe" becomes a real option. One odd token can derail everything after it.', 'Quality drops fast above ~1.2 for most models.'],
      c: ['warn', 'High temperature on factual tasks invites made-up details. Creativity and accuracy pull in opposite directions.'],
      o: { knobs: { sub: 'temperature 1.8' }, dist: { c: ['dose 19%', 'grind 15%', 'ritual 13%', 'brew 11%', 'escape 9%', 'spark 8%', 'giraffe 3%', '…'], hl: [], bad: [6] }, pick: { t: 'Your daily giraffe of luminous beans', s: 'bad', l: 'OUTPUT' } },
      d: ['~ Temperature 0.8 → 1.8', '- Tail tokens picked'], m: ['!1.8', '—', '!giraffe', 'Chaotic'] },
    { tag: 'SOLUTION', n: 'Top-k / top-p', h: 'Cut the tail: top-k and top-p',
      p: ['**Top-k** keeps only the k most likely tokens (say 40). **Top-p** (nucleus sampling) keeps the smallest set whose probabilities add up to p (say 0.9).', 'Top-p adapts: when the model is sure, only a few tokens survive; when it’s unsure, more do.'],
      c: ['tip', 'A common creative setting: temperature 0.7–1.0 with top-p 0.9–0.95. Usually tune temperature *or* top-p, not both.'],
      o: { knobs: { sub: 'temperature 1.0 · top-p 0.9' }, dist: { c: ['dose 41%', 'grind 22%', 'ritual 15%', 'brew 9%', 'escape 5%', 'spark 3%', 'giraffe ✂', '… ✂'], hl: [2], bad: [], dim: [6, 7] }, pick: { t: 'Your daily ritual', s: 'good', l: 'OUTPUT' } },
      d: ['+ Top-p 0.9 keeps 6 tokens', '- Tail removed'], m: ['1.0', '0.9', 'ritual', '+Varied, sane'] },
    { tag: 'CASE', n: 'Determinism', h: 'Case: "temperature 0 gave different answers"',
      p: ['Even at temperature 0, providers may return slightly different outputs: ties, floating-point maths on GPUs and batching can flip a near-tied choice.', 'And reasoning models often fix or ignore sampling settings.'],
      c: ['warn', 'Don’t rely on temperature 0 for reproducibility. Store outputs you need to keep, and test with several runs.'],
      o: { pick: { t: 'Run 1: "Your daily dose"\nRun 2: "Your daily dose."', s: '', l: 'OUTPUT' }, dist: { dim: [] } }, m: ['0', '—', 'dose / dose.', 'Rare drift'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'Sampling settings that cause bugs',
      p: ['**High temperature on structured output** breaks JSON: one unlikely token (a stray quote) and the parser fails. **Repetition loops** at low temperature on long outputs; frequency or presence penalties, where offered, discourage repeats. **Tuning temperature and top-p together** makes behaviour hard to reason about. **Settings ignored or rejected**: several recent reasoning models fix sampling internally, and some APIs return an error if you send temperature at all.'],
      c: ['warn', 'Check the model’s documentation before relying on sampling parameters, and pin them in your prompt-version config so a change is visible.'],
      o: { knobs: { sub: 'temperature 1.3 on a JSON task', s: 'bad' }, dist: { c: ['"}', '",', '"name', '’}', 'Sure!'], hl: [], bad: [3, 4], dim: [] }, pick: { s: 'bad', l: 'PARSE ERROR', t: '{"name": "Asha’}' } },
      f: [['prompt', 'model', 'good'], ['model', 'dist', 'good'], ['dist', 'knobs', 'bad'], ['knobs', 'pick', 'bad', 'invalid JSON']],
      d: ['- Broken JSON, loops, ignored settings'], m: ['!1.3', '—', '!’}', 'Broken'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to reach for sampling knobs',
      p: ['If outputs are **wrong**, temperature is rarely the fix: better context, examples or a stronger model are. If you want **variety**, asking for "5 distinct taglines" in one call often beats sampling the same prompt five times. With **reasoning models**, control quality with the effort or thinking setting and the prompt; sampling knobs may not exist.', 'For **reproducibility**, store outputs rather than hoping temperature 0 repeats them.'],
      c: ['tip', 'Interview angle: logits → softmax with temperature → top-k/top-p truncation → pick; then say which settings you use for extraction vs creative work, and that some models fix them.'],
      o: { knobs: { s: '', sub: 'defaults · fix the prompt instead' }, dist: { c: ['dose 41%', 'grind 22%', 'ritual 15%', 'brew 9%', 'escape 5%', 'spark 3%', 'giraffe 0.1%', '…50k more'], hl: [], bad: [], dim: [] }, pick: { s: 'good', l: 'ONE CALL', t: '1. Your daily ritual 2. Grounds for joy 3. Brewed for you 4. Wake up well 5. Sip, smile, repeat' } },
      f: [['prompt', 'model', 'good', 'ask for 5 distinct'], ['model', 'dist', 'good'], ['dist', 'knobs', 'dim'], ['knobs', 'pick', 'good']], m: ['default', '—', '5 options', '+Varied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: pick settings per task',
      table: [['Task', 'Temperature', 'Top-p'], ['Extraction, JSON, SQL', '0–0.2', '1.0'], ['Q&A, RAG answers', '0.2–0.5', '1.0'], ['Chat assistant', '0.5–0.8', '0.95'], ['Brainstorm, fiction', '0.8–1.1', '0.9'], ['Never', '> 1.5', '—']],
      c: ['tip', 'Start low for correctness, raise only when you want variety, and judge with real outputs, not intuition.'],
      o: { knobs: { sub: 'per-task settings' }, pick: { t: 'Your daily ritual', s: 'good' } }, m: ['per task', 'per task', '—', '—'] },
  ],
  code: { title: 'PYTHON · TEMPERATURE AND TOP-P BY HAND', src: `import numpy as np

def sample(logits, temperature=1.0, top_p=1.0, rng=np.random.default_rng()):
    if temperature == 0:
        return int(np.argmax(logits))                     # greedy
    z = np.array(logits) / temperature
    p = np.exp(z - z.max()); p /= p.sum()                 # softmax
    order = np.argsort(-p)
    keep = order[: np.searchsorted(np.cumsum(p[order]), top_p) + 1]   # nucleus
    return int(rng.choice(keep, p=p[keep] / p[keep].sum()))

words, logits = ["dose", "grind", "ritual"], [2.0, 1.4, 1.0]
for t in (0.5, 1.0, 2.0):
    z = np.array(logits) / t; p = np.exp(z) / np.exp(z).sum()
    print(t, dict(zip(words, p.round(2))))

# With an open model (Hugging Face transformers):
# out = model.generate(**inputs, do_sample=True, temperature=0.8, top_p=0.9, max_new_tokens=20)
# Note: some hosted reasoning models fix sampling and reject these parameters.` },
  quiz: [
    ['You need consistent JSON extraction. Which temperature?', ['0–0.2', '0.9', '1.5'], 0, 'Low temperature makes the model pick its most likely, usually most correct, tokens.'],
    ['What does top-p 0.9 do?', ['Keeps the 90 most likely tokens', 'Keeps the smallest set of tokens covering 90% probability', 'Lowers temperature by 10%'], 1, 'Nucleus sampling keeps the most likely tokens until their total reaches p.'],
    ['Logits are 2.0 and 1.0. Lowering temperature from 1 to 0.5 makes the top token…', ['Less likely', 'More likely', 'Unchanged'], 1, 'Dividing by a smaller T widens the gap, so softmax favours the top token more.'],
  ],
},

'context-window': {
  min: 11,
  learn: ['List everything that occupies the context window', 'Explain why the model is stateless between calls', 'See how chat history fills the window', 'Recognise "lost in the middle"', 'Choose a strategy: trim, summarise, retrieve, cache'],
  met: ['Used', 'Window', 'Input cost / call', 'Recall of middle facts'],
  nodes: {
    win: { k: 'chips', x: 500, y: 110, w: 860, l: 'CONTEXT WINDOW (200k tokens)', c: ['system 1.2k', 'question 0.1k', 'room for answer 4k'] },
    app: { x: 160, y: 300, l: 'Your app', i: 'code', sub: 'builds the prompt', w: 170 },
    llm: { x: 500, y: 300, l: 'LLM', i: 'llm', sub: 'stateless', w: 160 },
    mem: { x: 840, y: 300, l: 'History store', i: 'db', k: 'db', sub: 'your database', w: 170, h: 70 },
    note: { k: 'text', x: 500, y: 445, w: 600, l: 'NOTE', t: 'The model sees only what is in the window for this call.' },
  },
  steps: [
    { tag: 'SETUP', n: 'The window', h: 'The context window is everything the model sees',
      p: ['Each call sends a block of tokens: system prompt, conversation, documents, tool results and the new question. Plus room for the answer.', 'That block has a hard maximum: the **context window**, e.g. 200k or 1M tokens.'],
      c: ['key', 'Input + output must fit in the window. If the prompt is 199k of a 200k window, the answer can be at most 1k tokens.'],
      show: ['win', 'app', 'llm'], f: [['app', 'llm', 'good', 'prompt']], m: ['5.3k', '200k', '$0.016', '—'] },
    { tag: 'CONCEPT', n: 'Stateless', h: 'The model remembers nothing between calls',
      p: ['LLM APIs are **stateless**. The model doesn’t remember your last message. Your app stores the conversation and **re-sends it every turn**.', 'Chat "memory" is an illusion created by resending history.'],
      c: ['key', 'Turn 20 of a chat re-sends turns 1–19. You pay for those tokens again on every call.'],
      add: ['mem'], o: { win: { c: ['system 1.2k', 'turns 1–19: 24k', 'question 0.1k', 'answer 4k'] } },
      f: [['mem', 'app', 'good', 'history'], ['app', 'llm', 'good', 'whole chat']], d: ['+ History re-sent each turn', '~ Used 5.3k → 29k'], m: ['29k', '200k', '$0.087', '—'] },
    { tag: 'CASE', n: 'A 30-turn chat', h: 'Case: what a long chat really costs',
      p: ['System prompt 1,200 tokens; each turn adds ~1,200 tokens (question + answer). Turn n sends about 1.2k × n tokens of input. Turn 1: 1.2k. Turn 10: 12k. Turn 30: **36k**.', 'Summed over 30 turns that is 1.2k × (1 + 2 + … + 30) = 1.2k × 465 ≈ **558k input tokens**, about **$1.67** at $3 per million, for one conversation. Half of all the money is spent on the last 9 turns. Multiply by 50,000 chats a month and history alone costs ~$84,000.'],
      c: ['warn', 'Input cost grows with the square of the number of turns. Long chats need trimming, summarising or caching (Module 27).'],
      o: { win: { c: ['system 1.2k', 'turns 1–29: 34.8k', 'question 0.1k', 'answer 4k'], hl: [1] }, note: { t: '30 turns ≈ 558k input tokens ≈ $1.67 per chat at $3/M.' } },
      table: [['Turn', 'Input tokens sent', 'Cost of that call'], ['1', '1.2k', '$0.004'], ['10', '12k', '$0.036'], ['20', '24k', '$0.072'], ['30', '36k', '$0.108'], ['All 30 turns', '≈ 558k', '≈ $1.67']],
      f: [['mem', 'app', 'good', '29 turns'], ['app', 'llm', 'bad', '36k tokens']], m: ['!36k', '200k', '!$0.108', '—'] },
    { tag: 'PROBLEM', n: 'It fills up', h: 'Add documents and tool results… it fills up',
      p: ['A long chat, three attached PDFs and some tool outputs reach 190k tokens. The next message doesn’t fit.', 'Apps then silently **truncate**, usually dropping the oldest messages, and the model "forgets" the user’s name from turn 1.'],
      c: ['warn', 'Silent truncation causes "it forgot what I told it" bugs. Decide what gets dropped instead of letting it happen.'],
      o: { win: { c: ['system 1.2k', 'turns 1–60: 70k', 'PDFs 110k', 'tool output 9k', 'question', 'NO ROOM'], bad: [5] }, llm: { s: 'bad', badge: 'FULL' } },
      d: ['- Window 97% full', '- Oldest turns dropped'], m: ['!194k', '200k', '!$0.58', '—'] },
    { tag: 'TRADE-OFF', n: 'Lost in the middle', h: 'Fitting isn’t the same as being used',
      p: ['Research ("Lost in the Middle", 2023) showed models recall facts at the **start** and **end** of long prompts better than facts buried in the middle.', 'Newer models are much better, but very long contexts still dilute attention and raise cost and latency.'],
      c: ['warn', 'Put instructions and the most important material at the start or end, not in the middle of a 100k-token dump.'],
      o: { win: { c: ['start ✓', 'middle ✗', 'middle ✗', 'middle ✗', 'end ✓'], hl: [0, 4], bad: [1, 2, 3] }, llm: { s: 'hot', badge: null }, note: { t: 'Fact at position 50%: found less often than at 0% or 100%.' } },
      d: ['- Middle facts recalled less reliably'], m: ['150k', '200k', '$0.45', '!lower'] },
    { tag: 'SOLUTION', n: 'Trim & summarise', h: 'Fix 1: trim and summarise history',
      p: ['Keep the last N turns verbatim and replace older turns with a **running summary** ("User is Priya, on the Pro plan, asked about refunds").', 'Pin facts that must never be dropped, like user name, goals and constraints, into the system prompt.'],
      c: ['tip', 'A 500-token summary can replace 50k tokens of old chat and keep what matters.'],
      o: { win: { c: ['system 1.2k', 'summary 0.5k', 'last 6 turns 6k', 'question', 'answer 4k'], hl: [1], bad: [] }, llm: { s: 'good' }, note: { t: 'Old turns → summary. Recent turns kept word-for-word.' } },
      d: ['+ Running summary', '~ Used 194k → 12k'], m: ['+12k', '200k', '+$0.036', 'high'] },
    { tag: 'SOLUTION', n: 'Retrieve', h: 'Fix 2: retrieve instead of attaching everything',
      p: ['Don’t paste three PDFs. Index them and **retrieve** the 4–8 relevant chunks per question. That’s RAG (Module 04).', 'The same trick works for long chat history: store old turns and retrieve relevant ones.'],
      c: ['key', 'The best context is the **smallest** context that contains the answer.'],
      o: { win: { c: ['system 1.2k', 'summary 0.5k', 'last 6 turns 6k', '6 retrieved chunks 3k', 'question', 'answer 4k'], hl: [3] }, mem: { l: 'Vector DB', sub: 'PDF chunks' } },
      f: [['mem', 'app', 'good', 'top-6 chunks'], ['app', 'llm', 'good']], d: ['+ PDFs retrieved, not attached'], m: ['+15k', '200k', '+$0.045', 'high'] },
    { tag: 'SOLUTION', n: 'Cache', h: 'Fix 3: cache the stable prefix',
      p: ['If a big block, like a long system prompt or a manual, is identical across calls, **prompt caching** lets the provider reuse it at a fraction of the price and latency.', 'Order matters: put stable content **first**, changing content last.'],
      c: ['tip', 'Cached input tokens are typically billed at ~10% of the normal rate. Big win for long, repeated prefixes.'],
      o: { win: { c: ['cached: system + manual 40k', 'summary', 'recent turns', 'question', 'answer'], hl: [0] }, note: { t: 'Stable prefix cached → ~90% cheaper on repeat calls.' } },
      d: ['+ 40k-token prefix cached'], m: ['55k', '200k', '+$0.03', 'high'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'How context limits bite in production',
      p: ['**Output squeezed**: a 198k-token prompt in a 200k window leaves 2k for the answer, which gets cut off mid-sentence. **Silent truncation** by a framework that drops the oldest messages, including the one with the user’s constraints. **Request errors** when the total exceeds the window. **Price tiers**: some providers charge more per token once a prompt passes a size threshold. **Miscounting** with the wrong tokenizer.'],
      c: ['warn', 'Reserve output space explicitly: budget = window − max_tokens − safety margin. Check the stop reason for truncation.'],
      o: { win: { c: ['system 1.2k', 'history 120k', 'PDFs 75k', 'answer: 2k left'], hl: [], bad: [3] }, llm: { s: 'bad' }, note: { s: 'bad', t: 'Answer stopped at 2k tokens: stop_reason = max_tokens.' } },
      f: [['app', 'llm', 'bad', '198k tokens']], d: ['- Truncated answers, dropped constraints, errors'], m: ['!198k', '200k', '!$0.59', 'low'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When a big window is the right answer',
      p: ['Don’t build retrieval for a **single long document** that must be read as a whole: reviewing one 60-page contract, summarising one long report, answering questions about one codebase file. Send it in full, put the question after it, and cache it if you will ask several questions.', 'Keep RAG and summarising for libraries of documents and conversations that run on and on.'],
      c: ['tip', 'Interview angle: describe the window as a budget (input + output), explain statelessness and its cost curve, then list trim, summarise, retrieve and cache, and when a big window simply wins.'],
      o: { win: { c: ['system 1.2k', 'contract 45k (cached)', 'question 0.1k', 'answer 4k'], hl: [1], bad: [] }, llm: { s: 'good' }, mem: { l: 'History store', sub: 'your database' }, note: { s: 'good', t: 'One 60-page contract: send it whole, question last, cache the prefix.' } },
      f: [['app', 'llm', 'good', 'whole document']], m: ['50k', '200k', '$0.15 → $0.02 cached', 'high'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: managing context',
      table: [['Strategy', 'Use when'], ['Send it all', 'Small, one-off inputs'], ['Trim + summarise', 'Long chats'], ['Retrieve (RAG)', 'Large or changing docs'], ['Prompt caching', 'Big repeated prefix'], ['Bigger window', 'Last resort: costs more']],
      c: ['tip', 'Treat the context window like RAM: precious, paid by the token, and best kept to what this call needs.'],
      o: { llm: { s: '', badge: null }, note: { t: 'The model sees only what is in the window for this call.' } }, m: ['15k', '200k', '$0.045', 'high'] },
  ],
  quiz: [
    ['Why does a long chat get more expensive every turn?', ['The model’s memory grows', 'The app re-sends the whole history', 'Temperature increases'], 1, 'APIs are stateless, so history is re-sent and re-billed on every call.'],
    ['Where should critical instructions go in a very long prompt?', ['Exactly in the middle', 'At the start or end', 'It doesn’t matter'], 1, 'Models recall the beginning and end of long contexts most reliably.'],
    ['A 200k window holds a 197k-token prompt. What is the risk?', ['None', 'The answer can be at most ~3k tokens and may be cut off', 'The model ignores the system prompt'], 1, 'Input and output share the window.'],
  ],
  code: { title: 'PYTHON · KEEP A CHAT INSIDE ITS BUDGET', src: `import tiktoken
enc = tiktoken.get_encoding("o200k_base")       # use your model's own tokenizer where possible
count = lambda m: len(enc.encode(m["content"])) + 4   # + a few tokens of role formatting

def fit_history(system, history, question, window=200_000, max_out=4_000, margin=2_000):
    budget = window - max_out - margin - count({"content": system}) - count({"content": question})
    kept, used = [], 0
    for msg in reversed(history):               # newest first
        if used + count(msg) > budget:
            break                               # older turns: summarise or retrieve instead
        kept.insert(0, msg); used += count(msg)
    return kept, used

kept, used = fit_history("You are a support agent.", history=[], question="Where is my order?")
print(len(kept), "turns kept,", used, "tokens of history")` },
},
};
