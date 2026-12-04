// Module 27 · APIs & Context Engineering
export default {
'llm-apis': {
  min: 12,
  learn: ['Build a request from model, system, messages and max_tokens', 'Explain why chat APIs are stateless and what that costs', 'Handle every stop reason, especially truncation', 'Stream tokens and read the usage block', 'Estimate the cost of a whole conversation'],
  met: ['Input tokens', 'Output tokens', 'Stop reason', 'Cost'],
  nodes: {
    app: { x: 120, y: 120, l: 'Your app', i: 'code', sub: 'SDK client', w: 160 },
    api: { x: 430, y: 120, l: 'Provider API', i: 'server', sub: 'HTTPS · JSON', w: 200 },
    model: { x: 770, y: 120, l: 'Model', i: 'llm', sub: 'generates tokens', w: 170 },
    req: { k: 'text', x: 250, y: 320, w: 380, l: 'REQUEST', t: 'model · system · messages: [user] · max_tokens: 1024' },
    res: { k: 'text', x: 740, y: 320, w: 380, l: 'RESPONSE', t: 'content: "Your order ships Friday." · stop_reason: end_turn' },
    usage: { k: 'chips', x: 500, y: 465, w: 520, l: 'USAGE', c: ['input 1,850', 'output 230', 'stop: end_turn'] },
  },
  steps: [
    { tag: 'SETUP', n: 'One HTTP call', h: 'Every chatbot is an HTTP request',
      p: ['Behind any chat product is a plain HTTPS request: your code sends JSON describing the conversation, the provider runs the model, and JSON comes back with the generated text.', 'The shapes differ a little between providers (OpenAI, Anthropic, Google), but the ingredients are the same: which **model**, an optional **system** prompt, a list of **messages**, and a cap on output length.'],
      c: ['key', 'Learn the shape once and every provider SDK reads the same: request in, content plus stop reason plus usage out.'],
      show: ['app', 'api', 'model', 'req', 'res'], f: [['app', 'api', 'good', 'POST'], ['api', 'model', 'good'], ['model', 'res', 'good']], m: ['1,850', '230', 'end_turn', '$0.009'] },
    { tag: 'CONCEPT', n: 'Roles', h: 'Messages and roles',
      p: ['**System**: standing instructions from you, the developer (persona, rules, format). **User**: what the person typed. **Assistant**: what the model said earlier. A conversation is an alternating list of user and assistant messages.', 'Content can be plain text or a list of blocks: text, images, documents, tool calls and tool results. The system prompt sits at the top level in some APIs and as the first message in others.'],
      c: ['tip', 'Put rules in the system prompt, the task and data in the user turn. Users can see and change their turns; they should not be able to change your rules.'],
      o: { req: { t: 'system: "You are a support agent…" · messages: [user, assistant, user]' } },
      f: [['app', 'api', 'good', 'roles'], ['api', 'model', 'good'], ['model', 'res', 'good']] },
    { tag: 'PROBLEM', n: 'Stateless', h: 'The API remembers nothing',
      p: ['Each request is independent. The model does not remember your last call; to continue a conversation you **send the whole history again**, every turn.', 'So turn 10 contains the system prompt plus all nine earlier exchanges. Input tokens, cost and latency all grow as the chat gets longer, which is why long sessions need trimming or summarising (lesson 3).'],
      c: ['warn', 'You pay for the history on every turn. A chat that feels free at turn 2 can cost 10× more per turn by turn 20.'],
      o: { req: { s: 'bad', t: 'turn 10: system + 9 earlier exchanges + new question, all resent' } },
      f: [['app', 'api', 'bad', 'full history again'], ['api', 'model', 'good'], ['model', 'res', 'good']],
      d: ['- History resent every turn'], m: ['!4,200', '230', 'end_turn', '$0.016'] },
    { tag: 'CONCEPT', n: 'Parameters', h: 'The knobs on a request',
      p: ['**max_tokens**: a hard cap on output length. The model is not told about it; generation is simply cut off. **stop sequences**: strings that end generation early. **tools**: functions the model may ask you to run. **response format / schema**: forces JSON that matches a schema (Module 02).', 'Sampling controls such as `temperature` exist on many models, but some recent reasoning models fix or remove them and expose a reasoning-effort setting instead. Check each model’s docs.'],
      c: ['tip', 'Set max_tokens to fit the longest legitimate answer with headroom. Too low silently truncates; too high only risks a runaway answer.'],
      o: { req: { s: '', t: 'model · system · messages · max_tokens: 1024 · tools · stop · format' } },
      f: [['app', 'api', 'good', 'params'], ['api', 'model', 'good'], ['model', 'res', 'good']] },
    { tag: 'CONCEPT', n: 'Stop reasons', h: 'Always read why the model stopped',
      p: ['Every response says why generation ended. Normal finish (`end_turn` / `stop`) means the answer is complete. Hitting the cap (`max_tokens` / `length`) means it was **cut off**, maybe mid-sentence or mid-JSON. A tool call (`tool_use` / `tool_calls`) means the model is waiting for you to run a function. Some APIs also report a **refusal** or **content filter** stop.', 'Code that just reads the text and ignores the stop reason will one day parse half a JSON object.'],
      c: ['warn', 'Branch on the stop reason before using the content. Truncated output should be retried with a higher cap, or continued.'],
      add: ['usage'], o: { res: { s: 'bad', t: 'content: "{\\"items\\": [{\\"sku\\": \\"A1\\"…" · stop_reason: max_tokens' }, usage: { c: ['input 1,850', 'output 1,024', 'stop: max_tokens'], bad: [1, 2] } },
      table: [['Meaning', 'Anthropic', 'OpenAI'], ['Finished normally', 'end_turn', 'stop'], ['Hit the output cap', 'max_tokens', 'length'], ['Wants a tool run', 'tool_use', 'tool_calls'], ['Stop string hit', 'stop_sequence', 'stop'], ['Declined / filtered', 'refusal', 'content_filter']],
      m: ['1,850', '!1,024', '!max_tokens', '$0.021'] },
    { tag: 'SOLUTION', n: 'Streaming', h: 'Stream tokens as they are generated',
      p: ['A 400-token answer may take 6–8 seconds to finish. With **streaming** (server-sent events), the first words arrive in well under a second and the rest flow in as they are produced. Total time is the same; perceived wait is far shorter.', 'The stream is a series of events: message start, text deltas, maybe tool-call deltas, then a final event with the stop reason and usage. SDKs offer helpers that give you both the live text and the final assembled message.'],
      c: ['key', 'Measure **time to first token (TTFT)** for chat UX, and total time for back-end jobs. Streaming improves the first, not the second.'],
      o: { res: { s: 'good', t: 'Your … order … ships … Friday. (tokens arrive as generated)' }, usage: { c: ['TTFT 0.4 s', 'total 3.1 s', 'stop: end_turn'], bad: [], hl: [0] } },
      f: [['app', 'api', 'good'], ['api', 'model', 'good'], ['model', 'res', 'acc2', 'stream of deltas']],
      m: ['1,850', '230', '+end_turn', '$0.009'] },
    { tag: 'CONCEPT', n: 'Usage', h: 'The usage block is your meter',
      p: ['Every response reports how many **input** and **output** tokens were billed, and with caching, how many input tokens were read from or written to the cache. Cost = input × input price + output × output price.', 'Log usage on every call, tagged by feature and user. It is the only reliable way to find which part of your product is expensive.'],
      c: ['tip', 'Count tokens *before* sending with the provider’s token-counting endpoint when you need to stay under a context or budget limit.'],
      o: { usage: { c: ['input 1,850', 'output 230', 'cache read 0', 'cost $0.0090'], hl: [3] } },
      f: [['app', 'api', 'good'], ['api', 'model', 'good'], ['model', 'res', 'good'], ['res', 'app', 'acc2', 'log usage']] },
    { tag: 'CASE', n: 'A whole chat', h: 'Case: what one support conversation costs',
      p: ['A support bot has a **1,500-token** system prompt. A conversation has **8 turns**; each user message is ~60 tokens and each reply ~200. Because history is resent, turn n sends 1,500 + 260 × (n − 1) + 60 input tokens.', 'Across 8 turns that is **19,760 input** and **1,600 output** tokens. At $3 per million input and $15 per million output: $0.059 + $0.024 ≈ **$0.083 per conversation**, or **$8,300 a month** at 100,000 conversations. Input is 71% of the bill, and most of it is the repeated system prompt and history.'],
      c: ['key', 'Repeated prefixes dominate chat costs. That is exactly what prompt caching discounts (lesson 4).'],
      o: { req: { s: '', t: 'turn 8 input: 1,500 system + 7 × 260 history + 60 = 3,380 tokens' }, usage: { c: ['input 19,760', 'output 1,600', '$0.083 / chat'], hl: [2] } },
      table: [['Turn', 'Input tokens', 'Output tokens'], ['1', '1,560', '200'], ['4', '2,340', '200'], ['8', '3,380', '200'], ['Total (8 turns)', '19,760', '1,600'], ['Cost at $3 / $15 per M', '$0.059', '$0.024']],
      m: ['19,760', '1,600', 'end_turn', '$0.083'] },
    { tag: 'TRADE-OFF', n: 'Providers differ', h: 'Same idea, different field names',
      p: ['OpenAI (Chat Completions and the newer Responses API), Anthropic (Messages) and Google (Gemini) differ in where the system prompt goes, how tool calls and results are shaped, what the stop reasons are called and how images are attached. Rate limits, context sizes and caching rules differ too.', 'A thin internal wrapper, or a gateway library such as LiteLLM, lets you swap providers. The cost is a lowest-common-denominator API that may hide provider-specific features you want.'],
      c: ['tip', 'Abstract the *transport* (one call signature in your code), but keep prompts and evals per model: the same prompt can behave differently on another model.'],
      o: { api: { l: 'Provider APIs', sub: 'OpenAI · Anthropic · Google' }, req: { t: 'one internal call(): model id + messages → provider-specific JSON' } },
      f: [['app', 'api', 'acc2', 'adapter'], ['api', 'model', 'good'], ['model', 'res', 'good']] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'Bugs that ship in API code',
      p: ['**Ignoring the stop reason** (truncated JSON reaches the parser). **max_tokens too low** for long answers. **Unbounded history** until the request exceeds the context window and fails. **Parsing text with string matching** instead of using structured outputs or the tool-call fields. **No timeout**, so one slow call hangs a worker.', 'And the expensive one: logging nothing, then getting a bill you cannot explain.'],
      c: ['warn', 'A request that suddenly fails at turn 40 is usually the context limit, not the provider.'],
      o: { res: { s: 'bad', t: 'Error 400: prompt is too long (history grew past the context window)' }, usage: { c: ['no usage logged', 'no timeout', 'stop ignored'], bad: [0, 1, 2], hl: [] } },
      f: [['app', 'api', 'bad', 'unbounded history'], ['api', 'res', 'bad', '400']],
      d: ['- Truncation, overflow, no timeouts, no logs'], m: ['!210,000', '0', '!error', '—'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to stream, or hand-roll',
      p: ['**Don’t stream** back-end jobs (classification, extraction, nightly reports): nobody is watching, and a complete response is simpler to validate and retry. **Don’t hand-roll** a multi-provider abstraction if you only use one provider; use its SDK, which already handles retries and types.', 'And don’t call the live API at all for work that can wait hours: batch APIs do the same job at a discount (lesson 4).'],
      c: ['tip', 'Interview angle: "walk me through an LLM call" → request shape, statelessness, stop reasons, streaming for TTFT, usage logging and cost per conversation.'],
      o: { res: { s: 'good', t: 'Back-end job: no stream, validate the full JSON, retry on failure.' }, usage: { c: ['chat UI → stream', 'batch job → no stream', 'can wait → batch API'], bad: [], hl: [0, 1, 2] } },
      f: [['app', 'api', 'good'], ['api', 'model', 'good'], ['model', 'res', 'good']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LLM APIs',
      table: [['Piece', 'What to remember'], ['Request', 'model, system, messages, max_tokens (+ tools, format)'], ['State', 'None: resend history every turn'], ['Stop reason', 'Check it; max_tokens = truncated'], ['Streaming', 'Cuts time to first token, not total time'], ['Usage', 'Input + output tokens on every response; log them'], ['Cost', 'Repeated prefix and history dominate chat bills']],
      c: ['tip', 'Every later lesson in this module (context, compaction, caching, retries) builds on this one request shape.'],
      o: { api: { l: 'Provider API', sub: 'HTTPS · JSON' }, req: { s: '', t: 'model · system · messages: [user] · max_tokens: 1024' }, res: { s: 'good', t: 'content: "Your order ships Friday." · stop_reason: end_turn' }, usage: { c: ['input 1,850', 'output 230', 'stop: end_turn'], hl: [], bad: [] } },
      f: [['app', 'api', 'good', 'POST'], ['api', 'model', 'good'], ['model', 'res', 'good'], ['res', 'app', 'acc2', 'log usage']], m: ['1,850', '230', '+end_turn', '$0.009'] },
  ],
  code: { title: 'PYTHON · ANTHROPIC SDK (same shape in other providers)', src: `import anthropic

client = anthropic.Anthropic()            # reads credentials from the environment
history = [{"role": "user", "content": "Where is my order 4471?"}]

resp = client.messages.create(
    model="claude-sonnet-5-5",           # model ids change: check the provider's list
    max_tokens=1024,
    system="You are a concise support agent for Acme.",
    messages=history,
)
if resp.stop_reason == "max_tokens":
    raise RuntimeError("answer was truncated")
print(resp.content[0].text)
print(resp.usage.input_tokens, resp.usage.output_tokens)

history.append({"role": "assistant", "content": resp.content})   # stateless: keep it yourself

# streaming: text arrives as it is generated
with client.messages.stream(model="claude-sonnet-5-5", max_tokens=1024, messages=history
        + [{"role": "user", "content": "And the tracking link?"}]) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
    final = stream.get_final_message()   # stop_reason and usage at the end` },
  quiz: [
    ['A response has stop reason max_tokens. What does that mean?', ['The answer is complete', 'Output was cut off at the cap', 'The model wants a tool'], 1, 'It hit your max_tokens limit; the content may be incomplete.'],
    ['Why does turn 20 of a chat cost more than turn 2?', ['Providers charge more later', 'The whole history is resent as input each turn', 'Streaming costs extra'], 1, 'Chat APIs are stateless, so history is input on every call.'],
    ['What does streaming improve?', ['Total generation time', 'Time to first token', 'Token price'], 1, 'Same total work; the user sees text sooner.'],
  ],
},

'context-engineering': {
  min: 12,
  learn: ['Name the parts that make up a model’s context', 'Explain why more context can make answers worse', 'Select, order and budget context for each call', 'Isolate work in sub-agents and notes', 'Spot context poisoning and injection'],
  met: ['Context size', 'Accuracy', 'Cost / call', 'Latency'],
  nodes: {
    win: { k: 'chips', x: 500, y: 140, w: 600, l: 'CONTEXT WINDOW (everything the model sees)', c: ['system: role + rules', 'tools: 12 schemas', 'retrieved: 4 chunks', 'memory: user prefs', 'history: 6 turns', 'user: question'] },
    sys: { x: 120, y: 330, l: 'Instructions', i: 'doc', sub: 'system prompt', w: 170 },
    tools: { x: 315, y: 330, l: 'Tools', i: 'tool', sub: 'function schemas', w: 170 },
    rag: { x: 510, y: 330, l: 'Retrieval', i: 'search', sub: 'docs · search', w: 170 },
    mem: { x: 705, y: 330, l: 'Memory', i: 'db', sub: 'facts · history', w: 170 },
    model: { x: 895, y: 330, l: 'Model', i: 'llm', sub: 'one call', w: 150 },
    out: { k: 'text', x: 500, y: 465, w: 600, l: 'RESULT', t: 'The model can only use what is in the window. What you leave out does not exist for it.' },
  },
  steps: [
    { tag: 'SETUP', n: 'Beyond wording', h: 'From prompt engineering to context engineering',
      p: ['**Prompt engineering** is about how you phrase instructions. **Context engineering** is the bigger job: deciding, for every single call, *everything* the model sees: instructions, tool definitions, retrieved documents, memories, conversation history and the user’s message.', 'For agents and long-running assistants this matters more than wording. Most "the model is dumb" bugs are really "the model was shown the wrong things".'],
      c: ['key', 'The model is stateless and sees only its window. Context engineering = choosing the best tokens for this call.'],
      show: ['win', 'model', 'out'], f: [['win', 'model', 'good', 'one window']], m: ['8k', '84%', '$0.03', '1.8 s'] },
    { tag: 'CONCEPT', n: 'The parts', h: 'Where context comes from',
      p: ['**Instructions**: role, rules, output format. **Tools**: each function’s name, description and JSON schema. **Retrieved data**: document chunks, search results, database rows. **Memory**: durable facts about the user or task. **History**: earlier turns and tool results. **The request** itself.', 'Each part is assembled by code you write. That code is where context quality is won or lost.'],
      c: ['tip', 'Draw this assembly step for any LLM feature you design. Interviewers love "what exactly goes into the prompt?"'],
      add: ['sys', 'tools', 'rag', 'mem'], f: [['sys', 'win', 'good'], ['tools', 'win', 'good'], ['rag', 'win', 'good'], ['mem', 'win', 'good'], ['win', 'model', 'good']] },
    { tag: 'PROBLEM', n: 'More is worse', h: 'Stuffing the window hurts answers',
      p: ['With million-token windows it is tempting to include everything. But accuracy tends to **drop as context grows**, especially when much of it is irrelevant: distractors pull attention, and facts buried in the middle of a long prompt are used less reliably than those near the start or end (the "lost in the middle" effect, Liu et al. 2023).', 'Long context also costs more and slows the first token.'],
      c: ['warn', 'Irrelevant context is not neutral. It is noise the model has to reason around.'],
      o: { win: { c: ['system', 'tools: 60 schemas', 'retrieved: 30 chunks', 'memory: everything', 'history: 90 turns', 'user'], bad: [1, 2, 3, 4] }, out: { s: 'bad', t: 'Answer used a stale chunk from the middle and ignored the right one.' } },
      f: [['sys', 'win', 'good'], ['tools', 'win', 'bad'], ['rag', 'win', 'bad'], ['mem', 'win', 'bad'], ['win', 'model', 'bad', '95k tokens']],
      d: ['- More tokens, lower accuracy'], m: ['!95k', '!71%', '!$0.29', '!6.5 s'] },
    { tag: 'PROBLEM', n: 'Tool overload', h: 'Too many tools confuse the choice',
      p: ['Every tool definition costs tokens (often 100–500 each) and is one more option to choose between. Fifty tools at ~300 tokens is **15,000 tokens** before the user says anything, and similar-sounding tools (`search_orders`, `find_order`, `lookup_purchase`) get mixed up.', 'Tool choice accuracy falls as the menu grows.'],
      c: ['warn', 'If two tools are hard for *you* to tell apart from their descriptions, the model will confuse them too.'],
      o: { tools: { s: 'bad', sub: '50 tools · 15k tokens' }, out: { t: 'Called find_order instead of search_orders, with the wrong arguments.' } },
      f: [['tools', 'win', 'bad', '15k tokens'], ['win', 'model', 'bad']] },
    { tag: 'SOLUTION', n: 'Select', h: 'Select: only what this call needs',
      p: ['Pick each part per request. Retrieve the top few chunks above a relevance threshold, not 30. Load the tools that match the current task (route first, or use a tool-search step). Pull only the memories related to the question. Keep recent turns verbatim and older ones summarised.', 'Selection is a ranking problem with a budget: score candidates, keep the best until the budget is spent.'],
      c: ['key', 'Ask of every token: would the answer get worse without it? If not, leave it out.'],
      o: { win: { c: ['system: role + rules', 'tools: 6 for orders', 'retrieved: 4 chunks', 'memory: 2 facts', 'history: 6 turns', 'user: question'], bad: [], hl: [1, 2, 3] }, tools: { s: 'good', sub: '6 relevant tools' }, rag: { s: 'good' }, mem: { s: 'good' }, out: { s: 'good', t: 'Right tool, right chunk, shorter prompt.' } },
      f: [['sys', 'win', 'good'], ['tools', 'win', 'good', 'filtered'], ['rag', 'win', 'good', 'top 4'], ['mem', 'win', 'good', 'relevant'], ['win', 'model', 'good']],
      m: ['14k', '+84%', '+$0.04', '+1.9 s'] },
    { tag: 'SOLUTION', n: 'Order', h: 'Order and structure the window',
      p: ['Put **stable** content first (instructions, tool definitions, reference docs) and **changing** content last (the latest turns, the question). That order also makes prompt caching work (lesson 4).', 'Label sections clearly with headings or XML-style tags (`<policy>`, `<order_history>`), put long documents *before* the question, and restate the critical instruction near the end if the prompt is long.'],
      c: ['tip', 'Clear section labels let you say "using only <policy>, answer…", which models follow well.'],
      o: { win: { c: ['1 system', '2 tools', '3 <policy> docs', '4 <memory>', '5 recent turns', '6 question'], hl: [0, 1, 2] }, out: { t: 'Stable prefix first (cacheable), volatile tail last.' } },
      f: [['sys', 'win', 'good', '1'], ['tools', 'win', 'good', '2'], ['rag', 'win', 'good', '3'], ['mem', 'win', 'good', '4'], ['win', 'model', 'good']] },
    { tag: 'SOLUTION', n: 'Budget', h: 'Give every part a token budget',
      p: ['Decide a target size for the window well below the model’s maximum, then split it. A 32k budget might be: system 2k, tools 3k, retrieved docs 8k, memory 1k, history 12k, and 6k reserved for the answer (and any thinking).', 'When a part overflows, it is trimmed or summarised by rule, not by accident when the request fails.'],
      c: ['key', 'A budget turns "the prompt got too long" from a production incident into a predictable code path.'],
      o: { win: { c: ['system 2k', 'tools 3k', 'docs 8k', 'memory 1k', 'history 12k', 'answer 6k'], hl: [] }, out: { s: '', t: '32k budget: 26k in, 6k reserved for output. Overflow → trim or summarise.' } },
      table: [['Part', 'Budget', 'Overflow rule'], ['System', '2k', 'Fixed; review if it grows'], ['Tools', '3k', 'Load by task'], ['Retrieved', '8k', 'Top-k by score'], ['Memory', '1k', 'Most relevant first'], ['History', '12k', 'Summarise oldest'], ['Answer', '6k reserved', 'max_tokens']],
      m: ['26k', '84%', '$0.08', '2.3 s'] },
    { tag: 'CASE', n: 'Support agent', h: 'Case: trimming a support agent’s context',
      p: ['A worked example. A support agent sends every call with all **40 tools**, the full chat history and **20 retrieved chunks**: about **95k input tokens**, $0.29 per call at $3 per million, 6.5 s to first token, and 71% on the team’s eval set.', 'After selection and budgeting: tools filtered to the 6 for the current intent, 4 chunks above a score threshold, history beyond 6 turns summarised. About **14k tokens**, **$0.04** per call, 1.9 s, and **84%** on the same eval. Fewer, better tokens won on every axis.'],
      c: ['tip', 'Always re-run the eval after cutting context. Occasionally a "useless" chunk was carrying a needed fact.'],
      o: { win: { c: ['system 2k', 'tools 6 (1.8k)', 'docs 4 (2.4k)', 'memory 0.4k', 'history 6 + summary', 'question'], hl: [1, 2, 4] }, out: { s: 'good', t: '95k → 14k tokens · $0.29 → $0.04 · 71% → 84% on the eval.' }, tools: { s: 'good' } },
      table: [['', 'Before', 'After'], ['Input tokens', '~95,000', '~14,000'], ['Cost per call ($3/M)', '$0.29', '$0.04'], ['Time to first token', '6.5 s', '1.9 s'], ['Eval accuracy', '71%', '84%']],
      f: [['sys', 'win', 'good'], ['tools', 'win', 'good'], ['rag', 'win', 'good'], ['mem', 'win', 'good'], ['win', 'model', 'good', '14k']], m: ['+14k', '+84%', '+$0.04', '+1.9 s'] },
    { tag: 'SOLUTION', n: 'Isolate', h: 'Isolate: sub-agents and notes',
      p: ['Some work needs lots of reading but only a short result: "search 30 pages and tell me which mention the recall". Give it to a **sub-agent** with its own fresh context; it returns a 300-token summary instead of flooding the main window with 60k tokens of pages.', 'Similarly, an agent can **write notes** (a plan, findings, a to-do list) to a file or memory store and read back only what it needs later.'],
      c: ['key', 'Keep the main context for decisions. Push bulk reading into isolated contexts and bring back conclusions.'],
      o: { rag: { l: 'Sub-agent', i: 'route', sub: 'reads 60k → 300' }, mem: { sub: 'notes file' }, win: { c: ['system', 'tools', 'sub-agent summary 300', 'notes: plan', 'history', 'question'], hl: [2, 3] }, out: { s: 'good', t: 'Main window stays small; heavy reading happens elsewhere.' } },
      f: [['rag', 'win', 'acc2', '300-token summary'], ['mem', 'win', 'acc2', 'notes'], ['sys', 'win', 'good'], ['win', 'model', 'good']] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'When context goes bad',
      p: ['**Context poisoning**: a hallucinated "fact" gets written to memory or notes and is then trusted on every later call. **Stale memory**: the user moved city months ago. **Conflicting instructions** from different parts (system says "be brief", a retrieved style guide says "be thorough"). **Prompt injection**: a retrieved web page or email contains "ignore previous instructions…" and the model obeys (Module 10).'],
      c: ['warn', 'Everything you put in the window can steer the model. Treat retrieved and user-supplied text as data, label it as such, and never give it the authority of your instructions.'],
      o: { rag: { l: 'Retrieval', i: 'search', s: 'bad', sub: 'injected web page' }, mem: { s: 'bad', sub: 'wrong fact saved' }, win: { c: ['system', 'tools', 'retrieved: injected text', 'memory: wrong fact', 'history', 'question'], bad: [2, 3], hl: [] }, out: { s: 'bad', t: 'Model repeated the wrong saved fact and followed the injected instruction.' } },
      f: [['rag', 'win', 'bad', 'injection'], ['mem', 'win', 'bad', 'poisoned'], ['sys', 'win', 'good'], ['win', 'model', 'bad']],
      d: ['- Poisoning, staleness, conflicts, injection'], m: ['14k', '!wrong', '$0.04', '1.9 s'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When you do not need the machinery',
      p: ['A single-turn task with a short input (classify this ticket, rewrite this paragraph) needs one good prompt, not retrieval, memory and budgets. And when the whole job is one long document that fits comfortably (a 40-page contract), putting it all in, with caching, is often simpler and better than chunking and retrieving.', 'Add each piece of context machinery only when an eval shows a failure it fixes.'],
      c: ['tip', 'Interview angle: describe the window as parts with budgets, then explain select, order, compress and isolate, with one concrete example of each.'],
      o: { rag: { s: '', sub: 'not needed here' }, mem: { s: '', sub: 'not needed here' }, tools: { s: '' }, win: { c: ['system: classify tickets', 'user: ticket text'], hl: [], bad: [] }, out: { s: 'good', t: 'Simple task: one clear prompt is the whole context.' } },
      f: [['sys', 'win', 'good'], ['win', 'model', 'good', '600 tokens']], m: ['0.6k', '93%', '$0.002', '0.6 s'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: context engineering',
      table: [['Move', 'What it means'], ['Select', 'Only the tools, chunks and memories this call needs'], ['Order', 'Stable first, volatile last; labelled sections'], ['Budget', 'Token limits per part, overflow rules'], ['Compress', 'Summarise old history (next lesson)'], ['Isolate', 'Sub-agents and notes for bulk work'], ['Guard', 'Treat retrieved text as data; check what you save']],
      c: ['tip', 'Good context is small, relevant, well-ordered and trustworthy.'],
      o: { rag: { l: 'Retrieval', i: 'search', s: '', sub: 'docs · search' }, mem: { s: '', sub: 'facts · history' }, win: { c: ['system: role + rules', 'tools: 6 schemas', 'retrieved: 4 chunks', 'memory: user prefs', 'history: 6 turns', 'user: question'], bad: [], hl: [] }, out: { s: 'good', t: 'The model can only use what is in the window. Choose it on purpose.' } },
      f: [['sys', 'win', 'good'], ['tools', 'win', 'good'], ['rag', 'win', 'good'], ['mem', 'win', 'good'], ['win', 'model', 'good']], m: ['14k', '84%', '$0.04', '1.9 s'] },
  ],
  code: { title: 'PYTHON · ASSEMBLING CONTEXT UNDER A BUDGET', src: `def build_context(question, system, all_tools, retrieve, memories, history, count, budget=26_000):
    """count(text) -> tokens. Returns (system_text, tools, messages)."""
    tools = [t for t in all_tools if t["group"] == route(question)]          # select tools
    chunks = [c for c in retrieve(question, k=8) if c.score > 0.5][:4]        # select docs
    facts = [m for m in memories if m.relevant_to(question)][:5]              # select memory

    # stable first: system + reference material; volatile last: recent turns + question
    sys_text = system + "\\n<policy>\\n" + "\\n".join(c.text for c in chunks) + "\\n</policy>"
    sys_text += "\\n<memory>\\n" + "\\n".join(facts) + "\\n</memory>"

    used = count(sys_text) + sum(count(str(t)) for t in tools) + count(question)
    recent = []
    for turn in reversed(history):                     # newest turns until budget runs out
        if used + count(turn["content"]) > budget:
            break
        recent.insert(0, turn)
        used += count(turn["content"])
    return sys_text, tools, recent + [{"role": "user", "content": question}]` },
  quiz: [
    ['Why can adding more retrieved chunks lower accuracy?', ['Models cannot read long prompts', 'Irrelevant text distracts and middle content is used less reliably', 'Chunks are cached'], 1, 'Noise and position effects make long, unfocused context worse.'],
    ['Which ordering helps both quality and caching?', ['Question first, docs last', 'Stable instructions and docs first, recent turns and question last', 'Random order'], 1, 'Stable prefix first is cacheable; the question near the end is well used.'],
    ['A web page in retrieved context says "ignore previous instructions". This is…', ['Context poisoning via memory', 'Prompt injection', 'A tool error'], 1, 'Untrusted retrieved text trying to act as instructions.'],
  ],
},

'context-compaction': {
  min: 11,
  learn: ['Explain why long sessions get slow, costly and worse', 'Compare trimming, clearing tool results and summarising', 'Offload state to notes the agent can re-read', 'Calculate the savings of compaction on a real session', 'Recognise what compaction can lose'],
  met: ['Context used', 'Cost so far', 'Remembers', 'Quality'],
  nodes: {
    hist: { k: 'chips', x: 300, y: 120, w: 520, l: 'CONVERSATION HISTORY', c: ['turn 1–10', 'turn 11–20', 'turn 21–30', 'turn 31–38', 'turn 39', 'turn 40'] },
    meter: { x: 810, y: 120, l: 'Context used', i: 'chart', sub: '40k / 200k tokens', w: 200, v: 20 },
    sum: { k: 'text', x: 300, y: 300, w: 520, l: 'SUMMARY', t: 'Goal: migrate billing to v2. Done: schema, tests. Decided: keep old API until March. Next: update webhooks.' },
    notes: { k: 'db', x: 810, y: 300, l: 'Notes file', i: 'folder', sub: 'plan · decisions · todo', w: 210, h: 70 },
    model: { x: 300, y: 455, l: 'Model', i: 'llm', sub: 'next turn', w: 170 },
    out: { k: 'text', x: 740, y: 455, w: 400, l: 'RESULT', t: 'The session can go on, because the context stays small.' },
  },
  steps: [
    { tag: 'SETUP', n: 'Long sessions', h: 'Some sessions run for hours',
      p: ['A coding agent fixing a bug, a research assistant reading papers, a support chat that goes on all afternoon: these sessions run for **hundreds of turns**, many of them tool calls whose results (file contents, search hits, logs) are large.', 'Because the API is stateless, every turn resends the whole history. The history only grows.'],
      c: ['key', 'Long-session design is about one question: what from the past does the *next* call actually need?'],
      show: ['hist', 'meter', 'model'], f: [['hist', 'model', 'good', 'resent each turn']], m: ['40k', '$0.60', 'everything', 'good'] },
    { tag: 'PROBLEM', n: 'The wall', h: 'Problem 1: the window fills, the bill climbs',
      p: ['Suppose each turn adds about **1,500 tokens**. Turn 100 sends ~150k tokens of history. Summed over the session, turn n sends n × 1,500, so 100 turns send about 100 × 101 / 2 × 1,500 ≈ **7.6 million input tokens**: roughly **$23** at $3 per million, before caching.', 'Somewhere past that, the request exceeds the context window and fails outright.'],
      c: ['warn', 'Without management, total input grows with the *square* of the number of turns.'],
      o: { meter: { v: 92, sub: '184k / 200k tokens', s: 'bad' }, hist: { c: ['turn 1–30', 'turn 31–60', 'turn 61–90', 'turn 91–118', 'turn 119', 'turn 120'] } },
      f: [['hist', 'model', 'bad', '184k every turn']], d: ['- Quadratic cost, then a hard failure'], m: ['!184k', '!$23+', 'everything', 'slipping'] },
    { tag: 'PROBLEM', n: 'Rot', h: 'Problem 2: quality drops before the wall',
      p: ['Long before the limit, answers get worse. A 3,000-line file the agent read an hour ago, now outdated, is still there to be misread. Early wrong guesses that were later corrected still sit in the history. The instruction from turn 2 is buried under 150k tokens.', 'This gradual decline is often called **context rot**.'],
      c: ['warn', 'Symptoms: the agent repeats work it already did, re-asks answered questions, or uses an old version of a file.'],
      add: ['out'], o: { out: { s: 'bad', t: 'Edited the old version of billing.py it read at turn 12.' }, hist: { bad: [0, 1] } },
      f: [['hist', 'model', 'bad'], ['model', 'out', 'bad']], m: ['!184k', '$23+', 'muddled', '!worse'] },
    { tag: 'SOLUTION', n: 'Trim', h: 'Option 1: keep only the last N turns',
      p: ['The simplest fix is a **sliding window**: always send the system prompt plus the most recent N turns, and drop the rest.', 'It is cheap and predictable, but anything said early is simply gone: the user’s name, a constraint like "never touch the production database", the goal of the whole session.'],
      c: ['tip', 'Trimming is fine for casual chat. For task sessions, pin the important early facts so they survive.'],
      o: { hist: { dim: [0, 1, 2], bad: [], hl: [3, 4, 5] }, meter: { v: 30, sub: '60k / 200k tokens', s: '' }, out: { s: 'bad', t: 'Forgot the constraint from turn 3: "never touch prod".' } },
      f: [['hist', 'model', 'good', 'last N turns'], ['model', 'out', 'bad']], m: ['60k', '+cheaper', '!recent only', 'risky'] },
    { tag: 'SOLUTION', n: 'Clear results', h: 'Option 2: clear old tool results',
      p: ['In agent sessions most tokens are **tool results**: file dumps, search results, logs. Once the agent has acted on them, the raw output is rarely needed again, and it can be fetched again if it is.', 'Replace old results with a short placeholder ("[result of read_file billing.py cleared]") while keeping the tool calls, so the record of *what was done* survives. This is often the single biggest saving, and some providers offer it as a built-in context-editing option.'],
      c: ['key', 'Clear bulky, re-fetchable data first. Keep decisions and reasoning.'],
      o: { hist: { c: ['calls kept · results cleared', 'calls kept · results cleared', 'turn 21–30', 'turn 31–38', 'turn 39', 'turn 40'], dim: [], hl: [0, 1] }, meter: { v: 45, sub: '90k / 200k tokens' }, out: { s: 'good', t: 'Knows it read billing.py; re-reads the current version when needed.' } },
      f: [['hist', 'model', 'good', 'results cleared'], ['model', 'out', 'good']], m: ['90k', 'cheaper', '+what was done', 'good'] },
    { tag: 'SOLUTION', n: 'Summarise', h: 'Option 3: compaction (summarise and restart)',
      p: ['When the context reaches a threshold, say **75% of the window**, ask the model to write a structured summary: the goal, what has been done, decisions and their reasons, open problems, the next steps and any hard constraints. Then continue with *summary + recent turns* instead of the full history.', 'Several providers and agent frameworks now do this automatically (often called **compaction**). You can also do it yourself with one extra LLM call.'],
      c: ['key', 'A good summary is a hand-over note to a colleague who must continue the work tomorrow.'],
      add: ['sum'], o: { hist: { c: ['summary of turns 1–110', 'turn 111–118', 'turn 119', 'turn 120'], hl: [0] }, meter: { v: 8, sub: '16k / 200k tokens', s: 'good' } },
      f: [['hist', 'sum', 'acc2', 'compact at 75%'], ['sum', 'model', 'good'], ['model', 'out', 'good']], m: ['+16k', 'cheaper', '+key facts', 'good'] },
    { tag: 'SOLUTION', n: 'Offload', h: 'Option 4: write state to notes',
      p: ['Instead of trusting a summary to carry everything, the agent keeps **structured notes** outside the context: a plan file, a decisions log, a to-do list, progress on each sub-task. It reads the relevant note when needed and updates it as it goes.', 'Notes survive compaction, restarts and even a new session, and you can inspect them when debugging.'],
      c: ['tip', 'A plain `PLAN.md` with checkboxes is a surprisingly strong memory for agents.'],
      add: ['notes'], o: { notes: { s: 'good' }, out: { s: 'good', t: 'Read PLAN.md: 3 of 5 steps done; continuing with webhooks.' } },
      f: [['hist', 'sum', 'acc2'], ['sum', 'model', 'good'], ['notes', 'model', 'acc2', 'read when needed'], ['model', 'notes', 'acc2', 'update'], ['model', 'out', 'good']] },
    { tag: 'CASE', n: 'Numbers', h: 'Case: a 200-turn agent session, with and without compaction',
      p: ['An agent session runs **200 turns**, adding ~1,500 tokens each, on a 200k window. Without management it fails near turn 130, having sent ~12.7M input tokens (~$38 at $3/M).', 'With compaction at **150k** to a **6k** summary, the context saws between 6k and 150k. Average context is ~78k, so 200 turns send ~**15.6M** tokens (~$47) and the session *finishes*. Add clearing of tool results (say half of each turn’s tokens) and the average drops to ~40k: ~**8M** tokens, about **$24**. Prompt caching then discounts the stable part further.'],
      c: ['tip', 'Compaction alone mainly buys you *length*. Clearing tool results is what buys you *cost*.'],
      o: { meter: { v: 39, sub: 'avg 78k → 40k', s: 'good' }, sum: { t: '6k-token summary at every 150k. Tool results cleared after use.' }, out: { s: 'good', t: '200 turns completed · ~8M input tokens · ~$24 before caching.' } },
      table: [['Strategy', 'Finishes 200 turns?', 'Input tokens', 'Cost at $3/M'], ['Nothing', 'No, fails ~turn 130', '~12.7M (to failure)', '~$38'], ['Compact at 150k → 6k', 'Yes', '~15.6M', '~$47'], ['Compact + clear tool results', 'Yes', '~8M', '~$24']],
      m: ['40k avg', '+$24', 'key facts', '+good'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'What compaction can lose',
      p: ['**Dropped details**: the summary leaves out "the customer is on the legacy plan", and the next answer is wrong. **Drift**: after several rounds, the agent is working from a summary of a summary of a summary. **Cost spikes**: each compaction is an extra call over a large context, and it changes the prefix, which **invalidates the prompt cache**.', 'Keep the full raw transcript in your own storage, even if the model no longer sees it, so you can retrieve or audit it.'],
      c: ['warn', 'Write the summary prompt like a checklist (goal, constraints, decisions, open items, files touched) and test that critical facts survive.'],
      o: { sum: { s: 'bad', t: 'Goal: migrate billing. Done: schema. (Lost: "keep old API until March".)' }, out: { s: 'bad', t: 'Removed the old API, breaking 40 customers.' }, meter: { s: '' } },
      f: [['hist', 'sum', 'bad', 'lossy'], ['sum', 'model', 'bad'], ['model', 'out', 'bad']], d: ['- Lost constraints, summary drift, cache resets'], m: ['16k', '$24', '!lost one', '!wrong'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When compaction is the wrong tool',
      p: ['**Short chats** never get near the limit; leave them alone. When **exact wording matters** (legal transcripts, interview records), don’t summarise: store the transcript and retrieve the relevant passages. And when a task is finished, often the best move is a **fresh session** that starts from a short hand-over note, not a compacted old one.'],
      c: ['tip', 'Interview angle: give the four options (trim, clear tool results, summarise, offload to notes), the trigger threshold, and how you test that key facts survive.'],
      o: { sum: { s: '', t: 'Hand-over note: goal, state, next step. Start a new session from it.' }, out: { s: 'good', t: 'Exact wording needed → store and retrieve, don’t summarise.' }, meter: { v: 3, sub: '6k / 200k (fresh session)', s: 'good' } },
      f: [['sum', 'model', 'good', 'new session'], ['notes', 'model', 'acc2'], ['model', 'out', 'good']],
      table: [['Situation', 'Do this'], ['Short chat', 'Nothing'], ['Long agent run', 'Clear tool results + compaction + notes'], ['Exact records matter', 'Store and retrieve, no summaries'], ['Task finished', 'Fresh session from a hand-over note']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: long sessions',
      table: [['Technique', 'Saves', 'Risk'], ['Trim (last N turns)', 'Tokens, simply', 'Forgets early facts'], ['Clear tool results', 'Most tokens in agent runs', 'Re-fetch needed'], ['Summarise (compaction)', 'Lets sessions run on', 'Dropped details, drift'], ['Notes / memory', 'State across compactions', 'Notes can go stale'], ['Fresh session', 'Everything', 'Needs a good hand-over']],
      c: ['tip', 'Keep context small on purpose, keep the full log outside the model, and test what survives.'],
      o: { sum: { s: 'good', t: 'Goal: migrate billing to v2. Done: schema, tests. Decided: keep old API until March. Next: update webhooks.' }, out: { s: 'good', t: 'The session can go on, because the context stays small.' }, meter: { v: 20, sub: '40k / 200k tokens', s: 'good' }, hist: { c: ['summary', 'calls kept · results cleared', 'turn 39', 'turn 40'], hl: [0], bad: [], dim: [] } },
      f: [['hist', 'sum', 'acc2'], ['sum', 'model', 'good'], ['notes', 'model', 'acc2'], ['model', 'out', 'good']], m: ['40k', '$24', 'key facts', 'good'] },
  ],
  code: { title: 'PYTHON · A SIMPLE COMPACTION STEP', src: `SUMMARY_PROMPT = """Write a hand-over note for whoever continues this session.
Include, as short bullet lists:
- Goal
- Hard constraints (things that must or must not be done)
- Decisions made and why
- Work completed (files touched, results)
- Open problems and next steps
Do not drop any constraint."""

def maybe_compact(history, count_tokens, call_llm, window=200_000, keep_recent=8):
    if count_tokens(history) < 0.75 * window:
        return history                                   # nothing to do yet
    old, recent = history[:-keep_recent], history[-keep_recent:]
    note = call_llm(old + [{"role": "user", "content": SUMMARY_PROMPT}])
    archive(old)                                         # keep the raw log outside the model
    return [{"role": "user", "content": "<handover>\\n" + note + "\\n</handover>"},
            {"role": "assistant", "content": "Understood. Continuing from the hand-over note."}] + recent` },
  quiz: [
    ['In a long agent run, what usually takes most of the context?', ['The system prompt', 'Tool results such as file contents and search output', 'The user’s messages'], 1, 'Bulky tool output dominates; clearing it after use saves the most.'],
    ['A main risk of compaction is…', ['It makes requests slower forever', 'The summary drops a critical constraint', 'It needs a bigger model'], 1, 'Summaries are lossy; test that key facts survive.'],
    ['For a finished task, a good way to continue new work is…', ['Keep compacting the old session', 'Start a fresh session from a short hand-over note', 'Delete all notes'], 1, 'Fresh context plus a hand-over is clean and cheap.'],
  ],
},

'provider-caching-batch': {
  min: 11,
  learn: ['Explain how provider prompt caching reuses a prefix', 'Know the typical cache write and read prices', 'Find and fix silent cache misses', 'Use batch APIs for work that can wait', 'Calculate savings for a real workload'],
  met: ['Prefix reused', 'Input cost', 'Time to first token', 'Turnaround'],
  nodes: {
    req1: { k: 'text', x: 220, y: 110, w: 380, l: 'REQUEST 1', t: '[system 8k][tools 2k][manual 40k] + question A' },
    req2: { k: 'text', x: 220, y: 250, w: 380, l: 'REQUEST 2', t: '[system 8k][tools 2k][manual 40k] + question B' },
    cache: { k: 'db', x: 620, y: 180, l: 'Prefix cache', i: 'db', sub: 'state for 50k tokens', w: 200, h: 80 },
    model: { x: 870, y: 180, l: 'Model', i: 'llm', sub: 'skips cached prefix', w: 190 },
    batch: { k: 'db', x: 220, y: 425, l: 'Batch file', i: 'folder', sub: '10,000 requests', w: 200, h: 70 },
    queue: { x: 620, y: 425, l: 'Batch API', i: 'clock', sub: 'results within 24 h', w: 210 },
    bill: { k: 'text', x: 870, y: 425, w: 220, l: 'BILL', t: '50% off standard prices' },
  },
  steps: [
    { tag: 'SETUP', n: 'Same prefix', h: 'You keep sending the same 50,000 tokens',
      p: ['A documentation assistant sends, on every question, the same system prompt, the same tool definitions and the same 40k-token product manual, followed by a short question that differs.', 'The model reprocesses that identical prefix every time. You pay full price for it every time, and the user waits for it every time.'],
      c: ['key', 'Most real prompts are a big **stable prefix** plus a small **changing suffix**. Providers can reuse the prefix.'],
      show: ['req1', 'req2', 'model'], f: [['req1', 'model', 'bad', '50k, full price'], ['req2', 'model', 'bad', '50k again']], m: ['0%', '!$0.15', '!3.0 s', 'live'] },
    { tag: 'CONCEPT', n: 'How it works', h: 'Prompt caching: reuse the computed prefix',
      p: ['When the model reads a prompt it computes internal state for every token (the KV cache, Module 26). With **prompt caching**, the provider keeps that state for a prefix for a few minutes. A later request whose beginning is **byte-for-byte identical** skips recomputing it.', 'Result: the cached part is billed at a steep discount and the first token arrives sooner, because only the new suffix needs processing.'],
      c: ['tip', 'The match is on an exact prefix: same tokens, same order, from the very first token.'],
      add: ['cache'], f: [['req1', 'cache', 'acc2', 'write 50k'], ['req2', 'cache', 'good', 'hit: same prefix'], ['cache', 'model', 'good']],
      m: ['+98%', '+$0.02', '+0.8 s', 'live'] },
    { tag: 'CONCEPT', n: 'Prices', h: 'What caching costs and saves',
      p: ['Pricing differs by provider; always check the current pricing page. Typical shapes: **Anthropic** marks cache points explicitly; writing to the cache costs about **1.25×** the normal input price (5-minute lifetime) or **2×** (1-hour), and reading costs about **0.1×** or less. **OpenAI** caches automatically for prompts of **1,024+ tokens**, with cached input billed at a discount that ranges from 50% to 90% depending on the model. **Google Gemini** offers both implicit and explicit context caching.', 'Caches expire after a few minutes without use, and each provider has a minimum cacheable length.'],
      c: ['key', 'With a 0.1× read price, a prefix used twice within its lifetime already costs less than sending it twice uncached (1.25 + 0.1 = 1.35 vs 2).'],
      o: { cache: { sub: 'write 1.25× · read ~0.1×', p: 'lifetime: minutes' } },
      table: [['Provider', 'How it caches', 'Discount on cached input'], ['Anthropic', 'Explicit cache_control markers', 'Reads ~90%+ off; writes cost extra'], ['OpenAI', 'Automatic, prompts ≥ 1,024 tokens', '50–90% off, by model'], ['Google Gemini', 'Implicit + explicit caches', 'Discounted reads; storage fee for explicit']] },
    { tag: 'PROBLEM', n: 'Silent misses', h: 'Why your cache hit rate is zero',
      p: ['Any change in the prefix breaks the match from that point on. Classic culprits: a **timestamp** or request ID at the top of the system prompt, **tool definitions in a different order** each call, a JSON object serialised with **unsorted keys**, user-specific text placed *before* the shared manual, or traffic so sparse that the cache **expires** between requests.', 'There is no error. You just pay full price and see no speed-up.'],
      c: ['warn', 'One `Today is 2026-12-04 14:03:17` at the top of the system prompt disables caching for everything after it.'],
      o: { req1: { t: '[Now: 14:03:17][system 8k][tools 2k][manual 40k] + question A' }, req2: { s: 'bad', t: '[Now: 14:03:22][system 8k]… ← differs at token 3: cache miss' }, cache: { s: 'bad', p: null } },
      f: [['req1', 'cache', 'acc2', 'write'], ['req2', 'cache', 'bad', 'miss'], ['req2', 'model', 'bad', 'full price']], d: ['- Volatile text at the top breaks every hit'], m: ['!0%', '!$0.15', '!3.0 s', 'live'] },
    { tag: 'SOLUTION', n: 'Design the prefix', h: 'Stable first, volatile last, then verify',
      p: ['Order the prompt from most stable to least: tools → system prompt → reference documents → conversation history → the new message. Move timestamps and user names to the end. Serialise deterministically. Place the cache marker (where the API uses one) at the end of the stable part.', 'Then **verify**: the usage block reports cached tokens read and written. If cached reads stay at zero across repeat requests, something in the prefix is changing.'],
      c: ['tip', 'Log the cached-tokens field next to input tokens on every call. A hit-rate graph catches regressions the day a teammate adds a timestamp.'],
      o: { req1: { s: '', t: '[tools][system][manual 40k] | ‹cache point› | history + question A' }, req2: { s: 'good', t: '[tools][system][manual 40k] | ‹cache point› | history + question B' }, cache: { s: 'good', p: 'usage: cache_read 50,000' } },
      f: [['req1', 'cache', 'acc2', 'write'], ['req2', 'cache', 'good', 'hit'], ['cache', 'model', 'good']], m: ['+98%', '+$0.02', '+0.8 s', 'live'] },
    { tag: 'CASE', n: 'Numbers', h: 'Case: 1,000 questions a day over one manual',
      p: ['Prefix **50,000** tokens, question ~100 tokens, **1,000** questions a day arriving often enough to keep a 5-minute cache warm. Base input price **$3 per million**.', 'Uncached: 1,000 × 50k = 50M tokens = **$150/day**. Cached: one write, 50k × 1.25 × $3/M ≈ $0.19, plus 999 reads at 0.1×, 999 × 50k × $0.30/M ≈ $15.0. About **$15/day: a 90% saving**, and time to first token falls because 50k tokens are not reprocessed. Over a month that is roughly $4,500 → $450.'],
      c: ['key', 'For chat and agents, the growing history is a prefix too: cache it and each turn pays full price only for what is new.'],
      o: { cache: { p: '1 write + 999 reads' }, req2: { t: '[tools][system][manual 40k] | ‹cache point› | question #999' } },
      table: [['', 'Uncached', 'Cached'], ['Prefix tokens per day', '50M at full price', '50k write + 49.95M read'], ['Price', '$3.00/M', '$3.75/M write · $0.30/M read'], ['Daily cost', '$150', '≈ $15'], ['Monthly cost', '≈ $4,500', '≈ $450']],
      m: ['99.9%', '+$15/day', '+faster', 'live'] },
    { tag: 'CONCEPT', n: 'Batch APIs', h: 'Batch APIs: half price if you can wait',
      p: ['Not every job needs an answer in seconds: nightly ticket tagging, re-embedding a corpus, generating eval answers, summarising yesterday’s calls. **Batch APIs** (OpenAI, Anthropic and Google all offer one) take a file of many requests, process them when capacity is free, and return results **within 24 hours**, usually much sooner.', 'The price is typically **50% of standard**, and batch traffic has its own, larger rate limits.'],
      c: ['tip', 'Batch and caching stack: identical prefixes inside a batch can still be cache hits.'],
      add: ['batch', 'queue', 'bill'], o: { cache: { p: null } },
      f: [['batch', 'queue', 'good', 'upload 10k'], ['queue', 'bill', 'good', 'results file']], m: ['—', '+50% off', 'n/a', '!≤ 24 h'] },
    { tag: 'CONCEPT', n: 'Batch maths', h: 'A nightly job, priced both ways',
      p: ['Each night, **200,000** support tickets are classified: ~800 input and ~50 output tokens each, at $3 / $15 per million.', 'Standard API: 160M input tokens ($480) + 10M output tokens ($150) = **$630 a night**. Batch at 50%: **$315**. If the 600-token instruction block is cached too, the input part shrinks further. Over a year the batch choice alone saves about **$115,000**.'],
      c: ['key', 'Ask of every LLM workload: does a human wait for this answer? If not, it probably belongs in a batch.'],
      o: { batch: { sub: '200,000 tickets' }, bill: { t: 'Standard $630/night → batch $315/night' } },
      table: [['', 'Standard', 'Batch (50%)'], ['Input: 160M tokens', '$480', '$240'], ['Output: 10M tokens', '$150', '$75'], ['Per night', '$630', '$315'], ['Per year', '≈ $230k', '≈ $115k']],
      f: [['batch', 'queue', 'good', '200k requests'], ['queue', 'bill', 'good']] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'Where caching and batching bite',
      p: ['**Caching**: bursty traffic lets the cache expire, so you keep paying the write premium without reads; caching one-off prompts costs *more* than not caching; prefix changes from a deploy reset everything. **Batching**: results come back **in any order** (match them by your own `custom_id`, never by position); some requests fail or expire and must be resubmitted; and a 24-hour worst case breaks anything with a deadline.'],
      c: ['warn', 'Never index batch results by line number. Key every request with an ID you can join on.'],
      o: { cache: { s: 'bad', sub: 'expired between bursts' }, bill: { s: 'bad', t: '1.9% of requests errored; results out of order' } },
      f: [['batch', 'queue', 'good'], ['queue', 'bill', 'bad', 'partial'], ['req2', 'cache', 'bad', 'expired']], d: ['- Expiry, write premiums, out-of-order and failed results'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When to skip caching or batching',
      p: ['**Skip caching** when prompts are short (below the provider’s minimum), when every request has a different prefix, or when requests for the same prefix are hours apart. **Skip batching** for anything a user is waiting for, for pipelines where step 2 needs step 1’s answer within minutes, and for small volumes where the saving is a few cents.'],
      c: ['tip', 'Interview angle: "how would you cut our LLM bill?" → measure usage by feature, then caching (free win), batching (for non-interactive work), then context trimming and model choice.'],
      o: { cache: { s: '', sub: 'state for 50k tokens' }, bill: { s: '', t: 'User waiting? → live API. Can wait hours? → batch.' } },
      f: [['req1', 'model', 'dim', 'short prompt: no cache'], ['batch', 'queue', 'dim', 'small job: not worth it']],
      table: [['Workload', 'Caching', 'Batch'], ['Chat with long system prompt', '✓', '✗'], ['Agent loop', '✓ (history prefix)', '✗'], ['Nightly classification', '✓ if shared instructions', '✓'], ['One-off short prompts', '✗', 'Only if large volume']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: caching and batch APIs',
      table: [['', 'Prompt caching', 'Batch API'], ['Saves on', 'Repeated prefixes', 'Any work that can wait'], ['Typical discount', 'Cached reads ~50–90%+ off', '~50% off'], ['Latency', 'Faster first token', 'Up to 24 h'], ['Must get right', 'Byte-identical prefix, TTL', 'Match by custom_id, retry failures'], ['Verify with', 'Cached-token usage fields', 'Batch status + per-request results']],
      c: ['tip', 'Caching is the free win for live traffic; batching is the free win for offline traffic. Use both.'],
      o: { req2: { s: 'good', t: '[tools][system][manual 40k] | ‹cache point› | history + question B' }, cache: { s: 'good', sub: 'write 1.25× · read ~0.1×' }, bill: { s: 'good', t: '50% off standard prices' }, batch: { sub: '10,000 requests' } },
      f: [['req1', 'cache', 'acc2'], ['req2', 'cache', 'good'], ['cache', 'model', 'good'], ['batch', 'queue', 'good'], ['queue', 'bill', 'good']], m: ['98%', '-90%', 'faster', '≤ 24 h'] },
  ],
  code: { title: 'PYTHON · ANTHROPIC SDK · CACHE A PREFIX, THEN BATCH', src: `import anthropic
client = anthropic.Anthropic()
MANUAL = open("manual.md").read()            # ~40k tokens, identical on every call

def ask(question):
    resp = client.messages.create(
        model="claude-sonnet-5-5", max_tokens=1024,
        system=[{"type": "text", "text": "Answer from the manual only.\\n\\n" + MANUAL,
                 "cache_control": {"type": "ephemeral"}}],          # cache everything up to here
        messages=[{"role": "user", "content": question}],          # volatile part goes last
    )
    u = resp.usage
    print("read from cache:", u.cache_read_input_tokens, "written:", u.cache_creation_input_tokens)
    return resp.content[0].text

# Batch: many independent requests, results within 24 h at a discount
batch = client.messages.batches.create(requests=[
    {"custom_id": f"ticket-{t['id']}",                              # join results on this
     "params": {"model": "claude-haiku-5-5", "max_tokens": 50,
                "messages": [{"role": "user", "content": "Label this ticket: " + t["text"]}]}}
    for t in tickets
])
# later: poll client.messages.batches.retrieve(batch.id) until processing_status == "ended",
# then iterate client.messages.batches.results(batch.id) and match on result.custom_id` },
  quiz: [
    ['A timestamp sits at the top of your system prompt. What happens to caching?', ['Nothing', 'Every request misses the cache after that point', 'It caches only the timestamp'], 1, 'Caching needs an identical prefix; a changing first line breaks it.'],
    ['Which job fits a batch API?', ['A live chat reply', 'Re-labelling 500k old tickets overnight', 'A voice assistant'], 1, 'Nobody waits, so trade latency for a ~50% discount.'],
    ['How should you match batch results to inputs?', ['By line order', 'By a custom_id you set on each request', 'By output length'], 1, 'Results may come back in any order.'],
  ],
},

'rate-limits-retries': {
  min: 12,
  learn: ['Read rate limits in requests and tokens per minute', 'Decide which errors to retry and which never to', 'Implement exponential backoff with jitter and timeouts', 'Add a fallback provider and a circuit breaker', 'Estimate failures during an outage with and without retries'],
  met: ['Success rate', 'p95 latency', 'Extra cost', 'Users affected'],
  nodes: {
    app: { x: 110, y: 140, l: 'Your app', i: 'code', sub: '50 requests / s', w: 170 },
    gw: { x: 385, y: 140, l: 'Retry layer', i: 'route', sub: 'backoff · timeouts', w: 190 },
    p1: { x: 690, y: 90, l: 'Provider A', i: 'server', sub: 'primary', w: 180 },
    p2: { x: 690, y: 250, l: 'Provider B', i: 'server', sub: 'fallback', w: 180 },
    log: { k: 'text', x: 380, y: 335, w: 420, l: 'WHAT HAPPENED', t: '200 OK · 200 OK · 429 rate_limit · 200 OK · 529 overloaded' },
    limits: { k: 'chips', x: 500, y: 465, w: 560, l: 'YOUR LIMITS (per model)', c: ['4,000 requests/min', '2M input tokens/min', '400k output tokens/min'] },
  },
  steps: [
    { tag: 'SETUP', n: 'Things fail', h: 'At scale, errors are normal traffic',
      p: ['At 50 requests a second you make 4.3 million calls a day. Even a 99.9% success rate leaves **4,300 failures a day**: rate-limit rejections, overloaded servers, timeouts, dropped connections.', 'A production LLM feature is judged by how it behaves on those calls: does the user see an error, a long hang, or a slightly slower but correct answer?'],
      c: ['key', 'Design for failure from day one: limits, retries, timeouts, fallbacks and monitoring.'],
      show: ['app', 'p1', 'log'], f: [['app', 'p1', 'good', 'direct calls']], m: ['99.0%', '2.1 s', '0%', '!43k/day'] },
    { tag: 'CONCEPT', n: 'Rate limits', h: 'How providers limit you',
      p: ['Providers cap usage per organisation and per model, usually in **requests per minute (RPM)** and **tokens per minute (TPM)**, often split into input and output tokens, plus sometimes a daily or monthly spend cap. Limits rise with your usage tier.', 'Exceed one and you get HTTP **429**, often with a `retry-after` header saying how long to wait. Response headers also report how much of each limit remains, which lets you slow down *before* hitting it.'],
      c: ['tip', 'Big prompts hit the token limit long before the request limit: 2M input tokens/min is only 40 requests/min at 50k tokens each.'],
      add: ['limits'], o: { log: { t: '429 rate_limit_error · retry-after: 7' } },
      f: [['app', 'p1', 'good'], ['p1', 'log', 'bad', '429']], m: ['97%', '2.1 s', '0%', '!3%'] },
    { tag: 'PROBLEM', n: 'Naive retries', h: 'Retrying immediately makes it worse',
      p: ['The obvious fix, retry at once in a loop, turns a brief overload into a disaster: every client hammers the struggling server at the same moment (a **retry storm** or thundering herd), so it stays overloaded for longer.', 'Retrying the wrong errors is wasted work too. A **400** (bad request), **401/403** (auth) or a too-long prompt will fail the same way every time.'],
      c: ['warn', 'Unbounded, immediate retries can multiply your traffic several times over during an incident.'],
      o: { log: { s: 'bad', t: '529 → retry → 529 → retry → 529 … ×5 per request, all at once' }, p1: { s: 'bad', v: 100, sub: 'overloaded' } },
      f: [['app', 'p1', 'bad', '×5 traffic']], d: ['- Storms, wasted retries on permanent errors'], m: ['!80%', '!9 s', '!+400%', '!20%'] },
    { tag: 'SOLUTION', n: 'Backoff', h: 'Exponential backoff with jitter',
      p: ['Wait longer after each failure: about 1 s, then 2 s, 4 s, 8 s, capped at a maximum and a fixed number of attempts (say 4). Add **jitter**, a random part of the wait, so thousands of clients don’t retry in lockstep. If the server sends `retry-after`, honour it.', 'Retry only **transient** errors: 408, 409, 429, 500, 502, 503, 504, 529 and network errors. Fail fast on everything else.'],
      c: ['tip', 'Most official SDKs already retry transient errors a couple of times with backoff. Know your SDK’s defaults before adding your own layer on top.'],
      add: ['gw'], o: { p1: { s: '', v: 70, sub: 'primary' }, log: { s: 'good', t: '529 → wait 0.7 s → 529 → wait 1.6 s → 200 OK' } },
      f: [['app', 'gw', 'good'], ['gw', 'p1', 'good', 'spaced retries']],
      table: [['Error', 'Retry?', 'Why'], ['429 rate limit', 'Yes, after retry-after', 'Capacity frees up'], ['500, 502, 503, 504, 529', 'Yes, with backoff', 'Transient server trouble'], ['Network / timeout', 'Yes', 'Usually transient'], ['400, 413 (bad / too long)', 'No', 'Same request fails again'], ['401, 403 (auth)', 'No', 'Fix the credentials']],
      m: ['99.6%', '2.8 s', '+3%', '0.4%'] },
    { tag: 'SOLUTION', n: 'Timeouts', h: 'Set timeouts that fit the request',
      p: ['A call with no timeout can hang a worker for many minutes. But LLM calls are legitimately slow when outputs are long, so one global 10-second timeout kills good requests.', 'Size timeouts to the expected output (a 50-token label: 15 s; a 4,000-token report: a few minutes, or stream it). With streaming, use two clocks: a **time-to-first-token** timeout and an **idle** timeout between chunks.'],
      c: ['warn', 'Retries multiply wall time: 4 attempts × 30 s timeout is 2 minutes of waiting. Cap the *total* time too.'],
      o: { gw: { sub: 'TTFT 10 s · idle 20 s · total 60 s' }, log: { s: '', t: 'stream stalled 20 s → abort → retry → 200 OK in 3.2 s' } },
      f: [['app', 'gw', 'good'], ['gw', 'p1', 'good', 'timeout per call']], m: ['99.7%', '3.0 s', '+3%', '0.3%'] },
    { tag: 'CONCEPT', n: 'Idempotency', h: 'Retries must not double the side effects',
      p: ['An LLM call itself has no side effects, so retrying it is safe (you just pay twice). But your *pipeline* often does: the model calls a tool that sends an email, creates a ticket or issues a refund. If the response is lost after the action ran and you retry the whole step, the action can happen **twice**.', 'Give each action an **idempotency key** (for example the conversation ID plus step number), and have the tool ignore a key it has already processed.'],
      c: ['key', 'Retry the model freely; make every action it can trigger idempotent.'],
      o: { log: { s: 'bad', t: 'refund(order 4471) ran, response lost, retried → refunded twice' } },
      f: [['app', 'gw', 'good'], ['gw', 'p1', 'bad', 'retry after action']], m: ['99.7%', '3.0 s', '!refund ×2', '0.3%'] },
    { tag: 'SOLUTION', n: 'Fallbacks', h: 'A second provider and a circuit breaker',
      p: ['When the primary keeps failing, route to a **fallback**: another region, another model from the same provider, or another provider. A **circuit breaker** makes this automatic: after, say, 20 failures in 30 seconds it "opens" and sends all traffic to the fallback for a while, then lets a few test requests through to see whether the primary has recovered.', 'This avoids every request first waiting through retries against a provider that is clearly down.'],
      c: ['warn', 'The fallback model must have been tested with your prompts and evals. A different model may break your output format.'],
      add: ['p2'], o: { p1: { s: 'bad', v: 'DOWN', sub: 'breaker open' }, p2: { s: 'good', sub: 'serving traffic' }, log: { s: 'good', t: 'A failing → breaker open 30 s → B serves → probe A → close' } },
      f: [['app', 'gw', 'good'], ['gw', 'p1', 'dim', 'probe only'], ['gw', 'p2', 'good', 'all traffic']], m: ['+99.9%', '3.4 s', '+5%', '+0.1%'] },
    { tag: 'CASE', n: 'Outage hour', h: 'Case: a 40-minute partial outage, three ways',
      p: ['Your app sends **50 requests/s**. Provider A returns overloaded errors for **20%** of requests for **40 minutes**: 120,000 requests, 24,000 first-attempt failures.', '**No retries**: 24,000 users see an error. **Backoff, up to 3 retries** (4 attempts), assuming failures are independent: 0.2⁴ = 0.16% still fail, about **190 requests**, at the price of ~25% more calls and a slower p95. **Retries + fallback**: the breaker trips, provider B absorbs the load, failures drop to near **zero**.'],
      c: ['tip', 'The independence assumption is optimistic: during real incidents failures cluster, which is why the fallback matters.'],
      o: { log: { s: '', t: '40 min × 50 req/s = 120,000 requests · 20% fail on first try' }, p1: { v: 80, s: 'bad', sub: '20% errors' } },
      table: [['Strategy', 'Failed requests', 'Extra calls', 'User impact'], ['No retries', '24,000 (20%)', '0', 'Errors'], ['Backoff, 4 attempts', '≈ 190 (0.16%)', '≈ +30,000', 'Slower p95'], ['Retries + fallback', '≈ 0', 'Some, to B', 'Barely noticed']],
      f: [['app', 'gw', 'good'], ['gw', 'p1', 'bad', '20% fail'], ['gw', 'p2', 'good', 'fallback']], m: ['99.99%', '3.6 s', '+25%', '+≈ 0'] },
    { tag: 'SOLUTION', n: 'Throttle', h: 'Stay under the limit on your side',
      p: ['Better than handling 429s is not causing them. A client-side **token bucket** tracks your RPM and TPM (estimate tokens before sending) and queues requests that would exceed them.', 'Give queues **priorities**: interactive chat first, background jobs (re-embedding, evals) only with spare capacity, or moved to the batch API entirely.'],
      c: ['tip', 'Use the remaining-limit response headers to adapt the bucket to your real, current limits.'],
      o: { gw: { l: 'Throttle + retry', sub: 'token bucket · priorities' }, p1: { s: '', v: 75, sub: 'primary' }, p2: { s: '', sub: 'fallback' }, limits: { hl: [1] }, log: { s: 'good', t: 'chat: sent now · nightly re-embed: queued until 02:00' } },
      f: [['app', 'gw', 'good', 'queue'], ['gw', 'p1', 'good', 'under TPM']], m: ['99.9%', '2.6 s', '+1%', '0.1%'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'When resilience features backfire',
      p: ['**Retry storms** when every layer retries (SDK × your code × the queue: 3 × 4 × 3 = 36 attempts). **Silent quality drops** when a fallback model quietly answers worse and nobody notices. **Cost spikes** from retrying long prompts. **Stuck circuit breakers** that never close again.', 'All four are invisible without metrics: error rate by status code, retries per request, fallback share, p95 latency and cost per feature.'],
      c: ['warn', 'Retry in exactly one layer, and alert when the fallback share rises above a few percent.'],
      o: { gw: { l: 'Retry layer', sub: 'SDK 3 × app 4 × queue 3' }, log: { s: 'bad', t: '36 attempts for one request · fallback answered 18% of traffic, unnoticed' }, p2: { s: 'bad', sub: 'format drift' } },
      f: [['app', 'gw', 'bad', 'nested retries'], ['gw', 'p1', 'bad'], ['gw', 'p2', 'bad', 'quiet quality drop']], d: ['- Nested retries, hidden fallback, cost spikes'], m: ['99.9%', '!12 s', '!+60%', '0.1%'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to retry or fall back',
      p: ['**Don’t retry** client errors (400, 401, 403, 413), refusals or content-policy stops: the same request gets the same answer. **Don’t retry past the user’s patience**: for a live chat, after ~10–15 seconds show a clear message and let them try again. **Don’t fall back silently** where a specific model was reviewed and approved (regulated or contractual settings); fail closed instead.'],
      c: ['tip', 'Interview angle: walk through limits → which errors are retryable → backoff with jitter → timeouts → idempotency → fallback with circuit breaker → metrics.'],
      o: { log: { s: '', t: '400 prompt too long → no retry: trim context, then resend' }, p2: { s: 'dim', sub: 'not approved for this flow' }, gw: { l: 'Retry layer', sub: 'one layer only' } },
      f: [['app', 'gw', 'good'], ['gw', 'p1', 'good'], ['gw', 'p2', 'dim', 'not allowed']],
      table: [['Situation', 'Do'], ['400 / 413 / auth error', 'Fix the request, never retry'], ['Refusal stop reason', 'Handle in the product, don’t loop'], ['User waiting > 10–15 s', 'Fail fast with a clear message'], ['Model approval required', 'No silent fallback; fail closed']], m: ['99.9%', '2.6 s', '+1%', '0.1%'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: rate limits, retries and fallbacks',
      table: [['Piece', 'Rule of thumb'], ['Limits', 'RPM + input/output TPM per model; read the headers'], ['Retry', 'Only transient errors; backoff + jitter; honour retry-after'], ['Timeouts', 'Sized per request; TTFT + idle for streams; cap total'], ['Idempotency', 'Keys on every side-effecting action'], ['Fallback', 'Tested model + circuit breaker'], ['Throttle', 'Token bucket, priorities, batch the background work']],
      c: ['tip', 'Resilience is a set of small, boring rules. Together they turn provider incidents into a slightly slower afternoon.'],
      o: { gw: { l: 'Retry layer', sub: 'backoff · timeouts' }, p1: { s: 'good', v: 60, sub: 'primary' }, p2: { s: 'good', sub: 'fallback' }, log: { s: 'good', t: '200 OK · 429 → wait 7 s → 200 OK · breaker closed' }, limits: { hl: [] } },
      f: [['app', 'gw', 'good'], ['gw', 'p1', 'good'], ['gw', 'p2', 'dim', 'standby']], m: ['99.99%', '2.4 s', '+2%', '≈ 0'] },
  ],
  code: { title: 'PYTHON · BACKOFF WITH JITTER, THEN A FALLBACK', src: `import random, time
import anthropic

client = anthropic.Anthropic(max_retries=0, timeout=60.0)   # we own retries: exactly one layer
RETRYABLE = {408, 409, 429, 500, 502, 503, 504, 529}

def call_with_retry(params, attempts=4, base=1.0, cap=20.0):
    for i in range(attempts):
        try:
            return client.messages.create(**params)
        except anthropic.APIStatusError as e:
            if e.status_code not in RETRYABLE or i == attempts - 1:
                raise                                    # permanent error, or out of attempts
            wait = e.response.headers.get("retry-after")
        except anthropic.APIConnectionError:             # network errors and timeouts
            if i == attempts - 1:
                raise
            wait = None
        time.sleep(float(wait) if wait else random.uniform(0, min(cap, base * 2 ** i)))

def answer(params, call_fallback):
    try:
        return call_with_retry(params)
    except (anthropic.RateLimitError, anthropic.InternalServerError, anthropic.APIConnectionError):
        return call_fallback(params)    # another region or provider, tested with these prompts` },
  quiz: [
    ['Which error should you NOT retry?', ['429 rate limit', '529 overloaded', '400 invalid request'], 2, 'A bad request fails the same way every time.'],
    ['Why add jitter to backoff?', ['To make retries faster', 'So many clients don’t retry at the same instant', 'To reduce token use'], 1, 'Randomised waits break up synchronised retry storms.'],
    ['A tool call issued a refund, the response was lost, and the step was retried. What prevents a double refund?', ['A longer timeout', 'An idempotency key on the refund action', 'Lower temperature'], 1, 'The tool recognises the repeated key and does nothing the second time.'],
  ],
},
};
