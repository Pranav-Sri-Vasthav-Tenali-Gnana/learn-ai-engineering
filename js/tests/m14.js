// Test Yourself bank · m14
export default {
'lc-rag': [
  ['m', 'Which sequence is the offline (indexing) half of RAG in LangChain?', ['Retriever → Prompt → Model → Parser', 'Loader → Splitter → Embeddings → VectorStore', 'Prompt → Loader → Model', 'Parser → Retriever → Splitter'], 1, 'The index is built once offline; the retriever chain runs per question.'],
  ['m', 'What does a document loader produce?', ['Vectors', '`Document(page_content, metadata)` objects', 'Prompts', 'Tool calls'], 1, 'Metadata such as source and page rides along to the citation.'],
  ['m', 'Why use `lazy_load()` on a big corpus?', ['It is more accurate', 'It streams documents one at a time instead of holding everything in memory', 'It skips metadata', 'It embeds automatically'], 1, 'Streaming keeps memory flat for large ingestion jobs.'],
  ['m', '`RecursiveCharacterTextSplitter` splits first on…', ['Every character', 'Paragraphs, then sentences, then smaller units', 'Tokens only', 'Headings only'], 1, 'It tries the largest natural separator first.'],
  ['m', '`RecursiveCharacterTextSplitter(chunk_size=1000)` measures size in…', ['Tokens', 'Characters', 'Words', 'Sentences'], 1, 'Use from_tiktoken_encoder to size by tokens.'],
  ['m', 'What does `split_documents()` do with metadata?', ['Drops it', 'Copies each document’s metadata onto every chunk', 'Keeps it only on the first chunk', 'Moves it into the text'], 1, 'Chunks keep their source for filtering and citation.'],
  ['m', 'What does `MarkdownHeaderTextSplitter` add?', ['Embeddings', 'Headings as chunk metadata', 'OCR', 'Translations'], 1, 'The heading path travels with each chunk.'],
  ['m', 'What does `Chroma.from_documents(chunks, embeddings, ids=ids)` do?', ['Only stores text', 'Embeds every chunk and stores vectors, text and metadata', 'Runs the LLM', 'Splits the documents'], 1, 'One call builds the index.'],
  ['m', 'Why pass stable ids (e.g. a hash of source + chunk index) when adding documents?', ['Faster search', 'Re-ingestion updates chunks instead of duplicating them', 'Required by every store', 'Better embeddings'], 1, 'Stable ids keep the index in sync with the source.'],
  ['m', 'How hard is it to swap Chroma for PGVector or Qdrant?', ['A rewrite', 'Usually one line, since stores share an interface', 'Impossible', 'Needs a new embedding model'], 1, 'The vector store abstraction is shared.'],
  ['m', '120 PDFs become ~1.9 million tokens to embed at ~$0.02 per million. Roughly what does the index cost?', ['About 4 cents', 'About $4', 'About $40', 'About $0.40'], 0, '1.9 × 0.02 ≈ $0.04. Ingestion is cheap at this scale.'],
  ['m', 'Since ingestion is cheap at this size, what should you optimise first?', ['Embedding price', 'Quality of parsing and chunking', 'Disk space', 'Number of loaders'], 1, 'Re-embedding is cheap; good chunks are what matter.'],
  ['m', 'What does `vs.as_retriever()` return?', ['A list of vectors', 'A Runnable: question in, documents out', 'A model', 'A prompt'], 1, 'Retrievers compose in LCEL like any Runnable.'],
  ['m', 'How many documents does `as_retriever()` return by default?', ['1', '4', '10', 'All matches'], 1, 'k defaults to 4, whatever your questions need.'],
  ['m', 'What does `search_type="mmr"` do?', ['Speeds up search', 'Diversifies results so you do not get near-identical chunks', 'Filters by date', 'Re-ranks with a cross-encoder'], 1, 'Maximal marginal relevance balances relevance and diversity.'],
  ['m', 'In `{"context": retriever | format_docs, "question": RunnablePassthrough()} | prompt | model | StrOutputParser()`, what does the dict do?', ['Calls the model twice', 'Runs retrieval and passes the question through in parallel', 'Formats the answer', 'Stores history'], 1, 'The dict is a RunnableParallel.'],
  ['m', 'How do you return the sources together with the answer?', ['Parse them from the answer text', '`RunnableParallel(docs=retriever, question=RunnablePassthrough()).assign(answer=answer_chain)`', 'Call the retriever after the model', 'Use a bigger k'], 1, 'The output dict holds docs, question and answer.'],
  ['m', 'Which prompt omission invites confident guesses when retrieval misses?', ['No system role', 'No instruction to say "I don’t know" when the context lacks the answer', 'No examples', 'No temperature'], 1, 'None of the defaults raise errors; answers just get quietly worse.'],
  ['m', 'A question needs several searches (compare two policies). What is the upgrade?', ['Raise k to 50', 'Wrap the retriever as a tool for create_agent so the model decides what to search', 'Use a bigger chunk size', 'Remove the retriever'], 1, 'Agents can search more than once.'],
  ['m', 'You have one stable 30-page handbook. Best approach?', ['Full RAG pipeline', 'Put the document in the prompt and cache it', 'Fine-tune a model', 'MultiQueryRetriever'], 1, 'Small, stable corpora rarely need retrieval.'],
  ['o', `pages, chunks, tokens = 2400, 4800, 1_900_000
price_per_m = 0.02
print(chunks // pages, round(tokens / 1_000_000 * price_per_m, 3))`, ['2 0.038', '2 0.38', '0.5 0.038', '2 3.8'], 0, 'About two chunks per page and four cents to embed.'],
  ['o', `def split(text, size, overlap):
    out, start = [], 0
    while start < len(text):
        out.append(text[start:start + size])
        start += size - overlap
    return out
print(split("abcdefghij", 4, 1))`, ["['abcd', 'defg', 'ghij', 'j']", "['abcd', 'efgh', 'ij']", "['abcd', 'defg', 'ghij']", "['abc', 'def', 'ghi', 'j']"], 0, 'Each window starts size - overlap after the last.'],
  ['o', `doc = {"text": "Para one.\\n\\nPara two is longer.", "meta": {"source": "a.pdf", "page": 3}}
chunks = [{"text": p, "meta": dict(doc["meta"])} for p in doc["text"].split("\\n\\n")]
print(len(chunks), chunks[1]["meta"]["page"])`, ['2 3', '1 3', '2 None', '3 3'], 0, 'Every chunk inherits the source metadata.'],
  ['o', `import hashlib
def chunk_id(source, i):
    return hashlib.sha1((source + ":" + str(i)).encode()).hexdigest()[:8]
index = {}
for run in range(2):
    for i in range(3):
        index[chunk_id("policy.pdf", i)] = "v" + str(run)
print(len(index), set(index.values()))`, ["3 {'v1'}", "6 {'v0', 'v1'}", "3 {'v0'}", "6 {'v1'}"], 0, 'Stable ids overwrite on re-ingestion instead of duplicating.'],
  ['o', `index = {}
for i in range(3):
    index[len(index)] = "chunk" + str(i)
for i in range(3):
    index[len(index)] = "chunk" + str(i)
print(len(index))`, ['6', '3', '0', '9'], 0, 'Without stable ids, re-ingestion duplicates every chunk.'],
  ['o', `import math
def cos(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.hypot(*a) * math.hypot(*b))
store = {"refunds": [1, 0], "shipping": [0, 1], "returns": [0.9, 0.1]}
q = [1, 0.05]
ranked = sorted(store, key=lambda k: cos(q, store[k]), reverse=True)
print(ranked[:2])`, ["['refunds', 'returns']", "['returns', 'refunds']", "['refunds', 'shipping']", "['shipping', 'returns']"], 0, 'A retriever returns the k most similar chunks.'],
  ['o', `def format_docs(docs):
    return "\\n".join("[" + str(i + 1) + "] " + d for i, d in enumerate(docs))
print(format_docs(["Refunds in 30 days.", "Keep the receipt."]))`, ['[1] Refunds in 30 days.\n[2] Keep the receipt.', '[0] Refunds in 30 days.\n[1] Keep the receipt.', '[1] Refunds in 30 days. [2] Keep the receipt.', 'Refunds in 30 days.\nKeep the receipt.'], 0, 'Numbered context lets the model cite [1], [2].'],
  ['o', `retriever = lambda q: ["Refunds in 30 days."]
answer = lambda d: "Within 30 days [1]."
def chain(q):
    out = {"docs": retriever(q), "question": q}
    out["answer"] = answer(out)
    return out
print(sorted(chain("refund window?")))`, ["['answer', 'docs', 'question']", "['docs', 'question']", "['answer']", "['question', 'docs', 'answer']"], 0, 'Returning docs with the answer powers citations and evals.'],
  ['o', `docs = [{"source": "policy.pdf", "page": 4}, {"source": "faq.md", "page": None}]
links = [d["source"] + ("#page=" + str(d["page"]) if d["page"] else "") for d in docs]
print(links)`, ["['policy.pdf#page=4', 'faq.md']", "['policy.pdf#page=4', 'faq.md#page=None']", "['policy.pdf', 'faq.md']", "['#page=4', 'faq.md']"], 0, 'Citation links come from metadata.'],
  ['o', `text = "x" * 1000
chars_per_token = {"english": 4, "code": 2.5}
for kind, cpt in chars_per_token.items():
    print(kind, int(len(text) / cpt))`, ['english 250\ncode 400', 'english 1000\ncode 1000', 'english 4000\ncode 2500', 'english 250\ncode 250'], 0, 'chunk_size=1000 characters is a different token count per content type.'],
  ['o', `results = ["policy A", "policy A copy", "policy A dup", "policy B", "policy C"]
k = 4
print(len(results[:k]), sum("policy A" in r for r in results[:k]))`, ['4 3', '4 1', '5 3', '4 4'], 0, 'Near-duplicates can fill most of the default 4 slots.'],
  ['o', `def answer(context, question):
    if not context:
        return "I don't know based on the documents."
    return "Answer from " + str(len(context)) + " chunks"
print(answer([], "q"), "|", answer(["a", "b"], "q"))`, ["I don't know based on the documents. | Answer from 2 chunks", 'Answer from 0 chunks | Answer from 2 chunks', "I don't know based on the documents. | I don't know based on the documents.", 'None | Answer from 2 chunks'], 0, 'An explicit fallback avoids confident guesses on empty retrieval.'],
  ['t', 'Walk through the RAG pipeline in LangChain, naming the classes.', 'Offline: a loader (PyPDFLoader, WebBaseLoader, DirectoryLoader…) produces Documents with metadata; a splitter (RecursiveCharacterTextSplitter or a structure-aware one) cuts them into chunks; an embeddings class turns chunks into vectors; a vector store (Chroma, PGVector, Qdrant) stores vectors, text and metadata with stable ids.\nOnline: vs.as_retriever() returns a Runnable; an LCEL chain runs retrieval in parallel with passthrough of the question, fills a prompt, calls the model and parses the output, optionally returning the source documents too.'],
  ['t', 'Why use stable chunk ids and how do you keep the index in sync?', 'A deterministic id such as a hash of source path and chunk index means re-ingesting a changed document overwrites its chunks rather than adding duplicates, which would otherwise skew retrieval.\nUse add_documents with those ids for new or changed content and delete(ids=...) for removed content, ideally driven by a record of which ids each source produced.'],
  ['t', 'Estimate the cost of indexing a corpus and say what it implies.', 'Count pages or characters, convert to tokens (about four characters per token for English), add overlap, and multiply by the embedding price. 2,400 pages → ~4,800 chunks → ~1.9M tokens → about 4 cents at $0.02 per million.\nAt that scale re-embedding is cheap, so optimise parsing and chunking quality first. At tens of millions of documents, cost, throughput and storage start to matter.'],
  ['t', 'Explain how the LCEL RAG chain is assembled.', 'A dict {"context": retriever | format_docs, "question": RunnablePassthrough()} becomes a RunnableParallel: it retrieves and formats chunks while passing the question through. That dict feeds a prompt, then the model, then StrOutputParser.\nOne invoke(question) runs the whole online pipeline, and because each piece is a Runnable you get streaming, batching and tracing for free.'],
  ['t', 'How do you return sources with the answer, and why?', 'Build the chain as RunnableParallel(docs=retriever, question=RunnablePassthrough()).assign(answer=answer_chain), so the output holds docs, question and answer. Number chunks in the context and ask the model to cite the numbers.\nThe UI builds links from each document’s source and page metadata, users can verify claims, and evaluation can score retrieval and generation separately.'],
  ['t', 'Which LangChain defaults hurt RAG quality silently?', 'chunk_size counts characters, not tokens, so chunks vary widely in token length; as_retriever returns k=4 whatever the question needs; and a prompt without an "I don’t know" instruction lets the model guess when retrieval misses.\nNone of these raise errors. Set chunk size, k and the prompt explicitly, and evaluate them on your own questions.'],
  ['t', 'What does MMR do and when does it help?', 'Maximal marginal relevance fetches more candidates than needed and then picks k that are relevant to the query but not redundant with each other.\nIt helps when the corpus has near-duplicates (the same policy saved in several places), so the context window holds more distinct evidence instead of four copies of the same chunk.'],
  ['t', 'What are the first upgrades to a baseline RAG chain?', 'Each replaces only the retriever box: hybrid search (BM25 plus vectors) for exact terms, re-ranking with a cross-encoder for precision, and query rewriting or multi-query for vague questions.\nFor questions needing several searches, give the retriever as a tool to an agent. Measure each upgrade on an eval set rather than adding all of them.'],
  ['t', 'When should you skip RAG entirely?', 'When the corpus is small and stable, such as one 30-page handbook, it fits in the context window: put it in the prompt and use prompt caching so repeated calls are cheap.\nRAG adds moving parts (chunking, indexing, retrieval misses), so it pays off when the corpus is large, changes often, or needs per-user filtering.'],
  ['t', 'How would you describe a baseline RAG system in an interview?', 'In one breath: load and split documents with metadata, embed into a vector store with stable ids, retrieve top-k for each question, stuff numbered chunks into a prompt that says to cite and to admit missing answers, and return the answer with sources.\nThen name the first two upgrades you would measure, typically hybrid search and re-ranking, and how you would evaluate retrieval and answers separately.'],
  ['c', 'Overlapping splitter with metadata', 'Write `split_documents(docs, size, overlap)` where each doc is `{"text": str, "meta": dict}`. Cut each text into windows of `size` characters starting every `size - overlap` characters (stop once a window reaches the end of the text). Return chunks `{"text", "meta"}` where `meta` is a copy of the doc meta plus `"chunk": i` (index within that doc). Raise `ValueError` if `overlap >= size`.', `def split_documents(docs, size, overlap):
    return []`, `docs = [{"text": "abcdefghij", "meta": {"source": "a"}}, {"text": "xyz", "meta": {"source": "b"}}]
out = split_documents(docs, 4, 1)
assert [c["text"] for c in out] == ["abcd", "defg", "ghij", "xyz"]
assert out[2]["meta"] == {"source": "a", "chunk": 2}
assert out[3]["meta"] == {"source": "b", "chunk": 0}
assert docs[0]["meta"] == {"source": "a"}
try:
    split_documents(docs, 3, 3)
    assert False
except ValueError:
    pass`, `def split_documents(docs, size, overlap):
    if overlap >= size:
        raise ValueError("overlap must be smaller than size")
    out = []
    for d in docs:
        text, start, i = d["text"], 0, 0
        while True:
            meta = dict(d["meta"])
            meta["chunk"] = i
            out.append({"text": text[start:start + size], "meta": meta})
            if start + size >= len(text):
                break
            start += size - overlap
            i += 1
    return out`],
  ['c', 'Index with stable ids', 'Write `class Index` with `upsert(chunks)` where each chunk is `{"text", "meta"}` with `meta["source"]` and `meta["chunk"]`; the id is `source + "#" + str(chunk)`. Upserting the same id replaces it. `delete_source(source)` removes all of that source’s chunks. `__len__` returns the number of chunks, and `ids()` returns the sorted ids.', `class Index:
    def __init__(self):
        self.items = []

    def upsert(self, chunks):
        self.items.extend(chunks)`, `ix = Index()
ix.upsert([{"text": "a", "meta": {"source": "p.pdf", "chunk": 0}}, {"text": "b", "meta": {"source": "p.pdf", "chunk": 1}}])
ix.upsert([{"text": "a2", "meta": {"source": "p.pdf", "chunk": 0}}, {"text": "c", "meta": {"source": "q.md", "chunk": 0}}])
assert len(ix) == 3
assert ix.ids() == ["p.pdf#0", "p.pdf#1", "q.md#0"]
ix.delete_source("p.pdf")
assert ix.ids() == ["q.md#0"]`, `class Index:
    def __init__(self):
        self.items = {}

    def upsert(self, chunks):
        for c in chunks:
            self.items[c["meta"]["source"] + "#" + str(c["meta"]["chunk"])] = c

    def delete_source(self, source):
        for k in [k for k, c in self.items.items() if c["meta"]["source"] == source]:
            del self.items[k]

    def __len__(self):
        return len(self.items)

    def ids(self):
        return sorted(self.items)`],
  ['c', 'RAG chain that returns sources', 'Write `rag(question, retriever, llm, k=2)`. Call `retriever(question)` (returns a list of `{"text", "source"}`), keep the first `k`. If none, return `{"answer": "I don\'t know.", "sources": []}` without calling `llm`. Otherwise build a context of lines `"[i] text"` (1-based, joined by newlines), call `llm(prompt)` where the prompt is `"Context:\\n" + context + "\\nQuestion: " + question`, and return `{"answer": that result, "sources": [sources in order, without duplicates]}`.', `def rag(question, retriever, llm, k=2):
    return {"answer": llm(question), "sources": []}`, `seen = []
def llm(prompt):
    seen.append(prompt)
    return "30 days [1]"
docs = [{"text": "Refunds in 30 days.", "source": "p.pdf"}, {"text": "Receipt needed.", "source": "p.pdf"}, {"text": "x", "source": "z"}]
out = rag("refund window?", lambda q: docs, llm)
assert out == {"answer": "30 days [1]", "sources": ["p.pdf"]}
assert seen[0] == "Context:\\n[1] Refunds in 30 days.\\n[2] Receipt needed.\\nQuestion: refund window?"
assert rag("x", lambda q: [], llm) == {"answer": "I don't know.", "sources": []}
assert len(seen) == 1`, `def rag(question, retriever, llm, k=2):
    docs = retriever(question)[:k]
    if not docs:
        return {"answer": "I don't know.", "sources": []}
    context = "\\n".join("[" + str(i + 1) + "] " + d["text"] for i, d in enumerate(docs))
    answer = llm("Context:\\n" + context + "\\nQuestion: " + question)
    sources = []
    for d in docs:
        if d["source"] not in sources:
            sources.append(d["source"])
    return {"answer": answer, "sources": sources}`],
],
'lc-loaders-splitters': [
  ['m', 'What later steps depend on a Document’s metadata (source, page, URL, title)?', ['Only the embedding', 'Filters and citations', 'Tokenisation', 'Nothing'], 1, 'Get metadata right at load time; every later step inherits it.'],
  ['m', 'What do PyPDFLoader and PyMuPDFLoader typically produce?', ['One Document per file', 'One Document per page, extracted quickly', 'Tables as JSON', 'OCR text'], 1, 'Fast, fine for simple text PDFs.'],
  ['m', 'What do layout-aware loaders (Unstructured, Docling) add?', ['Lower cost', 'Detection of headings, columns and tables, and OCR for scans, at the cost of speed', 'Embeddings', 'Translation'], 1, 'Use them where layout matters.'],
  ['m', 'How should you choose a PDF loader for a mixed corpus?', ['One loader for everything', 'Run the fast loader on everything and route table-heavy or scanned documents to a layout-aware one', 'Always the slowest', 'Always OCR'], 1, 'Choose per document type.'],
  ['m', 'Why `lazy_load()`?', ['Better text quality', 'It yields documents one at a time, so large corpora do not fill memory', 'It caches embeddings', 'It deduplicates'], 1, 'Streaming makes 100,000-file ingestion feasible.'],
  ['m', 'What makes ingestion restartable after a crash?', ['Bigger machines', 'Stable ids plus a checkpoint of the last file processed', 'Smaller chunks', 'Disabling metadata'], 1, 'Resume from the checkpoint instead of from zero.'],
  ['m', 'What goes wrong with WebBaseLoader on a help-centre page by default?', ['It fails on HTTPS', 'Navigation, cookie banners, footers and related links are loaded with the content', 'It drops headings', 'It loads images only'], 1, 'A third of the text can be noise.'],
  ['m', 'Why does noise in a chunk hurt retrieval?', ['It costs nothing', 'It dilutes the embedding, so the vector matches real questions less strongly', 'It breaks the store', 'It removes metadata'], 1, 'The vector is partly "menu".'],
  ['m', 'How do you strip web noise?', ['Raise k', 'Parse only the main element (e.g. `<article>`) or split HTML by headings with HTMLHeaderTextSplitter', 'Use a bigger model', 'Lowercase everything'], 1, 'Keep only the content.'],
  ['m', 'Best splitter for Python source?', ['MarkdownHeaderTextSplitter', '`RecursiveCharacterTextSplitter.from_language(Language.PYTHON)`', 'SemanticChunker', 'Fixed 100-character windows'], 1, 'It prefers class and function boundaries.'],
  ['m', 'Unstructured transcripts with no headings. Which splitter fits?', ['MarkdownHeaderTextSplitter', 'SemanticChunker, which cuts where the topic shifts', 'from_language', 'HTMLHeaderTextSplitter'], 1, 'Semantic chunking is for content with no structure.'],
  ['m', 'What does `MarkdownHeaderTextSplitter([("#", "h1"), ("##", "h2")])` record for a chunk under "Refunds > Electronics"?', ['Nothing', '`{"h1": "Refunds", "h2": "Electronics"}` in metadata', 'Only the h2', 'A page number'], 1, 'Headings become metadata.'],
  ['m', 'Why prepend the heading path to chunk text before embedding?', ['To save tokens', 'So a chunk like "store credit only" is found by questions about electronics refunds', 'It is required by Chroma', 'To improve OCR'], 1, 'A few tokens of context often lift retrieval.'],
  ['m', 'What metadata helps most for code retrieval?', ['File size', 'File path and symbol name', 'Author email', 'Line count'], 1, 'Questions about code usually name one or the other.'],
  ['m', 'Why size chunks by tokens with `from_tiktoken_encoder`?', ['Characters are faster', 'Tokens are the unit models and embedding limits use, and characters per token vary by content', 'Tokens are always 4 characters', 'It removes overlap'], 1, 'Character-sized chunks can be twice the tokens you expect.'],
  ['m', 'Roughly how many characters per token for English prose?', ['1', '4', '10', '20'], 1, 'Code and many other languages have fewer.'],
  ['m', 'A chunk exceeds the embedding model’s input limit. What can happen?', ['It is split automatically and perfectly', 'It can be truncated or rejected', 'Nothing', 'It is embedded twice'], 1, 'Size safely below the limit.'],
  ['m', 'An FAQ has 420 short Q&A entries. How should you chunk it?', ['1,000-character windows', 'One Document per entry, no splitting', 'Semantic chunking', 'One Document for the whole FAQ'], 1, 'The entry is the natural unit of meaning.'],
  ['m', 'Why not use semantic chunking as the default?', ['It is inaccurate', 'It embeds every sentence at indexing time, which is slow and costly; use it only where there is no structure', 'It drops metadata', 'It needs a GPU'], 1, 'Structure-aware splitting is cheaper when structure exists.'],
  ['m', 'What should you do before embedding anything?', ['Buy more storage', 'Inspect about 20 random chunks with your own eyes', 'Switch to a bigger embedding model', 'Delete metadata'], 1, 'Eyeballing chunks catches most splitting bugs.'],
  ['o', `def lazy_load(paths):
    for p in paths:
        yield {"text": "content of " + p, "meta": {"source": p}}
gen = lazy_load(["a.pdf", "b.pdf", "c.pdf"])
first = next(gen)
print(first["meta"]["source"], type(gen).__name__)`, ['a.pdf generator', 'a.pdf list', 'c.pdf generator', 'a.pdf dict'], 0, 'lazy_load yields documents one at a time.'],
  ['o', `done = []
def ingest(paths, checkpoint):
    for i, p in enumerate(paths):
        if i < checkpoint:
            continue
        done.append(p)
ingest(["f0", "f1", "f2", "f3", "f4"], checkpoint=3)
print(done)`, ["['f3', 'f4']", "['f0', 'f1', 'f2']", "['f4']", "['f0', 'f1', 'f2', 'f3', 'f4']"], 0, 'A checkpoint resumes ingestion instead of restarting.'],
  ['o', `page = ["Home", "Pricing", "Login", "Refunds take 30 days.", "Keep the receipt.", "Cookie settings", "Footer links"]
content = page[3:5]
print(round(1 - len(content) / len(page), 2))`, ['0.71', '0.29', '0.5', '0.4'], 0, 'Most lines on this page are boilerplate.'],
  ['o', `html = "<nav>Menu</nav><article>Refunds take 30 days.</article><footer>Links</footer>"
start = html.index("<article>") + len("<article>")
end = html.index("</article>")
print(html[start:end])`, ['Refunds take 30 days.', '<article>Refunds take 30 days.</article>', 'Menu Refunds take 30 days. Links', 'Menu'], 0, 'Parsing only the main element strips the noise.'],
  ['o', `md = "# Refunds\\nIntro.\\n## Electronics\\nStore credit only.\\n## Clothing\\nCash back."
chunks, h = [], {}
for line in md.split("\\n"):
    if line.startswith("## "):
        h = {"h1": h.get("h1"), "h2": line[3:]}
    elif line.startswith("# "):
        h = {"h1": line[2:]}
    else:
        chunks.append((dict(h), line))
print(chunks[1])`, ["({'h1': 'Refunds', 'h2': 'Electronics'}, 'Store credit only.')", "({'h1': 'Refunds'}, 'Intro.')", "({'h2': 'Electronics'}, 'Store credit only.')", "({'h1': 'Refunds', 'h2': 'Clothing'}, 'Cash back.')"], 0, 'Each chunk carries its heading path.'],
  ['o', `meta = {"h1": "Refunds", "h2": "Electronics"}
text = "Store credit only."
print(" > ".join(meta.values()) + ": " + text)`, ['Refunds > Electronics: Store credit only.', 'Electronics > Refunds: Store credit only.', 'Store credit only.', 'Refunds: Store credit only.'], 0, 'Prepending the heading path gives the chunk context.'],
  ['o', `src = "def a():\\n    return 1\\n\\ndef b():\\n    return 2\\n"
chunks = [c for c in src.split("\\n\\n") if c.strip()]
print(len(chunks), chunks[1].split("\\n")[0])`, ['2 def b():', '4 def b():', '2     return 1', '1 def a():'], 0, 'Splitting on function boundaries keeps functions whole.'],
  ['o', `def tokens(text, chars_per_token):
    return round(len(text) / chars_per_token)
chunk = "y" * 1200
print(tokens(chunk, 4), tokens(chunk, 2))`, ['300 600', '600 300', '1200 1200', '300 300'], 0, 'The same character size can be twice the tokens in another language.'],
  ['o', `limit = 512
chunks = [300, 450, 640, 900]
print([c for c in chunks if c > limit], [min(c, limit) for c in chunks])`, ['[640, 900] [300, 450, 512, 512]', '[300, 450] [300, 450, 512, 512]', '[640, 900] [300, 450, 640, 900]', '[900] [300, 450, 512, 512]'], 0, 'Oversized chunks are truncated, silently losing text.'],
  ['o', `faq = [{"q": "Refund window?", "a": "30 days."}, {"q": "Ship to Pune?", "a": "Yes."}]
docs = [{"text": f["q"] + " " + f["a"], "meta": {"faq_id": i}} for i, f in enumerate(faq)]
print(len(docs), docs[1]["text"])`, ['2 Ship to Pune? Yes.', '4 Ship to Pune? Yes.', '1 Refund window? 30 days.', '2 Yes.'], 0, 'One Document per FAQ entry, no splitting.'],
  ['o', `sizes = [250, 900, 480, 610, 300]
print(min(sizes), max(sizes), sum(s > 512 for s in sizes))`, ['250 900 2', '250 900 3', '300 900 2', '250 610 2'], 0, 'Character sizing gave chunks far apart in tokens.'],
  ['o', `recall_before, recall_after = 0.71, 0.86
print(round(recall_after - recall_before, 2), round((recall_after - recall_before) / recall_before * 100))`, ['0.15 21', '0.15 15', '0.86 21', '0.15 18'], 0, 'Measure recall before and after a splitting change.'],
  ['t', 'Why does metadata matter at load time?', 'Every later step inherits it: split_documents copies it to chunks, the vector store keeps it for filtering (department, date, tenant), and the answer step uses it for citations (source, page, URL).\nIf it is missing or wrong at load time you cannot filter, cite or delete by source later, so capture source, page, title, section and any access-control fields as early as possible.'],
  ['t', 'How would you choose PDF loaders for a mixed corpus?', 'Fast text loaders (PyPDFLoader, PyMuPDFLoader) give one Document per page and are fine for plain text PDFs. Layout-aware loaders (Unstructured, Docling) detect headings, columns and tables and can OCR scans, but are much slower.\nRun the fast loader on everything, detect documents with tables, scans or little extracted text, and route those to the layout-aware loader. Choose per document type, not once for the corpus.'],
  ['t', 'How do you ingest a very large corpus reliably?', 'Use lazy_load() to stream documents instead of loading all into memory, embed in batches, and give chunks stable ids so retries overwrite rather than duplicate.\nWrite a checkpoint (last file processed) every few thousand documents, so a crash resumes from there. Log failures per file and continue rather than aborting the whole run.'],
  ['t', 'What is the problem with loading web pages naively, and how do you fix it?', 'Loaders like WebBaseLoader return navigation, cookie banners, footers and related links along with the article. That noise gets embedded, diluting each chunk’s vector so it matches real questions less strongly.\nFilter to the main content element (for example only <article>), strip boilerplate, or split by headings with HTMLHeaderTextSplitter so each chunk is a real section.'],
  ['t', 'Match splitters to content types.', 'Prose: RecursiveCharacterTextSplitter, which tries paragraphs then sentences. Markdown: MarkdownHeaderTextSplitter to cut on headings and keep them as metadata, then recursive for long sections. Code: RecursiveCharacterTextSplitter.from_language so chunks follow class and function boundaries.\nUnstructured transcripts: SemanticChunker, which cuts at topic shifts. Natural records (FAQ entries, tickets, products): one Document each, no splitting.'],
  ['t', 'Why prepend heading paths to chunks?', 'A chunk like "store credit only" has no idea which policy it belongs to, so a question about electronics refunds may not match it. Prepending "Refunds > Electronics" adds the missing context to the text that gets embedded.\nIt costs a few tokens per chunk and often lifts retrieval noticeably on structured documents such as handbooks and documentation.'],
  ['t', 'Why size chunks in tokens rather than characters?', 'Models and embedding limits count tokens. Characters per token vary: about four for English prose, fewer for code and many other languages, so a fixed character size gives chunks of very different token lengths and some may exceed the embedding input limit and be truncated.\nfrom_tiktoken_encoder(chunk_size=400, chunk_overlap=60) sizes chunks consistently in tokens, safely below the limit.'],
  ['t', 'How would you evaluate a splitting change?', 'Collect real questions (say 150) with the chunks or passages that answer them. Measure retrieval recall at k with the current settings, change one thing (token sizing, heading paths, code-aware splitting) and measure again.\nAlso inspect chunk length distributions and a sample of chunks by eye; the 300-page handbook case showed oversized Hindi chunks and code split mid-function that only measurement revealed.'],
  ['t', 'When should you not split documents at all?', 'When the content already comes in natural units of meaning: an FAQ entry, a product record, a support ticket, a short email. Make one Document per item and keep its fields in metadata.\nSplitting such items scatters questions and answers across chunks. Start by asking what the unit of meaning in your data is, then pick the splitter.'],
  ['t', 'Is semantic chunking a good default?', 'No. SemanticChunker embeds every sentence at indexing time to find topic shifts, which is slower and more expensive than structural splitting, and its boundaries are harder to predict.\nUse it for content with no structure to split on, such as transcripts. When headings, functions or records exist, structure-aware splitting is cheaper and usually as good or better.'],
  ['c', 'Markdown header splitter', 'Write `split_markdown(md)` returning a list of `{"text", "meta"}`. Lines starting with `"# "` set `h1` (and clear `h2`); lines starting with `"## "` set `h2`. Consecutive non-heading, non-empty lines under the same headings join with a space into one chunk. `meta` holds only the headings that are set. Prefix each chunk text with the heading path joined by `" > "` and `": "` (no prefix if there are no headings).', `def split_markdown(md):
    return []`, `md = "Preface line.\\n# Refunds\\nIntro.\\n## Electronics\\nStore credit only.\\nNo cash.\\n\\n# Shipping\\nFree over 50."
out = split_markdown(md)
assert out[0] == {"text": "Preface line.", "meta": {}}
assert out[1] == {"text": "Refunds: Intro.", "meta": {"h1": "Refunds"}}
assert out[2] == {"text": "Refunds > Electronics: Store credit only. No cash.", "meta": {"h1": "Refunds", "h2": "Electronics"}}
assert out[3] == {"text": "Shipping: Free over 50.", "meta": {"h1": "Shipping"}}
assert len(out) == 4`, `def split_markdown(md):
    out, h1, h2, buf = [], None, None, []

    def flush():
        if not buf:
            return
        meta = {}
        if h1:
            meta["h1"] = h1
        if h2:
            meta["h2"] = h2
        path = " > ".join(meta.values())
        text = " ".join(buf)
        out.append({"text": (path + ": " + text) if path else text, "meta": meta})
        buf.clear()

    for line in md.split("\\n"):
        if line.startswith("# "):
            flush()
            h1, h2 = line[2:], None
        elif line.startswith("## "):
            flush()
            h2 = line[3:]
        elif line.strip():
            buf.append(line.strip())
    flush()
    return out`],
  ['c', 'Token-budget splitter', 'Write `split_by_tokens(words, max_tokens, count)` where `words` is a list of strings and `count(word)` returns a word’s token count. Greedily pack words in order into chunks (joined by spaces) whose total token count stays at or below `max_tokens`. A single word over the limit becomes its own chunk. Return the list of chunk strings.', `def split_by_tokens(words, max_tokens, count):
    return [" ".join(words)]`, `count = lambda w: max(1, len(w) // 4)
words = ["refunds", "take", "thirty", "days", "supercalifragilisticexpialidocious", "ok"]
assert split_by_tokens(words, 3, count) == ["refunds take thirty", "days", "supercalifragilisticexpialidocious", "ok"]
assert split_by_tokens([], 5, count) == []
assert split_by_tokens(["a", "b", "c"], 10, count) == ["a b c"]`, `def split_by_tokens(words, max_tokens, count):
    out, cur, used = [], [], 0
    for w in words:
        n = count(w)
        if cur and used + n > max_tokens:
            out.append(" ".join(cur))
            cur, used = [], 0
        cur.append(w)
        used += n
    if cur:
        out.append(" ".join(cur))
    return out`],
  ['c', 'Route documents to a loader', 'Write `route_loaders(docs)` where each doc is `{"name", "pages", "text_chars", "tables"}`. Return a dict mapping each name to `"layout"` if the doc has tables, or extracts fewer than 200 characters per page on average (likely a scan); otherwise `"fast"`. A doc with 0 pages is `"skip"`.', `def route_loaders(docs):
    return {d["name"]: "fast" for d in docs}`, `docs = [
    {"name": "policy.pdf", "pages": 10, "text_chars": 20000, "tables": False},
    {"name": "scan.pdf", "pages": 5, "text_chars": 300, "tables": False},
    {"name": "prices.pdf", "pages": 3, "text_chars": 9000, "tables": True},
    {"name": "empty.pdf", "pages": 0, "text_chars": 0, "tables": False},
]
assert route_loaders(docs) == {"policy.pdf": "fast", "scan.pdf": "layout", "prices.pdf": "layout", "empty.pdf": "skip"}`, `def route_loaders(docs):
    out = {}
    for d in docs:
        if d["pages"] == 0:
            out[d["name"]] = "skip"
        elif d["tables"] or d["text_chars"] / d["pages"] < 200:
            out[d["name"]] = "layout"
        else:
            out[d["name"]] = "fast"
    return out`],
],
'lc-retrievers': [
  ['m', 'What interface do all LangChain retrievers share?', ['`.search(vector)`', '`.invoke(query) → list[Document]`', '`.embed(text)`', '`.rank(docs)`'], 1, 'One interface makes retrievers easy to swap and stack.'],
  ['m', 'What weakness of the basic `as_retriever(search_kwargs={"k": 4})` does the lesson highlight?', ['It is slow', 'Near-duplicate chunks can fill all four slots', 'It ignores the query', 'It needs BM25'], 1, 'The same policy saved in three folders crowds out other evidence.'],
  ['m', 'Where do EnsembleRetriever, MultiQueryRetriever, ContextualCompressionRetriever and SelfQueryRetriever live in LangChain 1.x?', ['langchain-core', 'langchain-classic', 'langgraph', 'langsmith'], 1, 'They work the same; only the import path changed.'],
  ['m', 'Where is BM25Retriever?', ['langchain-classic', 'langchain-community', 'langchain-core', 'langchain-chroma'], 1, 'Keyword retrieval comes from community.'],
  ['m', 'How do you write your own retriever?', ['Fork LangChain', 'Subclass BaseRetriever and implement one method that returns Documents', 'Write a prompt', 'Use a callback'], 1, 'Custom retrievers plug into the same interface.'],
  ['m', 'In `search_type="mmr", search_kwargs={"k": 4, "fetch_k": 20}`, what does fetch_k mean?', ['Return 20 documents', 'Fetch 20 candidates, then pick 4 relevant but non-redundant ones', 'Retry 20 times', 'Use 20 dimensions'], 1, 'MMR selects from a wider candidate set.'],
  ['m', 'MMR `lambda_mult` near 1 means…', ['Maximum diversity', 'Pure relevance', 'No results', 'Random order'], 1, 'Near 0 gives maximum diversity.'],
  ['m', 'MMR mainly improves…', ['Latency', 'Diversity: more distinct evidence per token of context', 'Embedding quality', 'Security'], 1, 'It reduces redundancy among the top results.'],
  ['m', 'What does `search_kwargs={"k": 4, "filter": {"department": "retail"}}` do?', ['Re-ranks results', 'Searches only chunks whose metadata matches', 'Translates the query', 'Adds BM25'], 1, 'Metadata filters narrow the search.'],
  ['m', 'Where must a tenant_id filter come from?', ['The model', 'Your auth layer, set in code from the logged-in session', 'The user’s message', 'Self-query'], 1, 'Security filters must not depend on text the model or user controls.'],
  ['m', 'Which retriever turns "in 2026" into a metadata filter?', ['MultiQueryRetriever', 'SelfQueryRetriever', 'EnsembleRetriever', 'BM25Retriever'], 1, 'A model splits the question into a query and a filter.'],
  ['m', 'What does SelfQueryRetriever cost per query?', ['Nothing extra', 'One extra model call', 'A re-index', 'A second vector store'], 1, 'It asks a model to write the filter.'],
  ['m', 'Which filters should self-query be allowed to set?', ['Tenant filters', 'Topical filters only (year, category); permissions are added by your code', 'All filters', 'None'], 1, 'Never let a model-written filter be the only access control.'],
  ['m', '`EnsembleRetriever(retrievers=[bm25, dense], weights=[0.4, 0.6])` merges results with…', ['Averaging embeddings', 'Weighted reciprocal rank fusion', 'Concatenation', 'A re-ranker'], 1, 'RRF combines rankings, not raw scores.'],
  ['m', 'Why combine BM25 with vectors?', ['BM25 is cheaper to embed', 'BM25 catches exact terms like a SKU or "§4.2"; vectors catch meaning', 'Vectors cannot handle English', 'It removes duplicates'], 1, 'Hybrid search misses less.'],
  ['m', 'Your vector database offers native hybrid search. Prefer it over EnsembleRetriever because…', ['It is always more accurate', 'It avoids keeping a separate BM25 index in memory and does fusion in the store', 'EnsembleRetriever is deprecated', 'It needs no embeddings'], 1, 'Use the store’s features when available.'],
  ['m', 'What does MultiQueryRetriever do?', ['Runs one query on several stores', 'Asks a model for 3–5 paraphrases, runs each and takes the union', 'Splits the query into words', 'Caches queries'], 1, 'Different wordings raise recall on vague questions.'],
  ['m', 'What does a cross-encoder re-ranker in ContextualCompressionRetriever do?', ['Embeds faster', 'Re-scores the top ~30 by reading query and chunk together, keeping the best few', 'Removes metadata', 'Translates chunks'], 1, 'Retrieve wide, then rank precisely.'],
  ['m', 'Why do re-rankers judge relevance better than vector similarity?', ['They use bigger vectors', 'They read the query and the chunk together instead of comparing separate embeddings', 'They use BM25', 'They are trained on your data'], 1, 'Joint reading captures interactions vectors miss.'],
  ['m', 'A team measured hybrid + re-rank at 93% recall in 220 ms. What did they do with multi-query?', ['Always on', 'Kept it only for questions answered with low confidence on the first pass', 'Removed retrieval', 'Replaced re-ranking with it'], 1, 'Every layer must earn its milliseconds.'],
  ['o', `def rrf(rankings, weights, k=60):
    scores = {}
    for ranking, w in zip(rankings, weights):
        for rank, doc in enumerate(ranking):
            scores[doc] = scores.get(doc, 0) + w / (k + rank + 1)
    return sorted(scores, key=scores.get, reverse=True)
bm25 = ["sku-42", "policy", "faq"]
dense = ["policy", "faq", "blog"]
print(rrf([bm25, dense], [0.4, 0.6]))`, ["['policy', 'faq', 'blog', 'sku-42']", "['sku-42', 'policy', 'faq', 'blog']", "['policy', 'faq', 'sku-42', 'blog']", "['faq', 'policy', 'blog', 'sku-42']"], 0, 'Documents found by both retrievers rise to the top; a single top BM25 hit can rank below a second-place dense hit.'],
  ['o', `def mmr(cands, sim_q, sim_dd, k, lam):
    picked = []
    while cands and len(picked) < k:
        best = max(cands, key=lambda c: lam * sim_q[c] - (1 - lam) * max([sim_dd(c, p) for p in picked] or [0]))
        picked.append(best)
        cands = [c for c in cands if c != best]
    return picked
sim_q = {"A": 0.9, "A2": 0.89, "B": 0.7}
dup = lambda x, y: 0.95 if x[0] == y[0] else 0.1
print(mmr(["A", "A2", "B"], sim_q, dup, 2, 0.5))`, ["['A', 'B']", "['A', 'A2']", "['B', 'A']", "['A2', 'B']"], 0, 'MMR skips the near-duplicate in favour of new evidence.'],
  ['o', `chunks = [{"t": "a", "dept": "retail"}, {"t": "b", "dept": "hr"}, {"t": "c", "dept": "retail"}]
flt = {"dept": "retail"}
print([c["t"] for c in chunks if all(c.get(k) == v for k, v in flt.items())])`, ["['a', 'c']", "['b']", "['a', 'b', 'c']", '[]'], 0, 'The filter restricts the search space.'],
  ['o', `def search(query, model_filter, session):
    flt = dict(model_filter)
    flt["tenant_id"] = session["tenant_id"]
    return flt
print(search("refunds", {"year": 2026, "tenant_id": "other"}, {"tenant_id": "acme"}))`, ["{'year': 2026, 'tenant_id': 'acme'}", "{'year': 2026, 'tenant_id': 'other'}", "{'tenant_id': 'acme'}", "{'year': 2026}"], 0, 'Code overrides any tenant the model tried to set.'],
  ['o', `import re
def self_query(q):
    m = re.search(r"in (20\\d\\d)", q)
    flt = {"year": int(m.group(1))} if m else {}
    query = re.sub(r"\\s*in 20\\d\\d", "", q)
    return query, flt
print(self_query("refund rules for opened electronics in 2026"))`, ["('refund rules for opened electronics', {'year': 2026})", "('refund rules for opened electronics in 2026', {})", "('refund rules for opened electronics', {'year': '2026'})", "('', {'year': 2026})"], 0, 'Self-query splits the question into a search query and a filter.'],
  ['o', `docs = ["Return SKU-4411 within 30 days", "Refunds are processed weekly", "Policy section 4.2 applies"]
q = "SKU-4411"
print([d for d in docs if q.lower() in d.lower()])`, ["['Return SKU-4411 within 30 days']", '[]', "['Refunds are processed weekly']", "['Return SKU-4411 within 30 days', 'Policy section 4.2 applies']"], 0, 'Exact-term matching is where BM25 shines.'],
  ['o', `results = {"refund": ["d1", "d2"], "give back": ["d2", "d3"], "return": ["d4", "d1"]}
union = []
for q, docs in results.items():
    for d in docs:
        if d not in union:
            union.append(d)
print(union)`, ["['d1', 'd2', 'd3', 'd4']", "['d1', 'd2', 'd2', 'd3', 'd4', 'd1']", "['d1', 'd2']", "['d2', 'd1']"], 0, 'MultiQuery takes the union of each paraphrase’s results.'],
  ['o', `cands = {"c1": 0.82, "c2": 0.80, "c3": 0.79, "c4": 0.75}
rerank = {"c1": 0.2, "c2": 0.9, "c3": 0.4, "c4": 0.85}
print(sorted(cands, key=rerank.get, reverse=True)[:2])`, ["['c2', 'c4']", "['c1', 'c2']", "['c1', 'c3']", "['c4', 'c2']"], 0, 'The re-ranker reorders vector results by true relevance.'],
  ['o', `layers = [("dense", 0.78, 60), ("hybrid", 0.86, 80), ("hybrid+rerank", 0.93, 220), ("+multiquery", 0.95, 900)]
budget = 300
ok = [n for n, r, ms in layers if ms <= budget]
print(ok[-1])`, ['hybrid+rerank', '+multiquery', 'hybrid', 'dense'], 0, 'Pick the best layer that fits the latency budget.'],
  ['o', `prev = None
for name, recall, ms in [("dense", 0.78, 60), ("hybrid", 0.86, 80), ("rerank", 0.93, 220)]:
    if prev:
        print(name, round((recall - prev[0]) * 100), ms - prev[1])
    prev = (recall, ms)`, ['hybrid 8 20\nrerank 7 140', 'hybrid 86 80\nrerank 93 220', 'hybrid 8 80\nrerank 7 220', 'dense 78 60'], 0, 'Measure each layer’s recall gain against its added latency.'],
  ['o', `def compress(chunk, query_words):
    return ". ".join(s for s in chunk.split(". ") if any(w in s.lower() for w in query_words))
print(compress("Shipping is free. Refunds take 30 days. Stores open at 9", ["refund"]))`, ['Refunds take 30 days', 'Shipping is free. Refunds take 30 days', 'Stores open at 9', ''], 0, 'Extractors trim chunks to the relevant sentences.'],
  ['o', `class BaseRetriever:
    def invoke(self, q):
        return self._get_relevant_documents(q)
class KeywordRetriever(BaseRetriever):
    def __init__(self, docs):
        self.docs = docs
    def _get_relevant_documents(self, q):
        return [d for d in self.docs if q in d]
print(KeywordRetriever(["refund policy", "shipping", "refund form"]).invoke("refund"))`, ["['refund policy', 'refund form']", "['refund policy']", '[]', "['shipping']"], 0, 'A custom retriever implements one method.'],
  ['t', 'Compare MMR and plain similarity search.', 'Similarity search returns the k chunks closest to the query, which may be near-duplicates. MMR fetches a wider candidate set (fetch_k) and picks k that balance relevance to the query against similarity to already-picked chunks, controlled by lambda_mult.\nMMR gives more distinct evidence per token of context, which matters when the corpus has repeated or overlapping content.'],
  ['t', 'How should metadata filters be used for access control?', 'Store tenant, group or permission fields on every chunk and add a filter for them to every query. The values come from the authenticated session in your code, never from the model or the user’s text.\nTopical filters (year, department) can come from the question, including via self-query, but the security filter is always applied separately and cannot be overridden.'],
  ['t', 'Explain SelfQueryRetriever and its risks.', 'You describe the metadata fields; a model rewrites a question like "refund rules for opened electronics in 2026" into a semantic query plus a structured filter (year == 2026). It improves precision when questions contain constraints.\nIt costs an extra model call and the model can write wrong or malicious filters, so limit it to topical fields and add permission filters in code.'],
  ['t', 'Why is hybrid search usually better than pure vector search?', 'Vectors capture meaning but can miss exact tokens such as SKUs, error codes, names or section numbers; BM25 matches exact terms but misses paraphrases. Fusing both, for example with weighted reciprocal rank fusion, finds documents either would catch.\nPrefer native hybrid search in the vector database when available; EnsembleRetriever does fusion client-side and needs a separate BM25 index.'],
  ['t', 'How does reciprocal rank fusion work?', 'Each retriever produces a ranking. Each document gets a score of the sum over retrievers of weight / (k + rank), with k a constant such as 60. Documents are then sorted by total score.\nIt combines rankings instead of raw scores, so it works even when BM25 scores and cosine similarities are on different scales, and documents found by several retrievers rise to the top.'],
  ['t', 'When is MultiQueryRetriever worth it?', 'When users phrase things differently from the documents ("give back" vs "refund") or ask vague questions, paraphrases raise recall by searching several wordings and taking the union.\nIt costs a model call plus several searches, so use a small model for paraphrases and consider applying it only when a first pass has low confidence, as the team in the lesson did.'],
  ['t', 'Explain contextual compression and re-ranking.', 'ContextualCompressionRetriever wraps a base retriever with a compressor. A cross-encoder re-ranker re-scores a wide candidate set (say 30) by reading the query and each chunk together, then keeps the best few; an extractor trims chunks to relevant sentences.\nRetrieving wide and ranking precisely improves precision; hybrid plus re-rank is the most common production combination.'],
  ['t', 'How do you decide which retriever layers to ship?', 'Build an eval set of real questions with known answer chunks, then measure recall and latency for each configuration: dense, hybrid, hybrid plus re-rank, plus multi-query and so on.\nShip the layers whose recall gain justifies their latency and cost within your budget, and use expensive ones conditionally. In the lesson, hybrid plus re-rank reached 93% in 220 ms and multi-query ran only on low-confidence questions.'],
  ['t', 'What changed for retrievers in LangChain 1.0?', 'The composite retrievers (EnsembleRetriever, MultiQueryRetriever, ContextualCompressionRetriever, SelfQueryRetriever) moved to langchain-classic; vector-store retrievers come from each store’s package and BM25Retriever from langchain-community.\nBehaviour is unchanged, only imports. Custom retrievers still subclass BaseRetriever from langchain-core.'],
  ['t', 'When should you avoid stacking retrievers?', 'When evals do not show a gain: each layer adds latency, cost and maintenance. If the vector database has native hybrid search and filtering, use those rather than client-side ensembles.\nAnd never rely on a model-written filter as the only barrier between a user and another tenant’s data. Name the failure you saw in evals, then the layer that fixes it.'],
  ['c', 'Weighted reciprocal rank fusion', 'Write `fuse(rankings, weights, k=60, top=None)` where `rankings` is a list of ranked lists of doc ids. Score each doc as the sum of `weight / (k + rank + 1)` (rank is 0-based) over the rankings that contain it. Return doc ids sorted by score descending; break ties by first appearance across rankings in order. If `top` is given, return only that many.', `def fuse(rankings, weights, k=60, top=None):
    return rankings[0]`, `bm25 = ["sku", "policy", "faq"]
dense = ["policy", "faq", "blog"]
assert fuse([bm25, dense], [0.4, 0.6]) == ["policy", "faq", "blog", "sku"]
assert fuse([bm25, dense], [0.4, 0.6], top=2) == ["policy", "faq"]
assert fuse([["a", "b"], ["b", "a"]], [1, 1]) == ["a", "b"]
assert fuse([], []) == []`, `def fuse(rankings, weights, k=60, top=None):
    scores, order = {}, []
    for ranking, w in zip(rankings, weights):
        for rank, doc in enumerate(ranking):
            if doc not in scores:
                scores[doc] = 0
                order.append(doc)
            scores[doc] += w / (k + rank + 1)
    result = sorted(order, key=lambda d: (-scores[d], order.index(d)))
    return result if top is None else result[:top]`],
  ['c', 'MMR selection', 'Write `mmr(candidates, rel, sim, k, lam)`. `rel[c]` is relevance to the query; `sim(a, b)` is similarity between two candidates. Repeatedly pick the candidate maximising `lam * rel[c] - (1 - lam) * max(sim(c, p) for p in picked)` (use 0 when nothing is picked yet), breaking ties by order in `candidates`, until `k` are picked or none remain.', `def mmr(candidates, rel, sim, k, lam):
    return sorted(candidates, key=lambda c: -rel[c])[:k]`, `rel = {"A": 0.9, "A2": 0.89, "B": 0.7, "C": 0.5}
sim = lambda x, y: 0.95 if x[0] == y[0] else 0.1
assert mmr(["A", "A2", "B", "C"], rel, sim, 2, 0.5) == ["A", "B"]
assert mmr(["A", "A2", "B", "C"], rel, sim, 2, 1.0) == ["A", "A2"]
assert mmr(["A", "B"], rel, sim, 5, 0.5) == ["A", "B"]
assert mmr([], rel, sim, 3, 0.5) == []`, `def mmr(candidates, rel, sim, k, lam):
    picked, left = [], list(candidates)
    while left and len(picked) < k:
        def score(c):
            red = max([sim(c, p) for p in picked]) if picked else 0
            return lam * rel[c] - (1 - lam) * red
        best = left[0]
        for c in left[1:]:
            if score(c) > score(best):
                best = c
        picked.append(best)
        left.remove(best)
    return picked`],
  ['c', 'Secure filtered search', 'Write `secure_search(chunks, query_words, session, model_filter=None, k=3)`. Each chunk is `{"id", "text", "meta"}`. Build the filter from `model_filter` (topical keys only: drop any of `"tenant_id"`, `"groups"`) and then set `tenant_id` from `session["tenant_id"]`. Keep chunks whose meta matches every filter key, score each by how many of `query_words` appear in its lowercased text, drop zero scores, and return the ids of the top `k` by score (ties keep input order).', `def secure_search(chunks, query_words, session, model_filter=None, k=3):
    return [c["id"] for c in chunks][:k]`, `chunks = [
    {"id": 1, "text": "Refund rules for electronics", "meta": {"tenant_id": "acme", "year": 2026}},
    {"id": 2, "text": "Refund rules", "meta": {"tenant_id": "other", "year": 2026}},
    {"id": 3, "text": "Electronics refund and refund form", "meta": {"tenant_id": "acme", "year": 2025}},
    {"id": 4, "text": "Shipping times", "meta": {"tenant_id": "acme", "year": 2026}},
]
s = {"tenant_id": "acme"}
assert secure_search(chunks, ["refund", "electronics"], s) == [1, 3]
assert secure_search(chunks, ["refund"], s, {"year": 2026, "tenant_id": "other"}) == [1]
assert secure_search(chunks, ["refund"], s, k=1) == [1]`, `def secure_search(chunks, query_words, session, model_filter=None, k=3):
    flt = {key: v for key, v in (model_filter or {}).items() if key not in ("tenant_id", "groups")}
    flt["tenant_id"] = session["tenant_id"]
    scored = []
    for c in chunks:
        if all(c["meta"].get(key) == v for key, v in flt.items()):
            text = c["text"].lower()
            score = sum(1 for w in query_words if w in text)
            if score:
                scored.append((score, c["id"]))
    scored.sort(key=lambda x: -x[0])
    return [i for _, i in scored[:k]]`],
],
'lc-conversational-rag': [
  ['m', 'Turn 2 is "and for electronics?". Why does naive RAG fail on it?', ['The model is too small', 'Searching that text alone loses the topic from turn 1, so it retrieves the wrong documents', 'Electronics are not indexed', 'The vector store is down'], 1, 'Retrieval needs a standalone version of the question.'],
  ['m', 'What goes wrong if you search with the whole chat history pasted into the query?', ['Nothing', 'The query vector is dominated by earlier topics, so later turns keep retrieving turn 1’s documents', 'It is cheaper', 'The retriever errors'], 1, 'Long history drowns the current question.'],
  ['m', 'What goes wrong if only the answer step sees the history?', ['The model ignores history', 'The model understands the question but is handed the wrong documents', 'It doubles latency', 'Nothing'], 1, 'The retriever still searched the bare follow-up.'],
  ['m', 'What does each part of conversational RAG need?', ['Both need the raw history', 'The retriever needs a rewritten standalone query; the answerer needs the history and the documents', 'Only the answerer needs anything', 'Only the retriever needs history'], 1, 'Same conversation, different forms.'],
  ['m', 'What does the rewrite step produce for "and for electronics?" after a refunds question?', ['"electronics"', 'A standalone query such as "refund rules for electronics"', 'The whole history', 'A summary of the answer'], 1, 'The retriever runs on the standalone query.'],
  ['m', 'What happens on the first turn, with no history?', ['The rewrite fails', 'The question passes straight through', 'The bot asks for context', 'Retrieval is skipped'], 1, 'Nothing to resolve yet.'],
  ['m', 'Where is `create_history_aware_retriever` in LangChain 1.x?', ['langchain-core', 'langchain-classic', 'langgraph', 'langchain-community'], 1, 'Or write a two-line LCEL chain yourself.'],
  ['m', 'Which model should do the rewrite?', ['The largest available', 'A small, fast model', 'An embedding model', 'No model; use regex'], 1, 'Rewriting is a short, cheap step.'],
  ['m', 'An answer is wrong in a multi-turn chat. What should you check first?', ['The embedding model', 'The logged rewritten query', 'The UI', 'The tokenizer'], 1, 'A bad rewrite explains most follow-up failures.'],
  ['m', 'What does `create_retrieval_chain` return?', ['Only the answer string', '`{"answer", "context"}`: the reply plus the source documents', 'A list of tool calls', 'A ToolMessage'], 1, 'Sources go to the UI.'],
  ['m', 'Why keep earlier citations in the history?', ['To save tokens', 'So the model does not contradict its own earlier sources', 'It is required', 'To improve embeddings'], 1, 'Consistency across turns.'],
  ['m', 'Where can chat history be stored per session?', ['In the vector store only', 'Redis, Postgres, or a LangGraph checkpointer keyed by thread_id', 'In the prompt template', 'Nowhere'], 1, 'Load it at the start of each turn.'],
  ['m', 'How much history does the rewrite step usually need?', ['All of it', 'The last 4–6 messages', 'None', 'Only the first turn'], 1, 'Trim or summarise older turns.'],
  ['m', 'Why trim or summarise history?', ['Models reject long history', 'Unbounded history grows token cost every turn', 'It improves embeddings', 'It is required by Redis'], 1, 'Cost and latency grow with each turn.'],
  ['m', 'In the 50-conversation replay, where did rewriting help most?', ['First turns', 'Short follow-ups like "and electronics?" or "what about Pune?"', 'Greetings', 'Long first questions'], 1, 'Retrieval hits nearly doubled on follow-ups.'],
  ['m', 'Turn 6: "OK, different question: how long does shipping take?" What can a careless rewrite do?', ['Nothing', 'Drag the old topic in ("shipping time for refunded electronics") and miss the general shipping policy', 'Delete history', 'Crash'], 1, 'Tell the rewriter to keep new topics as they are.'],
  ['m', 'What is the common 1.x pattern for production chatbots with RAG?', ['A fixed LCEL chain only', 'An agent with the retriever as a tool and a checkpointer', 'Fine-tuning', 'Two vector stores'], 1, 'The model decides whether and what to search.'],
  ['m', 'What can the agent pattern do that a fixed chain cannot?', ['Nothing', 'Skip search when not needed ("thanks!") and search twice for comparisons', 'Avoid all model calls', 'Remove the need for evals'], 1, 'Chains for fixed flows; agents when the bot must decide.'],
  ['m', 'How should conversational RAG be evaluated?', ['Single questions only', 'Replay multi-turn conversations and score retrieval and answers per turn', 'By token count', 'By user count'], 1, 'Single-question tests never exercise follow-ups.'],
  ['m', 'A search box where each query stands alone. Do you need conversational RAG?', ['Yes, always', 'No; none of this machinery is needed', 'Only with agents', 'Only with Redis'], 1, 'Add rewriting when logs show follow-ups.'],
  ['o', `history = [("user", "What is the refund window?"), ("ai", "30 days.")]
def rewrite(history, q):
    if not history:
        return q
    topic = history[0][1].replace("What is the ", "").rstrip("?")
    return topic + " " + q.replace("and for ", "").rstrip("?")
print(rewrite([], "refund window?"), "|", rewrite(history, "and for electronics?"))`, ['refund window? | refund window electronics', 'refund window? | and for electronics?', 'refund window | refund window electronics', 'refund window? | electronics'], 0, 'No history passes through; follow-ups become standalone.'],
  ['o', `history = ["refund", "refund", "receipt", "refund", "refund"]
query = history + ["shipping"]
print(query.count("refund") / len(query))`, ['0.6666666666666666', '0.16666666666666666', '0.5', '0.8'], 0, 'Pasting history makes the query mostly about old topics.'],
  ['o', `msgs = ["m" + str(i) for i in range(1, 13)]
def trim(msgs, n):
    return msgs[-n:]
print(trim(msgs, 4), len(msgs))`, ["['m9', 'm10', 'm11', 'm12'] 12", "['m1', 'm2', 'm3', 'm4'] 12", "['m9', 'm10', 'm11', 'm12'] 4", "['m12'] 12"], 0, 'The rewrite step needs only the recent turns.'],
  ['o', `tokens_per_turn = 120
total = 0
for turn in range(1, 9):
    total += tokens_per_turn * turn
print(total)`, ['4320', '960', '1080', '8640'], 0, 'Untrimmed history makes each turn more expensive than the last.'],
  ['o', `store = {}
def save(thread_id, role, text):
    store.setdefault(thread_id, []).append((role, text))
save("t1", "user", "hi"); save("t2", "user", "yo"); save("t1", "ai", "hello")
print(len(store), store["t1"][-1])`, ["2 ('ai', 'hello')", "3 ('ai', 'hello')", "2 ('user', 'hi')", "1 ('ai', 'hello')"], 0, 'History is stored per thread id.'],
  ['o', `def chain(question, history, retriever, llm):
    docs = retriever(question)
    return {"answer": llm(question, docs, history), "context": docs}
out = chain("and electronics?", ["refunds?"], lambda q: ["doc7"], lambda q, d, h: "Store credit [1]")
print(out["answer"], out["context"])`, ["Store credit [1] ['doc7']", "Store credit [1] []", "['doc7'] Store credit [1]", 'Store credit [1] doc7'], 0, 'The chain returns the answer plus its sources.'],
  ['o', `base_hits, rewrite_hits, follow_ups = 19, 37, 50
print(round(rewrite_hits / base_hits, 2), str(round(rewrite_hits / follow_ups * 100)) + "%")`, ['1.95 74%', '0.51 74%', '1.95 38%', '18 74%'], 0, 'Rewriting nearly doubled retrieval hits on follow-ups.'],
  ['o', `turns, calls_per_turn, ms = 8, 1, 300
print(turns * calls_per_turn, turns * ms / 1000)`, ['8 2.4', '8 0.3', '1 2.4', '8 24.0'], 0, 'Rewriting adds one small call per turn.'],
  ['o', `def rewrite(history, q):
    if q.lower().startswith(("ok, different question", "new question")):
        return q.split(":", 1)[1].strip()
    return history[-1] + " " + q
print(rewrite(["refunds for electronics"], "OK, different question: how long does shipping take?"))`, ['how long does shipping take?', 'refunds for electronics how long does shipping take?', 'OK, different question: how long does shipping take?', 'refunds for electronics'], 0, 'A topic switch is kept as-is.'],
  ['o', `def needs_search(msg):
    return msg.strip().lower().rstrip("!.") not in {"thanks", "thank you", "ok", "bye"}
print([needs_search(m) for m in ["Thanks!", "refund for Pune?", "ok"]])`, ['[False, True, False]', '[True, True, True]', '[False, False, False]', '[True, False, True]'], 0, 'An agent can decide that "thanks!" needs no search.'],
  ['o', `convo = [("what is the refund window?", "policy-1"), ("and for electronics?", "policy-7"), ("thanks!", None)]
retrieved = {0: "policy-1", 1: "marketing-3", 2: None}
hits = [retrieved[i] == exp for i, (_, exp) in enumerate(convo)]
print(hits, sum(hits) / len(hits))`, ['[True, False, True] 0.6666666666666666', '[True, True, True] 1.0', '[True, False, False] 0.3333333333333333', '[False, False, True] 0.3333333333333333'], 0, 'Score retrieval per turn across the conversation.'],
  ['o', `shapes = {"ellipsis": "and Delhi?", "correction": "no, I meant last year", "switch": "different question: shipping?", "greeting": "hi"}
print(len(shapes), sorted(shapes)[0])`, ['4 correction', '4 ellipsis', '3 correction', '4 greeting'], 0, 'Include the hard conversational shapes on purpose.'],
  ['t', 'Why does naive RAG break on follow-up questions?', 'A follow-up like "and for electronics?" depends on earlier turns. Searching it alone retrieves unrelated content (electronics marketing pages) because the topic, refunds, is missing from the query.\nRetrieval needs a standalone version of the question that carries the context from the conversation.'],
  ['t', 'Describe the two naive fixes and why they fail.', 'Searching with the whole history pasted in makes the query vector dominated by earlier topics, so later turns keep retrieving the first turn’s documents. Giving history only to the answer step lets the model understand the question but hands it the wrong documents.\nBoth look fine in two-turn demos and fail in real conversations; the retriever and answerer need the conversation in different forms.'],
  ['t', 'How does the history-aware rewrite step work?', 'A small model reads recent history and the new message and writes a standalone search query ("refund rules for electronics"); on the first turn the question passes through unchanged. The retriever runs on that query.\nIn LangChain it is create_history_aware_retriever (langchain-classic) or a short LCEL chain. Log the rewritten query, because it is the first thing to check when an answer is wrong.'],
  ['t', 'What does the answer step need in conversational RAG?', 'The retrieved chunks and the chat history, so the answer stays consistent with earlier turns and can refer back ("as I said, keep the receipt"). create_retrieval_chain returns the answer plus the context documents for the UI.\nKeep earlier citations in the history so the model does not contradict its own sources.'],
  ['t', 'How do you store and trim chat history?', 'Store messages per session in Redis, Postgres or a LangGraph checkpointer keyed by thread_id, and load them each turn.\nTrim to the last N turns or summarise older ones: the rewrite step rarely needs more than four to six messages, and unbounded history grows token cost and latency every turn.'],
  ['t', 'How would you measure the benefit of query rewriting?', 'Replay real multi-turn conversations through versions with and without rewriting and check, per turn, whether the right chunk was retrieved. Report first turns and follow-up turns separately.\nAlso record the cost: one small-model call per turn (about 150 tokens and 0.3 s in the lesson) against the gain, which was nearly double the retrieval hits on follow-ups.'],
  ['t', 'How can rewriting go wrong, and how do you guard against it?', 'On a topic switch ("OK, different question: how long does shipping take?") a careless rewriter drags in the old topic ("shipping time for refunded electronics"), so retrieval misses the general shipping policy.\nInstruct the rewriter to keep new topics as they are, and include topic switches, corrections and greetings in your multi-turn evals.'],
  ['t', 'Chain or agent for a RAG chatbot?', 'A chain (rewrite → retrieve → answer) gives a fixed, predictable flow that is easy to test. An agent with the retriever as a tool and a checkpointer writes its own search queries, skips search when not needed, can search several times for comparisons, and keeps the thread.\nThe agent is the common 1.x pattern for production chatbots; use the chain when you need predictability.'],
  ['t', 'How do you evaluate a conversational RAG bot?', 'Build multi-turn test conversations and replay them turn by turn, scoring retrieval and answers per turn rather than only single questions.\nInclude hard shapes on purpose: ellipsis ("and Delhi?"), corrections ("no, I meant last year"), topic switches and greetings. A handful of well-chosen conversations catch more conversational bugs than many single questions.'],
  ['t', 'When do you not need conversational RAG?', 'When each query stands alone, as in a search box, none of the rewrite and history machinery is needed. For short threads, including the last two messages in the prompt may be enough.\nAdd rewriting when logs show follow-up questions, and measure it like any other component.'],
  ['c', 'Standalone query rewriter', 'Write `make_standalone(history, message, rewrite)` where `history` is a list of `(role, text)` and `rewrite(recent, message)` is a model call. Return `message` unchanged (without calling `rewrite`) if history is empty, or if the lowercased message starts with `"different question"` or `"new question"`, in which case return the text after the first `":"` stripped (or the whole message stripped if there is no colon). Otherwise call `rewrite` with only the last 6 history items and return its result.', `def make_standalone(history, message, rewrite):
    return rewrite(history, message)`, `calls = []
def rewrite(recent, msg):
    calls.append(len(recent))
    return "refund rules for electronics"
h = [("user", "q" + str(i)) for i in range(10)]
assert make_standalone([], "refund window?", rewrite) == "refund window?"
assert make_standalone(h, "and for electronics?", rewrite) == "refund rules for electronics"
assert calls == [6]
assert make_standalone(h, "Different question: shipping time?", rewrite) == "shipping time?"
assert make_standalone(h, "New question about Pune", rewrite) == "New question about Pune"
assert calls == [6]`, `def make_standalone(history, message, rewrite):
    if not history:
        return message
    low = message.lower()
    if low.startswith("different question") or low.startswith("new question"):
        if ":" in message:
            return message.split(":", 1)[1].strip()
        return message.strip()
    return rewrite(history[-6:], message)`],
  ['c', 'Per-thread history with trimming', 'Write `class ChatStore(max_messages)` with `add(thread_id, role, text)` and `get(thread_id)` returning a list of `(role, text)`. Each thread keeps only its last `max_messages` messages. `get` on an unknown thread returns `[]`, and the returned list must be a copy.', `class ChatStore:
    def __init__(self, max_messages):
        self.data = []

    def add(self, thread_id, role, text):
        self.data.append((role, text))

    def get(self, thread_id):
        return self.data`, `s = ChatStore(3)
for i in range(5):
    s.add("t1", "user", "m" + str(i))
s.add("t2", "user", "hello")
assert s.get("t1") == [("user", "m2"), ("user", "m3"), ("user", "m4")]
assert s.get("t2") == [("user", "hello")]
assert s.get("nope") == []
s.get("t1").append(("x", "y"))
assert len(s.get("t1")) == 3`, `class ChatStore:
    def __init__(self, max_messages):
        self.max = max_messages
        self.data = {}

    def add(self, thread_id, role, text):
        msgs = self.data.setdefault(thread_id, [])
        msgs.append((role, text))
        del msgs[:-self.max]

    def get(self, thread_id):
        return list(self.data.get(thread_id, []))`],
  ['c', 'Score a conversation per turn', 'Write `score_conversation(turns, retrieve)` where each turn is `{"query", "expected"}` (expected is a doc id or `None` meaning no search should happen). Call `retrieve(query)` only for turns with an expected doc; a hit is when the expected id is in the returned list. Turns with `None` count as hits. Return `{"per_turn": [bool, ...], "hit_rate": hits / len(turns)}` rounded to 2 decimals (0.0 for no turns).', `def score_conversation(turns, retrieve):
    return {"per_turn": [], "hit_rate": 0.0}`, `calls = []
def retrieve(q):
    calls.append(q)
    return {"refund window": ["p1"], "refund electronics": ["p9", "p7"]}.get(q, ["m3"])
turns = [{"query": "refund window", "expected": "p1"},
         {"query": "refund electronics", "expected": "p7"},
         {"query": "shipping", "expected": "s2"},
         {"query": "thanks", "expected": None}]
r = score_conversation(turns, retrieve)
assert r == {"per_turn": [True, True, False, True], "hit_rate": 0.75}
assert calls == ["refund window", "refund electronics", "shipping"]
assert score_conversation([], retrieve) == {"per_turn": [], "hit_rate": 0.0}`, `def score_conversation(turns, retrieve):
    per = []
    for t in turns:
        if t["expected"] is None:
            per.append(True)
        else:
            per.append(t["expected"] in retrieve(t["query"]))
    rate = round(sum(per) / len(per), 2) if per else 0.0
    return {"per_turn": per, "hit_rate": rate}`],
],
};
