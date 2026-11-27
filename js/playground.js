// Playground: small interactive simulations that run fully in the browser.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const COLORS = ['#2dd4bf', '#a78bfa', '#fbbf24', '#60a5fa', '#f472b6', '#4ade80', '#fb923c'];
const TOOLS = [['tokens', 'Tokenizer'], ['sampling', 'Temperature & top-p'], ['chunking', 'Chunking & retrieval']];

export function renderPlayground(view, tool = 'tokens') {
  if (!TOOLS.some(t => t[0] === tool)) tool = 'tokens';
  view.innerHTML = `<div class="page"><h1 style="font-size:30px">Playground</h1>
    <p class="note">Small simulations of core ideas. Everything runs in your browser; no model is called. Numbers are illustrative.</p>
    <div class="ptabs">${TOOLS.map(([id, t]) => `<a class="btn ${id === tool ? 'on' : ''}" href="#/playground/${id}">${t}</a>`).join('')}</div>
    <div id="tool"></div></div>`;
  ({ tokens, sampling, chunking })[tool](view.querySelector('#tool'));
}

/* ---- tokenizer (approximation of subword tokenization) ---- */
function tokenize(text) {
  const out = [];
  for (const m of text.matchAll(/\s?[A-Za-z]+|\s?\d{1,3}|\s?[^\sA-Za-z\d]|\s+/g)) {
    let w = m[0];
    const common = /^\s?(the|a|an|and|of|to|in|is|it|for|on|with|as|you|that|this|are|be|we|your|our|can|will|not|or|at|by|from|have|has|was|were|i|my|me|do|how|what|why|when)$/i;
    if (/[A-Za-z]/.test(w) && w.trim().length > 6 && !common.test(w)) {
      const lead = w.startsWith(' ') ? ' ' : ''; w = w.trim();
      const parts = []; let i = 0;
      while (i < w.length) { const n = w.length - i <= 6 ? w.length - i : (i === 0 ? 4 + (w.length % 2) : 4); parts.push(w.slice(i, i + n)); i += n; }
      parts[0] = lead + parts[0]; out.push(...parts);
    } else if (/[^\x00-\x7F]/.test(w)) { out.push(...[...w]); } else out.push(w);
  }
  return out;
}
function tokens(el) {
  el.innerHTML = `<div class="tool"><div class="card ctl">
      <label>YOUR TEXT</label><textarea id="tx" rows="7">Unbelievable results! Retrieval-augmented generation grounds answers in your documents.</textarea>
      <label>PRICE PER 1M INPUT TOKENS <span id="pv">$3.00</span></label><input id="pr" type="range" min="0.1" max="15" step="0.1" value="3">
      <p class="note">Rule of thumb for English: 1 token ≈ 4 characters ≈ ¾ of a word.</p></div>
    <div class="card out"><div class="scores" id="sc"></div><div id="toks" style="line-height:2"></div></div></div>`;
  const tx = el.querySelector('#tx'), pr = el.querySelector('#pr');
  const draw = () => {
    const t = tokenize(tx.value), price = +pr.value, chars = tx.value.length, words = (tx.value.match(/\S+/g) || []).length;
    el.querySelector('#pv').textContent = '$' + price.toFixed(2);
    el.querySelector('#sc').innerHTML = [['CHARACTERS', chars], ['WORDS', words], ['TOKENS (≈)', t.length], ['CHARS / TOKEN', (chars / Math.max(1, t.length)).toFixed(1)], ['COST × 1M CALLS', '$' + (t.length * price).toFixed(0)]]
      .map(([k, v]) => `<div class="score"><small>${k}</small><b>${v}</b></div>`).join('');
    el.querySelector('#toks').innerHTML = t.map((x, i) => `<span class="tok" style="background:color-mix(in srgb, ${COLORS[i % 7]} 22%, transparent)">${esc(x).replace(/ /g, '·')}</span>`).join('');
  };
  tx.oninput = pr.oninput = draw; draw();
}

/* ---- sampling ---- */
const LOGITS = [['dose', 3.2], ['grind', 2.6], ['ritual', 2.2], ['brew', 1.7], ['escape', 1.1], ['spark', 0.6], ['cup', 0.3], ['giraffe', -2.5]];
function sampling(el) {
  el.innerHTML = `<div class="tool"><div class="card ctl">
      <div class="note">Prompt: <b>"Your daily …"</b></div>
      <label>TEMPERATURE <span id="tv">1.0</span></label><input id="t" type="range" min="0" max="2" step="0.05" value="1">
      <label>TOP-P <span id="pv">1.00</span></label><input id="p" type="range" min="0.1" max="1" step="0.01" value="1">
      <button class="btn primary" id="go">Sample 8 times</button>
      <p class="note">Temperature 0 = always the top token. High temperature flattens the odds; top-p removes the unlikely tail.</p></div>
    <div class="card out"><div id="bars"></div><div><b>Samples:</b> <span id="samp" class="note">press the button</span></div></div></div>`;
  const T = el.querySelector('#t'), P = el.querySelector('#p');
  const dist = () => {
    const t = +T.value, p = +P.value;
    let probs;
    if (t < 0.01) probs = LOGITS.map((_, i) => i === 0 ? 1 : 0);
    else { const ex = LOGITS.map(([, l]) => Math.exp(l / t)); const s = ex.reduce((a, b) => a + b); probs = ex.map(x => x / s); }
    const order = probs.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]);
    const keep = new Set(); let acc = 0;
    for (const [x, i] of order) { if (acc < p || keep.size === 0) { keep.add(i); acc += x; } }
    const kept = probs.map((x, i) => keep.has(i) ? x : 0), s2 = kept.reduce((a, b) => a + b);
    return { probs, final: kept.map(x => x / s2), keep };
  };
  const draw = () => {
    el.querySelector('#tv').textContent = (+T.value).toFixed(2); el.querySelector('#pv').textContent = (+P.value).toFixed(2);
    const { final, keep } = dist();
    el.querySelector('#bars').innerHTML = LOGITS.map(([w], i) => `<div class="probbar" style="opacity:${keep.has(i) ? 1 : .35}"><span>${w}</span><i style="width:${final[i] * 360}px;background:${w === 'giraffe' ? 'var(--bad)' : 'var(--acc)'}"></i>${(final[i] * 100).toFixed(1)}%${keep.has(i) ? '' : ' ✂'}</div>`).join('');
  };
  el.querySelector('#go').onclick = () => {
    const { final } = dist(); const out = [];
    for (let k = 0; k < 8; k++) { let r = Math.random(), i = 0; while (i < final.length - 1 && (r -= final[i]) > 0) i++; out.push(LOGITS[i][0]); }
    el.querySelector('#samp').innerHTML = out.map(w => `<span class="tok" style="background:${w === 'giraffe' ? 'var(--bad-bg)' : 'var(--acc-bg)'}">${w}</span>`).join(' ');
  };
  T.oninput = P.oninput = draw; draw();
}

/* ---- chunking & retrieval ---- */
const DOC = `Refund policy. Customers can request a refund within 30 days of delivery. A valid receipt or order number is required for every refund. Refunds are paid to the original payment method within 7 business days. Electronics policy. Opened electronics such as headphones and phones are not eligible for cash refunds. Opened electronics can be exchanged or returned for store credit only. Unopened electronics follow the standard 30 day refund policy. Shipping. Orders ship within 2 business days. Express shipping costs 199 rupees and arrives in 1 to 2 days. International shipping is not available. Warranty. All products include a 1 year manufacturer warranty. Warranty claims require the original invoice and a photo of the defect.`;
const QUERIES = [
  ['Can I get a cash refund for opened headphones?', 'Opened electronics such as headphones and phones are not eligible for cash refunds.'],
  ['How long do refunds take to arrive?', 'Refunds are paid to the original payment method within 7 business days.'],
  ['What do I need for a warranty claim?', 'Warranty claims require the original invoice and a photo of the defect.'],
];
const STOP = new Set('a an the of to in is are for and or can i do my be with on as by it how what long need get'.split(' '));
const terms = s => s.toLowerCase().match(/[a-z0-9]+/g).filter(w => !STOP.has(w)).map(w => w.replace(/s$/, ''));
function chunking(el) {
  el.innerHTML = `<div class="tool"><div class="card ctl">
      <label>QUESTION</label><select id="q">${QUERIES.map((q, i) => `<option value="${i}">${esc(q[0])}</option>`).join('')}</select>
      <label>CHUNK SIZE (WORDS) <span id="cv">25</span></label><input id="cs" type="range" min="8" max="120" step="1" value="25">
      <label>OVERLAP (WORDS) <span id="ov">5</span></label><input id="ol" type="range" min="0" max="20" step="1" value="5">
      <label>TOP-K <span id="kv">2</span></label><input id="k" type="range" min="1" max="6" step="1" value="2">
      <p class="note">Scoring here is simple keyword overlap (BM25-like) so you can see the mechanics. Try tiny chunks, huge chunks, and overlap 0.</p></div>
    <div class="card out"><div class="scores" id="sc"></div><div id="chunks"></div></div></div>`;
  const $ = s => el.querySelector(s);
  const draw = () => {
    const size = +$('#cs').value, ov = Math.min(+$('#ol').value, size - 1), k = +$('#k').value, [q, ans] = QUERIES[+$('#q').value];
    $('#cv').textContent = size; $('#ov').textContent = ov; $('#kv').textContent = k;
    const words = DOC.split(' '), chunks = [];
    for (let i = 0; i < words.length; i += size - ov) { chunks.push(words.slice(i, i + size).join(' ')); if (i + size >= words.length) break; }
    const qt = terms(q), df = {};
    chunks.forEach(c => new Set(terms(c)).forEach(t => df[t] = (df[t] || 0) + 1));
    const scored = chunks.map((c, i) => {
      const ct = terms(c); let s = 0;
      for (const t of new Set(qt)) { const tf = ct.filter(x => x === t).length; if (tf) s += Math.log(1 + chunks.length / df[t]) * (tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * ct.length / 20)); }
      return { c, i, s };
    });
    const top = [...scored].sort((a, b) => b.s - a.s).slice(0, k), topIds = new Set(top.map(x => x.i));
    const found = top.some(x => x.c.includes(ans));
    const tokens = Math.round(top.reduce((a, x) => a + x.c.split(' ').length, 0) * 1.33);
    $('#sc').innerHTML = [['CHUNKS', chunks.length], ['ANSWER IN TOP-K', found ? '✓ yes' : '✗ no'], ['CONTEXT TOKENS (≈)', tokens]]
      .map(([a, b], j) => `<div class="score"><small>${a}</small><b style="${j === 1 ? `color:var(--${found ? 'good' : 'bad'})` : ''}">${b}</b></div>`).join('');
    $('#chunks').innerHTML = scored.map(x => `<div class="chunkbox ${topIds.has(x.i) ? 'hit' : ''}"><small>chunk ${x.i + 1} · score ${x.s.toFixed(2)}${topIds.has(x.i) ? ' · RETRIEVED' : ''}</small><div>${esc(x.c).replace(esc(ans), `<mark>${esc(ans)}</mark>`)}</div></div>`).join('');
  };
  el.querySelectorAll('input,select').forEach(i => i.oninput = draw); draw();
}
