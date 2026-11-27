// Pipeline Lab: assemble a RAG pipeline and see simulated quality, latency and cost, plus LangChain code.
const OPTS = {
  parser: ['Parser', [['basic', 'Basic text extraction', { rec: -8, lat: 0, cost: 0 }], ['layout', 'Layout-aware (tables kept)', { rec: 0, lat: 0, cost: 0 }]]],
  chunk: ['Chunking', [['fixed2000', 'Fixed 2,000 tokens', { rec: -14, faith: -4, tok: 6000 }], ['fixed400', 'Fixed 400 + overlap', { rec: -4, tok: 1600 }], ['recursive', 'Recursive 400 + headings', { rec: 0, tok: 1600 }], ['parent', 'Parent-child (search small, send parent)', { rec: 2, tok: 3200 }]]],
  embed: ['Embeddings', [['small', 'Small (1,536-d)', { rec: -3, cost: 0 }], ['large', 'Large (3,072-d)', { rec: 0, cost: 0.02 }], ['multi', 'Multilingual', { rec: -1, cost: 0.01, multi: true }]]],
  search: ['Search', [['dense', 'Dense only', { rec: -7 }], ['hybrid', 'Hybrid (BM25 + dense)', { rec: 0, lat: 20 }]]],
  rerank: ['Re-ranker', [['none', 'None', { prec: -18 }], ['cross', 'Cross-encoder (top-50 → k)', { prec: 0, rec: 3, lat: 180, cost: 0.1 }]]],
  k: ['Top-k', [['2', '2', { rec: -10, tokx: 0.5 }], ['4', '4', { rec: 0, tokx: 1 }], ['10', '10', { rec: 4, faith: -3, tokx: 2.5 }]]],
  query: ['Query transform', [['none', 'None', { rec: -2 }], ['rewrite', 'History-aware rewrite', { rec: 0, lat: 350, cost: 0.05 }], ['multi', 'Multi-query (4)', { rec: 2, lat: 450, cost: 0.08 }]]],
  llm: ['LLM', [['small', 'Small, fast model', { faith: -6, lat: 600, price: 0.4 }], ['mid', 'Mid-size model', { faith: 0, lat: 1200, price: 3 }], ['large', 'Large reasoning model', { faith: 2, lat: 4500, price: 9 }]]],
  prompt: ['Prompt', [['plain', 'Plain "answer the question"', { faith: -15 }], ['grounded', 'Grounded: only from sources + cite + "I don’t know"', { faith: 0 }]]],
};
const DEFAULT = { parser: 'basic', chunk: 'fixed2000', embed: 'small', search: 'dense', rerank: 'none', k: '4', query: 'none', llm: 'mid', prompt: 'plain' };
const PRESETS = { 'Naive demo': DEFAULT, 'Solid baseline': { parser: 'layout', chunk: 'recursive', embed: 'small', search: 'hybrid', rerank: 'none', k: '4', query: 'rewrite', llm: 'mid', prompt: 'grounded' }, 'Production grade': { parser: 'layout', chunk: 'parent', embed: 'large', search: 'hybrid', rerank: 'cross', k: '4', query: 'rewrite', llm: 'mid', prompt: 'grounded' } };

export function renderLab(view) {
  const cfg = { ...(JSON.parse(localStorage.getItem('grounded:lab') || 'null') || DEFAULT) };
  view.innerHTML = `<div class="page"><h1 style="font-size:30px">Pipeline Lab</h1>
    <p class="note">Build a RAG pipeline block by block. Scores are a teaching simulation based on typical effects described in the lessons, not a benchmark.</p>
    <div class="ptabs">${Object.keys(PRESETS).map(p => `<button class="btn" data-p="${p}">${p}</button>`).join('')}</div>
    <div class="tool"><div class="card ctl"><div class="blocks">${Object.entries(OPTS).map(([key, [label, opts]]) =>
      `<div class="blk"><b>${label}</b><select data-k="${key}">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></div>`).join('')}</div></div>
    <div class="card out"><div class="flow" id="flow"></div><div class="scores" id="scores"></div><div id="diag"></div>
      <div class="codeview" style="display:block;position:static;margin-top:4px"><h4>EXPORT · LANGCHAIN</h4><pre id="code"></pre></div></div></div></div>`;
  const sels = view.querySelectorAll('select[data-k]');
  const sync = () => sels.forEach(s => s.value = cfg[s.dataset.k]);
  const draw = () => {
    localStorage.setItem('grounded:lab', JSON.stringify(cfg));
    const pick = k => OPTS[k][1].find(o => o[0] === cfg[k]);
    const fx = Object.keys(OPTS).map(k => pick(k)[2]);
    const sum = f => fx.reduce((a, e) => a + (e[f] || 0), 0);
    const recall = Math.max(30, Math.min(98, 92 + sum('rec')));
    const precision = Math.max(25, Math.min(95, 82 + sum('prec') + (cfg.k === '10' ? -15 : cfg.k === '2' ? 8 : 0)));
    const faith = Math.max(40, Math.min(98, 94 + sum('faith') + (precision < 60 ? -5 : 0)));
    const answer = Math.round(recall * faith / 100);
    const chunkTok = pick('chunk')[2].tok, tokx = pick('k')[2].tokx;
    const ctx = Math.round(chunkTok * tokx + 400);
    const llm = pick('llm')[2];
    const lat = (60 + sum('lat') + ctx / 8) / 1000;
    const cost = (ctx * llm.price / 1e6 + 300 * llm.price * 5 / 1e6 + sum('cost') / 1000) * 1000;
    const tone = (v, good, ok) => v >= good ? 'good' : v >= ok ? 'warn' : 'bad';
    view.querySelector('#scores').innerHTML = [['RECALL@K', recall + '%', tone(recall, 88, 75)], ['PRECISION', precision + '%', tone(precision, 75, 55)], ['FAITHFULNESS', faith + '%', tone(faith, 90, 80)], ['ANSWER ACCURACY', answer + '%', tone(answer, 82, 65)], ['LATENCY', lat.toFixed(1) + ' s', lat < 2.5 ? 'good' : lat < 5 ? 'warn' : 'bad'], ['COST / 1K Q', '$' + cost.toFixed(2), cost < 5 ? 'good' : cost < 20 ? 'warn' : 'bad']]
      .map(([k, v, t]) => `<div class="score"><small>${k}</small><b style="color:var(--${t})">${v}</b></div>`).join('');
    view.querySelector('#flow').innerHTML = ['parser', 'chunk', 'embed', 'search', 'rerank', 'query', 'llm', 'prompt'].map(k => `<span>${pick(k)[1].split(' (')[0]}</span>`).join('<em>→</em>');
    const tips = [];
    if (cfg.prompt === 'plain') tips.push('Plain prompt: the model blends outside knowledge. Use a grounded prompt with citations (lesson: Grounded Answers).');
    if (cfg.chunk === 'fixed2000') tips.push('2,000-token chunks blur meaning and waste tokens. Try recursive ~400-token chunks (lesson: Chunking Strategies).');
    if (cfg.search === 'dense') tips.push('Dense-only search misses codes and names. Switch to hybrid (lesson: Hybrid Search).');
    if (cfg.rerank === 'none') tips.push('No re-ranker: the right chunk often sits just outside top-k. Add a cross-encoder (lesson: Re-ranking).');
    if (cfg.parser === 'basic') tips.push('Basic parsing mangles tables. Use layout-aware parsing (lesson: Ingestion & Parsing).');
    if (cfg.llm === 'large') tips.push('Large reasoning model: small faithfulness gain for a big latency/cost jump. Consider routing (lesson: Cost Control).');
    if (cfg.k === '10') tips.push('k = 10 adds noise and tokens; re-rank and send fewer, better chunks.');
    view.querySelector('#diag').innerHTML = tips.length ? `<p class="note"><b>Diagnosis:</b></p><ul class="note">${tips.map(t => `<li>${t}</li>`).join('')}</ul>` : '<p class="note"><b>Diagnosis:</b> solid pipeline. Next step: build an eval set and measure it for real (Module: Evaluation).</p>';
    view.querySelector('#code').textContent = code(cfg);
  };
  sels.forEach(s => s.onchange = () => { cfg[s.dataset.k] = s.value; draw(); });
  view.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { Object.assign(cfg, PRESETS[b.dataset.p]); sync(); draw(); });
  sync(); draw();
}

function code(c) {
  const L = [];
  L.push(c.parser === 'layout' ? 'from langchain_community.document_loaders import UnstructuredFileLoader' : 'from langchain_community.document_loaders import PyPDFLoader');
  L.push('from langchain_text_splitters import RecursiveCharacterTextSplitter');
  L.push(c.embed === 'multi' ? 'from langchain_cohere import CohereEmbeddings' : 'from langchain_openai import OpenAIEmbeddings');
  L.push('from langchain_chroma import Chroma');
  if (c.search === 'hybrid') L.push('from langchain_community.retrievers import BM25Retriever\nfrom langchain.retrievers import EnsembleRetriever');
  if (c.rerank === 'cross') L.push('from langchain.retrievers import ContextualCompressionRetriever\nfrom langchain_cohere import CohereRerank');
  if (c.chunk === 'parent') L.push('from langchain.retrievers import ParentDocumentRetriever\nfrom langchain.storage import InMemoryStore');
  if (c.query === 'multi') L.push('from langchain.retrievers.multi_query import MultiQueryRetriever');
  L.push('from langchain.chat_models import init_chat_model\n');
  L.push(c.parser === 'layout' ? 'docs = UnstructuredFileLoader("docs/policy.pdf", mode="elements", strategy="hi_res").load()' : 'docs = PyPDFLoader("docs/policy.pdf").load()');
  const size = { fixed2000: 8000, fixed400: 1600, recursive: 1600, parent: 1600 }[c.chunk];
  L.push(`splitter = RecursiveCharacterTextSplitter(chunk_size=${size}, chunk_overlap=${c.chunk === 'fixed2000' ? 0 : 200})`);
  L.push(c.embed === 'multi' ? 'emb = CohereEmbeddings(model="embed-multilingual-v3.0")' : `emb = OpenAIEmbeddings(model="text-embedding-3-${c.embed === 'large' ? 'large' : 'small'}")`);
  const k = c.rerank === 'cross' ? 50 : +c.k;
  if (c.chunk === 'parent') {
    L.push('vs = Chroma(embedding_function=emb)');
    L.push('dense = ParentDocumentRetriever(vectorstore=vs, docstore=InMemoryStore(), child_splitter=splitter,\n        parent_splitter=RecursiveCharacterTextSplitter(chunk_size=6000))\ndense.add_documents(docs)');
  } else {
    L.push('chunks = splitter.split_documents(docs)');
    L.push(`vs = Chroma.from_documents(chunks, emb)\ndense = vs.as_retriever(search_kwargs={"k": ${k}})`);
  }
  let r = 'dense';
  if (c.search === 'hybrid') { L.push(`bm25 = BM25Retriever.from_documents(${c.chunk === 'parent' ? 'splitter.split_documents(docs)' : 'chunks'}, k=${k})\nretriever = EnsembleRetriever(retrievers=[bm25, dense], weights=[0.4, 0.6])`); r = 'retriever'; }
  if (c.rerank === 'cross') { L.push(`retriever = ContextualCompressionRetriever(base_retriever=${r}, base_compressor=CohereRerank(top_n=${c.k}))`); r = 'retriever'; }
  const model = { small: 'claude-haiku-5-5', mid: 'claude-sonnet-5-5', large: 'claude-opus-5-5' }[c.llm];
  L.push(`llm = init_chat_model("anthropic:${model}", temperature=0.2)`);
  if (c.query === 'multi') { L.push(`retriever = MultiQueryRetriever.from_llm(retriever=${r}, llm=llm)`); r = 'retriever'; }
  L.push('');
  L.push(c.prompt === 'grounded'
    ? 'SYSTEM = ("Answer ONLY from the numbered sources and cite them like [1]. "\n          "If the sources do not contain the answer, say you could not find it.")'
    : 'SYSTEM = "Answer the question."');
  L.push(`def answer(question${c.query === 'rewrite' ? ', history' : ''}):`);
  if (c.query === 'rewrite') L.push('    question = llm.invoke(f"Rewrite as a standalone search query. History: {history}\\nQ: {question}").content');
  L.push(`    hits = ${r}.invoke(question)`);
  L.push('    ctx = "\\n".join(f"[{i+1}] {d.page_content}" for i, d in enumerate(hits))');
  L.push('    return llm.invoke([("system", SYSTEM), ("user", f"{ctx}\\n\\nQuestion: {question}")]).content');
  return L.join('\n');
}
