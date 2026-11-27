// Module 04 · RAG Core
export default {
'why-rag': {
  min: 8,
  learn: ['Name the three gaps of a plain LLM', 'Explain why fine-tuning doesn’t fix freshness', 'See how retrieval adds sources and permissions', 'Know what RAG cannot fix', 'Decide when RAG is the right tool'],
  met: ['Correct', 'Up to date', 'Citable', 'Private data'],
  nodes: {
    user: { k: 'user', x: 100, y: 130, l: 'Employee', sub: '"Travel limit for Pune?"' },
    llm: { x: 450, y: 130, l: 'LLM', i: 'llm', sub: 'trained up to cutoff', w: 180 },
    ans: { k: 'text', x: 800, y: 130, w: 300, l: 'ANSWER', t: 'Typically companies allow ₹5,000/day.' },
    kb: { k: 'db', x: 450, y: 380, l: 'Your knowledge', i: 'db', sub: 'wiki · policies · tickets', w: 200, h: 80 },
    src: { k: 'text', x: 800, y: 380, w: 300, l: 'SOURCES', t: 'travel-policy-2026.pdf §3' },
  },
  steps: [
    { tag: 'SETUP', n: 'Smart, not informed', h: 'A brilliant new hire with no onboarding',
      p: ['An LLM knows a lot about the world, and nothing about your company: your policies, products, customers or last week’s decisions.', 'Ask it about them and it does what a confident new hire might do: guess.'],
      c: ['key', 'Three gaps: **private** data it never saw, **fresh** data after its cutoff, and **verifiability**: it can’t show where an answer came from.'],
      show: ['user', 'llm', 'ans'], o: { ans: { s: 'bad', l: 'GUESS' } }, f: [['user', 'llm', 'good'], ['llm', 'ans', 'bad']], m: ['!no', '!no', '!no', '!no'] },
    { tag: 'PROBLEM', n: 'Stale', h: 'Gap 2: the world moved on',
      p: ['The travel limit changed in April. Prices, org charts and product specs change weekly. A model trained last year can’t know.', 'Retraining every week to keep up is slow and expensive.'],
      c: ['warn', 'Model knowledge is a snapshot. Your business data is a stream.'], d: ['- Policy changed after training cutoff'] },
    { tag: 'CONCEPT', n: 'Why not fine-tune?', h: 'Why not just fine-tune on our docs?',
      p: ['Fine-tuning is good at teaching **style, format and behaviour**. It is unreliable for injecting **facts**: the model blends them, can’t cite them, and goes stale as soon as a document changes.', 'And you can’t un-train a document that a user shouldn’t see.'],
      c: ['key', 'Fine-tune for *how* to answer; retrieve for *what* to answer.'] },
    { tag: 'SOLUTION', n: 'Retrieve', h: 'RAG: look it up, then answer',
      p: ['At question time, search your knowledge base, put the relevant passages in the prompt, and tell the model to answer from them.', 'Update a document and the next answer uses it: no retraining.'],
      c: ['tip', 'RAG turns a closed-book exam into an open-book exam.'],
      add: ['kb', 'src'], o: { ans: { s: 'good', l: 'GROUNDED', t: 'Pune: ₹4,500/day for lodging, ₹1,200 meals. [travel-policy-2026 §3]' } },
      f: [['user', 'llm', 'good'], ['kb', 'llm', 'good', 'relevant passages'], ['llm', 'ans', 'good'], ['kb', 'src', 'dim']],
      d: ['+ Fresh, private, cited'], m: ['+yes', '+yes', '+yes', '+yes'] },
    { tag: 'SOLUTION', n: 'Permissions', h: 'Bonus: answers respect access rights',
      p: ['Because knowledge stays in your systems, retrieval can filter by who is asking. A sales rep doesn’t retrieve HR salary bands.', 'That’s impossible once facts are baked into model weights.'],
      c: ['tip', 'Permission-aware retrieval is a core enterprise requirement (Module 10).'] },
    { tag: 'TRADE-OFF', n: 'Limits', h: 'What RAG doesn’t fix',
      p: ['If the answer isn’t in your documents, or retrieval misses it, the model may still guess. RAG adds moving parts: ingestion, chunking, indexing and evaluation.', 'And questions needing reasoning across *all* documents ("which policies conflict?") need more than top-k retrieval.'],
      c: ['warn', 'RAG quality = retrieval quality × generation quality. Both must be measured.'], m: ['mostly', 'yes', 'yes', 'yes'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: why RAG',
      table: [['Need', 'Plain LLM', 'Fine-tune', 'RAG'], ['Private facts', '✗', 'Unreliable', '✓'], ['Fresh facts', '✗', 'Retrain', '✓ re-index'], ['Citations', '✗', '✗', '✓'], ['Per-user access', '✗', '✗', '✓'], ['Style / format', 'Prompt', '✓', 'Prompt']],
      c: ['tip', 'If the answer lives in documents that change or are private, reach for RAG first.'] },
  ],
  quiz: [
    ['Which is fine-tuning best for?', ['Adding this week’s prices', 'Teaching a consistent output style', 'Citing sources'], 1, 'Fine-tuning shapes behaviour; retrieval supplies facts.'],
    ['A policy changed today. With RAG you…', ['Retrain the model', 'Re-index that document', 'Raise temperature'], 1, 'Update the index and the next answer uses it.'],
  ],
},

'ingestion': {
  min: 9,
  learn: ['See why ingestion quality caps RAG quality', 'Parse PDFs, tables and scans properly', 'Clean boilerplate and duplicates', 'Keep structure and metadata', 'Build ingestion as an incremental pipeline'],
  met: ['Docs', 'Clean text', 'Tables intact', 'Duplicates'],
  nodes: {
    src: { k: 'chips', x: 160, y: 110, w: 250, l: 'SOURCES', c: ['PDFs', 'Word', 'Confluence', 'Scans', 'HTML'] },
    parse: { x: 480, y: 110, l: 'Parser', i: 'doc', sub: 'text extraction', w: 170 },
    out: { k: 'text', x: 800, y: 120, w: 320, l: 'EXTRACTED TEXT', t: 'Page 3 of 12 CONFIDENTIAL Plan Price Users Basic 499 5 Pro 1,499 25 Page 3 of 12' },
    clean: { x: 480, y: 300, l: 'Clean & enrich', i: 'filter', sub: 'dedupe · metadata', w: 190 },
    store: { k: 'db', x: 800, y: 330, l: 'Ready for chunking', i: 'db', w: 200, h: 70 },
  },
  steps: [
    { tag: 'SETUP', n: 'Sources', h: 'Your knowledge is messy',
      p: ['Real knowledge bases mix PDFs, Word files, wiki pages, scanned contracts, slide decks and HTML help centres.', 'Before anything can be embedded, it must become clean text.'],
      c: ['key', 'Garbage in, garbage retrieved. Ingestion quality sets the ceiling for everything after it.'],
      show: ['src', 'parse'], f: [['src', 'parse', 'good']], m: ['3,200', '?', '?', '?'] },
    { tag: 'PROBLEM', n: 'Naive parse', h: 'Naive extraction scrambles meaning',
      p: ['A basic PDF-to-text pass mangles a pricing table into a soup of words and numbers, repeats headers and footers on every page, and reads two-column layouts across the columns.', 'Scanned pages come out empty.'],
      c: ['warn', 'Tables flattened into text are the #1 source of wrong numeric answers in RAG.'],
      add: ['out'], o: { out: { s: 'bad', l: 'MANGLED' } }, f: [['src', 'parse', 'good'], ['parse', 'out', 'bad']],
      d: ['- Table structure lost', '- Header/footer noise', '- Scans: no text'], m: ['3,200', '!61%', '!no', '?'] },
    { tag: 'SOLUTION', n: 'Layout-aware', h: 'Use layout-aware parsing',
      p: ['Layout-aware parsers (Unstructured, Docling, LlamaParse, Azure Document Intelligence, AWS Textract) detect headings, columns, lists and tables.', 'Tables become Markdown or HTML tables; scans go through OCR.'],
      c: ['tip', 'For complex tables or charts, a vision-capable LLM can describe them in text. Slower, but often worth it.'],
      o: { parse: { l: 'Layout-aware\nparser', s: 'good' }, out: { s: 'good', l: 'STRUCTURED', t: '## Pricing\n| Plan | Price | Users |\n| Basic | 499 | 5 |\n| Pro | 1,499 | 25 |' } },
      d: ['+ Tables kept as Markdown', '+ OCR for scans'], m: ['3,200', '84%', '+yes', '?'] },
    { tag: 'SOLUTION', n: 'Clean', h: 'Clean: strip boilerplate, drop duplicates',
      p: ['Remove repeated headers, footers, navigation menus, cookie banners and page numbers. Normalise whitespace and Unicode.', 'Detect duplicates and near-duplicates (the same policy in 4 folders) with hashing or MinHash, or they crowd your top-k.'],
      c: ['warn', 'Five copies of one document in the top-5 means zero diversity of evidence.'],
      add: ['clean'], f: [['src', 'parse', 'good'], ['parse', 'clean', 'good'], ['clean', 'store', 'good']],
      d: ['- 410 duplicate docs removed', '+ Boilerplate stripped'], m: ['2,790', '+96%', 'yes', '+0'] },
    { tag: 'SOLUTION', n: 'Metadata', h: 'Keep structure and metadata',
      p: ['Capture title, section headings, URL, author, last-modified date, department and permissions while parsing. You’ll need them for filters, citations and freshness.', 'Keep the heading path, e.g. "Travel Policy > Domestic > Lodging". It helps chunking and the model.'],
      c: ['tip', 'Metadata is cheapest to capture at ingestion and expensive to reconstruct later.'],
      add: ['store'], o: { store: { sub: 'text + headings + metadata' } } },
    { tag: 'SOLUTION', n: 'Incremental', h: 'Make it a pipeline, not a script',
      p: ['Documents change daily. Track a content hash per document; re-process only new or changed ones, and delete chunks of removed ones.', 'Schedule it (or trigger on webhook) and alert on failures.'],
      c: ['key', 'Ingestion is a living data pipeline with monitoring, not a one-off import.'],
      o: { clean: { sub: 'hash → skip unchanged' } }, d: ['+ Daily incremental sync', '~ Full re-index 3 h → 6 min'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: ingestion',
      table: [['Step', 'Why'], ['Layout-aware parse', 'Keep tables, columns, headings'], ['OCR / vision', 'Scans, charts'], ['Clean', 'Remove boilerplate noise'], ['Dedupe', 'Diverse evidence in top-k'], ['Metadata', 'Filters, citations, freshness'], ['Incremental sync', 'Stay current cheaply']],
      c: ['tip', 'Read 20 random parsed documents with your own eyes before tuning anything else.'] },
  ],
  code: { title: 'LANGCHAIN', src: `from langchain_community.document_loaders import UnstructuredFileLoader
import hashlib

def load(path):
    docs = UnstructuredFileLoader(path, mode="elements", strategy="hi_res").load()  # layout + OCR
    for d in docs:
        d.metadata.update(source=path, doc_hash=hashlib.sha256(open(path, "rb").read()).hexdigest())
    return [d for d in docs if d.metadata.get("category") not in ("Header", "Footer")]` },
  quiz: [
    ['Most common cause of wrong numeric answers in RAG?', ['Low temperature', 'Tables flattened during parsing', 'Too many chunks'], 1, 'Mangled tables destroy the row/column relationships.'],
    ['Why dedupe documents?', ['Saves GPU', 'Duplicates crowd out diverse evidence in top-k', 'Required by vector DBs'], 1, 'Five copies of one doc in top-5 adds nothing.'],
  ],
},

'chunking': {
  min: 11,
  learn: ['See how chunk size changes what can be found', 'Use overlap to avoid split sentences', 'Prefer structure-aware (recursive) splitting', 'Know when semantic chunking helps', 'Tune chunk size with evals'],
  met: ['Chunk size', 'Chunks', 'Answer in top-4', 'Tokens / query'],
  nodes: {
    doc: { k: 'text', x: 200, y: 140, w: 340, l: 'DOCUMENT', t: '## Refunds\nRefunds are issued within 30 days with a receipt.\nOpened electronics get store credit only.\n## Shipping\nOrders ship in 2 business days…' },
    split: { x: 500, y: 140, l: 'Splitter', i: 'cut', sub: 'fixed 2,000 tokens', w: 180 },
    chunks: { k: 'chips', x: 800, y: 140, w: 300, l: 'CHUNKS', c: ['chunk 1: whole policy (2,000 tok)'] },
    q: { k: 'text', x: 500, y: 380, w: 520, l: 'QUERY', t: 'Can I get a refund on opened headphones?' },
  },
  steps: [
    { tag: 'SETUP', n: 'Why chunk', h: 'The chunk is the unit of retrieval',
      p: ['Retrieval returns chunks, not documents. Whatever you cut becomes the smallest piece the model can ever see.', 'Cut badly and the answer is either drowned in noise or split in half.'],
      c: ['key', 'Chunking decides **what can be found**. No later step can recover a fact that was cut apart.'],
      show: ['doc', 'split', 'chunks'], f: [['doc', 'split', 'good'], ['split', 'chunks', 'good']], m: ['2,000', '1 / page', '?', '?'] },
    { tag: 'PROBLEM', n: 'Too big', h: 'Too big: one vector for many topics',
      p: ['A 2,000-token chunk covers refunds *and* shipping *and* warranty. Its single vector is an average of all of them, so it matches no question strongly.', 'When it is retrieved, it brings 1,900 irrelevant tokens along.'],
      c: ['warn', 'Huge chunks blur meaning in embeddings and waste context tokens.'],
      add: ['q'], o: { chunks: { bad: [0] } }, f: [['doc', 'split', 'good'], ['split', 'chunks', 'good'], ['q', 'chunks', 'bad', 'weak match']],
      d: ['- Mixed topics in one vector'], m: ['!2,000', '120', '!52%', '!8,000'] },
    { tag: 'PROBLEM', n: 'Too small', h: 'Too small: facts lose their context',
      p: ['Cut every 50 tokens and "Opened electronics get store credit only" ends up separated from the "Refunds" heading. Alone, it’s ambiguous.', 'You get many precise but context-free fragments.'],
      c: ['warn', 'Tiny chunks match precisely but lose meaning: "it", "this policy" and "the above" point at nothing.'],
      o: { split: { sub: 'fixed 50 tokens' }, chunks: { c: ['…issued within 30 days', 'with a receipt. Opened', 'electronics get store', 'credit only. ## Ship…'], bad: [1, 2, 3] } },
      d: ['- Sentences cut mid-way'], m: ['!50', '4,800', '!61%', '1,200'] },
    { tag: 'SOLUTION', n: 'Overlap', h: 'Fixed size with overlap',
      p: ['A middle size (300–800 tokens) with **10–20% overlap** means a sentence cut at one boundary appears whole in the neighbouring chunk.', 'Simple, predictable, a decent baseline.'],
      c: ['tip', 'Overlap costs storage, not query tokens. It’s a cheap insurance policy.'],
      o: { split: { sub: '500 tokens · 75 overlap' }, chunks: { c: ['Refunds… 30 days… opened electronics…', '…store credit only. Shipping…'], bad: [], hl: [0] } },
      d: ['~ 500 tokens, 15% overlap'], m: ['500', '480', '78%', '2,000'] },
    { tag: 'SOLUTION', n: 'Recursive', h: 'Split on structure first',
      p: ['**Recursive splitting** tries the biggest natural boundary first, such as headings, then paragraphs, then sentences, and only cuts mid-sentence as a last resort.', 'Each chunk tends to be one coherent section. Prepend the heading path so the chunk carries its context.'],
      c: ['key', 'Respect document structure. A section is usually the natural unit of meaning.'],
      o: { split: { l: 'Recursive\nsplitter', sub: 'headings → paras → sentences', s: 'good' }, chunks: { c: ['[Refunds] Refunds within 30 days… Opened electronics: store credit only.', '[Shipping] Orders ship in 2 days…'], hl: [0] } },
      f: [['doc', 'split', 'good'], ['split', 'chunks', 'good'], ['q', 'chunks', 'good', 'strong match']],
      d: ['+ One section per chunk', '+ Heading prepended'], m: ['~400', '520', '+89%', '+1,600'] },
    { tag: 'SOLUTION', n: 'Semantic', h: 'Semantic chunking',
      p: ['**Semantic chunking** embeds each sentence and starts a new chunk where the topic shifts (a drop in similarity between neighbours).', 'Useful for long, unstructured text like transcripts and emails, where there are no headings to split on.'],
      c: ['tip', 'Semantic chunking costs an embedding per sentence at indexing time. Use it where structure is missing.'],
      o: { split: { l: 'Semantic\nsplitter', sub: 'split at topic shifts' } }, m: ['varies', '540', '88%', '1,600'] },
    { tag: 'TRADE-OFF', n: 'Tune it', h: 'There is no universal best size',
      p: ['FAQs want small chunks; legal contracts want bigger ones; code wants function-level chunks. The right size depends on your documents *and* your questions.', 'Try 2–3 settings and measure recall@k on real questions.'],
      c: ['warn', 'Don’t pick chunk size by gut feel. It’s one of the highest-impact parameters in RAG; evaluate it.'],
      o: { q: { t: 'Eval: 200 real questions × 3 chunk settings → pick the best recall@4' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: chunking',
      table: [['Strategy', 'Good for', 'Watch out'], ['Fixed + overlap', 'Baseline', 'Cuts sections'], ['Recursive', 'Structured docs', 'Needs clean headings'], ['Semantic', 'Transcripts, email', 'Indexing cost'], ['Code-aware', 'Source code', 'Language parsers'], ['Parent-child', 'Precision + context', 'See Advanced RAG']],
      c: ['tip', 'Start with recursive splitting at ~400–600 tokens with ~15% overlap and headings prepended, then tune with evals.'] },
  ],
  code: { title: 'LANGCHAIN', src: `from langchain_text_splitters import MarkdownHeaderTextSplitter, RecursiveCharacterTextSplitter

by_heading = MarkdownHeaderTextSplitter([("#", "h1"), ("##", "h2")]).split_text(markdown)
splitter = RecursiveCharacterTextSplitter(chunk_size=1800, chunk_overlap=250)   # ~450 tokens
chunks = splitter.split_documents(by_heading)
for c in chunks:                                   # carry the heading path into the text
    path = " > ".join(v for k, v in c.metadata.items() if k.startswith("h"))
    c.page_content = f"[{path}]\\n{c.page_content}"` },
  quiz: [
    ['Main harm of very large chunks?', ['Too many vectors', 'One vector blends many topics', 'Overlap breaks'], 1, 'Averaged meaning matches no question strongly.'],
    ['Best default for well-structured docs?', ['Fixed 50 tokens', 'Recursive split on headings/paragraphs', 'One chunk per document'], 1, 'Respecting structure keeps sections coherent.'],
  ],
},

'grounded-answers': {
  min: 9,
  learn: ['Instruct the model to answer only from context', 'Make it cite sources per claim', 'Let it say "I don’t know"', 'Check citations automatically', 'Show sources in the UI'],
  met: ['Faithfulness', 'Citations', 'Refusals when no answer', 'Trust'],
  nodes: {
    ctx: { k: 'chips', x: 200, y: 110, w: 330, l: 'RETRIEVED CONTEXT', c: ['[1] Refunds within 30 days', '[2] Opened electronics: store credit', '[3] Shipping in 2 days'] },
    q: { k: 'text', x: 200, y: 300, w: 330, l: 'QUESTION', t: 'Can I get a cash refund on opened headphones after 20 days?' },
    llm: { x: 520, y: 200, l: 'LLM', i: 'llm', w: 140 },
    ans: { k: 'text', x: 820, y: 200, w: 300, l: 'ANSWER', t: 'Yes! You can get a full refund within 30 days, and we also offer free return shipping.' },
    check: { x: 820, y: 410, l: 'Citation check', i: 'check', sub: 'claims vs sources', w: 190 },
  },
  steps: [
    { tag: 'SETUP', n: 'Context given', h: 'You retrieved the right chunks…',
      p: ['Retrieval worked: the context includes the refund rule and the electronics exception.', 'Now the model must use it, and only it.'],
      c: ['key', 'Retrieval gets evidence into the room. The prompt decides whether the model actually relies on it.'],
      show: ['ctx', 'q', 'llm'], f: [['ctx', 'llm', 'good'], ['q', 'llm', 'acc2']], m: ['?', '?', '?', '?'] },
    { tag: 'PROBLEM', n: 'Ignores context', h: '…and the model answers from habit',
      p: ['It says "Yes, full refund" (wrong: opened electronics get store credit) and adds "free return shipping", which appears nowhere in the context.', 'It blended retrieved facts with general knowledge about typical stores.'],
      c: ['warn', 'Without clear instructions, models mix context with prior knowledge and fill gaps confidently.'],
      add: ['ans'], o: { ans: { s: 'bad', l: 'UNFAITHFUL' } }, f: [['ctx', 'llm', 'good'], ['q', 'llm', 'acc2'], ['llm', 'ans', 'bad']],
      d: ['- Contradicts [2]', '- Invents free returns'], m: ['!55%', '!none', '!rare', '!low'] },
    { tag: 'SOLUTION', n: 'Ground it', h: 'Instruct: answer only from the context',
      p: ['System prompt: "Answer **only** using the numbered sources. If they don’t contain the answer, say so. Do not use outside knowledge."', 'Place the context before the question and label each source with an ID.'],
      c: ['tip', 'Number your sources ([1], [2], …) so the model can reference them precisely.'],
      o: { ans: { s: '', l: 'ANSWER', t: 'No cash refund: opened electronics get store credit only, even within 30 days.' } }, d: ['+ "Only from sources" instruction'], m: ['85%', 'none', 'some', 'medium'] },
    { tag: 'SOLUTION', n: 'Cite', h: 'Cite every claim',
      p: ['Require a citation after each claim: "…store credit only [2], within 30 days [1]." Users can check, and you can verify automatically.', 'Citations also discourage invention: a claim with no source stands out.'],
      c: ['key', 'A citation turns "trust me" into "check me".'],
      o: { ans: { s: 'good', l: 'GROUNDED', t: 'No cash refund: opened electronics get store credit only [2]. The 30-day window still applies [1].' } }, d: ['+ Inline citations [1] [2]'], m: ['+94%', '+per claim', 'some', 'high'] },
    { tag: 'CASE', n: 'No answer', h: 'Case: the answer isn’t there',
      p: ['"Do you price-match competitors?" Nothing in the context covers it. A grounded system must say "I couldn’t find this in our policies" and offer a next step.', 'Explicitly allow this; otherwise the model feels obliged to answer.'],
      c: ['warn', 'An "I don’t know" path is a feature. Measure how often the bot refuses correctly vs invents.'],
      o: { q: { t: 'Do you price-match competitors?' }, ans: { s: 'good', l: 'HONEST', t: 'I couldn’t find a price-matching policy in our documents. Want me to connect you with support?' } }, d: ['+ Correct refusal'], m: ['94%', 'per claim', '+yes', 'high'] },
    { tag: 'SOLUTION', n: 'Verify', h: 'Check citations automatically',
      p: ['After generation, verify that each cited source actually supports its sentence, with a small NLI model or an LLM judge.', 'Unsupported sentences can be removed, flagged, or trigger a regeneration.'],
      c: ['tip', 'Show sources in the UI as clickable snippets. Users trust answers they can verify.'],
      add: ['check'], o: { q: { t: 'Can I get a cash refund on opened headphones after 20 days?' }, ans: { t: 'No cash refund: opened electronics get store credit only [2]. The 30-day window still applies [1].' } },
      f: [['ctx', 'llm', 'good'], ['q', 'llm', 'acc2'], ['llm', 'ans', 'good'], ['ans', 'check', 'good', 'verify']], d: ['+ Every claim checked'], m: ['+97%', '+verified', 'yes', '+high'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: grounded answers',
      table: [['Technique', 'Fixes'], ['"Only from sources"', 'Blending outside knowledge'], ['Numbered sources', 'Precise references'], ['Cite per claim', 'Unverifiable answers'], ['Allow "I don’t know"', 'Gap-filling inventions'], ['Automatic verification', 'Wrong citations']],
      c: ['tip', 'Measure faithfulness (does the answer follow from the context?) as its own metric (Module 08).'] },
  ],
  code: { title: 'PROMPT', src: `SYSTEM = """You answer customer questions using ONLY the numbered sources.
Rules:
- After every sentence, cite the source(s) it relies on, like [2].
- If the sources do not contain the answer, say "I couldn't find that in our policies"
  and offer to connect the user to support. Never use outside knowledge.
"""
def build_prompt(question, chunks):
    sources = "\\n".join(f"[{i+1}] {c.page_content}" for i, c in enumerate(chunks))
    return f"<sources>\\n{sources}\\n</sources>\\n\\nQuestion: {question}"` },
  quiz: [
    ['Best behaviour when sources lack the answer?', ['Answer from general knowledge', 'Say it wasn’t found and offer a next step', 'Return an empty string'], 1, 'Honest refusal beats confident invention.'],
    ['Why number sources?', ['Shorter prompts', 'Precise, checkable citations', 'Better embeddings'], 1, 'IDs let the model cite and let you verify.'],
  ],
},

'rag-pipeline': {
  min: 12,
  learn: ['Explain why a plain LLM fails on your own data', 'See why "paste everything" hits a ceiling', 'Walk through chunk → embed → store offline', 'Walk through retrieve → augment → generate online', 'Tell retrieval failures from generation failures'],
  met: ['Knowledge', 'Tokens / query', 'Latency', 'Accuracy', 'Cost / 1k q'],
  nodes: {
    user: { k: 'user', x: 90, y: 140, l: 'User', sub: '"Capital of France?"' },
    llm: { x: 470, y: 140, l: 'LLM', i: 'llm', sub: 'training data only', w: 170 },
    ans: { k: 'text', x: 800, y: 140, w: 300, l: 'ANSWER', t: 'Paris is the capital of France.', s: 'good' },
    docs: { k: 'doc', x: 110, y: 420, l: 'Company docs', i: 'doc', sub: 'policy.pdf', w: 160 },
    chunks: { k: 'chips', x: 360, y: 420, w: 230, l: 'CHUNKS (~400 tokens each)', c: ['refunds §1', 'refunds §2', 'shipping §1', 'warranty §1', 'returns §3', 'careers §1', '+ 81,994 more'] },
    embed: { x: 600, y: 420, l: 'Embedding\nmodel', i: 'grid', w: 150 },
    vdb: { k: 'db', x: 830, y: 420, l: 'Vector DB', i: 'db', sub: '82,000 vectors', w: 160, h: 70 },
    retr: { x: 470, y: 290, l: 'Retriever', i: 'search', sub: 'similarity search', w: 170 },
  },
  steps: [
    { tag: 'SETUP', n: 'Just ask', h: 'It starts with a plain LLM',
      p: ['You send a question, the model sends back an answer. Everything it knows was learned during training, from a huge snapshot of public text.', 'For general questions this works well: "What is the capital of France?" gets a fast, correct answer.'],
      c: ['key', 'An LLM is a **frozen snapshot**. It only knows what was in its training data, up to its training cutoff.'],
      show: ['user', 'llm', 'ans'], f: [['user', 'llm'], ['llm', 'ans']], m: ['Training data', '60', '0.8 s', '+95%', '$0.10'] },
    { tag: 'PROBLEM', n: 'Your data', h: 'Then you ask about *your* data',
      p: ['A customer asks: "What is your refund policy?" The model has never seen your company’s policy. It was never in the training data.', 'It doesn’t say "I don’t know". It writes a fluent, plausible and **wrong** answer. This is a **hallucination**.'],
      c: ['warn', 'Hallucinations sound exactly as confident as correct answers. Users can’t tell them apart.'],
      o: { user: { sub: '"Your refund policy?"' }, llm: { s: 'hot' }, ans: { t: 'Refunds are accepted within 90 days, no questions asked.', s: 'bad', l: 'WRONG' } },
      d: ['~ Question: general → company-specific', '- Accuracy 95% → 12%', '+ Confident, made-up answer'], m: ['Training data', '60', '0.8 s', '!12%', '$0.10'] },
    { tag: 'SOLUTION', n: 'Paste the doc', h: 'Fix 1: paste the document into the prompt',
      p: ['Simplest fix: copy the policy PDF into the prompt, then ask the question. The model reads it and answers from it.', 'This is **in-context learning**: the model uses whatever text you put in its context window, no retraining needed.'],
      c: ['tip', 'For one small document this is a fine solution. Don’t build a pipeline you don’t need.'],
      add: ['docs'], o: { docs: { x: 470, y: 330, sub: '1 doc · 3,000 tokens' }, llm: { s: 'good', sub: 'reads your doc' }, ans: { t: 'Refunds within 30 days with a receipt. [policy.pdf]', s: 'good', l: 'CORRECT' } },
      f: [['user', 'llm'], ['docs', 'llm', 'good', 'whole doc in prompt'], ['llm', 'ans']],
      d: ['+ Policy doc added to every prompt', '~ Tokens 60 → 3,200', '~ Accuracy 12% → 90%'], m: ['1 doc', '3,200', '1.9 s', '+90%', '$3.40'] },
    { tag: 'TRADE-OFF', n: 'The ceiling', h: '…until you have 5,000 documents',
      p: ['Your real knowledge base is 5,000 documents: about **40 million tokens**. The biggest context windows hold 1–2 million.', 'Even if it fit, you would pay for 40M input tokens on *every* question, wait minutes for each answer, and the model would miss facts buried in the middle.'],
      c: ['warn', 'Context windows are limited, and every token in them costs money and time on every single call.'],
      o: { docs: { l: 'All docs', sub: '5,000 docs · 40M tokens', s: 'bad' }, llm: { s: 'bad', sub: 'context: 200k tokens', badge: 'OVERFLOW' }, ans: { t: 'Error: prompt is 40,000,000 tokens; the limit is 200,000.', s: 'bad', l: 'FAILED' } },
      f: [['user', 'llm'], ['docs', 'llm', 'bad', '40M tokens'], ['llm', 'ans', 'bad']],
      d: ['~ Documents 1 → 5,000', '- Prompt no longer fits', '- Cost per question would be ~$400'], m: ['5,000 docs', '!40M', '!—', '!0%', '!$400'] },
    { tag: 'CONCEPT', n: 'Retrieve first', h: 'The idea: send only what’s relevant',
      p: ['To answer "what is the refund policy?" you don’t need 5,000 documents. You need the **two or three paragraphs** about refunds.', 'So: first **retrieve** the relevant pieces, then **augment** the prompt with them, then **generate** the answer. That is **Retrieval-Augmented Generation (RAG)**.'],
      c: ['key', 'RAG has two halves: an **offline** indexing pipeline that prepares your documents, and an **online** query pipeline that runs per question.'],
      o: { docs: { x: 110, y: 420, l: 'Company docs', sub: '5,000 docs', s: '' }, llm: { s: '', sub: 'training data only', badge: null }, ans: { t: 'Waiting for a better pipeline…', s: '', l: 'ANSWER' } },
      f: [], m: ['5,000 docs', '—', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Chunk', h: 'Offline step 1: split documents into chunks',
      p: ['Each document is cut into small, self-contained **chunks**, typically 200–800 tokens, often with a little overlap so sentences aren’t cut in half.', 'A chunk is the unit you will search for and paste into the prompt. 5,000 documents become about 82,000 chunks.'],
      c: ['tip', 'Chunk size is the first knob you tune. Too big wastes tokens; too small loses context. See **Chunking Strategies**.'],
      add: ['chunks'], f: [['docs', 'chunks', 'good', 'split']],
      d: ['+ 5,000 docs → 82,000 chunks', '~ Each chunk ≈ 400 tokens'], m: ['82k chunks', '—', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Embed & store', h: 'Offline step 2: embed and store',
      p: ['An **embedding model** turns each chunk into a vector: a list of ~1,500 numbers that captures its meaning. Chunks about similar topics get similar vectors.', 'All vectors go into a **vector database**, indexed so it can find the nearest ones to any query in milliseconds.'],
      c: ['key', 'You run this pipeline once, then again only for documents that change. It is **not** on the path of each question.'],
      add: ['embed', 'vdb'], f: [['docs', 'chunks', 'good', 'split'], ['chunks', 'embed', 'good'], ['embed', 'vdb', 'good', 'vectors']],
      d: ['+ 82,000 vectors indexed', '~ One-time cost: ~$4 to embed'], m: ['82k chunks', '—', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Retrieve', h: 'Online step 1: retrieve the top-k chunks',
      p: ['When a question arrives, it is embedded with the **same** embedding model. The vector DB returns the **k nearest** chunk vectors, usually k = 3 to 10.', 'Here the top 4 are the two refund sections, the returns section, and the warranty section.'],
      c: ['key', 'Retrieval quality caps answer quality. If the right chunk isn’t retrieved, no model can answer correctly.'],
      add: ['retr'], o: { user: { sub: '"Your refund policy?"' }, chunks: { hl: [0, 1, 3, 4], dim: [2, 5, 6] }, docs: { s: 'dim' }, embed: { s: 'dim' } },
      f: [['user', 'retr', 'acc2', 'question'], ['retr', 'vdb', 'acc2', 'top-k = 4'], ['vdb', 'retr', 'good']],
      d: ['+ Question embedded', '+ 4 most similar chunks returned', '~ Search time: ~30 ms'], m: ['82k chunks', '—', '0.03 s', '—', '—'] },
    { tag: 'SOLUTION', n: 'Generate', h: 'Online step 2: augment the prompt and generate',
      p: ['The prompt now contains instructions, the 4 retrieved chunks, and the question: about **2,500 tokens** instead of 40 million.', 'The model answers **from the chunks** and cites them. Fast, cheap and grounded in your actual policy.'],
      c: ['tip', 'Tell the model to answer only from the provided context, cite chunk IDs, and say "I don’t know" if the context doesn’t contain the answer.'],
      o: { llm: { s: 'good', sub: 'question + 4 chunks' }, ans: { t: 'Refunds within 30 days with a receipt; opened items get store credit. [refunds §1] [returns §3]', s: 'good', l: 'GROUNDED' } },
      f: [['user', 'retr', 'acc2', 'question'], ['retr', 'vdb', 'acc2', 'top-k = 4'], ['retr', 'llm', 'good', '2,500 tokens'], ['llm', 'ans', 'good']],
      d: ['~ Prompt 40M → 2,500 tokens', '~ Accuracy 0% → 88%', '~ Cost per 1k questions $400k → $0.30'], m: ['82k chunks', '+2,500', '1.6 s', '+88%', '+$0.30'] },
    { tag: 'CASE', n: 'Wrong chunk', h: 'Case: the wrong chunk',
      p: ['A user asks "Can I return opened headphones?" The words "return" and "headphones" pull up the **shipping** chunk, while the rule about opened electronics sits in the warranty chunk, ranked 7th.', 'The model faithfully summarises what it was given, so the answer is grounded and still wrong.'],
      c: ['warn', 'Debug RAG in order: **first** check what was retrieved, **then** check the generation. Most bad answers are retrieval failures.'],
      o: { user: { sub: '"Return opened headphones?"' }, chunks: { hl: [], bad: [2], dim: [0, 1, 3, 4, 5, 6] }, ans: { t: 'Items ship within 2 business days. [shipping §1]', s: 'bad', l: 'OFF-TOPIC' }, llm: { s: 'hot', sub: 'faithful to bad context' } },
      f: [['user', 'retr', 'acc2', 'question'], ['retr', 'vdb', 'acc2', 'top-k = 4'], ['retr', 'llm', 'bad', 'wrong chunks'], ['llm', 'ans', 'bad']],
      d: ['- Right chunk ranked #7, outside top-4', '- Accuracy on product questions 61%'], m: ['82k chunks', '2,500', '1.6 s', '!61%', '$0.30'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: three ways to answer from your data',
      table: [['', 'Plain LLM', 'Long context', 'RAG'], ['Knows your data', 'No', 'Yes', 'Yes'], ['Scales to', '—', '~1 book', 'Millions of docs'], ['Cost / question', 'Low', 'High¹', 'Low'], ['Fresh data', 'Cutoff', 'Resend', 'Re-index²'], ['Citations', 'No', 'Hard', 'Built-in'], ['Typical failure', 'Hallucinates', 'Lost in middle', 'Wrong chunk']],
      notes: ['¹ You pay for every token on every call (prompt caching helps).', '² Only re-embed documents that changed.', 'Fixes for the wrong-chunk problem: **Hybrid Search**, **Re-ranking** and **Query Transformation**.'],
      c: ['tip', 'Rule of thumb: small and static → put it in the prompt. Large, changing or permissioned → RAG.'],
      o: { user: { sub: '"Your refund policy?"' }, chunks: { hl: [0, 1, 3, 4], bad: [], dim: [2, 5, 6] }, llm: { s: 'good', sub: 'question + 4 chunks' }, ans: { t: 'Refunds within 30 days with a receipt; opened items get store credit. [refunds §1] [returns §3]', s: 'good', l: 'GROUNDED' }, docs: { s: '' }, embed: { s: '' } },
      f: [['docs', 'chunks', 'dim'], ['chunks', 'embed', 'dim'], ['embed', 'vdb', 'dim'], ['user', 'retr', 'acc2'], ['retr', 'vdb', 'acc2'], ['retr', 'llm', 'good'], ['llm', 'ans', 'good']], m: ['82k chunks', '+2,500', '1.6 s', '+88%', '+$0.30'] },
  ],
  code: { title: 'LANGCHAIN', src: `from langchain_community.document_loaders import PyPDFDirectoryLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings
from langchain_chroma import Chroma
from langchain_anthropic import ChatAnthropic
from langchain_core.prompts import ChatPromptTemplate

# ---- offline: load, chunk, embed, store ----
docs = PyPDFDirectoryLoader("company_docs/").load()
chunks = RecursiveCharacterTextSplitter(chunk_size=1600, chunk_overlap=200).split_documents(docs)
store = Chroma.from_documents(chunks, OpenAIEmbeddings(model="text-embedding-3-small"))
retriever = store.as_retriever(search_kwargs={"k": 4})

# ---- online: retrieve, augment, generate ----
prompt = ChatPromptTemplate.from_template(
    "Answer ONLY from the context. Cite sources. If unsure, say you don't know.\\n\\n"
    "Context:\\n{context}\\n\\nQuestion: {question}")
llm = ChatAnthropic(model="claude-sonnet-5-5")

def answer(question: str) -> str:
    hits = retriever.invoke(question)                      # top-4 chunks
    context = "\\n\\n".join(f"[{d.metadata['source']}] {d.page_content}" for d in hits)
    return llm.invoke(prompt.format(context=context, question=question)).content` },
  quiz: [
    ['A RAG bot gives a confident but wrong answer. What should you inspect first?', ['The LLM temperature', 'The retrieved chunks for that question', 'The embedding dimension'], 1, 'Most bad answers come from retrieval. If the right chunk isn’t in the context, the model can’t use it.'],
    ['Which part of RAG runs once per document rather than once per question?', ['Embedding the query', 'Top-k search', 'Chunking and embedding documents'], 2, 'Indexing (chunk → embed → store) is offline. Only query embedding, search and generation run per question.'],
    ['Why not paste all 5,000 documents into every prompt?', ['It exceeds the context window and costs every call', 'LLMs cannot read PDFs', 'It makes the model forget its training'], 0, 'Context is limited, and every input token is paid for and processed on every call.'],
  ],
},
};
