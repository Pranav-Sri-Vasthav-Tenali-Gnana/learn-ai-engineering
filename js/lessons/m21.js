// Module 21 · Multimodal & Voice
export default {
'vision-models': {
  min: 8,
  learn: ['Explain how images become tokens', 'Use vision models for charts, screenshots and documents', 'Estimate image token cost', 'Know common failure modes', 'Prompt vision models well'],
  met: ['Input', 'Tokens', 'Accuracy', 'Use'],
  nodes: {
    img: { k: 'doc', x: 160, y: 160, l: 'Invoice scan', i: 'eye', sub: '1240 × 1754 px', w: 190, h: 90 },
    enc: { x: 450, y: 160, l: 'Vision encoder', i: 'grid', sub: 'image → patch tokens', w: 200 },
    llm: { x: 740, y: 160, l: 'LLM', i: 'llm', w: 140 },
    out: { k: 'text', x: 600, y: 380, w: 480, l: 'OUTPUT', t: 'Vendor: Kumar Traders · Total ₹48,200 · Date 03-03-2026' },
  },
  steps: [
    { tag: 'SETUP', n: 'Images in', h: 'Models that see',
      p: ['Vision-language models accept images alongside text: screenshots, photos, scanned pages, charts, diagrams.', 'They can describe, extract, compare and reason about visual content.'],
      c: ['key', 'An image is split into patches, encoded into vectors, and fed to the LLM like (many) tokens.'],
      show: ['img', 'enc', 'llm'], f: [['img', 'enc', 'good'], ['enc', 'llm', 'good', '~1,600 tokens']], m: ['image', '~1,600', '?', '—'] },
    { tag: 'SOLUTION', n: 'Uses', h: 'What vision unlocks',
      p: ['Extract fields from invoices and IDs, read charts and tables in reports, understand UI screenshots for support or testing agents, answer questions about diagrams, check product photos.', 'Combined with structured output, it replaces many OCR + rules pipelines.'],
      c: ['tip', 'Ask for structured output (a schema) when extracting from images.'],
      add: ['out'], o: { out: { s: 'good' } }, f: [['img', 'enc', 'good'], ['enc', 'llm', 'good'], ['llm', 'out', 'good']], m: ['image', '~1,600', '+96%', 'extraction'] },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'Images cost tokens',
      p: ['Image token cost grows with resolution: a full-page scan can cost about as much as 1,000+ words of text. Downscale to what’s legible; crop to the relevant region.', 'Very small text may need higher resolution or tiling.'],
      c: ['warn', 'Sending 4K screenshots by default wastes money; test the lowest resolution that keeps accuracy.'], m: ['image', '!~1,600', '96%', 'extraction'] },
    { tag: 'PROBLEM', n: 'Failure modes', h: 'Where vision models slip',
      p: ['Counting many small objects, reading tiny or rotated text, precise spatial positions, dense tables with merged cells, and handwriting can fail, sometimes confidently.', 'They can also be prompt-injected by text inside images.'],
      c: ['warn', 'Validate extracted numbers (totals add up, dates valid) and treat text in images as untrusted.'],
      o: { out: { s: 'bad', t: 'Total ₹4,820 (misread decimal)' } }, m: ['image', '1,600', '!91%', 'extraction'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: vision models',
      table: [['Good at', 'Careful with'], ['Describing scenes, UIs', 'Counting, exact positions'], ['Reading clear documents', 'Tiny / rotated / handwritten text'], ['Charts & diagrams', 'Dense merged-cell tables'], ['Structured extraction', 'Injected text in images']],
      c: ['tip', 'Pair vision extraction with validation rules, just like any untrusted input.'] },
  ],
  code: { title: 'LANGCHAIN', src: `import base64
from langchain_core.messages import HumanMessage

img = base64.b64encode(open("invoice.png", "rb").read()).decode()
msg = HumanMessage(content=[
    {"type": "text", "text": "Extract vendor, date and total."},
    {"type": "image", "source_type": "base64", "data": img, "mime_type": "image/png"}])
invoice = llm.with_structured_output(Invoice).invoke([msg])` },
  quiz: [
    ['How to reduce image token cost?', ['Send 4K images', 'Downscale / crop to what’s legible', 'Use temperature 0'], 1, 'Cost scales with resolution.'],
    ['Vision models commonly struggle with…', ['Describing a photo', 'Counting many small objects precisely', 'Reading a clear heading'], 1, 'Counting and fine spatial detail are weak spots.'],
  ],
},

'document-ai': {
  min: 8,
  learn: ['See why text-only parsing loses information', 'Caption figures and tables at ingestion', 'Retrieve page images with multimodal embeddings', 'Answer from page images with a vision model', 'Choose a pipeline per document type'],
  met: ['Content captured', 'Chart questions', 'Index cost', 'Answer quality'],
  nodes: {
    pdf: { k: 'doc', x: 140, y: 150, l: 'Annual report', i: 'doc', sub: 'charts, tables, scans', w: 190, h: 90 },
    txt: { x: 430, y: 90, l: 'Text extraction', i: 'cut', w: 180 },
    cap: { x: 430, y: 240, l: 'Caption figures', i: 'eye', sub: 'vision LLM', w: 180 },
    vdb: { k: 'db', x: 720, y: 160, l: 'Index', i: 'db', w: 160, h: 70 },
    ans: { k: 'text', x: 600, y: 410, w: 480, l: 'Q: Which region grew fastest?', t: 'Not found in text.' },
  },
  steps: [
    { tag: 'SETUP', n: 'Text loses info', h: 'The answer is in a chart',
      p: ['"Which region grew fastest?" is answered by a bar chart on page 14. Text extraction gets the caption "Figure 3: Regional growth" and nothing else.', 'Charts, diagrams, scanned tables and slides carry information text parsers miss.'],
      c: ['key', 'For visual documents, text-only RAG is blind to a large part of the content.'],
      show: ['pdf', 'txt', 'vdb', 'ans'], o: { ans: { s: 'bad' } }, f: [['pdf', 'txt', 'good'], ['txt', 'vdb', 'good']], m: ['!text only', '!0%', 'low', 'poor'] },
    { tag: 'SOLUTION', n: 'Caption', h: 'Option 1: describe visuals at ingestion',
      p: ['Run a vision model over each figure/table/page image and store a detailed text description ("Bar chart: APAC +18%, EU +6%, US +4%") alongside the text chunks.', 'Then normal text RAG can find and use it.'],
      c: ['tip', 'Ask for the underlying numbers, not just "a bar chart showing growth".'],
      add: ['cap'], o: { ans: { s: 'good', t: 'APAC grew fastest (+18%) [p.14, Figure 3]' } }, f: [['pdf', 'txt', 'good'], ['pdf', 'cap', 'good', 'figures'], ['txt', 'vdb', 'good'], ['cap', 'vdb', 'good', 'descriptions']], d: ['+ Figures described as text'], m: ['+text + visuals', '+81%', 'medium', 'good'] },
    { tag: 'SOLUTION', n: 'Page images', h: 'Option 2: retrieve page images directly',
      p: ['Multimodal retrievers (ColPali-style models) embed **page images** directly; a text query retrieves the most relevant pages as images, and a vision LLM answers from them.', 'No parsing pipeline; layout and visuals preserved.'],
      c: ['tip', 'Great for slide decks, forms and visually rich reports. Heavier storage and vision-token cost at answer time.'],
      o: { txt: { l: 'Page images', i: 'eye' }, cap: { l: 'Multimodal embed', i: 'grid', sub: 'per page' } }, m: ['pages as images', '+88%', 'higher', 'good'] },
    { tag: 'TRADE-OFF', n: 'Choose', h: 'Pick per document type',
      p: ['Mostly text (policies, manuals) → layout-aware text parsing. Mixed with important charts → text + figure captions. Highly visual (slides, forms, scans) → page-image retrieval.', 'Many systems combine routes by document type.'],
      c: ['warn', 'Vision at ingestion costs once; vision at answer time costs every query. Budget accordingly.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: multimodal RAG',
      table: [['Approach', 'Best for', 'Cost'], ['Text parsing', 'Text-heavy docs', 'Low'], ['+ Figure captions', 'Reports with charts', 'Medium (once)'], ['Page-image retrieval', 'Slides, forms, scans', 'Higher (per query)']],
      c: ['tip', 'Look at your documents: if humans need the pictures to answer, so does your RAG.'] },
  ],
  quiz: [
    ['Answer lives in a chart. Text-only RAG will…', ['Find it', 'Usually miss it', 'Crash'], 1, 'Text extraction doesn’t capture chart data.'],
    ['Captioning figures happens…', ['Per query', 'Once at ingestion', 'Never'], 1, 'Descriptions are indexed like text.'],
  ],
},

'voice-agents': {
  min: 8,
  learn: ['Lay out the STT → LLM → TTS pipeline', 'Budget latency for natural conversation', 'Stream every stage', 'Handle interruptions and turn-taking', 'Compare pipeline vs speech-to-speech models'],
  met: ['Response delay', 'Natural turn-taking', 'Interruptions', 'Cost / min'],
  nodes: {
    mic: { k: 'user', x: 90, y: 220, l: 'Caller', sub: 'speaking Hindi' },
    stt: { x: 320, y: 220, l: 'Speech-to-text', i: 'chat', sub: 'streaming STT', w: 180 },
    llm: { x: 560, y: 220, l: 'LLM + tools', i: 'llm', w: 170 },
    tts: { x: 800, y: 220, l: 'Text-to-speech', i: 'play', sub: 'streaming TTS', w: 180 },
    t: { k: 'chips', x: 520, y: 420, w: 760, l: 'LATENCY BUDGET', c: ['end-of-speech detect 0.5 s', 'STT final 0.4 s', 'LLM full answer 2.5 s', 'TTS full 1.2 s', '= 4.6 s silence'] },
  },
  steps: [
    { tag: 'SETUP', n: 'Pipeline', h: 'A voice agent is three models in a row',
      p: ['Speech-to-text transcribes the caller, the LLM decides what to say (and calls tools), text-to-speech speaks the reply.', 'Each stage adds delay, and humans notice gaps over about a second.'],
      c: ['key', 'Voice is a latency problem first and an AI problem second.'],
      show: ['mic', 'stt', 'llm', 'tts', 't'], f: [['mic', 'stt', 'good'], ['stt', 'llm', 'good'], ['llm', 'tts', 'good']], o: { t: { bad: [4] } }, m: ['!4.6 s', '!no', 'no', '$0.06'] },
    { tag: 'SOLUTION', n: 'Stream all', h: 'Stream every stage',
      p: ['Streaming STT emits words as they’re spoken; the LLM streams tokens; TTS starts speaking the first sentence while the rest is still being generated.', 'The caller hears a reply in under a second even if the full answer takes longer.'],
      c: ['tip', 'Use a fast model, short answers, and start TTS at the first sentence boundary.'],
      o: { t: { c: ['end-of-speech 0.3 s', 'STT partials', 'LLM first sentence 0.4 s', 'TTS first audio 0.2 s', '= ~0.9 s'], bad: [], hl: [4] } }, d: ['~ Silence 4.6 s → ~0.9 s'], m: ['+0.9 s', 'better', 'no', '$0.06'] },
    { tag: 'SOLUTION', n: 'Turn-taking', h: 'Turn-taking and barge-in',
      p: ['Voice activity detection decides when the caller finished (too eager = interrupting; too slow = awkward pauses). If the caller speaks over the agent ("barge-in"), stop TTS immediately and listen.', 'Frameworks like LiveKit Agents and Pipecat handle much of this.'],
      c: ['warn', 'Truncate the agent’s message history at the point it was interrupted, so it knows what the caller actually heard.'], m: ['0.9 s', '+natural', '+handled', '$0.06'] },
    { tag: 'CONCEPT', n: 'Speech-to-speech', h: 'Speech-to-speech models',
      p: ['Realtime speech-to-speech models take audio in and produce audio out directly, with lower latency and better prosody (tone, emotion).', 'Trade-offs: less control over each stage, harder to inspect, and tool use and guardrails need care.'],
      c: ['tip', 'Pipelines give control and debuggability; speech-to-speech gives the most natural feel.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: voice agents',
      table: [['Concern', 'Solution'], ['Long silences', 'Stream STT, LLM, TTS'], ['When to reply', 'Voice activity detection'], ['Interruptions', 'Barge-in: stop TTS, truncate history'], ['Languages', 'Multilingual STT/TTS'], ['Most natural', 'Speech-to-speech models']],
      c: ['tip', 'Measure "time to first audio" on every turn. Keep it under ~1 second.'] },
  ],
  quiz: [
    ['Key latency metric for voice agents?', ['Total tokens', 'Time to first audio', 'Embedding size'], 1, 'Silence is what callers notice.'],
    ['Caller interrupts the agent. Correct behaviour?', ['Keep talking', 'Stop TTS and listen, truncate history', 'Restart the call'], 1, 'Barge-in handling.'],
  ],
},
};
