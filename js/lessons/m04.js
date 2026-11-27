// Module 04 · RAG Core
export default {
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
