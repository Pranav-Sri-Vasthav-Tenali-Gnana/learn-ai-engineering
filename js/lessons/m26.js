// Module 26 · Inference & Self-hosting
export default {
'gpu-memory': {
  min: 11,
  learn: ['Compute weight memory from parameters and precision', 'Size the KV cache for a given context and concurrency', 'Budget a whole GPU: weights, cache, overhead', 'Estimate decode speed from memory bandwidth', 'Decide whether self-hosting is worth it'],
  met: ['Weights', 'KV cache', 'Fits?', 'Tokens / s'],
  nodes: {
    bar: { k: 'chips', x: 500, y: 120, w: 700, l: 'GPU MEMORY (80 GB)', c: ['weights 16 GB', 'KV cache ? GB', 'activations ~2 GB', 'overhead ~2 GB', 'free ?'] },
    model: { x: 150, y: 300, l: 'Llama 3 8B', i: 'llm', sub: '8B params · FP16', w: 190 },
    gpu: { x: 500, y: 300, l: 'H100', i: 'chip', sub: '80 GB · 3.35 TB/s', w: 200 },
    users: { k: 'user', x: 850, y: 290, l: 'Users', sub: '32 at once' },
    out: { k: 'text', x: 500, y: 450, w: 620, l: 'MATH', t: 'Memory = weights + KV cache + activations + overhead. All of it must fit.' },
  },
  steps: [
    { tag: 'SETUP', n: 'Will it fit?', h: 'The first question is memory, not speed',
      p: ['Before choosing a serving framework or tuning anything, self-hosting starts with one question: **does the model fit in GPU memory (VRAM), with room for the requests?**', 'If it does not fit, nothing else matters: the server fails to start, or crashes when long prompts arrive. The good news is that the answer is simple arithmetic.'],
      c: ['key', 'GPU memory holds four things: **weights**, **KV cache**, **activations** and **framework overhead**.'],
      show: ['model', 'gpu', 'out'], f: [['model', 'gpu', 'acc2', 'load']], m: ['?', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'Weights', h: 'Weights: parameters × bytes per parameter',
      p: ['Each parameter is a number stored at some precision: **FP32** 4 bytes, **FP16/BF16** 2 bytes, **FP8/INT8** 1 byte, **INT4** half a byte.', 'So an 8B model in BF16 needs 8×10⁹ × 2 = **16 GB** just for weights. A 70B model needs **140 GB**, more than any single 80 GB GPU. That is the number to compute first.'],
      c: ['tip', 'Shortcut: in 16-bit, GB of weights ≈ 2 × billions of parameters.'],
      add: ['bar'], o: { bar: { hl: [0], dim: [1, 2, 3, 4] } },
      f: [['model', 'gpu', 'good', '16 GB weights'], ['gpu', 'bar', 'acc2']],
      table: [['Precision', 'Bytes / param', '8B model', '70B model'], ['FP32', '4', '32 GB', '280 GB'], ['FP16 / BF16', '2', '16 GB', '140 GB'], ['FP8 / INT8', '1', '8 GB', '70 GB'], ['INT4', '0.5', '4 GB', '35 GB']],
      m: ['16 GB', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'KV cache', h: 'KV cache: memory that grows with every token',
      p: ['While generating, the model stores a **key** and a **value** vector for every token, in every layer, so it does not recompute them (next lesson). Per token: **2 × layers × KV heads × head size × bytes**.', 'Llama 3 8B has 32 layers, 8 KV heads of size 128, in 16-bit: 2 × 32 × 8 × 128 × 2 = **131,072 bytes = 128 KiB per token**. One 8,000-token conversation holds about **1 GB** of cache, and every concurrent user has their own.'],
      c: ['warn', 'Weights are fixed; the KV cache scales with **context length × concurrent requests**. It is usually what runs out first.'],
      add: ['users'], o: { bar: { c: ['weights 16 GB', 'KV: 32 users × 8k = 32 GB', 'activations ~2 GB', 'overhead ~2 GB', 'free 28 GB'], hl: [1], dim: [2, 3, 4] } },
      f: [['model', 'gpu', 'good'], ['users', 'gpu', 'acc2', '32 × 8k tokens'], ['gpu', 'bar', 'acc2']],
      m: ['16 GB', '32 GB', 'yes', '?'] },
    { tag: 'CONCEPT', n: 'Overhead', h: 'Activations and overhead',
      p: ['**Activations** are the temporary results of each layer during a forward pass. At inference they are freed layer by layer, so they are modest, though long prompts processed in one go need more. **Overhead** is the CUDA context, the framework, compiled kernels and memory fragmentation: plan for a few GB.', 'Serving engines usually claim a fixed share of the GPU at start-up (vLLM defaults to 90%), load the weights, and give everything left to the KV cache.'],
      c: ['tip', 'Rule of thumb: leave 10–20% headroom. A plan that uses 79 of 80 GB will crash on the first unusual request.'],
      o: { bar: { hl: [2, 3], dim: [] } },
      f: [['model', 'gpu', 'good'], ['users', 'gpu', 'acc2'], ['gpu', 'bar', 'acc2', 'reserve 90%']] },
    { tag: 'CASE', n: '8B on one H100', h: 'Case: how many users fit on one GPU?',
      p: ['One H100 (80 GB), engine reserves 90% = **72 GB**. Weights 16 GB, activations and overhead ~4 GB, leaving about **52 GB** for the KV cache.', '52 GB ÷ 128 KiB per token ≈ **400,000 tokens** of cache. At 8k tokens per conversation that is about **50 concurrent full-length sessions**; at 2k tokens, about 200; at 32k, about 12. Same GPU, same model: concurrency depends entirely on context length.'],
      c: ['key', 'Capacity = KV budget ÷ (KV per token × tokens per request). Change any term and capacity moves.'],
      o: { bar: { c: ['weights 16 GB', 'KV budget ~52 GB', 'act. + overhead ~4 GB', 'unreserved 8 GB'], hl: [1], dim: [3] }, users: { sub: '≈ 50 at 8k tokens' } },
      table: [['Context per request', 'Tokens of KV (≈400k)', 'Concurrent requests'], ['2,000', '400k ÷ 2k', '≈ 200'], ['8,000', '400k ÷ 8k', '≈ 50'], ['32,000', '400k ÷ 32k', '≈ 12'], ['128,000', '400k ÷ 128k', '≈ 3']],
      m: ['16 GB', '52 GB', '+yes', '?'] },
    { tag: 'PROBLEM', n: '70B', h: 'A 70B model does not fit one GPU',
      p: ['Llama 3 70B in BF16 needs **140 GB** for weights alone. Options: **split it across GPUs** (tensor parallelism over 2 × H100 = 160 GB, leaving ~10 GB per GPU for cache after overheads, which is tight), use **4 GPUs** for comfortable concurrency, or **quantize** it (INT8 ≈ 70 GB, INT4 ≈ 35–40 GB, lesson 4).', 'Its KV cache is also bigger: 80 layers × 8 KV heads × 128 × 2 × 2 bytes = **320 KiB per token**.'],
      c: ['warn', 'Splitting across GPUs needs fast links between them (NVLink). Over plain PCIe, tensor parallelism can be slow.'],
      o: { model: { l: 'Llama 3 70B', sub: '70B params · BF16', s: 'bad' }, gpu: { l: '1 × H100', sub: '80 GB', s: 'bad' }, bar: { c: ['weights 140 GB', 'capacity 80 GB'], bad: [0], hl: [] }, out: { s: 'bad', t: '140 GB of weights > 80 GB of VRAM. Split across GPUs or quantize.' } },
      f: [['model', 'gpu', 'bad', 'does not fit']], d: ['- 140 GB weights on an 80 GB card'], m: ['!140 GB', '320 KiB/tok', '!no', '—'] },
    { tag: 'CONCEPT', n: 'Bandwidth', h: 'Memory bandwidth sets the speed',
      p: ['Generating one token requires reading **every weight** from memory once. For a single request, the GPU spends most of its time waiting on memory, not computing. So a speed ceiling is: **tokens/s ≈ memory bandwidth ÷ bytes of weights**.', '8B in BF16 on an H100: 3.35 TB/s ÷ 16 GB ≈ **210 tokens/s** at best for one stream. The same model in INT4 (4 GB) could approach ~800 tokens/s. Batching many users shares each weight read, which is why servers batch (lesson 3).'],
      c: ['key', 'Single-stream decode is **memory-bound**. Smaller weights (quantization) and faster memory both mean faster tokens.'],
      o: { model: { l: 'Llama 3 8B', sub: '8B params · FP16', s: '' }, gpu: { l: 'H100', sub: '80 GB · 3.35 TB/s', s: 'acc', p: 'reads 16 GB per token' }, bar: { c: ['weights 16 GB', 'KV ~52 GB', 'act. + overhead ~4 GB'], bad: [], hl: [0] }, out: { s: '', t: '3.35 TB/s ÷ 16 GB ≈ 210 tokens/s ceiling for one stream.' } },
      f: [['gpu', 'model', 'acc2', 'read all weights per token']], m: ['16 GB', '52 GB', 'yes', '≈ 210'] },
    { tag: 'CONCEPT', n: 'Choosing a GPU', h: 'Picking hardware: capacity and bandwidth',
      p: ['Two numbers matter most: **VRAM** (what fits) and **memory bandwidth** (how fast tokens come). Compute (FLOPs) matters for long prompts and big batches.', 'A 24 GB card runs 7–8B models comfortably and quantized ~30B models; 80 GB cards run 70B quantized or 8B with lots of concurrency; 141 GB (H200) fits a 70B model in FP8 with room for cache.'],
      c: ['tip', 'Cloud prices change constantly. Compare cost per million tokens *at your real utilisation*, not price per GPU-hour.'],
      o: { gpu: { p: null, sub: 'pick by VRAM + bandwidth' }, out: { t: 'Fit first (VRAM), then speed (bandwidth), then price per useful token.' } },
      table: [['GPU', 'VRAM', 'Bandwidth', 'Comfortable for'], ['NVIDIA L4', '24 GB', '~0.3 TB/s', '7–8B, low traffic'], ['RTX 4090', '24 GB', '~1.0 TB/s', '7–8B, local dev'], ['A100 80GB', '80 GB', '~2.0 TB/s', '8B high traffic, 70B INT4'], ['H100 80GB', '80 GB', '~3.35 TB/s', 'Same, faster'], ['H200', '141 GB', '~4.8 TB/s', '70B FP8 with cache room']],
      f: [['model', 'gpu', 'good'], ['users', 'gpu', 'acc2']] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'How memory plans go wrong',
      p: ['**Forgetting the KV cache**: the model loads fine, then crashes or stalls under real traffic. **Max context set too high** (128k when requests are 4k) so the engine reserves memory or refuses to start. **Bursts of long prompts** evict other requests. **Mixture-of-experts surprise**: a MoE model such as Mixtral 8×7B activates ~13B parameters per token but all **~47B** must sit in memory.'],
      c: ['warn', 'Load-test with realistic prompt and output lengths before launch, not with "hello".'],
      o: { bar: { c: ['weights 16 GB', 'KV full', 'requests waiting'], bad: [1, 2], hl: [] }, users: { sub: 'long prompts burst' }, out: { s: 'bad', t: 'KV cache full → requests queued or pre-empted, latency spikes.' } },
      f: [['users', 'gpu', 'bad', '20 × 32k prompts'], ['model', 'gpu', 'good']], d: ['- KV ignored, oversized context, MoE size'], m: ['16 GB', '!full', '!stalls', '—'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to self-host at all',
      p: ['A rented H100 at roughly $2–4 per hour costs **$1,500–3,000 a month** if it runs around the clock, whether you send 10 requests or 10 million. At low or spiky volume, an API priced per token is almost always cheaper and needs no on-call engineer.', 'Self-hosting earns its keep with **steady high volume**, **strict data-residency or privacy** needs, a **custom or fine-tuned open model**, or latency control the APIs cannot give.'],
      c: ['tip', 'Interview angle: do the VRAM sum out loud (weights + KV × concurrency + overhead), then compare monthly GPU cost against API cost at the expected volume.'],
      o: { gpu: { s: '', sub: '$1,500–3,000 / month, busy or idle' }, users: { sub: '200 requests / day' }, out: { s: 'good', t: 'Low volume → API. Steady high volume or strict privacy → self-host.' } },
      f: [['users', 'gpu', 'dim', 'mostly idle']],
      table: [['Situation', 'Better choice'], ['Prototype, low or spiky traffic', 'Provider API'], ['Strict privacy / data residency', 'Self-host (or private cloud deployment)'], ['Fine-tuned open model', 'Self-host'], ['Millions of steady requests', 'Compare cost per token; often self-host']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: GPU and VRAM math',
      table: [['Item', 'Formula / rule'], ['Weights', 'params × bytes (FP16 = 2, INT8 = 1, INT4 = 0.5)'], ['KV per token', '2 × layers × KV heads × head size × bytes'], ['KV total', 'per token × context × concurrent requests'], ['Overhead', 'Few GB + 10–20% headroom'], ['Speed ceiling', 'bandwidth ÷ weight bytes (one stream)'], ['8B on H100', '16 GB weights, ~52 GB KV, ≈ 50 users at 8k']],
      c: ['tip', 'If you remember one formula, make it the KV cache one. It decides capacity.'],
      o: { model: { l: 'Llama 3 8B', sub: '8B params · FP16', s: '' }, gpu: { l: 'H100', sub: '80 GB · 3.35 TB/s', s: '' }, users: { sub: '32 at once' }, bar: { c: ['weights 16 GB', 'KV: 32 users × 8k = 32 GB', 'activations ~2 GB', 'overhead ~2 GB', 'free 28 GB'], hl: [], bad: [], dim: [] }, out: { s: 'good', t: 'Memory = weights + KV cache + activations + overhead. All of it must fit.' } },
      f: [['model', 'gpu', 'good'], ['users', 'gpu', 'acc2'], ['gpu', 'bar', 'acc2']], m: ['16 GB', '32 GB', '+yes', '≈ 210'] },
  ],
  code: { title: 'PYTHON · VRAM ESTIMATOR', src: `GB = 1e9
BYTES = {"fp16": 2, "bf16": 2, "fp8": 1, "int8": 1, "int4": 0.5}

def kv_bytes_per_token(layers, kv_heads, head_dim, dtype="fp16"):
    return 2 * layers * kv_heads * head_dim * BYTES[dtype]      # K and V

def plan(params_b, layers, kv_heads, head_dim, ctx, users, vram_gb=80, dtype="bf16", util=0.9):
    weights = params_b * 1e9 * BYTES[dtype]
    kv = kv_bytes_per_token(layers, kv_heads, head_dim) * ctx * users
    budget = vram_gb * GB * util - 4 * GB                         # ~4 GB activations + overhead
    print(f"weights {weights/GB:.0f} GB, KV {kv/GB:.0f} GB, budget {budget/GB:.0f} GB",
          "→ fits" if weights + kv <= budget else "→ does NOT fit")

plan(8, 32, 8, 128, ctx=8_000, users=32)      # Llama 3 8B: weights 16 GB, KV 34 GB → fits
plan(70, 80, 8, 128, ctx=8_000, users=32)     # Llama 3 70B: 140 GB weights → does NOT fit
print(kv_bytes_per_token(32, 8, 128) / 1024, "KiB per token")   # 128.0` },
  quiz: [
    ['How much memory do the weights of a 13B model need in FP16?', ['13 GB', '26 GB', '52 GB'], 1, '13 × 10⁹ × 2 bytes = 26 GB.'],
    ['What usually limits how many users one GPU can serve?', ['The tokenizer', 'KV cache memory', 'CPU speed'], 1, 'KV cache grows with context × concurrency and fills the remaining VRAM.'],
    ['A model needs 16 GB of weights; the GPU has 1 TB/s bandwidth. Single-stream ceiling?', ['≈ 16 tokens/s', '≈ 60 tokens/s', '≈ 1,000 tokens/s'], 1, '1,000 GB/s ÷ 16 GB ≈ 62 tokens/s.'],
  ],
},

'kv-cache': {
  min: 12,
  learn: ['Explain why autoregressive generation would repeat work', 'Describe what the KV cache stores and why it is exact', 'Separate prefill from decode and what each controls', 'Compute KV size per token for real models', 'Name the techniques that shrink or reuse the cache'],
  met: ['Work per token', 'KV per token', 'Time to first token', 'Tokens / s'],
  nodes: {
    toks: { k: 'chips', x: 330, y: 110, w: 520, l: 'TOKENS SO FAR', c: ['The', ' cat', ' sat', ' on', ' the'] },
    attn: { x: 330, y: 280, l: 'Attention', i: 'layers', sub: 'new token looks back', w: 210 },
    kv: { k: 'db', x: 760, y: 110, l: 'KV cache', i: 'db', sub: 'K and V per token', w: 200, h: 80 },
    nxt: { k: 'text', x: 760, y: 280, w: 300, l: 'NEXT TOKEN', t: '" mat" (step 6)' },
    math: { k: 'text', x: 330, y: 440, w: 520, l: 'COST', t: 'Each new token must attend to every earlier token.' },
    per: { x: 800, y: 440, l: 'Per token', i: 'chip', sub: '128 KiB (Llama 3 8B)', w: 220 },
  },
  steps: [
    { tag: 'SETUP', n: 'One at a time', h: 'Generation is a loop, one token per step',
      p: ['A language model produces text **one token at a time**. To pick token 6, attention lets it look at tokens 1–5; to pick token 7, at tokens 1–6; and so on.', 'In every layer, attention needs a **key** and a **value** vector for each earlier token: keys to decide how relevant each one is, values to carry what it contributes.'],
      c: ['key', 'Each step needs the keys and values of **all previous tokens**, in every layer.'],
      show: ['toks', 'attn', 'nxt'], f: [['toks', 'attn', 'good', 'tokens 1–5'], ['attn', 'nxt', 'good']], m: ['?', '—', '—', '—'] },
    { tag: 'PROBLEM', n: 'Recompute', h: 'Without a cache, every step redoes the past',
      p: ['A naive loop feeds the whole sequence back through the model at every step, recomputing keys and values for tokens whose keys and values have not changed: past tokens never change.', 'For a 1,000-token answer that means processing 1 + 2 + … + 1,000 ≈ **500,000 token positions** instead of 1,000. The waste grows with the square of the length.'],
      c: ['warn', 'Recomputation makes long outputs quadratically slower. No production engine generates this way.'],
      add: ['math'], o: { math: { s: 'bad', t: 'Step n reprocesses n tokens: 1,000 steps ≈ 500,000 token passes.' }, attn: { s: 'bad', sub: 'recomputes K, V for all' } },
      f: [['toks', 'attn', 'bad', 'whole sequence again'], ['attn', 'nxt', 'good']], d: ['- Quadratic repeated work'], m: ['!n tokens', '—', '—', '!slow'] },
    { tag: 'SOLUTION', n: 'Cache K, V', h: 'Store keys and values once, reuse them',
      p: ['Since past tokens’ keys and values never change, compute them **once** and store them: the **KV cache**. Each new step computes the query, key and value for the *new* token only, appends its K and V to the cache, and attends over the cached entries.', 'The result is mathematically identical to recomputing. It is pure reuse, not an approximation.'],
      c: ['key', 'With a KV cache, each decode step does work for **one** new token (plus reading the cache).'],
      add: ['kv'], o: { attn: { s: 'good', sub: 'new token only' }, math: { s: 'good', t: '1,000 steps ≈ 1,000 token passes + cache reads.' } },
      f: [['toks', 'kv', 'acc2', 'store K, V once'], ['kv', 'attn', 'good', 'read cache'], ['attn', 'nxt', 'good'], ['nxt', 'kv', 'acc2', 'append']],
      m: ['+1 token', '?', '—', '+fast'] },
    { tag: 'CONCEPT', n: 'Prefill vs decode', h: 'Two phases: prefill and decode',
      p: ['**Prefill**: the whole prompt is processed in one parallel pass, filling the cache for every prompt token. It is compute-heavy and its duration is the **time to first token (TTFT)**. A 50k-token prompt takes noticeably longer to start answering than a 500-token one.', '**Decode**: tokens are generated one by one, each reading the weights and the cache. It is limited by memory bandwidth and sets **tokens per second**.'],
      c: ['tip', 'Long prompt, short answer → prefill dominates. Short prompt, long answer → decode dominates. Optimise the phase that matters for you.'],
      o: { toks: { c: ['prompt: 2,000 tokens (prefill, parallel)'], hl: [0] }, nxt: { t: 'then 1 token per step (decode)' }, math: { s: '', t: 'TTFT ≈ prefill time. Speed while answering ≈ decode tokens/s.' } },
      f: [['toks', 'kv', 'acc2', 'prefill: all at once'], ['kv', 'attn', 'good'], ['attn', 'nxt', 'good', 'decode']], m: ['1 token', '?', '0.3 s', '≈ 80'] },
    { tag: 'CONCEPT', n: 'Size', h: 'How big is the cache?',
      p: ['Per token, the cache holds one K and one V vector per layer per KV head: **2 × layers × KV heads × head dimension × bytes per value**.', 'Llama 3 8B: 2 × 32 × 8 × 128 × 2 bytes = **128 KiB per token**. Llama 3 70B: 2 × 80 × 8 × 128 × 2 = **320 KiB per token**. Multiply by tokens in context and by concurrent requests to get total cache memory.'],
      c: ['key', 'KV total = per-token size × context length × number of concurrent sequences.'],
      add: ['per'], o: { per: { p: '2 × 32 × 8 × 128 × 2 B' }, math: { t: '8k-token chat on 8B: 8,000 × 128 KiB ≈ 1 GB of cache.' } },
      f: [['kv', 'per', 'acc2'], ['kv', 'attn', 'good'], ['attn', 'nxt', 'good']], m: ['1 token', '128 KiB', '0.3 s', '≈ 80'] },
    { tag: 'CASE', n: 'Numbers', h: 'Case: KV cache for three real models',
      p: ['Older models gave every attention head its own K and V. Llama 2 7B (32 layers, **32** KV heads) needs 2 × 32 × 32 × 128 × 2 = **512 KiB per token**: 4× more than the similar-sized Llama 3 8B with **8** KV heads.', 'At scale: 32 users with 8k-token contexts on Llama 3 70B hold 256,000 tokens × 320 KiB ≈ **80 GiB** of cache: as much memory as the weights in INT8. On long-context workloads the cache, not the model, is the dominant memory cost.'],
      c: ['warn', 'Doubling the context or the concurrency doubles the cache. Plan capacity from your real traffic shape.'],
      o: { per: { p: null, sub: '512 vs 128 vs 320 KiB' }, math: { s: 'bad', t: '32 users × 8k tokens on 70B ≈ 80 GiB of KV cache.' } },
      table: [['Model', 'Layers', 'KV heads', 'KV per token', '8k tokens'], ['Llama 2 7B', '32', '32', '512 KiB', '4 GiB'], ['Llama 3 8B', '32', '8', '128 KiB', '1 GiB'], ['Llama 3 70B', '80', '8', '320 KiB', '2.5 GiB']],
      m: ['1 token', '!320 KiB', '0.3 s', '≈ 80'] },
    { tag: 'SOLUTION', n: 'GQA', h: 'Shrink it: share keys and values across heads',
      p: ['**Multi-query attention (MQA)** uses one K/V head shared by all query heads; **grouped-query attention (GQA)** shares each K/V head among a group (Llama 3: 32 query heads, 8 KV heads, so groups of 4). Quality stays close to full attention while the cache shrinks by the group factor.', 'DeepSeek’s **multi-head latent attention (MLA)** goes further, caching a compressed latent vector instead of full K and V.'],
      c: ['tip', 'When comparing open models for serving, check `num_key_value_heads` in the config. It directly sets your concurrency.'],
      o: { attn: { l: 'Grouped-query attention', sub: '32 query heads · 8 KV heads', w: 250 }, per: { s: 'good', sub: '512 → 128 KiB (4× smaller)' }, math: { s: 'good', t: 'Same model quality, 4× more users per GB of cache.' } },
      f: [['kv', 'attn', 'good', 'shared K, V'], ['attn', 'nxt', 'good'], ['kv', 'per', 'good']], m: ['1 token', '+128 KiB', '0.3 s', '≈ 80'] },
    { tag: 'SOLUTION', n: 'Quantize & evict', h: 'Shrink it more: lower precision and limits',
      p: ['**KV cache quantization** stores K and V in FP8 (or lower) instead of 16-bit, halving the cache with small quality loss on most tasks. **Sliding-window attention** keeps only the last N tokens in some layers. **Offloading** moves cold cache blocks to CPU memory and back.', 'Each trades a little quality or latency for capacity.'],
      c: ['warn', 'Quality effects of KV quantization show up most on long contexts. Re-run long-document evals after enabling it.'],
      o: { kv: { sub: 'FP8: half the bytes', s: 'good' }, per: { sub: '128 → 64 KiB (FP8)' }, math: { t: 'FP8 KV: about 2× the concurrent tokens on the same GPU.' } },
      f: [['toks', 'kv', 'acc2'], ['kv', 'attn', 'good'], ['attn', 'nxt', 'good']], m: ['1 token', '+64 KiB', '0.3 s', '≈ 85'] },
    { tag: 'CONCEPT', n: 'Prefix caching', h: 'Reuse it: share the cache across requests',
      p: ['If many requests start with the same system prompt or document, their KV entries for that prefix are identical. **Prefix caching** keeps them and lets new requests skip that part of prefill, cutting TTFT and compute.', 'This is exactly what provider **prompt caching** sells you as a discount (Module 27), and what self-hosted engines such as vLLM and SGLang do automatically.'],
      c: ['key', 'Cached prefixes skip prefill, so time to first token drops sharply for long shared prompts.'],
      o: { toks: { c: ['system prompt 6k (cached)', 'question 40 tokens'], hl: [0] }, kv: { sub: 'shared prefix blocks', s: 'good' }, math: { s: 'good', t: 'Prefill only the 40 new tokens: TTFT 1.2 s → 0.15 s.' } },
      f: [['kv', 'attn', 'good', 'reuse 6k prefix'], ['attn', 'nxt', 'good']], m: ['1 token', '64 KiB', '+0.15 s', '≈ 85'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'When the cache becomes the problem',
      p: ['**Out of cache**: when concurrent requests exhaust KV memory, engines pre-empt some (pause and later recompute, or swap them to CPU), causing latency spikes. **One huge request** (a 100k-token prompt) can push out dozens of normal ones. **Fragmentation**: reserving a maximum-length block per request wastes most of it (the next lesson’s fix).'],
      c: ['warn', 'Cap max context per request and per tenant. One user should not be able to evict everyone else.'],
      o: { kv: { s: 'bad', sub: 'full: pre-empting requests' }, math: { s: 'bad', t: 'One 100k-token prompt = 12.5 GiB of cache on 8B: 12 normal chats evicted.' }, toks: { c: ['prompt: 100,000 tokens'], hl: [], bad: [0] } },
      f: [['toks', 'kv', 'bad', '100k tokens'], ['kv', 'attn', 'bad']], d: ['- Pre-emption, noisy neighbours, fragmentation'], m: ['1 token', '64 KiB', '!8 s', '!stalls'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When you do not need to think about it',
      p: ['If you call a hosted API, the provider manages the cache. You still feel it in **pricing** (cached input discounts, surcharges for very long contexts) and in **TTFT** for long prompts, so the concept helps you design prompts. If you self-host for one user with short chats, the cache is a rounding error.', 'It matters when you self-host for many users, long contexts or both.'],
      c: ['tip', 'Interview angle: explain why decode is cheap per token (cache), derive the per-token size formula, then name GQA, KV quantization, paging and prefix caching.'],
      o: { kv: { s: '', sub: 'K and V per token' }, toks: { c: ['The', ' cat', ' sat', ' on', ' the'], bad: [], hl: [] }, math: { s: 'good', t: 'Using an API: shows up as cached-input pricing and TTFT, not as your problem.' } },
      f: [['toks', 'kv', 'acc2'], ['kv', 'attn', 'good'], ['attn', 'nxt', 'good']], m: ['1 token', '128 KiB', '0.3 s', '≈ 80'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the KV cache',
      table: [['Idea', 'What to remember'], ['What', 'Stored K and V for every past token, every layer'], ['Why', 'Avoids quadratic recomputation; exact, not approximate'], ['Size', '2 × layers × KV heads × head dim × bytes per token'], ['Prefill / decode', 'Prefill sets TTFT; decode sets tokens/s'], ['Shrink', 'GQA/MQA/MLA, FP8 cache, sliding windows'], ['Reuse', 'Prefix caching = provider prompt caching']],
      c: ['tip', 'Weights decide whether a model fits. The KV cache decides how many people it can serve.'],
      o: { attn: { l: 'Attention', sub: 'new token looks back', w: 210, s: 'good' }, kv: { s: 'good', sub: 'K and V per token' }, per: { p: null, s: '', sub: '128 KiB (Llama 3 8B)' }, nxt: { t: '" mat" (step 6)' }, math: { s: 'good', t: 'Each new token reuses cached keys and values for every earlier token.' } },
      f: [['toks', 'kv', 'acc2'], ['kv', 'attn', 'good'], ['attn', 'nxt', 'good'], ['nxt', 'kv', 'acc2', 'append']], m: ['1 token', '128 KiB', '0.3 s', '≈ 80'] },
  ],
  code: { title: 'PYTHON · KV CACHE SIZE FROM A MODEL CONFIG', src: `from transformers import AutoConfig

def kv_per_token(model_id, bytes_per_value=2):          # 2 = FP16/BF16, 1 = FP8
    c = AutoConfig.from_pretrained(model_id)
    head_dim = getattr(c, "head_dim", None) or c.hidden_size // c.num_attention_heads
    kv_heads = getattr(c, "num_key_value_heads", c.num_attention_heads)
    return 2 * c.num_hidden_layers * kv_heads * head_dim * bytes_per_value

b = kv_per_token("Qwen/Qwen2.5-7B-Instruct")
print(f"{b/1024:.0f} KiB per token")
for ctx, users in [(2_000, 100), (8_000, 32), (32_000, 8)]:
    print(f"{ctx:>6} tokens x {users:>3} users = {b*ctx*users/2**30:.1f} GiB of KV cache")` },
  quiz: [
    ['Is the KV cache an approximation?', ['Yes, it trades quality for speed', 'No, it reuses exactly the values that would be recomputed', 'Only at temperature 0'], 1, 'Past tokens’ keys and values never change, so caching them is exact.'],
    ['Which phase determines time to first token?', ['Decode', 'Prefill', 'Sampling'], 1, 'Prefill processes the prompt and fills the cache before the first token.'],
    ['A model has 40 layers, 8 KV heads, head size 128, FP16. KV per token?', ['80 KiB', '160 KiB', '320 KiB'], 1, '2 × 40 × 8 × 128 × 2 = 163,840 bytes = 160 KiB.'],
  ],
},

'batching-vllm': {
  min: 12,
  learn: ['Explain why one request leaves a GPU mostly idle', 'Contrast static and continuous batching', 'Describe how PagedAttention stops KV memory waste', 'Serve a model with vLLM and tune its main settings', 'Estimate cost per million tokens on your own GPU'],
  met: ['GPU busy', 'Throughput', 'KV waste', 'Latency / user'],
  nodes: {
    q: { k: 'chips', x: 260, y: 100, w: 420, l: 'REQUEST QUEUE', c: ['A: 50 tok', 'B: 900 tok', 'C: 30 tok', 'D: 400 tok'] },
    gpu: { x: 640, y: 100, l: 'GPU', i: 'chip', sub: 'one request at a time', w: 220, v: 5 },
    slots: { k: 'chips', x: 420, y: 270, w: 600, l: 'BATCH (sequences in this decode step)', c: ['A', '—', '—', '—'] },
    mem: { k: 'chips', x: 420, y: 420, w: 600, l: 'KV MEMORY', c: ['A reserved 8k', 'unused 7.9k'] },
    out: { k: 'text', x: 865, y: 300, w: 230, l: 'RESULT', t: '≈ 60 tokens/s total' },
  },
  steps: [
    { tag: 'SETUP', n: 'Idle GPU', h: 'One request barely uses the GPU',
      p: ['Decoding one token for one request reads all the weights from memory and then does very little arithmetic with them. The GPU’s compute units sit mostly idle, waiting on memory (lesson 1).', 'An H100 costs a few dollars an hour. Serving one request at a time wastes almost all of it.'],
      c: ['key', 'Decode for a single sequence is **memory-bound**. The fix is to share each weight read across many sequences.'],
      show: ['q', 'gpu', 'out'], f: [['q', 'gpu', 'good', 'one by one'], ['gpu', 'out', 'good']], m: ['!5%', '60 tok/s', '—', '16 ms/token'] },
    { tag: 'CONCEPT', n: 'Batching', h: 'Batch: many sequences per step',
      p: ['If 32 sequences take a decode step together, the weights are read **once** and used 32 times. Each step takes only slightly longer than for one sequence, so total throughput rises roughly in proportion to the batch, until compute or KV memory runs out.', 'Throughput per GPU can go from tens of tokens per second to thousands.'],
      c: ['tip', 'Batching raises **throughput** (tokens/s for everyone) far more than it hurts **latency** (time per token for each user), up to a point.'],
      add: ['slots'], o: { slots: { c: ['A', 'B', 'C', 'D'], hl: [0, 1, 2, 3] }, gpu: { v: 40, sub: 'shares each weight read' }, out: { t: '≈ 220 tokens/s total with 4 in the batch' } },
      f: [['q', 'slots', 'good', 'group'], ['slots', 'gpu', 'good'], ['gpu', 'out', 'good']], m: ['40%', '+220 tok/s', '—', '18 ms/token'] },
    { tag: 'PROBLEM', n: 'Static batching', h: 'Static batches wait for the slowest',
      p: ['**Static batching** collects a batch, runs it until *every* sequence finishes, then starts the next. C finishes after 30 tokens but its slot stays empty until B’s 900th token. New requests queue outside the whole time.', 'Requests have wildly different output lengths, so most slots are idle most of the time, and short requests suffer long waits.'],
      c: ['warn', 'With static batching, one long answer holds the whole batch hostage.'],
      o: { slots: { c: ['A done', 'B: token 412 of 900', 'C done', 'D done'], hl: [1], dim: [0, 2, 3] }, q: { c: ['E waiting', 'F waiting', 'G waiting'] }, gpu: { v: 15, s: 'bad', sub: '3 of 4 slots empty' }, out: { s: 'bad', t: 'E, F, G wait for B to finish' } },
      f: [['q', 'slots', 'bad', 'blocked'], ['slots', 'gpu', 'good'], ['gpu', 'out', 'bad']], d: ['- Empty slots, head-of-line blocking'], m: ['!15%', '!90 tok/s', '—', '!queue grows'] },
    { tag: 'SOLUTION', n: 'Continuous', h: 'Continuous batching: refill every step',
      p: ['**Continuous (iteration-level) batching** schedules at every decode step. When a sequence finishes, its slot is given to a waiting request on the very next step; new requests join without waiting for the batch to drain. (Introduced in the Orca paper, 2022; now standard in serving engines.)', 'Slots stay full, short requests finish fast, and throughput rises sharply.'],
      c: ['key', 'The batch is a moving set: sequences enter and leave on every step.'],
      o: { slots: { c: ['E (new)', 'B: token 412', 'F (new)', 'G (new)'], hl: [0, 2, 3], dim: [] }, q: { c: ['H', 'I'] }, gpu: { v: 70, s: 'good', sub: 'slots always full' }, out: { s: 'good', t: 'Short requests finish fast; throughput up several times' } },
      f: [['q', 'slots', 'good', 'join next step'], ['slots', 'gpu', 'good'], ['gpu', 'out', 'good']], m: ['+70%', '+700 tok/s', '—', '20 ms/token'] },
    { tag: 'PROBLEM', n: 'KV waste', h: 'The next bottleneck: wasted KV memory',
      p: ['Batch size is now limited by KV cache memory. Early servers reserved one **contiguous** block per request sized for the *maximum* possible length (say 8k tokens), because they could not know the final length in advance.', 'Most answers are far shorter, so most reserved memory sat empty, and gaps between blocks could not be used. The vLLM authors measured that existing systems effectively used only **20–40%** of KV memory.'],
      add: ['mem'], o: { mem: { c: ['A: 8k reserved, 350 used', 'B: 8k reserved, 1.3k used', 'gap', 'C: 8k reserved, 90 used'], bad: [0, 1, 2, 3] }, gpu: { v: 45, s: '', sub: 'batch capped by memory' } },
      c: ['warn', 'Wasted KV memory means fewer sequences per batch, which means lower throughput.'],
      f: [['q', 'slots', 'good'], ['slots', 'gpu', 'good'], ['slots', 'mem', 'bad', 'max-size blocks']], d: ['- 60–80% of KV memory wasted'], m: ['45%', '400 tok/s', '!60–80%', '20 ms/token'] },
    { tag: 'SOLUTION', n: 'PagedAttention', h: 'PagedAttention: KV memory in pages',
      p: ['vLLM’s **PagedAttention** (2023) borrows the idea of virtual memory pages from operating systems. The cache is split into small fixed-size **blocks** (16 tokens by default); each sequence has a block table pointing to blocks anywhere in memory, and gets a new block only when it fills the last one.', 'Waste falls to under one block per sequence (a few percent), so many more sequences fit. Blocks can also be **shared**: requests with the same prefix point to the same blocks.'],
      c: ['key', 'The vLLM paper reported **2–4× higher throughput** than earlier systems at similar latency, mostly from bigger batches.'],
      o: { mem: { c: ['A1', 'B1', 'B2', 'C1', 'A2', 'B3', 'E1', 'F1', 'G1', 'free', 'free'], bad: [], hl: [0, 4], dim: [9, 10] }, gpu: { v: 85, s: 'good', sub: 'much bigger batches' }, out: { s: 'good', t: 'Waste < 4%; 2–4× throughput vs earlier servers' } },
      f: [['q', 'slots', 'good'], ['slots', 'gpu', 'good'], ['slots', 'mem', 'good', '16-token blocks'], ['gpu', 'out', 'good']], m: ['+85%', '+1,500 tok/s', '+< 4%', '22 ms/token'] },
    { tag: 'CONCEPT', n: 'vLLM', h: 'vLLM in practice',
      p: ['vLLM is an open-source inference server built around continuous batching and PagedAttention. One command serves a Hugging Face model behind an **OpenAI-compatible HTTP API**, so existing client code works by changing the base URL.', 'It also handles prefix caching, tensor parallelism across GPUs, quantized models and streaming. Alternatives with similar ideas: **SGLang**, **NVIDIA TensorRT-LLM**, **llama.cpp server** for CPUs and small deployments.'],
      c: ['tip', 'Key settings: `--max-model-len` (cap context), `--gpu-memory-utilization` (share of VRAM to claim), `--max-num-seqs` (batch cap), `--tensor-parallel-size` (GPUs per model).'],
      o: { gpu: { l: 'vLLM on H100', i: 'server', sub: 'OpenAI-compatible API' }, out: { s: '', t: 'POST /v1/chat/completions on your own GPU' } },
      f: [['q', 'slots', 'good'], ['slots', 'gpu', 'good'], ['gpu', 'out', 'acc2', 'OpenAI-style API']] },
    { tag: 'CASE', n: 'Cost per token', h: 'Case: what your own tokens cost',
      p: ['Llama 3 8B in BF16 on one H100. From lesson 1, ~52 GB of KV ≈ 400k tokens. Average request: 2,000 prompt + 500 output tokens, so up to ~160 sequences fit at once.', 'Suppose load testing shows **~3,000 output tokens/s** aggregate at acceptable latency (a plausible order of magnitude; measure yours). That is **10.8 million** output tokens per hour. At **$2.50 per GPU-hour**, about **$0.23 per million output tokens**, *if the GPU is kept busy*. At 10% utilisation it is $2.30. Utilisation, not the GPU price, decides whether self-hosting is cheap.'],
      c: ['key', 'Cost per million tokens = GPU $/hour ÷ (tokens/s × 3,600 ÷ 10⁶). Plug in measured throughput, never the spec sheet.'],
      o: { gpu: { v: 90, sub: '≈ 3,000 output tok/s' }, out: { s: 'good', t: '$2.50/h ÷ 10.8M tok/h ≈ $0.23 per M tokens (at full load)' } },
      table: [['Utilisation', 'Output tokens / hour', 'Cost per 1M tokens'], ['100%', '10.8M', '≈ $0.23'], ['50%', '5.4M', '≈ $0.46'], ['10%', '1.08M', '≈ $2.31'], ['1%', '0.11M', '≈ $23']],
      f: [['q', 'slots', 'good'], ['slots', 'gpu', 'good'], ['gpu', 'out', 'good', '10.8M tok/h']], m: ['90%', '3,000 tok/s', '< 4%', '30 ms/token'] },
    { tag: 'TRADE-OFF', n: 'Latency vs throughput', h: 'Bigger batches, slower tokens per user',
      p: ['Each decode step gets slower as the batch grows, so every user sees more milliseconds between tokens (**inter-token latency**). Long prompts arriving mid-stream add prefill work that stalls everyone’s decoding; **chunked prefill** splits big prompts into pieces mixed with decode steps to keep output smooth.', 'Set targets (say, TTFT under 1 s and under 50 ms per token at p95) and tune `--max-num-seqs` to the highest throughput that still meets them.'],
      c: ['tip', 'Chat products care about latency; offline jobs care about throughput. Run them on separate deployments if their targets conflict.'],
      o: { slots: { c: ['128 sequences'], hl: [0] }, out: { s: '', t: 'Throughput max at 256 seqs, but p95 = 70 ms/token. Cap at 128.' } },
      table: [['Batch cap', 'Throughput', 'p95 time per token'], ['16', '≈ 900 tok/s', '20 ms'], ['64', '≈ 2,400 tok/s', '28 ms'], ['128', '≈ 3,000 tok/s', '40 ms'], ['256', '≈ 3,300 tok/s', '70 ms']],
      f: [['q', 'slots', 'good'], ['slots', 'gpu', 'good'], ['gpu', 'out', 'acc2']], m: ['90%', '3,000 tok/s', '< 4%', '40 ms/token'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'How serving goes wrong under load',
      p: ['**Pre-emption storms**: when KV blocks run out, the engine pauses sequences and later recomputes them, so latency spikes for everyone. **Context cap too high** for the GPU (the engine may refuse to start, or capacity collapses). **Wrong chat template** or missing stop tokens: answers ramble on. **Benchmarks with toy prompts** that hide real-world prompt lengths.'],
      c: ['warn', 'Watch these metrics: running vs waiting requests, KV cache usage %, pre-emptions, TTFT and inter-token latency percentiles.'],
      o: { mem: { c: ['KV 100% used', 'pre-empted: 14', 'waiting: 60'], bad: [0, 1, 2], hl: [], dim: [] }, gpu: { s: 'bad', sub: 'recomputing pre-empted work' }, out: { s: 'bad', t: 'p95 TTFT jumped from 0.6 s to 9 s at peak' } },
      f: [['q', 'slots', 'bad', 'backlog'], ['slots', 'mem', 'bad', 'full'], ['gpu', 'out', 'bad']], d: ['- Pre-emption, bad limits, template bugs'], m: ['90%', '!1,200 tok/s', 'full', '!9 s TTFT'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When a serving engine is overkill',
      p: ['For **one person on a laptop**, llama.cpp or Ollama (lesson 6) are simpler. For **low or spiky traffic**, a provider API or a serverless GPU platform avoids paying for idle GPUs. And if nobody on the team can run GPU infrastructure and be on call for it, the cheapest tokens are someone else’s.'],
      c: ['tip', 'Interview angle: explain why batching works (memory-bound decode), continuous vs static batching, PagedAttention, then the latency/throughput dial and cost per token at real utilisation.'],
      o: { gpu: { l: 'GPU', i: 'chip', s: '', sub: '3% busy, $1,800/month', v: 3 }, mem: { c: ['mostly free'], bad: [], dim: [0] }, slots: { c: ['A', '—', '—', '—'], hl: [] }, out: { s: '', t: 'Low traffic → API or serverless. One user → Ollama.' } },
      f: [['q', 'slots', 'dim'], ['slots', 'gpu', 'dim']], m: ['!3%', '60 tok/s', '—', '16 ms/token'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: batching and vLLM',
      table: [['Idea', 'What to remember'], ['Why batch', 'Decode is memory-bound; share each weight read'], ['Static batching', 'Waits for the longest sequence; empty slots'], ['Continuous batching', 'Sequences join and leave every step'], ['PagedAttention', 'KV in 16-token blocks; waste < 4%; sharing'], ['vLLM', 'OpenAI-compatible server; tune max-model-len, max-num-seqs'], ['Cost', 'GPU $/h ÷ measured tokens/h; utilisation is everything']],
      c: ['tip', 'A self-hosted model is only cheap when the GPU is full. Batching is how you fill it.'],
      o: { gpu: { l: 'vLLM on H100', i: 'server', s: 'good', sub: 'continuous batching', v: 85 }, slots: { c: ['E', 'B', 'F', 'G'], hl: [0, 1, 2, 3] }, mem: { c: ['A1', 'B1', 'B2', 'C1', 'A2', 'B3', 'E1', 'F1', 'G1', 'free'], bad: [], hl: [], dim: [9] }, out: { s: 'good', t: 'Full GPU, small waste, predictable latency' } },
      f: [['q', 'slots', 'good'], ['slots', 'gpu', 'good'], ['slots', 'mem', 'good'], ['gpu', 'out', 'good']], m: ['85%', '3,000 tok/s', '< 4%', '40 ms/token'] },
  ],
  code: { title: 'SHELL + PYTHON · SERVE WITH vLLM (reflects vLLM 0.x, 2025–26)', src: `# pip install vllm      (Linux + NVIDIA GPU)
vllm serve meta-llama/Llama-3.1-8B-Instruct \\
    --max-model-len 8192 \\
    --gpu-memory-utilization 0.90 \\
    --max-num-seqs 128 \\
    --enable-prefix-caching

# any OpenAI-compatible client can now call it
from openai import OpenAI
client = OpenAI(base_url="http://localhost:8000/v1", api_key="unused")
r = client.chat.completions.create(
    model="meta-llama/Llama-3.1-8B-Instruct",
    messages=[{"role": "user", "content": "One-line summary of PagedAttention?"}],
    max_tokens=60,
)
print(r.choices[0].message.content, r.usage)

# offline batch inference in Python
from vllm import LLM, SamplingParams
llm = LLM(model="meta-llama/Llama-3.1-8B-Instruct", max_model_len=8192)
outs = llm.generate(["Tag this ticket: ...", "Tag this ticket: ..."], SamplingParams(max_tokens=20))` },
  quiz: [
    ['Why does batching raise throughput so much?', ['It lowers precision', 'Each weight read from memory is reused by many sequences', 'It skips the KV cache'], 1, 'Decode is memory-bound; batching amortises the weight reads.'],
    ['What does continuous batching change?', ['Requests join and leave the batch at every decode step', 'Batches run until all finish', 'It uses CPU memory'], 0, 'Freed slots are refilled immediately.'],
    ['PagedAttention mainly fixes…', ['Slow tokenization', 'Wasted, fragmented KV cache memory', 'Prompt injection'], 1, 'Small blocks allocated on demand cut KV waste to a few percent.'],
  ],
},

'quantization': {
  min: 11,
  learn: ['Explain how a weight is stored in fewer bits with a scale', 'See why naive rounding fails and group-wise scales help', 'Compare GPTQ, AWQ, GGUF and FP8', 'Estimate memory, speed and quality for a 70B model', 'Decide when quantization is worth the risk'],
  met: ['Bits / weight', 'Model size', 'Speed', 'Quality'],
  nodes: {
    w: { k: 'chips', x: 300, y: 110, w: 470, l: 'ORIGINAL WEIGHTS (16-bit)', c: ['0.0213', '-0.1187', '0.0034', '0.4521', '-0.0098'] },
    q: { k: 'chips', x: 300, y: 255, w: 470, l: 'STORED AS 4-BIT INTEGERS', c: ['?', '?', '?', '?', '?'] },
    size: { x: 770, y: 110, l: 'Model size', i: 'chip', sub: '70B: 140 GB', w: 210 },
    qual: { x: 770, y: 255, l: 'Quality', i: 'check', sub: 'eval score', w: 210, v: 100 },
    fmt: { k: 'chips', x: 500, y: 420, w: 720, l: 'FORMATS YOU WILL MEET', c: ['FP16 / BF16', 'FP8', 'INT8', 'GPTQ', 'AWQ', 'GGUF Q4_K_M', 'bitsandbytes NF4'] },
  },
  steps: [
    { tag: 'SETUP', n: 'Too big', h: 'The model you want does not fit',
      p: ['A 70B model in 16-bit needs **140 GB** for weights. You have one 80 GB GPU, or a 64 GB laptop. And even when it fits, single-stream speed is limited by how many bytes must be read per token.', '**Quantization** stores the weights with fewer bits: 8, 4, sometimes fewer. A 4-bit model is about a quarter of the size.'],
      c: ['key', 'Quantization trades a little quality for a lot of memory and speed. The craft is keeping the "little" little.'],
      show: ['w', 'size', 'qual'], o: { size: { s: 'bad' } }, f: [['w', 'size', 'bad', '16 bits each']], m: ['16', '!140 GB', '1×', '100%'] },
    { tag: 'CONCEPT', n: 'The idea', h: 'Fewer bits plus a scale',
      p: ['Pick a **scale** so the largest weight maps to the largest integer. For signed 4-bit integers (−8 … 7), scale = max |w| ÷ 7 = 0.4521 ÷ 7 ≈ **0.0646**. Each weight is stored as round(w ÷ scale): 0.4521 → **7**, −0.1187 → **−2**, the small ones → **0**.', 'To use a weight, multiply back: 7 × 0.0646 = 0.452, −2 × 0.0646 = −0.129. Close, but not exact, and the three small weights became exactly zero.'],
      c: ['tip', 'Weights are stored small and **dequantized** on the fly inside the GPU kernel. Memory traffic shrinks; the maths still happens in 16-bit.'],
      add: ['q'], o: { q: { c: ['0', '-2', '0', '7', '0'], hl: [1, 3], bad: [0, 2, 4] } },
      f: [['w', 'q', 'acc2', '÷ 0.0646, round'], ['q', 'size', 'good', '4 bits each']], m: ['4', '35 GB', '?', '?'] },
    { tag: 'PROBLEM', n: 'Naive rounding', h: 'One scale per tensor destroys small weights',
      p: ['Using one scale for a whole matrix lets a few **outliers** (large weights) stretch the scale, so most ordinary weights round to 0 or ±1 and their information is lost. LLMs are known to have such outlier features.', 'Round-to-nearest with a single scale at 4 bits can noticeably damage a model: rambling, wrong facts, broken maths.'],
      c: ['warn', 'Quantization error is not spread evenly. A handful of important weights or channels carry a lot of the model’s behaviour.'],
      o: { q: { bad: [0, 2, 4] }, qual: { v: 72, s: 'bad', sub: 'per-tensor INT4' } },
      f: [['w', 'q', 'bad', 'outlier stretches scale'], ['q', 'qual', 'bad']], d: ['- Small weights collapse to zero'], m: ['4', '35 GB', '~3×', '!72%'] },
    { tag: 'SOLUTION', n: 'Groups', h: 'Give each small group its own scale',
      p: ['Split each row into **groups** of, say, 128 weights, and store one scale per group. An outlier now only affects its own group, and the other groups keep fine resolution.', 'The scales cost a little extra memory: a 16-bit scale per 128 weights adds 0.125 bits per weight, so "4-bit" models are really about **4.1–4.5 bits** per weight on average.'],
      c: ['key', 'Group-wise (or per-channel) scaling is the baseline for every serious low-bit format.'],
      o: { q: { c: ['g1: 0 -2 0 7 0 …', 'g2: 3 -1 5 …', 'g3: …'], hl: [0, 1, 2], bad: [] }, qual: { v: 93, s: '', sub: 'group-wise INT4' } },
      f: [['w', 'q', 'good', 'scale per 128'], ['q', 'qual', 'good']], m: ['4.1', '36 GB', '~3×', '93%'] },
    { tag: 'SOLUTION', n: 'GPTQ & AWQ', h: 'Smarter 4-bit: GPTQ and AWQ',
      p: ['**GPTQ** (2022) quantizes layer by layer using a small **calibration set** of real text: after rounding each column, it adjusts the remaining weights to compensate for the error, using second-order information about which errors matter.', '**AWQ** (2023) observes that about 1% of weight channels matter most, identified from **activation** sizes, and scales those up before quantizing so they keep more precision. Both produce 4-bit weight-only models that GPU servers such as vLLM load directly.'],
      c: ['tip', 'Both need a calibration set. Use text that looks like your traffic (code for a code model, your language for a multilingual app).'],
      add: ['fmt'], o: { fmt: { hl: [3, 4] }, qual: { v: 97, s: 'good', sub: 'GPTQ / AWQ INT4' } },
      f: [['w', 'q', 'good', 'error-aware'], ['q', 'qual', 'good']], m: ['4.1', '36 GB', '~3×', '+97%'] },
    { tag: 'CONCEPT', n: 'GGUF', h: 'GGUF: the format for llama.cpp and Ollama',
      p: ['**GGUF** is the single-file format used by llama.cpp and Ollama for running models on CPUs, Apple Silicon and consumer GPUs. Its "k-quant" types mix bit widths per block and per layer: **Q4_K_M** (≈ 4.8 bits per weight on average) is the popular default; **Q5_K_M** and **Q8_0** trade size for quality; Q2/Q3 are for desperate memory budgets.', 'The file also carries the tokenizer and chat template, which makes local models a single download.'],
      c: ['tip', 'For local use, start at Q4_K_M; move to Q5_K_M or Q8_0 if you have the memory and see quality issues.'],
      o: { fmt: { hl: [5] }, size: { sub: '70B Q4_K_M ≈ 42 GB file' } },
      f: [['q', 'size', 'good', 'one file'], ['q', 'qual', 'good']], m: ['4.8', '42 GB', '~3×', '97%'] },
    { tag: 'CONCEPT', n: 'FP8 & activations', h: 'Weight-only vs weights-and-activations',
      p: ['Everything so far is **weight-only**: memory shrinks and memory-bound decoding speeds up, but the arithmetic still runs in 16-bit. **W8A8** schemes also quantize activations, and **FP8** on H100-class GPUs runs the matrix multiplies themselves in 8-bit, speeding up compute-bound work such as prefill and big batches.', 'FP8 is usually close to lossless and is a common choice for serving large models on recent GPUs. The KV cache can be quantized too (lesson 2).'],
      c: ['key', 'Weight-only INT4 helps memory-bound decode. FP8 helps compute-bound prefill and large batches.'],
      o: { fmt: { hl: [1, 2] }, q: { c: ['W: 8-bit', 'A: 8-bit', 'math in FP8'], hl: [0, 1, 2] }, qual: { v: 99, sub: 'FP8' }, size: { sub: '70B FP8: 70 GB' } },
      f: [['w', 'q', 'good', 'FP8'], ['q', 'qual', 'good']], m: ['8', '70 GB', '~1.6×', '99%'] },
    { tag: 'CASE', n: '70B, four ways', h: 'Case: one 70B model at four precisions',
      p: ['Same model, four versions. Memory follows the bits directly. Speed for a single stream follows memory traffic: 4-bit reads about a quarter of the bytes of 16-bit, so it decodes roughly 2–3× faster in practice (kernel overheads eat some of the gain).', 'Quality is the part you must measure. As a broad pattern from published results: **8-bit** (INT8 or FP8) is near-lossless; good **4-bit** (AWQ, GPTQ, Q4_K_M) usually loses about **1–3 points** on general benchmarks, more on maths, code and long reasoning; **3-bit and below** degrades sharply.'],
      c: ['warn', 'Averages hide task-specific drops. A model that loses 1 point on a general benchmark can lose 10 on your extraction task.'],
      o: { size: { sub: '140 → 70 → 40 → 30 GB' }, qual: { v: 95, sub: 'measure on your eval' }, q: { c: ['16-bit', '8-bit', '4-bit', '3-bit'], hl: [1, 2], bad: [3] } },
      table: [['Precision', 'Weights', 'Fits on', 'Speed (1 stream)', 'Typical quality'], ['BF16', '140 GB', '2 × 80 GB', '1×', 'Reference'], ['FP8 / INT8', '70 GB', '1 × 80 GB (tight)', '~1.6–1.8×', 'Near-lossless'], ['INT4 (AWQ/GPTQ)', '~38–40 GB', '1 × 48–80 GB', '~2–3×', '−1 to −3 points'], ['3-bit', '~30 GB', '1 × 40 GB', '~3×', 'Clear degradation']],
      m: ['4.1', '40 GB', '+2.5×', '−2 pts'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'Where quantization quietly hurts',
      p: ['**Task-specific drops**: multilingual text, maths, code and long contexts suffer before general chat does. **Calibration mismatch**: an English calibration set for a Hindi workload. **Small models suffer more**: a 1B model has less redundancy than a 70B one. **Slow kernels**: a format your GPU or engine lacks optimised kernels for can be *slower* than 16-bit.'],
      c: ['warn', 'Always run your own eval set on the quantized model before switching traffic. Never rely on the model card alone.'],
      o: { qual: { v: 81, s: 'bad', sub: 'Hindi extraction eval' }, q: { c: ['English calibration', 'Hindi traffic'], bad: [0, 1], hl: [] }, fmt: { hl: [], bad: [6] } },
      f: [['w', 'q', 'bad', 'wrong calibration'], ['q', 'qual', 'bad']], d: ['- Hidden task drops, mismatch, slow kernels'], m: ['4.1', '40 GB', '2.5×', '!−14 pts'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When to keep full precision',
      p: ['Don’t quantize when **memory is not your constraint** (a small model already fits with room for cache), when you serve **large batches** where weight-only INT4 kernels can lose to plain BF16 or FP8, or when your eval shows a drop you cannot accept on a high-stakes task.', 'And if you call an API, the provider has already made this choice for you.'],
      c: ['tip', 'Interview angle: explain scale + rounding, why outliers force group-wise scales, GPTQ vs AWQ vs GGUF vs FP8, and finish with "and I would measure it on our eval".'],
      o: { qual: { v: 100, s: 'good', sub: 'BF16 / FP8' }, size: { s: '', sub: '8B: fits easily in BF16' }, q: { c: ['keep BF16 or FP8'], hl: [0], bad: [] }, fmt: { hl: [0, 1], bad: [] } },
      f: [['w', 'size', 'good', 'fits already']],
      table: [['Situation', 'Choice'], ['Model does not fit / local laptop', 'INT4 (AWQ, GPTQ, GGUF Q4_K_M)'], ['Large model on H100-class GPUs', 'FP8'], ['Small model, plenty of VRAM', 'BF16'], ['High-stakes task, eval drops', 'Higher precision or bigger GPU']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: quantization',
      table: [['Method', 'Bits', 'Used for', 'Note'], ['FP8 / INT8', '8', 'GPU serving of big models', 'Near-lossless'], ['GPTQ', '4 (3–8)', 'GPU serving', 'Calibration + error compensation'], ['AWQ', '4', 'GPU serving', 'Protects salient channels'], ['GGUF k-quants', '2–8 (Q4_K_M ≈ 4.8)', 'llama.cpp, Ollama, laptops', 'Single file with tokenizer'], ['bitsandbytes NF4', '4', 'QLoRA fine-tuning', 'Easy, slower for serving']],
      c: ['tip', 'Bits set memory and speed; method and calibration set quality; only your eval tells you if it is good enough.'],
      o: { q: { c: ['0', '-2', '0', '7', '0'], hl: [1, 3], bad: [] }, size: { s: 'good', sub: '70B: 140 → 40 GB' }, qual: { v: 97, s: 'good', sub: 'AWQ INT4' }, fmt: { hl: [], bad: [] } },
      f: [['w', 'q', 'acc2'], ['q', 'size', 'good'], ['q', 'qual', 'good']], m: ['4.1', '40 GB', '2.5×', '97%'] },
  ],
  code: { title: 'PYTHON · GROUP-WISE INT4 BY HAND, THEN 4-BIT LOADING', src: `import numpy as np

def quantize_int4(w, group=128):
    w = w.reshape(-1, group)
    scale = np.abs(w).max(axis=1, keepdims=True) / 7          # one scale per group
    q = np.clip(np.round(w / scale), -8, 7).astype(np.int8)   # stored in 4 bits
    return q, scale

w = np.random.randn(4096 * 128).astype(np.float32) * 0.02
q, s = quantize_int4(w)
err = np.abs(q * s - w.reshape(-1, 128)).mean()
print(f"mean abs error {err:.5f} vs mean |w| {np.abs(w).mean():.5f}")

# In practice: load a pre-quantized model, e.g. 4-bit NF4 with bitsandbytes (good for QLoRA)
import torch
from transformers import AutoModelForCausalLM, BitsAndBytesConfig
cfg = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4",
                         bnb_4bit_compute_dtype=torch.bfloat16)
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen2.5-7B-Instruct", quantization_config=cfg)
# For serving: vLLM loads AWQ/GPTQ/FP8 checkpoints directly; Ollama/llama.cpp use GGUF files.` },
  quiz: [
    ['Roughly how big are the weights of a 70B model at 4 bits?', ['~18 GB', '~35–40 GB', '~70 GB'], 1, '70B × 0.5 bytes = 35 GB, plus scales and some higher-precision layers.'],
    ['Why use one scale per small group instead of per tensor?', ['Groups are faster to load', 'Outliers then only distort their own group', 'It removes the need for calibration'], 1, 'Per-group scales keep resolution for ordinary weights.'],
    ['What does AWQ protect?', ['The tokenizer', 'A small set of salient weight channels found from activations', 'The KV cache'], 1, 'It scales important channels so they lose less precision.'],
  ],
},

'speculative-decoding': {
  min: 11,
  learn: ['Explain why big-model decoding has spare compute', 'Describe draft-then-verify and why outputs are unchanged', 'Compute expected speed-up from acceptance rate', 'Choose a drafting method: small model, n-gram, heads', 'Know when speculation stops paying off'],
  met: ['Accepted / pass', 'Tokens / s', 'Output changed?', 'Extra memory'],
  nodes: {
    draft: { x: 150, y: 110, l: 'Draft model', i: 'bolt', sub: '1B · very fast', w: 190 },
    target: { x: 520, y: 110, l: 'Target model', i: 'llm', sub: '70B · slow, accurate', w: 220 },
    speed: { x: 850, y: 110, l: 'Speed', i: 'chart', sub: 'tokens / s', w: 170, p: '30 tok/s' },
    guess: { k: 'chips', x: 330, y: 275, w: 460, l: 'DRAFT GUESSES (k = 4)', c: [' The', ' weather', ' is', ' sunny'] },
    check: { k: 'chips', x: 330, y: 420, w: 460, l: 'TARGET CHECKS (one pass)', c: ['?', '?', '?', '?'] },
    out: { k: 'text', x: 800, y: 345, w: 300, l: 'RESULT', t: 'One token per big-model pass.' },
  },
  steps: [
    { tag: 'SETUP', n: 'Spare compute', h: 'The big model is waiting on memory',
      p: ['When a large model generates for a single user, each step reads all its weights from memory to produce **one** token. The arithmetic units are mostly idle (lesson 1).', 'Here is the opportunity: checking **five** tokens in one forward pass costs almost the same time as producing one, because the weights are read once either way.'],
      c: ['key', 'Verifying several tokens in parallel is nearly free for a memory-bound model. Speculative decoding exploits this.'],
      show: ['target', 'speed', 'out'], f: [['target', 'out', 'good', '1 token / pass']], m: ['1', '30', 'no', '0'] },
    { tag: 'CONCEPT', n: 'Guess, verify', h: 'A small model guesses, the big one checks',
      p: ['A small, fast **draft** model proposes the next k tokens, say 4: " The weather is sunny". The big **target** model then runs **one** forward pass over all 4 positions and computes what *it* would have produced at each.', 'Accept the longest prefix where the draft agrees with the target. At the first disagreement, keep the target’s own token instead. So every pass yields at least one token, and up to k + 1.'],
      c: ['tip', 'The draft does the slow sequential guessing cheaply; the target only does parallel checking.'],
      add: ['draft', 'guess', 'check'], o: { check: { c: ['✓', '✓', '✓', '✗ → " warm"'], hl: [0, 1, 2], bad: [3] }, out: { t: '" The weather is warm": 4 tokens from one target pass.' } },
      f: [['draft', 'guess', 'acc2', 'propose 4'], ['guess', 'target', 'good', 'verify in parallel'], ['target', 'check', 'good'], ['check', 'out', 'good']], m: ['+4', '+70', 'no', '1B'] },
    { tag: 'CONCEPT', n: 'Same output', h: 'Why the output does not change',
      p: ['With greedy decoding, accepted tokens are exactly what the target would have chosen, so the text is **identical**. With sampling, a rejection-sampling rule (Leviathan et al. and Chen et al., 2023) accepts a draft token with probability min(1, p_target ÷ p_draft) and otherwise resamples from a corrected distribution. This provably gives the **same distribution** as sampling from the target alone.', 'This is what makes it attractive: a pure speed-up, with no quality trade-off.'],
      c: ['key', 'Speculative decoding changes **speed**, not **what** the model says.'],
      o: { out: { s: 'good', t: 'Output distribution = target model’s. Only faster.' } },
      f: [['guess', 'target', 'good'], ['target', 'check', 'good', 'accept / resample'], ['check', 'out', 'good']], m: ['3.4', '70', '+no', '1B'] },
    { tag: 'CASE', n: 'Numbers', h: 'Case: how much faster, with numbers',
      p: ['If each draft token is accepted with probability α and the draft proposes k tokens, the expected tokens per target pass is **(1 − α^(k+1)) ÷ (1 − α)**. With α = 0.8 and k = 4: (1 − 0.33) ÷ 0.2 ≈ **3.4 tokens per pass**.', 'Costs: one target pass (slightly more than for one token) plus 4 draft passes of a 1B model, each ~1/30 of a 70B pass. Roughly 1.2 pass-equivalents for 3.4 tokens: about **2.8× faster** in this idealised sum. Reported real-world speed-ups are commonly around **2–3×**.'],
      c: ['tip', 'Acceptance rate is everything. Measure it on your own prompts.'],
      o: { speed: { p: '≈ 80 tok/s (2.8×)', s: 'good' }, out: { s: 'good', t: 'α = 0.8, k = 4 → 3.4 tokens per pass ≈ 2.8× faster.' } },
      table: [['Acceptance α', 'Tokens / pass (k = 4)', 'Approx. speed-up'], ['0.5', '1.9', '≈ 1.6×'], ['0.6', '2.3', '≈ 1.9×'], ['0.8', '3.4', '≈ 2.8×'], ['0.9', '4.1', '≈ 3.4×']],
      f: [['draft', 'guess', 'acc2'], ['guess', 'target', 'good'], ['target', 'check', 'good'], ['check', 'out', 'good']], m: ['3.4', '+85', 'no', '1B'] },
    { tag: 'PROBLEM', n: 'Misses', h: 'When the guesses keep missing',
      p: ['If the draft model is a poor predictor of the target, most guesses are rejected: you pay for the draft and the verification and gain little, sometimes losing speed. Acceptance drops for **creative writing**, **high temperature** sampling, unusual domains, and drafts trained on different data.', 'The draft must also share the target’s **tokenizer**, or the guesses cannot be compared token by token.'],
      c: ['warn', 'At α ≈ 0.3, speculation can be slower than plain decoding.'],
      o: { check: { c: ['✓', '✗ → " is"', '—', '—'], hl: [0], bad: [1] }, speed: { p: '≈ 28 tok/s', s: 'bad' }, out: { s: 'bad', t: 'Poem at temperature 1.0: α ≈ 0.3, slower than no speculation.' } },
      f: [['draft', 'guess', 'bad', 'poor guesses'], ['guess', 'target', 'good'], ['target', 'check', 'bad']], d: ['- Low acceptance wastes work'], m: ['!1.4', '!28', 'no', '1B'] },
    { tag: 'SOLUTION', n: 'Draft choices', h: 'Ways to draft',
      p: ['**A small model from the same family** (e.g. a 1B draft for a 70B target): simple, shared tokenizer. **Prompt lookup / n-gram drafting**: copy the continuation from text already in the prompt; no extra model, and excellent for editing code or RAG answers that quote their sources. **Extra heads**: Medusa adds prediction heads to the target itself; **EAGLE** trains a light draft layer on the target’s own hidden states; some models ship **multi-token prediction** heads.'],
      c: ['tip', 'For "rewrite this document" or "fix this code" tasks, n-gram drafting is often the best free speed-up.'],
      o: { draft: { l: 'Prompt lookup', i: 'search', sub: 'copies from the prompt' }, guess: { l: 'DRAFT (copied from the input file)', c: [' def', ' load', '(path', '):'] }, check: { c: ['✓', '✓', '✓', '✓'], hl: [0, 1, 2, 3], bad: [] }, speed: { p: '≈ 100 tok/s', s: 'good' }, out: { s: 'good', t: 'Editing code: most tokens already exist in the prompt.' } },
      f: [['draft', 'guess', 'acc2', 'n-gram match'], ['guess', 'target', 'good'], ['target', 'check', 'good'], ['check', 'out', 'good']], m: ['+4.6', '+100', 'no', '+0'] },
    { tag: 'CONCEPT', n: 'In practice', h: 'Turning it on',
      p: ['Serving engines such as vLLM, SGLang and TensorRT-LLM support speculative decoding with a config setting: the draft method and the number of speculative tokens. Hosted providers use it behind the scenes, and some sell "fast" modes or "predicted outputs" features built on the same idea.', 'Tune k: larger k helps when acceptance is high; smaller k wastes less when it is low. Values of 3–5 are typical starting points.'],
      c: ['tip', 'Benchmark at your real concurrency and temperature. Gains measured at batch size 1 and temperature 0 can vanish in production.'],
      o: { draft: { l: 'Draft model', i: 'bolt', sub: '1B · very fast' }, guess: { l: 'DRAFT GUESSES (k = 4)', c: [' The', ' weather', ' is', ' sunny'] }, check: { c: ['✓', '✓', '✓', '✗ → " warm"'], hl: [0, 1, 2], bad: [3] }, out: { s: '', t: 'vLLM: speculative_config = {method, num_speculative_tokens}' } },
      f: [['draft', 'guess', 'acc2'], ['guess', 'target', 'good'], ['target', 'check', 'good'], ['check', 'out', 'acc2']], m: ['3.4', '85', 'no', '1B'] },
    { tag: 'TRADE-OFF', n: 'Batch size', h: 'Big batches eat the spare compute',
      p: ['Speculation works because single-stream decode leaves compute idle. A server batching 128 users is already using that compute (lesson 3). Verifying extra speculative tokens for every sequence then competes for the same arithmetic, so the gain **shrinks and can turn negative** at high load.', 'It is a latency tool for low-to-moderate concurrency, not a throughput tool for saturated servers.'],
      c: ['warn', 'Some engines switch speculation off automatically above a batch-size threshold. Check yours.'],
      o: { target: { sub: '70B · batch of 128', p: 'compute-bound' }, speed: { p: '−5% at batch 128', s: 'bad' }, out: { s: 'bad', t: 'Busy server: no idle compute left to verify guesses.' } },
      f: [['guess', 'target', 'bad', 'competes for compute'], ['target', 'check', 'good']], m: ['3.4', '!−5%', 'no', '1B'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'What to watch for',
      p: ['**Extra memory**: the draft model’s weights and its own KV cache reduce room for users. **Tokenizer mismatch** between draft and target makes it unusable. **Uneven gains**: acceptance differs by task, so average latency can hide slow tails. **Measuring the wrong thing**: report time per output token and end-to-end latency, not just acceptance rate.'],
      c: ['warn', 'A 7B draft for a 13B target is a bad deal: the draft is not cheap enough relative to the target.'],
      o: { target: { sub: '70B · slow, accurate', p: null }, draft: { s: 'bad', sub: '7B draft: too slow' }, speed: { p: '≈ 35 tok/s', s: '' }, out: { s: 'bad', t: 'Draft costs ~50% of a target pass: gain mostly gone.' } },
      f: [['draft', 'guess', 'bad', 'expensive draft'], ['guess', 'target', 'good'], ['target', 'check', 'good']], d: ['- Memory, tokenizer, tails, costly drafts'], m: ['3.4', '!35', 'no', '!7B'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When speculation is not worth it',
      p: ['Skip it for **throughput-bound batch jobs** on a saturated GPU, for **small models** that are already fast, for workloads with **low acceptance** (creative, high temperature), and when you call an API: the provider decides.', 'It shines for interactive, latency-sensitive use of large models at modest concurrency, and for editing tasks where the output repeats the input.'],
      c: ['tip', 'Interview angle: memory-bound decode → cheap parallel verification → accept-prefix rule → same distribution → speed-up formula → why gains fade at high batch.'],
      o: { draft: { s: '', sub: '1B · very fast' }, speed: { p: '30 tok/s', s: '' }, out: { s: '', t: 'Batch job on a full GPU, or a small model: leave it off.' } },
      f: [['target', 'out', 'good', 'plain decoding']],
      table: [['Workload', 'Speculate?'], ['Chat with a 70B model, few users', '✓'], ['Code edits, RAG quoting sources', '✓ (n-gram)'], ['Nightly batch on a saturated GPU', '✗'], ['Creative text at high temperature', 'Usually ✗'], ['Small 1–3B model', '✗']], m: ['1', '30', 'no', '0'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: speculative decoding',
      table: [['Idea', 'What to remember'], ['Why it works', 'Verifying k tokens costs ~one memory-bound pass'], ['How', 'Draft proposes k; target accepts the matching prefix + 1'], ['Quality', 'Unchanged: same distribution as the target'], ['Speed-up', '(1 − α^(k+1)) ÷ (1 − α) tokens per pass; ~2–3× typical'], ['Drafts', 'Small model, n-gram lookup, Medusa/EAGLE heads'], ['Limits', 'Low acceptance, big batches, extra memory']],
      c: ['tip', 'A rare free lunch, as long as the GPU has idle compute and the guesses are good.'],
      o: { draft: { l: 'Draft model', i: 'bolt', s: '', sub: '1B · very fast' }, target: { sub: '70B · slow, accurate', p: null }, speed: { p: '≈ 80 tok/s', s: 'good' }, check: { c: ['✓', '✓', '✓', '✗ → " warm"'], hl: [0, 1, 2], bad: [3] }, out: { s: 'good', t: 'Same output, about 2–3× faster for interactive use.' } },
      f: [['draft', 'guess', 'acc2'], ['guess', 'target', 'good'], ['target', 'check', 'good'], ['check', 'out', 'good']], m: ['3.4', '80', '+no', '1B'] },
  ],
  code: { title: 'PYTHON · EXPECTED SPEED-UP, AND vLLM CONFIG (vLLM ≥ 0.8 style)', src: `def tokens_per_pass(alpha, k):
    return (1 - alpha ** (k + 1)) / (1 - alpha)

def speedup(alpha, k, draft_cost=1/30, verify_overhead=0.1):
    cost = 1 + verify_overhead + k * draft_cost        # in units of one target pass
    return tokens_per_pass(alpha, k) / cost

for a in (0.5, 0.6, 0.8, 0.9):
    print(a, round(tokens_per_pass(a, 4), 2), f"{speedup(a, 4):.1f}x")

# vLLM: n-gram (prompt lookup) speculation, no extra model needed
from vllm import LLM, SamplingParams
llm = LLM(
    model="meta-llama/Llama-3.1-8B-Instruct",
    speculative_config={"method": "ngram", "num_speculative_tokens": 4, "prompt_lookup_max": 4},
)
print(llm.generate(["Rewrite this function with type hints: ..."], SamplingParams(max_tokens=200)))` },
  quiz: [
    ['Does speculative decoding change the model’s output distribution?', ['Yes, slightly', 'No, the acceptance rule preserves it', 'Only at temperature 0'], 1, 'Rejection sampling makes it match the target exactly.'],
    ['With α = 0.8 and k = 4, expected tokens per target pass is about…', ['1.8', '3.4', '5'], 1, '(1 − 0.8⁵) ÷ 0.2 ≈ 3.36.'],
    ['Why do gains shrink on a heavily batched server?', ['The draft model forgets', 'The GPU is already compute-bound, so verification is no longer free', 'Tokens get longer'], 1, 'Spare compute disappears at high batch sizes.'],
  ],
},

'local-models': {
  min: 11,
  learn: ['Explain what open-weight models are and are not', 'Run a model locally with Ollama and call it from code', 'Estimate whether a model fits and how fast it runs on a laptop', 'Read an open-model licence for the clauses that matter', 'Choose between local, self-hosted and API models'],
  met: ['Model', 'Memory', 'Speed', 'Licence OK?'],
  nodes: {
    laptop: { x: 140, y: 110, l: 'Your laptop', i: 'code', sub: '32 GB unified memory', w: 210 },
    ollama: { x: 470, y: 110, l: 'Ollama', i: 'server', sub: 'pull · run · serve', w: 180 },
    app: { x: 820, y: 110, l: 'Your app', i: 'chat', sub: 'localhost:11434', w: 190 },
    engine: { x: 140, y: 290, l: 'llama.cpp', i: 'gear', sub: 'inference engine', w: 190 },
    gguf: { k: 'db', x: 470, y: 290, l: 'GGUF file', i: 'folder', sub: '8B Q4_K_M ≈ 4.9 GB', w: 210, h: 72 },
    hub: { k: 'db', x: 820, y: 290, l: 'Model hub', i: 'globe', sub: 'open weights', w: 190, h: 72 },
    lic: { k: 'text', x: 480, y: 450, w: 680, l: 'LICENCE CHECK', t: 'Commercial use? User limits? Acceptable-use policy? Attribution? Using outputs to train other models?' },
  },
  steps: [
    { tag: 'SETUP', n: 'Why local', h: 'Why run a model on your own machine?',
      p: ['**Privacy**: the data never leaves the laptop or your network. **No per-token bill**: experiment freely. **Offline** use. **Control**: a fixed model version that will not change under you, and the freedom to fine-tune.', 'The price: smaller models than the frontier APIs, your own hardware limits, and your own maintenance.'],
      c: ['key', 'Local models are great for private data, prototyping, offline tools and narrow tasks. They are rarely the strongest models available.'],
      show: ['laptop', 'app', 'lic'], o: { lic: { l: 'WHY', t: 'Private data, no per-token cost, offline, a model version that never changes.' } }, f: [['app', 'laptop', 'acc2', 'stays on device']], m: ['?', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'Open weights', h: 'Open weights are not the same as open source',
      p: ['**Open-weight** models publish the trained parameters so you can download and run them: families such as Llama (Meta), Qwen (Alibaba), Mistral, Gemma (Google), DeepSeek and OpenAI’s gpt-oss.', 'Usually the **training data** and full training code are *not* released, and the licence decides what you may do. "Open" covers everything from Apache 2.0 (do almost anything) to custom licences with conditions.'],
      c: ['tip', 'Hugging Face is the main hub. Model cards list the licence, context length, chat template and recommended settings.'],
      add: ['hub'], o: { lic: { l: 'OPEN WEIGHTS', t: 'You get the weights. You may not get the data, the code, or unlimited rights.' } },
      f: [['hub', 'laptop', 'good', 'download weights']], m: ['8B', '?', '?', '?'] },
    { tag: 'CONCEPT', n: 'llama.cpp', h: 'llama.cpp: the engine underneath',
      p: ['**llama.cpp** is an open-source C/C++ inference engine that runs models efficiently on CPUs, Apple Silicon (Metal) and consumer GPUs, using quantized **GGUF** files (lesson 4). It can **offload** some layers to a GPU and keep the rest in system RAM when the model does not fit in VRAM.', 'It also ships a small HTTP server and is the basis of many desktop tools.'],
      c: ['tip', 'On Apple Silicon, the GPU shares the machine’s unified memory, so a 64 GB Mac can hold models a 24 GB gaming GPU cannot.'],
      add: ['engine', 'gguf'], o: { lic: { l: 'ENGINE', t: 'llama.cpp reads the GGUF file and runs it on CPU, Metal or CUDA.' } },
      f: [['hub', 'gguf', 'good', 'GGUF'], ['gguf', 'engine', 'good', 'load'], ['engine', 'laptop', 'good']], m: ['8B', '4.9 GB', '?', '?'] },
    { tag: 'SOLUTION', n: 'Ollama', h: 'Ollama: one command to run a model',
      p: ['**Ollama** packages model download, a local runtime and an API into one tool. `ollama pull llama3.1:8b` downloads a quantized build; `ollama run llama3.1:8b` chats in the terminal; a local server on **port 11434** exposes a REST API and an **OpenAI-compatible** endpoint at `/v1`.', 'A `Modelfile` sets the system prompt, parameters and context length for your own named variant.'],
      c: ['key', 'Because the endpoint is OpenAI-compatible, the same client code can switch between a local model and a hosted one by changing the base URL.'],
      add: ['ollama'], o: { lic: { l: 'COMMANDS', t: 'ollama pull llama3.1:8b → ollama run llama3.1:8b → POST localhost:11434/v1/chat/completions' } },
      f: [['hub', 'gguf', 'good'], ['gguf', 'ollama', 'good', 'pull'], ['ollama', 'app', 'good', 'OpenAI-style API'], ['engine', 'ollama', 'acc2', 'runs on']], m: ['8B', '4.9 GB', '~35 tok/s', '?'] },
    { tag: 'CASE', n: 'Will it run?', h: 'Case: what fits on which machine',
      p: ['Memory needed ≈ file size + KV cache + ~1–2 GB. An 8B model at Q4_K_M is a **~4.9 GB** file and runs comfortably in 8 GB of free memory. A 70B model at Q4_K_M is **~42 GB**: it needs a 64 GB Mac or a big GPU.', 'Speed follows bandwidth ÷ model size. Apple M2 Pro memory (~200 GB/s) ÷ 4.9 GB ≈ **40 tokens/s** ceiling for the 8B model; the same 8B on a laptop CPU with ~60–80 GB/s DDR5 gives roughly **12–16 tokens/s**; the 70B on a 64 GB M-series Max (~400 GB/s) about **8–10 tokens/s**.'],
      c: ['tip', 'Reading speed is ~5–8 tokens/s. Anything above ~15 tokens/s feels fast in a chat.'],
      o: { laptop: { sub: '16 GB · 32 GB · 64 GB' }, gguf: { sub: '8B 4.9 GB · 70B 42 GB' }, lic: { l: 'RULE', t: 'Fits if file + KV + 2 GB < free memory. Speed ≈ bandwidth ÷ file size.' } },
      table: [['Model (Q4_K_M)', 'File', '16 GB laptop', '32 GB Mac', '64 GB Mac'], ['8B', '≈ 4.9 GB', '✓ ~15–35 tok/s', '✓ ~35–40', '✓'], ['14B', '≈ 9 GB', 'Tight', '✓ ~20', '✓'], ['32B', '≈ 20 GB', '✗', 'Tight', '✓ ~15'], ['70B', '≈ 42 GB', '✗', '✗', '✓ ~8–10']],
      f: [['hub', 'gguf', 'good'], ['gguf', 'ollama', 'good'], ['ollama', 'app', 'good'], ['engine', 'ollama', 'acc2']], m: ['8B / 70B', '4.9 / 42 GB', '40 / 9 tok/s', '?'] },
    { tag: 'PROBLEM', n: 'Licences', h: '"Open" does not mean "do anything"',
      p: ['Licences differ, sometimes between sizes or versions of the same family. **Apache 2.0** (for example Mistral 7B, most Qwen 2.5 sizes and gpt-oss) and **MIT** (for example DeepSeek-R1) allow commercial use with light conditions. The **Llama community licences** allow commercial use but require attribution ("Built with Llama"), an acceptable-use policy, and a separate licence from Meta for services above **700 million monthly active users**. **Gemma** has its own terms with use restrictions. Some research releases are **non-commercial**.'],
      c: ['warn', 'Check the licence of the exact model and version you ship, and keep a copy. Fine-tunes inherit the base model’s licence terms.'],
      o: { hub: { s: 'bad', sub: 'licence varies per model' }, lic: { s: 'bad', l: 'LICENCE CHECK', t: 'Commercial use? User limits? Acceptable-use policy? Attribution? Using outputs to train other models?' } },
      f: [['hub', 'gguf', 'bad', 'read the licence first'], ['gguf', 'ollama', 'good'], ['ollama', 'app', 'good']], m: ['8B', '4.9 GB', '35 tok/s', '!check'] },
    { tag: 'CONCEPT', n: 'Licence checklist', h: 'Five questions for any model licence',
      p: ['Before a model goes into a product, answer: may we use it **commercially**? Are there **user or revenue thresholds**? Is there an **acceptable-use policy** we must pass on to users? Do we owe **attribution** or naming? May we use its **outputs to train** other models?', 'Record the answers next to the model version in your model registry, the same way you track open-source package licences.'],
      c: ['tip', 'When in doubt, involve legal early. Licence problems found after launch are expensive.'],
      o: { hub: { s: '', sub: 'open weights' }, lic: { s: 'good', l: 'RECORDED', t: 'Qwen2.5-7B-Instruct · Apache 2.0 · commercial OK · keep licence notice · reviewed 2026-12' } },
      table: [['Licence style', 'Commercial', 'Main conditions'], ['Apache 2.0 / MIT', 'Yes', 'Keep the notice'], ['Llama community', 'Yes', 'Attribution, AUP, 700M MAU limit'], ['Gemma terms', 'Yes', 'Use restrictions to pass on'], ['Non-commercial (e.g. CC BY-NC)', 'No', 'Research and personal use only']],
      f: [['hub', 'gguf', 'good', 'licence recorded'], ['gguf', 'ollama', 'good'], ['ollama', 'app', 'good']], m: ['8B', '4.9 GB', '35 tok/s', '+yes'] },
    { tag: 'TRADE-OFF', n: 'Quality gap', h: 'Local quality vs frontier APIs',
      p: ['An 8B model on a laptop is far behind frontier hosted models at multi-step reasoning, long documents and tricky instructions. It is often **good enough** for classification, extraction into JSON, summarising short texts, rewriting, embeddings and private RAG over a modest document set.', 'Measure on your task: a local model that scores 90% of the API’s quality at zero marginal cost and full privacy may be the right call.'],
      c: ['key', 'Match the model to the task, not to the leaderboard.'],
      o: { lic: { s: '', l: 'FIT FOR', t: 'Good: classify, extract, summarise short text, private RAG. Weak: long multi-step reasoning.' }, app: { sub: 'eval: 88% vs API 94%' } },
      f: [['ollama', 'app', 'good', 'narrow tasks'], ['engine', 'ollama', 'acc2']], m: ['8B', '4.9 GB', '35 tok/s', 'yes'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'Common local-model mistakes',
      p: ['**Context silently truncated**: local runtimes often default to a much smaller context length than the model supports, so long prompts are cut without an error; set it explicitly. **Out of memory**: the system swaps and speed collapses to a token every few seconds. **Wrong template** in a custom Modelfile: rambling answers. **Exposed server**: binding the API to `0.0.0.0` puts an unauthenticated model server on your network.'],
      c: ['warn', 'Keep local model servers bound to localhost, or put authentication in front of them.'],
      o: { ollama: { s: 'bad', sub: 'num_ctx too small' }, laptop: { s: 'bad', sub: 'swapping: 0.5 tok/s' }, lic: { s: 'bad', l: 'SYMPTOMS', t: 'Answers ignore the end of long documents; machine grinds; API open to the whole Wi-Fi.' } },
      f: [['gguf', 'ollama', 'good'], ['ollama', 'app', 'bad', 'truncated context'], ['engine', 'laptop', 'bad', 'swap']], d: ['- Silent truncation, swapping, exposed port'], m: ['8B', '!swap', '!0.5 tok/s', 'yes'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When local is the wrong choice',
      p: ['Don’t use a laptop runtime to **serve many users**: move to vLLM or SGLang on GPUs (lesson 3). Don’t go local when the task needs **frontier-level reasoning** your eval shows small models cannot reach. And don’t self-host anything if the team cannot **maintain** it: patching, upgrades, monitoring and capacity.'],
      c: ['tip', 'Interview angle: local (privacy, prototyping) → self-hosted GPUs (scale, control) → API (best quality, least ops), with the licence check and an eval deciding.'],
      o: { laptop: { s: '', sub: '32 GB unified memory' }, ollama: { s: '', sub: 'pull · run · serve' }, lic: { s: '', l: 'DECIDE', t: 'One user or private prototype → local. Many users → vLLM on GPUs. Best quality → API.' } },
      f: [['ollama', 'app', 'good']],
      table: [['Need', 'Choice'], ['Private prototype, one user', 'Ollama / llama.cpp'], ['Many users, open model', 'vLLM / SGLang on GPUs'], ['Best quality, least ops', 'Hosted API'], ['Air-gapped or strict residency', 'Self-host open weights']], m: ['8B', '4.9 GB', '35 tok/s', 'yes'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: running open models locally',
      table: [['Piece', 'What to remember'], ['Open weights', 'Downloadable parameters; data and rights vary'], ['llama.cpp', 'Engine for CPU, Metal, CUDA; GGUF files'], ['Ollama', 'pull / run / serve; OpenAI-compatible API on :11434'], ['Fit and speed', 'file + KV + 2 GB; tok/s ≈ bandwidth ÷ size'], ['Licences', 'Apache/MIT vs Llama, Gemma, non-commercial'], ['Pitfalls', 'Small default context, swapping, exposed port']],
      c: ['tip', 'Local models make experimentation free and private. Check the licence and evaluate before anything ships.'],
      o: { lic: { s: 'good', l: 'LICENCE CHECK', t: 'Commercial use? User limits? Acceptable-use policy? Attribution? Using outputs to train other models?' }, app: { sub: 'localhost:11434' }, gguf: { sub: '8B Q4_K_M ≈ 4.9 GB' }, laptop: { sub: '32 GB unified memory' }, hub: { sub: 'open weights' } },
      f: [['hub', 'gguf', 'good'], ['gguf', 'ollama', 'good'], ['engine', 'ollama', 'acc2'], ['ollama', 'app', 'good']], m: ['8B', '4.9 GB', '35 tok/s', '+yes'] },
  ],
  code: { title: 'SHELL + PYTHON · OLLAMA', src: `# install from ollama.com, then:
ollama pull llama3.1:8b          # downloads a ~4.9 GB quantized build
ollama run llama3.1:8b "Explain the KV cache in two sentences."
ollama list                      # models on disk

# call it from code through the OpenAI-compatible endpoint
from openai import OpenAI
client = OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")   # key is ignored
r = client.chat.completions.create(
    model="llama3.1:8b",
    messages=[{"role": "user", "content": "Classify: 'My card was charged twice.' → billing / tech / other"}],
)
print(r.choices[0].message.content)

# Modelfile: a named variant with a longer context and a system prompt
#   FROM llama3.1:8b
#   PARAMETER num_ctx 16384
#   SYSTEM "You label support tickets. Reply with one word."
# ollama create ticket-labeller -f Modelfile` },
  quiz: [
    ['What does "open weights" guarantee?', ['Open training data', 'You can download the parameters; rights depend on the licence', 'Unlimited commercial use'], 1, 'Data and rights vary; read the licence.'],
    ['A 70B model at Q4_K_M is ~42 GB. Which machine can run it?', ['A 16 GB laptop', 'A 32 GB Mac', 'A 64 GB Mac'], 2, 'It needs the file plus cache and overhead in memory.'],
    ['Long documents get ignored by a local model with no error. A likely cause is…', ['Wrong licence', 'Context length set smaller than the prompt', 'Too much VRAM'], 1, 'Local runtimes often default to a short context and truncate silently.'],
  ],
},
};
