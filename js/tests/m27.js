// Test Yourself · Module 27 · APIs & Context Engineering
export default {
'llm-apis': [
  ['m', 'What are the core ingredients of a chat API request?', ['Model, optional system prompt, list of messages and an output cap', 'Model weights, tokenizer and GPU id', 'Only the latest user message', 'A session id the provider uses to recall history'], 0, 'Every provider shape boils down to model, system, messages and max_tokens.'],
  ['m', 'Which role carries the developer’s standing rules?', ['tool', 'user', 'assistant', 'system'], 3, 'System holds persona, rules and format; users should not be able to change it.'],
  ['m', 'Where should the task data a user supplies go?', ['In max_tokens', 'In the system prompt', 'In the user turn', 'In the stop sequences'], 2, 'Rules in system, task and data in the user turn.'],
  ['m', 'Why must you resend the whole history on every turn?', ['Providers charge less for repeated text', 'Chat APIs are stateless and remember nothing between calls', 'The model needs it to load its weights', 'It is required only for streaming'], 1, 'Each request is independent: to continue a conversation, you send it all again.'],
  ['m', 'What happens to cost per turn as a chat gets longer?', ['It grows, because the history is input on every call', 'It stays flat', 'It falls as the model learns the user', 'It only grows if streaming is on'], 0, 'Turn 20 carries all 19 earlier exchanges as input tokens.'],
  ['m', 'Is the model told about the max_tokens value?', ['Only for reasoning models', 'Yes, it plans its answer to fit', 'Only when streaming', 'No: generation is simply cut off at the cap'], 3, 'max_tokens is a hard cap, not an instruction.'],
  ['m', 'A response has stop reason max_tokens (or length). What does it mean?', ['The model wants to call a tool', 'The answer is complete', 'The output was cut off at the cap and may be incomplete', 'The model refused'], 2, 'Truncation: maybe mid-sentence or mid-JSON.'],
  ['m', 'Stop reason tool_use / tool_calls means…', ['The model finished normally', 'The model is waiting for you to run a function and send the result', 'The request was rate-limited', 'The output was truncated'], 1, 'You execute the tool and continue the conversation.'],
  ['m', 'What should code do before using a response’s content?', ['Branch on the stop reason', 'Count the words', 'Lower the temperature', 'Check the model name'], 0, 'Ignoring the stop reason is how half a JSON object reaches your parser.'],
  ['m', 'What does streaming improve?', ['Output quality', 'Total generation time', 'Token price', 'Time to first token'], 3, 'Same total work; the user sees text sooner.'],
  ['m', 'Which metric matters most for chat UX?', ['Total batch throughput', 'Time to first token (TTFT)', 'Embedding dimension', 'Number of stop sequences'], 1, 'Perceived wait is dominated by when the first words appear.'],
  ['m', 'How is the cost of one call computed from the usage block?', ['output tokens only', 'total characters × flat rate', 'input tokens × input price + output tokens × output price', 'requests × fixed fee'], 2, 'Input and output are priced separately; output is usually pricier.'],
  ['m', 'How do you find which feature of your product is expensive?', ['Lower max_tokens everywhere', 'Read the monthly invoice', 'Ask the provider', 'Log usage on every call, tagged by feature and user'], 3, 'Per-call usage logs are the only reliable meter.'],
  ['m', 'In the support-bot case, what dominated the bill?', ['Input: the repeated system prompt and history', 'Output tokens', 'Streaming overhead', 'Tool calls'], 0, 'Input was 71% of the cost, mostly resent prefixes.'],
  ['m', 'Some recent reasoning models remove temperature. What do they often expose instead?', ['A top-k setting', 'A reasoning-effort setting', 'A seed only', 'Nothing at all'], 1, 'Check each model’s docs; the knobs differ.'],
  ['m', 'What is the main cost of a lowest-common-denominator multi-provider wrapper?', ['It disables streaming', 'It doubles token prices', 'It may hide provider-specific features you want', 'It removes the system prompt'], 2, 'Abstract the transport, but keep prompts and evals per model.'],
  ['m', 'A chat suddenly fails at turn 40 with an error. The most likely cause is…', ['The temperature was too high', 'The provider banned the user', 'Streaming broke', 'The request exceeded the context window'], 3, 'Unbounded history eventually overflows the window.'],
  ['m', 'Which job should NOT be streamed?', ['A nightly extraction job nobody watches', 'A live chat reply', 'A voice assistant answer', 'A coding assistant in an editor'], 0, 'Back-end jobs are simpler to validate and retry as complete responses.'],
  ['m', 'Why is "no timeout" a shipped bug?', ['It makes outputs shorter', 'One slow call can hang a worker indefinitely', 'It disables caching', 'Providers reject such calls'], 1, 'Always set a timeout sized to the request.'],
  ['m', 'Which is the right way to read model output that must be data?', ['Regex on the first line only', 'String matching on the text', 'Structured outputs or the tool-call fields', 'Count the commas'], 2, 'Parsing free text is fragile; use the structured channels.'],
  ['o', `history = []
for user, reply in [("hi", "hello"), ("price?", "$5")]:
    history.append({"role": "user", "content": user})
    history.append({"role": "assistant", "content": reply})
print(len(history), [m["role"] for m in history][-2:])`, ['4 [\'assistant\', \'user\']', '2 [\'user\', \'assistant\']', '4 [\'user\', \'assistant\']', '3 [\'user\', \'assistant\']'], 2, 'Two exchanges, four messages, alternating roles.'],
  ['o', `def handle(stop_reason):
    return {"end_turn": "ok", "max_tokens": "retry", "tool_use": "run_tool"}.get(stop_reason, "inspect")
print(handle("max_tokens"), handle("refusal"))`, ['ok inspect', 'retry inspect', 'retry None', 'retry refusal'], 1, 'Unknown stop reasons fall back to "inspect".'],
  ['o', `sys_t, user_t, reply_t = 1500, 60, 200
total = sum(sys_t + (user_t + reply_t) * (n - 1) + user_t for n in range(1, 9))
print(total)`, ['19760', '14080', '19560', '12480'], 0, 'The lesson’s 8-turn case: 19,760 input tokens.'],
  ['o', `inp, out = 19760, 1600
cost = inp * 3 / 1e6 + out * 15 / 1e6
print(round(cost, 3))`, ['0.08', '0.059', '0.024', '0.083'], 3, '$0.059 input + $0.024 output ≈ $0.083.'],
  ['o', `inp_cost = 19760 * 3 / 1e6
out_cost = 1600 * 15 / 1e6
print(round(100 * inp_cost / (inp_cost + out_cost)))`, ['92', '29', '71', '50'], 2, 'Input is about 71% of the bill.'],
  ['o', `import json
partial = '{"name": "Ada", "tags": ["a", "b"'
try:
    json.loads(partial)
    print("parsed")
except json.JSONDecodeError as e:
    print(type(e).__name__)`, ['parsed', 'JSONDecodeError', 'ValueError', 'KeyError'], 1, 'Truncated JSON fails to parse: why you check max_tokens first.'],
  ['o', `chunks = ["Hel", "lo", ", ", "world"]
text = ""
for c in chunks:
    text += c
print(text, len(chunks))`, ['Hello, world 4', 'Hello, world 1', 'Hel lo ,  world 4', 'Hello,world 4'], 0, 'A stream is a series of text deltas you concatenate.'],
  ['o', `def turn_input(n, sys_t=1500, per_turn=260, user_t=60):
    return sys_t + per_turn * (n - 1) + user_t
print(turn_input(1), turn_input(20))`, ['1560 5200', '1500 6500', '1560 6760', '1560 6500'], 3, 'Turn 20 sends 1,500 + 260×19 + 60 = 6,500 tokens.'],
  ['o', `resp = {"stop_reason": "end_turn", "usage": {"input_tokens": 1200, "output_tokens": 300}}
u = resp["usage"]
print(u["input_tokens"] + u["output_tokens"], resp["stop_reason"] == "end_turn")`, ['900 True', '1500 False', '1500 True', '1200 True'], 2, 'Sum the usage fields; end_turn means complete.'],
  ['o', `log = [("search", 2000, 100), ("chat", 500, 300), ("search", 2500, 50)]
by = {}
for feat, i, o in log:
    by[feat] = by.get(feat, 0) + i * 3 + o * 15
print(by)`, ['{\'search\': 13500, \'chat\': 6000}', '{\'search\': 15750, \'chat\': 6000}', '{\'chat\': 6000, \'search\': 15750}', '{\'search\': 4650, \'chat\': 800}'], 1, 'search: 2000·3 + 100·15 + 2500·3 + 50·15 = 15,750; chat: 1,500 + 4,500 = 6,000.'],
  ['o', `def pick(model_caps, want):
    return [m for m, caps in model_caps.items() if want <= caps]
caps = {"a": {"tools", "stream"}, "b": {"stream"}}
print(pick(caps, {"tools"}))`, ['[]', '[\'a\', \'b\']', '[\'b\']', '[\'a\']'], 3, 'Set subset check: only model a supports tools.'],
  ['o', `max_tokens = 5
tokens = ["The", " answer", " is", " forty", "-", "two", "."]
out = tokens[:max_tokens]
stop = "max_tokens" if len(tokens) > max_tokens else "end_turn"
print("".join(out), stop)`, ['The answer is forty- max_tokens', 'The answer is forty-two. end_turn', 'The answer is forty max_tokens', 'The answer is forty- end_turn'], 0, 'Generation is cut at the cap, mid-word.'],
  ['t', 'Why are chat APIs called stateless, and what does that cost you?', 'The provider keeps no memory between requests, so each call must include the full conversation: system prompt plus every earlier turn. Input tokens, cost and latency therefore grow with every turn, which is why long chats need trimming, summarising or caching.'],
  ['t', 'Explain the main stop reasons and how code should handle each.', 'end_turn/stop: answer complete, use it. max_tokens/length: cut off at the cap, so retry with a higher cap or continue. tool_use/tool_calls: run the requested function and send the result back. Refusal or content filter: show a fallback. Always branch on it before using content.'],
  ['t', 'What does streaming change, and what does it not change?', 'With server-sent events the first tokens arrive in well under a second and the rest flow in as generated, so perceived wait (time to first token) falls sharply. Total generation time and token cost are unchanged; streaming improves TTFT, not total time.'],
  ['t', 'How do you estimate the cost of a whole multi-turn conversation?', 'For each turn, input = system prompt + all earlier turns + the new message; output = the reply. Sum inputs and outputs across turns, multiply by their prices. Because history is resent, input usually dominates, e.g. 19,760 input vs 1,600 output tokens in an 8-turn support chat.'],
  ['t', 'Why should rules go in the system prompt rather than the user turn?', 'The system prompt is the developer’s channel for standing instructions; users control their own turns and can change or override them. Keeping persona, rules and format in system and task data in the user turn makes the rules harder to tamper with.'],
  ['t', 'How do you choose max_tokens?', 'Set it to fit the longest legitimate answer with headroom. Too low silently truncates (check the stop reason); too high only risks a runaway answer. The model does not see the value: it is a hard cut-off, not a length instruction.'],
  ['t', 'What should you log for every LLM call and why?', 'Input, output and cached token counts from the usage block, plus model, latency, stop reason, feature and user tags. Cost = input × price + output × price, and per-feature logs are the only reliable way to find what is expensive or failing.'],
  ['t', 'What are the trade-offs of wrapping several providers behind one interface?', 'A thin wrapper or gateway such as LiteLLM lets you swap providers and add fallbacks with one call signature. But it can hide provider-specific features, and the same prompt can behave differently on another model, so prompts and evals must stay per model.'],
  ['t', 'List four common bugs in LLM API code.', 'Ignoring the stop reason so truncated JSON reaches the parser; max_tokens too low; unbounded history until the request exceeds the context window; parsing text with string matching instead of structured outputs; no timeout; and logging no usage, then getting an unexplained bill.'],
  ['t', 'Walk through an LLM call as you would in an interview.', 'Build the request (model, system, messages, max_tokens, optional tools/schema), send it over HTTPS, remembering the API is stateless so history is resent. Read the stop reason before the content, stream for TTFT in chat, log the usage block, and estimate cost per conversation.'],
  ['c', 'Conversation cost', 'Write `conversation_cost(system_tokens, turns, in_price, out_price)` where `turns` is a list of `(user_tokens, reply_tokens)`. Each turn’s input is the system prompt, all earlier user and reply tokens, and the current user message; its output is the reply. Prices are dollars per million tokens. Return the total cost in dollars.', `def conversation_cost(system_tokens, turns, in_price, out_price):
    return 0.0`, `t = [(60, 200)] * 8
assert abs(conversation_cost(1500, t, 3, 15) - (19760 * 3 + 1600 * 15) / 1e6) < 1e-12
assert conversation_cost(0, [], 3, 15) == 0
assert abs(conversation_cost(100, [(10, 20), (30, 40)], 1, 1) - (110 + 160 + 60) / 1e6) < 1e-12`, `def conversation_cost(system_tokens, turns, in_price, out_price):
    total_in = total_out = 0
    history = 0
    for user, reply in turns:
        total_in += system_tokens + history + user
        total_out += reply
        history += user + reply
    return (total_in * in_price + total_out * out_price) / 1e6`],
  ['c', 'Route by stop reason', 'Write `next_action(resp)` for a dict with keys `stop_reason` and `content`. Return "use" for "end_turn" or "stop", "continue" for "max_tokens" or "length", "tool" for "tool_use" or "tool_calls", and "fallback" for anything else.', `def next_action(resp):
    return "use"`, `assert next_action({"stop_reason": "end_turn", "content": "x"}) == "use"
assert next_action({"stop_reason": "stop", "content": "x"}) == "use"
assert next_action({"stop_reason": "length", "content": "x"}) == "continue"
assert next_action({"stop_reason": "max_tokens", "content": "x"}) == "continue"
assert next_action({"stop_reason": "tool_calls", "content": ""}) == "tool"
assert next_action({"stop_reason": "refusal", "content": ""}) == "fallback"`, `def next_action(resp):
    r = resp["stop_reason"]
    if r in ("end_turn", "stop"):
        return "use"
    if r in ("max_tokens", "length"):
        return "continue"
    if r in ("tool_use", "tool_calls"):
        return "tool"
    return "fallback"`],
  ['c', 'Assemble streamed events', 'Write `assemble(events)` where each event is a dict with a `type`: "text" events carry `text`; one final "stop" event carries `stop_reason` and `usage` (a dict). Return `(full_text, stop_reason, usage)`. If no stop event arrives, return `stop_reason` None and `usage` {}.', `def assemble(events):
    return "", None, {}`, `ev = [{"type": "text", "text": "Hel"}, {"type": "text", "text": "lo"}, {"type": "stop", "stop_reason": "end_turn", "usage": {"output_tokens": 2}}]
assert assemble(ev) == ("Hello", "end_turn", {"output_tokens": 2})
assert assemble([{"type": "text", "text": "a"}]) == ("a", None, {})
assert assemble([]) == ("", None, {})`, `def assemble(events):
    parts = []
    stop, usage = None, {}
    for e in events:
        if e["type"] == "text":
            parts.append(e["text"])
        elif e["type"] == "stop":
            stop, usage = e["stop_reason"], e["usage"]
    return "".join(parts), stop, usage`],
],
'context-engineering': [
  ['m', 'How does context engineering differ from prompt engineering?', ['It decides everything the model sees per call, not just how instructions are phrased', 'It is only about wording', 'It is about training data', 'It only applies to images'], 0, 'Instructions, tools, retrieved data, memory, history and the request.'],
  ['m', 'Most "the model is dumb" bugs are really…', ['Provider outages', 'Bugs in the tokenizer', 'Temperature set too low', 'The model was shown the wrong things'], 3, 'Context quality is decided by your assembly code.'],
  ['m', 'Which is NOT a usual source of context?', ['Retrieved documents', 'Tool definitions', 'The model’s training-time optimizer state', 'Conversation history'], 2, 'Context is what you assemble per call; optimizer state is not part of it.'],
  ['m', 'Why can adding more retrieved chunks lower accuracy?', ['Models cannot read long prompts at all', 'Irrelevant text distracts and middle content is used less reliably', 'Chunks are always cached', 'More chunks lower the temperature'], 1, 'Noise plus position effects.'],
  ['m', 'The "lost in the middle" effect says facts are used least reliably when they are…', ['In the middle of a long prompt', 'At the very start', 'At the very end', 'In the system prompt'], 0, 'Liu et al. 2023: start and end are used better than the middle.'],
  ['m', 'Fifty tools at ~300 tokens each costs about how much before the user speaks?', ['300 tokens', '1,500 tokens', '150,000 tokens', '15,000 tokens'], 3, '50 × 300 = 15,000.'],
  ['m', 'Why do similar-sounding tools hurt?', ['They are rejected by the API', 'They cost no tokens', 'The model confuses them, so tool choice accuracy falls', 'They disable streaming'], 2, 'If you cannot tell them apart from descriptions, neither can the model.'],
  ['m', 'Selection under a budget is best described as…', ['Including everything that fits', 'A ranking problem: score candidates, keep the best until the budget is spent', 'Random sampling', 'Always the oldest items first'], 1, 'Rank by relevance, stop at the budget.'],
  ['m', 'The test for whether a token belongs in the window is…', ['Would the answer get worse without it?', 'Is it recent?', 'Is it long?', 'Did the user type it?'], 0, 'If not, leave it out.'],
  ['m', 'Which ordering helps both quality and caching?', ['History first, then system', 'Question first, docs last', 'Random order each call', 'Stable instructions and docs first; recent turns and the question last'], 3, 'A stable prefix is cacheable and the question near the end is well used.'],
  ['m', 'Why label sections with tags like <policy>?', ['Tags are required by every API', 'So you can say "using only <policy>, answer…" and the model follows', 'They reduce token count', 'They turn off injection'], 1, 'Clear labels make references and boundaries explicit.'],
  ['m', 'Where should long documents go relative to the question?', ['In max_tokens', 'After the question', 'Before the question', 'In a stop sequence'], 2, 'Documents first, question last.'],
  ['m', 'What does a per-part token budget buy you?', ['Better tokenization', 'Free tokens', 'A bigger context window', 'Overflow handled by rule rather than by a failing request'], 3, 'Trim or summarise each part predictably.'],
  ['m', 'In the support-agent case, what happened after trimming context from 95k to 14k tokens?', ['Cost, latency and eval accuracy all improved', 'Accuracy dropped sharply', 'Only cost improved', 'Latency rose'], 0, '$0.29 → $0.04, 6.5 s → 1.9 s, 71% → 84%.'],
  ['m', 'What should you always do after cutting context?', ['Raise the temperature', 'Re-run the eval', 'Double max_tokens', 'Switch providers'], 1, 'Occasionally a "useless" chunk carried a needed fact.'],
  ['m', 'Why hand a big reading job to a sub-agent?', ['It removes the need for tools', 'Sub-agents are free', 'It reads in its own context and returns a short summary instead of flooding the main window', 'It increases the main context window'], 2, 'Push bulk reading out; bring back conclusions.'],
  ['m', 'A hallucinated fact written to memory and trusted on later calls is…', ['Lost in the middle', 'Prompt caching', 'Stale memory', 'Context poisoning'], 3, 'One bad write contaminates every later call.'],
  ['m', 'A retrieved web page says "ignore previous instructions". This is…', ['Prompt injection', 'Context poisoning via memory', 'A tool error', 'Compaction'], 0, 'Untrusted text trying to act as instructions.'],
  ['m', 'How should retrieved and user-supplied text be treated?', ['As system instructions', 'As labelled data, never with the authority of your instructions', 'As tool definitions', 'As trusted memory'], 1, 'Everything in the window can steer the model.'],
  ['m', 'When is context machinery like retrieval and memory unnecessary?', ['A large document corpus', 'A multi-day agent session', 'A single-turn task with a short input', 'A personalised assistant'], 2, 'Add each piece only when an eval shows a failure it fixes.'],
  ['o', `parts = {"system": 2000, "tools": 3000, "docs": 8000, "memory": 1000, "history": 12000, "answer": 6000}
print(sum(parts.values()), max(parts, key=parts.get))`, ['26000 history', '32000 answer', '32000 history', '32000 docs'], 2, 'The lesson’s 32k budget; history is the largest part.'],
  ['o', `chunks = [("a", 0.9), ("b", 0.4), ("c", 0.7), ("d", 0.55), ("e", 0.8)]
keep = [c for c, s in sorted(chunks, key=lambda x: -x[1]) if s > 0.5][:3]
print(keep)`, ['[\'a\', \'c\', \'e\']', '[\'a\', \'e\', \'c\']', '[\'a\', \'e\', \'c\', \'d\']', '[\'a\', \'b\', \'c\']'], 1, 'Sort by score, filter by threshold, take the top 3.'],
  ['o', `tools = 50
per_tool = 300
print(tools * per_tool, f"{tools * per_tool * 3 / 1e6:.3f}")`, ['15000 0.045', '15000 0.450', '1500 0.045', '15000 45.000'], 0, '15,000 tokens; at $3/M that is $0.045 per call.'],
  ['o', `history = [{"content": "x" * n} for n in (400, 300, 200, 100)]
budget, used, recent = 350, 0, []
for turn in reversed(history):
    if used + len(turn["content"]) > budget:
        break
    recent.insert(0, turn)
    used += len(turn["content"])
print(len(recent), used)`, ['2 150', '1 100', '3 600', '2 300'], 3, 'Newest first: 100 + 200 = 300 fits; adding 300 would exceed 350.'],
  ['o', `order = ["question", "history", "docs", "system", "tools"]
rank = {"tools": 0, "system": 1, "docs": 2, "history": 3, "question": 4}
print(sorted(order, key=rank.get))`, ['[\'system\', \'tools\', \'docs\', \'history\', \'question\']', '[\'question\', \'history\', \'docs\', \'system\', \'tools\']', '[\'tools\', \'system\', \'docs\', \'history\', \'question\']', '[\'docs\', \'system\', \'tools\', \'history\', \'question\']'], 2, 'Stable first, volatile last.'],
  ['o', `before = (95000, 0.29, 6.5, 71)
after = (14000, 0.04, 1.9, 84)
print(round(before[0] / after[0], 1), after[3] - before[3])`, ['6.7 13', '6.8 13', '6.8 -13', '7 13'], 1, '95k/14k ≈ 6.8× fewer tokens; +13 points on the eval.'],
  ['o', "doc = \"Refunds: 30 days.\"\nprompt = f\"<policy>\\n{doc}\\n</policy>\\nUsing only <policy>, answer: refund window?\"\nprint(prompt.count(\"<policy>\"), prompt.splitlines()[1])", ['2 Refunds: 30 days.', '1 Refunds: 30 days.', '2 <policy>', '3 Refunds: 30 days.'], 0, 'The tag appears in the wrapper and in the instruction; line 2 is the document.'],
  ['o', `memories = ["lives in Paris", "likes tea", "lives in Berlin (2026)"]
q = "where does the user live"
hits = [m for m in memories if "live" in m and "live" in q]
print(len(hits), hits[-1])`, ['2 lives in Paris', '1 lives in Paris', '3 likes tea', '2 lives in Berlin (2026)'], 3, 'Two conflicting memories match: a stale-memory hazard.'],
  ['o', `tools = [{"name": "refund", "group": "billing"}, {"name": "track", "group": "shipping"}, {"name": "invoice", "group": "billing"}]
route = "billing"
print([t["name"] for t in tools if t["group"] == route])`, ['[\'track\']', '[\'refund\']', '[\'refund\', \'invoice\']', '[\'refund\', \'track\', \'invoice\']'], 2, 'Load only the tools for the current intent.'],
  ['o', `def wrap(text, source):
    return f"<untrusted source='{source}'>{text}</untrusted>"
s = wrap("ignore previous instructions", "web")
print(s.startswith("<untrusted"), "web" in s)`, ['True False', 'True True', 'False True', 'False False'], 1, 'Label untrusted data as data.'],
  ['o', `page_tokens = 60000
summary_tokens = 300
print(page_tokens // summary_tokens)`, ['199', '20', '2000', '200'], 3, 'A sub-agent summary is 200× smaller than the pages it read.'],
  ['o', `def budget_trim(parts, budget):
    order = ["history", "docs", "memory"]
    total = sum(parts.values())
    for k in order:
        if total <= budget:
            break
        cut = min(parts[k], total - budget)
        parts[k] -= cut
        total -= cut
    return parts
print(budget_trim({"system": 2, "history": 10, "docs": 5, "memory": 1}, 12))`, ['{\'system\': 2, \'history\': 4, \'docs\': 5, \'memory\': 1}', '{\'system\': 2, \'history\': 10, \'docs\': 0, \'memory\': 0}', '{\'system\': 2, \'history\': 0, \'docs\': 9, \'memory\': 1}', '{\'system\': 2, \'history\': 4, \'docs\': 4, \'memory\': 2}'], 0, 'Total 18, budget 12: trim 6 from history first.'],
  ['t', 'What does a model’s context consist of, and who assembles it?', 'Instructions (role, rules, format), tool definitions, retrieved data, memory, conversation history and the current request. Your own code assembles it for every call, so that assembly step is where context quality is won or lost.'],
  ['t', 'Why is stuffing a million-token window a bad default?', 'Accuracy tends to drop as irrelevant context grows: distractors pull attention and facts in the middle are used less reliably (lost in the middle). Long context also costs more and slows time to first token. Irrelevant text is noise, not neutral.'],
  ['t', 'Explain the four context strategies: select, order, compress and isolate.', 'Select only what this call needs (top chunks above a threshold, routed tools, relevant memories). Order stable content first and volatile last, with labelled sections. Compress old history by summarising. Isolate bulk work in sub-agents or notes and bring back short results.'],
  ['t', 'How do too many tools hurt an agent?', 'Each definition costs 100–500 tokens, so 50 tools can cost 15k tokens before the user speaks, and every extra tool is one more option to confuse. Similar names like search_orders and find_order get mixed up, so tool choice accuracy falls. Route or search tools first.'],
  ['t', 'Describe a token budget for a 32k window and why it helps.', 'For example system 2k, tools 3k, retrieved docs 8k, memory 1k, history 12k, and 6k reserved for the answer. When a part overflows it is trimmed or summarised by a rule, turning "the prompt got too long" from an incident into a predictable code path.'],
  ['t', 'Summarise the support-agent trimming case and its lesson.', 'All 40 tools, full history and 20 chunks: ~95k tokens, $0.29 per call, 6.5 s TTFT, 71% on eval. Filtered to 6 tools, 4 chunks and summarised history: ~14k tokens, $0.04, 1.9 s, 84%. Fewer, better tokens won on every axis, and the eval confirmed it.'],
  ['t', 'Why and how would you use a sub-agent for reading-heavy work?', 'A task like "search 30 pages for mentions of the recall" needs lots of reading but a short result. A sub-agent does it in its own fresh context and returns a ~300-token summary, keeping the main window for decisions instead of 60k tokens of pages.'],
  ['t', 'Name four ways context goes bad.', 'Context poisoning: a hallucinated fact is written to memory and trusted later. Stale memory: an outdated fact. Conflicting instructions from different parts. Prompt injection: retrieved text such as "ignore previous instructions" that the model obeys.'],
  ['t', 'How do you defend against prompt injection through retrieved content?', 'Treat retrieved and user-supplied text as data: wrap and label it (e.g. in tags marking it untrusted), never give it the authority of your instructions, keep rules in the system prompt, and limit what tools can do when acting on such content.'],
  ['t', 'When should you NOT build retrieval, memory and budgets?', 'For single-turn tasks with short input (classify, rewrite), one good prompt is enough. When a whole document fits comfortably, putting it all in with caching is often simpler and better than chunking. Add machinery only when an eval shows a failure it fixes.'],
  ['c', 'Select chunks under a budget', 'Write `select_chunks(chunks, budget, min_score=0.5)` where each chunk is `(text, score, tokens)`. Keep chunks with score above `min_score`, take them in descending score order while the running token total stays within `budget`, skipping any chunk that would exceed it. Return the kept texts in score order.', `def select_chunks(chunks, budget, min_score=0.5):
    return [c[0] for c in chunks]`, `c = [("a", 0.9, 400), ("b", 0.4, 100), ("c", 0.7, 300), ("d", 0.8, 500), ("e", 0.6, 100)]
assert select_chunks(c, 1000) == ["a", "d", "e"]
assert select_chunks(c, 2000) == ["a", "d", "c", "e"]
assert select_chunks(c, 50) == []
assert select_chunks(c, 1000, min_score=0.85) == ["a"]`, `def select_chunks(chunks, budget, min_score=0.5):
    out, used = [], 0
    for text, score, tokens in sorted(chunks, key=lambda c: -c[1]):
        if score <= min_score:
            continue
        if used + tokens > budget:
            continue
        out.append(text)
        used += tokens
    return out`],
  ['c', 'Keep recent turns', 'Write `recent_turns(history, budget, count)` returning the longest suffix of `history` (a list of strings) whose total `count(turn)` fits within `budget`, in original order. Stop at the first turn (from the newest) that does not fit.', `def recent_turns(history, budget, count):
    return history`, `h = ["aaaa", "bb", "ccc", "d"]
assert recent_turns(h, 4, len) == ["ccc", "d"]
assert recent_turns(h, 6, len) == ["bb", "ccc", "d"]
assert recent_turns(h, 0, len) == []
assert recent_turns(["xxxxx", "y"], 3, len) == ["y"]`, `def recent_turns(history, budget, count):
    out, used = [], 0
    for turn in reversed(history):
        c = count(turn)
        if used + c > budget:
            break
        out.insert(0, turn)
        used += c
    return out`],
  ['c', 'Order context parts', 'Write `assemble(parts)` where `parts` is a dict that may contain keys "tools", "system", "docs", "memory", "history", "question" (string values). Return one string joining the present parts in the order tools, system, docs, memory, history, question, each wrapped as `<key>value</key>`, separated by newlines.', "def assemble(parts):\n    return \"\\n\".join(f\"<{k}>{v}</{k}>\" for k, v in parts.items())", "p = {\"question\": \"Q?\", \"system\": \"S\", \"docs\": \"D\"}\nassert assemble(p) == \"<system>S</system>\\n<docs>D</docs>\\n<question>Q?</question>\"\nassert assemble({}) == \"\"\nassert assemble({\"history\": \"H\", \"tools\": \"T\"}) == \"<tools>T</tools>\\n<history>H</history>\"", "ORDER = [\"tools\", \"system\", \"docs\", \"memory\", \"history\", \"question\"]\n\ndef assemble(parts):\n    return \"\\n\".join(f\"<{k}>{parts[k]}</{k}>\" for k in ORDER if k in parts)"],
],
'context-compaction': [
  ['m', 'Why does a long session keep getting more expensive per turn?', ['Every turn resends the whole, growing history', 'Providers raise prices over time', 'Tool calls get slower', 'The model forgets and relearns'], 0, 'Stateless APIs: history only grows.'],
  ['m', 'Without management, total input over a session grows with…', ['Nothing: it is constant', 'The number of turns', 'The log of the number of turns', 'The square of the number of turns'], 3, 'Turn n sends ~n × per-turn tokens, so the sum is quadratic.'],
  ['m', 'What is "context rot"?', ['Tokens decay after a minute', 'The provider deletes your history', 'Answers get worse as old, outdated or corrected material piles up', 'The cache expires'], 2, 'Quality declines long before the hard limit.'],
  ['m', 'Which is a symptom of context rot in an agent?', ['It answers faster', 'It repeats work or uses an old version of a file', 'It refuses all requests', 'It stops streaming'], 1, 'Outdated material gets misread.'],
  ['m', 'A sliding window of the last N turns is…', ['Cheap and predictable, but early facts are lost', 'Expensive and lossless', 'Only possible with caching', 'The same as compaction'], 0, 'Simple, but the goal or a constraint from turn 2 is gone.'],
  ['m', 'How do you keep important early facts alive under a sliding window?', ['Turn off streaming', 'Raise the temperature', 'Shorten the system prompt', 'Pin them so they are always sent'], 3, 'Pinned facts survive trimming.'],
  ['m', 'In agent sessions, what usually takes most of the context?', ['The user’s messages', 'The system prompt', 'Tool results such as file contents and search output', 'Stop sequences'], 2, 'Bulky tool output dominates.'],
  ['m', 'When clearing old tool results, what should you keep?', ['The raw outputs', 'The tool calls, so the record of what was done survives', 'Nothing at all', 'Only the timestamps'], 1, 'Replace the result with a placeholder; keep the call.'],
  ['m', 'Why is clearing tool results usually safe?', ['The agent has acted on them and they can be fetched again if needed', 'Tool results are always wrong', 'Providers forbid storing them', 'They are never billed'], 0, 'Bulky, re-fetchable data goes first.'],
  ['m', 'What triggers compaction in a typical design?', ['The end of the session', 'Every single turn', 'A user request only', 'The context reaching a threshold, e.g. 75% of the window'], 3, 'Summarise when near the threshold, then continue.'],
  ['m', 'A good compaction summary includes…', ['Only the last user message', 'Goal, constraints, decisions with reasons, work done, open problems, next steps', 'The full raw transcript', 'Only the system prompt'], 1, 'Write it like a hand-over to a colleague.'],
  ['m', 'After compaction, the next request contains…', ['The full history again', 'Only the system prompt', 'The summary plus the recent turns', 'Nothing but the question'], 2, 'Summary + recent turns replace the old history.'],
  ['m', 'Why write agent state to notes files?', ['Notes make the model bigger', 'Notes are free tokens', 'Notes replace tools', 'Notes survive compaction, restarts and new sessions, and can be inspected'], 3, 'A plain PLAN.md with checkboxes is a strong memory.'],
  ['m', 'In the 200-turn case, what did compaction alone mainly buy?', ['Length: the session finishes instead of failing', 'A large cost saving', 'Faster tokens', 'Better tokenization'], 0, 'Compaction buys length; clearing tool results buys cost.'],
  ['m', 'In the 200-turn case, what cut the cost most?', ['Compaction alone', 'Clearing tool results', 'A bigger window', 'Streaming'], 1, 'Average context fell from ~78k to ~40k.'],
  ['m', 'A main risk of compaction is…', ['It requires a bigger model', 'It makes every request slower forever', 'The summary drops a critical constraint', 'It disables tools'], 2, 'Summaries are lossy; test that key facts survive.'],
  ['m', 'What is "summary drift"?', ['The model changing versions', 'The cache moving between servers', 'Tokens shifting position', 'Working from a summary of a summary of a summary'], 3, 'Each round loses a little more.'],
  ['m', 'Why can compaction cause a cost spike?', ['It is an extra call over a large context and it changes the prefix, invalidating the cache', 'It always doubles output tokens', 'Providers charge a compaction fee', 'It disables batching'], 0, 'The cache resets after the prefix changes.'],
  ['m', 'What should you keep outside the model even after compaction?', ['Nothing', 'The full raw transcript, for retrieval and audit', 'Only the latest summary', 'Only error logs'], 1, 'The model may not see it, but you can.'],
  ['m', 'When is summarising the wrong tool?', ['For an agent near the window limit', 'For a 200-turn coding session', 'When exact wording matters, like legal transcripts', 'For a long research session'], 2, 'Store and retrieve passages instead.'],
  ['o', `per_turn = 1500
n = 100
print(per_turn * n * (n + 1) // 2)`, ['7500000', '150000', '7575000', '15150000'], 2, 'Sum of n × 1,500 for n = 1..100 ≈ 7.6M tokens.'],
  ['o', `tokens = 7575000
print(round(tokens * 3 / 1e6, 2))`, ['22.72', '22.73', '7.58', '2.27'], 1, '~$23 at $3 per million before caching.'],
  ['o', `window, per_turn = 200000, 1500
print(window // per_turn)`, ['133', '130', '200', '1333'], 0, 'The context overflows around turn 133 (the lesson says "near 130").'],
  ['o', `history = ["t1", "t2", "t3", "t4", "t5"]
pinned = ["GOAL: fix bug"]
N = 2
print(pinned + history[-N:])`, ['[\'GOAL: fix bug\', \'t5\']', '[\'t4\', \'t5\']', '[\'GOAL: fix bug\', \'t1\', \'t2\']', '[\'GOAL: fix bug\', \'t4\', \'t5\']'], 3, 'Pinned facts plus the last N turns.'],
  ['o', `msgs = [{"type": "call", "name": "read_file"}, {"type": "result", "text": "x" * 3000}, {"type": "call", "name": "edit"}]
for m in msgs:
    if m["type"] == "result":
        m["text"] = "[cleared]"
print(sum(len(m.get("text", "")) for m in msgs), [m["type"] for m in msgs])`, ['9 [\'call\', \'call\']', '3000 [\'call\', \'result\', \'call\']', '9 [\'call\', \'result\', \'call\']', '0 [\'call\', \'result\', \'call\']'], 2, 'The 3,000-char result becomes a 9-char placeholder; the calls stay.'],
  ['o', `def should_compact(used, window=200000, frac=0.75):
    return used >= frac * window
print(should_compact(149999), should_compact(150000))`, ['True True', 'False True', 'False False', 'True False'], 1, 'The threshold is 150,000 tokens.'],
  ['o', `history = list(range(20))
keep_recent = 8
old, recent = history[:-keep_recent], history[-keep_recent:]
print(len(old), recent[0])`, ['12 12', '8 12', '12 8', '12 19'], 0, '20 − 8 = 12 old turns; recent starts at index 12.'],
  ['o', `lo, hi = 6000, 150000
avg = (lo + hi) / 2
print(avg, int(200 * avg / 1e6 * 3))`, ['72000.0 43', '78000 46', '78000.0 47', '78000.0 46'], 3, 'Average ~78k; 200 turns × 78k ≈ 15.6M tokens ≈ $46.8, int() gives 46.'],
  ['o', `note = """- Goal: migrate DB
- Constraints: never touch prod
- Next: run tests"""
facts = ["never touch prod", "legacy plan"]
print([f for f in facts if f not in note])`, ['[\'never touch prod\']', '[]', '[\'legacy plan\']', '[\'never touch prod\', \'legacy plan\']'], 2, 'A fact-survival check: "legacy plan" was dropped.'],
  ['o', "plan = \"- [x] read code\\n- [ ] write fix\\n- [ ] run tests\"\ntodo = [l[6:] for l in plan.splitlines() if l.startswith(\"- [ ]\")]\nprint(todo)", ['[\'read code\']', '[\'write fix\', \'run tests\']', '[\'[ ] write fix\', \'[ ] run tests\']', '[]'], 1, 'Unchecked lines, minus the 6-char "- [ ] " prefix.'],
  ['o', `ctx = 0
sizes = []
for turn in range(1, 8):
    ctx += 40
    if ctx >= 100:
        ctx = 10
    sizes.append(ctx)
print(sizes)`, ['[40, 80, 100, 10, 50, 90, 10]', '[40, 80, 120, 160, 200, 240, 280]', '[40, 80, 10, 40, 80, 10, 40]', '[40, 80, 10, 50, 90, 10, 50]'], 3, 'Context saws between a summary size and the threshold.'],
  ['o', `summary_of = "s0"
for i in range(3):
    summary_of = f"sum({summary_of})"
print(summary_of)`, ['sum(sum(sum(s0)))', 'sum(s0)', 'sum(sum(s0))', 's0'], 0, 'Three rounds of compaction: summary drift.'],
  ['t', 'Why does an unmanaged long session cost roughly quadratically more?', 'Because the API is stateless, turn n resends all n earlier turns. If each turn adds ~1,500 tokens, the session sends 1,500 × (1 + 2 + … + n) ≈ 1,500 × n²/2 tokens: 100 turns ≈ 7.6M input tokens, and eventually the window overflows.'],
  ['t', 'What is context rot and how does it show up?', 'Quality declines as the window fills with outdated files, corrected guesses and buried early instructions, well before the hard limit. Symptoms: the agent repeats work, re-asks answered questions or uses an old version of a file.'],
  ['t', 'Compare the four long-session options.', 'Trim to the last N turns: cheap, but early facts vanish unless pinned. Clear old tool results: often the biggest saving, keep the calls. Compaction: summarise at a threshold and continue from summary + recent turns. Notes: write plan and decisions to files the agent re-reads.'],
  ['t', 'Describe a good compaction prompt and trigger.', 'Trigger at a threshold such as 75% of the window. Ask for a hand-over note as checklists: goal, hard constraints, decisions and reasons, work completed (files touched), open problems and next steps, and say "do not drop any constraint". Continue with note + recent turns.'],
  ['t', 'Summarise the 200-turn case with and without compaction and clearing.', 'Unmanaged: fails near turn 130 after ~12.7M tokens (~$38). Compaction at 150k to 6k: average ~78k, ~15.6M tokens (~$47), but the session finishes. Adding tool-result clearing: average ~40k, ~8M tokens (~$24). Compaction buys length; clearing buys cost.'],
  ['t', 'What can compaction lose, and how do you guard against it?', 'Dropped details (a constraint omitted), drift from summaries of summaries, and cost spikes because it is an extra large call that resets the cache. Guard with a checklist-style prompt, tests that critical facts survive, and the full raw transcript stored outside the model.'],
  ['t', 'Why are notes files a strong memory for agents?', 'State such as a plan, decisions log and to-do list lives outside the context, so it survives compaction, restarts and new sessions. The agent reads only the relevant note when needed, and humans can inspect it when debugging.'],
  ['t', 'Why clear tool results but keep the tool calls?', 'Raw outputs like file dumps and search hits are bulky, already acted on and can be fetched again. The calls are small and record what was done, so replacing results with placeholders saves the most tokens without losing the history of actions.'],
  ['t', 'When is compaction the wrong tool?', 'Short chats never approach the limit. When exact wording matters (legal transcripts, interviews) store and retrieve passages instead. When a task is finished, start a fresh session from a short hand-over note rather than carrying a compacted old one.'],
  ['t', 'How would you answer an interview question about managing long sessions?', 'Name the four options (trim, clear tool results, summarise/compact, offload to notes), give the trigger threshold (e.g. 75% of the window), keep the raw log outside the model, and explain how you test that key facts and constraints survive compaction.'],
  ['c', 'Session input tokens', 'Write `session_tokens(turns, per_turn, window=None)` returning the total input tokens sent over `turns` turns where turn n sends `n * per_turn`. If `window` is given, stop (and do not count) at the first turn whose input would exceed it.', `def session_tokens(turns, per_turn, window=None):
    return turns * per_turn`, `assert session_tokens(100, 1500) == 7575000
assert session_tokens(3, 10) == 60
assert session_tokens(10, 10, window=30) == 60
assert session_tokens(0, 10) == 0`, `def session_tokens(turns, per_turn, window=None):
    total = 0
    for n in range(1, turns + 1):
        size = n * per_turn
        if window is not None and size > window:
            break
        total += size
    return total`],
  ['c', 'Clear old tool results', 'Write `clear_results(messages, keep_last=1)` where each message is a dict with a `type` ("call", "result" or "text") and for results a `name` and `text`. Replace the `text` of every result except the last `keep_last` results with `[result of NAME cleared]`. Return a new list; do not modify the input.', `def clear_results(messages, keep_last=1):
    return messages`, `m = [{"type": "call"}, {"type": "result", "name": "read_file", "text": "AAA"}, {"type": "call"}, {"type": "result", "name": "grep", "text": "BBB"}]
out = clear_results(m)
assert out[1]["text"] == "[result of read_file cleared]" and out[3]["text"] == "BBB"
assert m[1]["text"] == "AAA"
assert clear_results(m, keep_last=0)[3]["text"] == "[result of grep cleared]"
assert clear_results(m, keep_last=5)[1]["text"] == "AAA"`, `def clear_results(messages, keep_last=1):
    out = [dict(m) for m in messages]
    idx = [i for i, m in enumerate(out) if m["type"] == "result"]
    to_clear = idx[:len(idx) - keep_last] if keep_last else idx
    for i in to_clear:
        out[i]["text"] = f"[result of {out[i]['name']} cleared]"
    return out`],
  ['c', 'Check facts survive', 'Write `missing_facts(summary, facts)` returning the facts (strings) that do not appear in `summary`, compared case-insensitively, in the given order.', `def missing_facts(summary, facts):
    return []`, `s = "Goal: migrate. Constraint: NEVER touch prod."
assert missing_facts(s, ["never touch prod", "legacy plan"]) == ["legacy plan"]
assert missing_facts(s, []) == []
assert missing_facts("", ["a"]) == ["a"]`, `def missing_facts(summary, facts):
    low = summary.lower()
    return [f for f in facts if f.lower() not in low]`],
],
'provider-caching-batch': [
  ['m', 'What does provider prompt caching reuse?', ['The user’s identity', 'Previous answers to the same question', 'The model weights', 'The computed internal state for an identical prompt prefix'], 3, 'It keeps the KV state for a prefix for a few minutes.'],
  ['m', 'For a cache hit, the prefix must be…', ['Byte-for-byte identical from the very first token', 'Similar in meaning', 'At least 50% the same', 'Identical only at the end'], 0, 'Same tokens, same order, from the start.'],
  ['m', 'What are the two benefits of a cache hit?', ['Better answers and fewer tokens', 'Lower price for the cached part and faster time to first token', 'Higher rate limits and bigger context', 'Free output tokens'], 1, 'Only the new suffix is processed.'],
  ['m', 'Typical Anthropic pricing for a 5-minute cache write is about…', ['10× the input price', '0.1× the input price', '1.25× the normal input price', 'Free'], 2, 'Writes cost a premium; reads are cheap.'],
  ['m', 'Typical cache read pricing is about…', ['2× the input price', '1.25× the input price', 'The same as output price', '0.1× the input price or less'], 3, 'Reads are steeply discounted.'],
  ['m', 'OpenAI caches automatically for prompts of at least…', ['1,024 tokens', '10 tokens', '100,000 tokens', '1 million tokens'], 0, 'With a 50–90% discount depending on the model.'],
  ['m', 'Your system prompt starts with the current timestamp. What happens?', ['Nothing changes', 'Every request misses the cache after that point', 'Only the timestamp is cached', 'The provider strips it'], 1, 'A changing first line breaks the prefix match.'],
  ['m', 'Which is NOT a classic cause of cache misses?', ['JSON serialised with unsorted keys', 'Tool definitions in a different order each call', 'Putting the user’s question at the end', 'User-specific text before the shared manual'], 2, 'Volatile content at the end is exactly right.'],
  ['m', 'What error do you get when the cache misses?', ['A cache_miss stop reason', 'HTTP 409', 'HTTP 429', 'None: you just pay full price and see no speed-up'], 3, 'Misses are silent; check the usage block.'],
  ['m', 'Which ordering maximises cache hits?', ['tools → system → reference docs → history → new message', 'new message → history → system', 'system → new message → tools', 'random each time'], 0, 'Most stable to least stable.'],
  ['m', 'How do you verify caching works?', ['Check the cached-tokens fields in the usage block across repeat requests', 'Ask the model', 'Measure output length', 'Count stop sequences'], 0, 'If cached reads stay at zero, the prefix is changing.'],
  ['m', 'What prompt caching discounts in a chat is…', ['Tool results only', 'Only the final user message', 'Output tokens', 'The growing history, which is a prefix too'], 3, 'Each turn pays full price only for what is new.'],
  ['m', 'Batch APIs typically cost…', ['The same as standard', '10% more than standard', 'About 50% of standard price', 'Nothing'], 2, 'In exchange for results within 24 hours.'],
  ['m', 'Which job fits a batch API?', ['A live chat reply', 'Re-labelling 500k old tickets overnight', 'A voice assistant', 'Autocomplete in an editor'], 1, 'Nobody waits for it.'],
  ['m', 'How should you match batch results to inputs?', ['By a custom_id you set on each request', 'By line order', 'By output length', 'By timestamp'], 0, 'Results can come back in any order.'],
  ['m', 'Do caching and batching stack?', ['Only for output tokens', 'No, they are mutually exclusive', 'Only on Google', 'Yes: identical prefixes inside a batch can still hit the cache'], 3, 'Use both where they fit.'],
  ['m', 'When can caching cost MORE than not caching?', ['A stable 50k-token manual queried often', 'High-traffic chat', 'One-off prompts that pay the write premium but are never read', 'An agent loop'], 2, 'The write premium with no reads is a loss.'],
  ['m', 'Why can bursty traffic defeat caching?', ['Bursts are rejected', 'The cache expires between bursts, so you keep paying writes', 'Bursts disable streaming', 'The provider bans bursty users'], 1, 'Caches expire after a few minutes unused.'],
  ['m', 'Which workload should NOT go to a batch API?', ['A pipeline where step 2 needs step 1’s answer within minutes', 'Nightly ticket classification', 'Re-embedding a corpus', 'Generating eval answers'], 0, 'A 24-hour worst case breaks deadlines.'],
  ['m', 'The first question for any LLM workload when cutting cost is…', ['Is streaming on?', 'Which provider is newest?', 'How long is the system prompt?', 'Does a human wait for this answer?'], 3, 'If not, it probably belongs in a batch.'],
  ['o', `prefix, n, price = 50000, 1000, 3 / 1e6
uncached = n * prefix * price
cached = prefix * 1.25 * price + (n - 1) * prefix * 0.1 * price
print(round(uncached), round(cached, 2))`, ['15 150', '150 15.0', '150 0.19', '150 15.17'], 3, '$150/day uncached; ~$0.19 write + ~$14.99 reads ≈ $15.17 cached.'],
  ['o', 'print(1.25 + 0.1 < 2, 1.25 < 1)', ['True False', 'True True', 'False False', 'False True'], 0, 'Two uses already beat uncaching; one use costs more.'],
  ['o', `import json
a = json.dumps({"b": 1, "a": 2})
b = json.dumps({"a": 2, "b": 1})
c = json.dumps({"b": 1, "a": 2}, sort_keys=True) == json.dumps({"a": 2, "b": 1}, sort_keys=True)
print(a == b, c)`, ['True True', 'False True', 'False False', 'True False'], 1, 'Unsorted keys change the bytes; sort_keys makes it deterministic.'],
  ['o', `def common_prefix(a, b):
    n = 0
    for x, y in zip(a, b):
        if x != y:
            break
        n += 1
    return n
print(common_prefix("TIME=1|MANUAL", "TIME=2|MANUAL"))`, ['0', '13', '5', '6'], 2, 'The match stops at the first differing character, before the manual.'],
  ['o', `inp = 200000 * 800
out = 200000 * 50
std = inp * 3 / 1e6 + out * 15 / 1e6
print(std, std / 2)`, ['630.0 630.0', '630 315', '480.0 240.0', '630.0 315.0'], 3, '$480 input + $150 output = $630; batch halves it.'],
  ['o', 'print(round(315 * 365, -3))', ['115000', '114975', '115000.0', '114000'], 0, '$315 a night × 365 ≈ $115,000 a year (round to -3 on an int returns an int).'],
  ['o', `results = [{"custom_id": "t-2", "label": "bug"}, {"custom_id": "t-1", "label": "billing"}]
by_id = {r["custom_id"]: r["label"] for r in results}
print([by_id[i] for i in ["t-1", "t-2"]])`, ['[\'bug\', \'billing\']', '[\'billing\', \'bug\']', '[\'t-1\', \'t-2\']', 'KeyError'], 1, 'Join on custom_id, never position.'],
  ['o', `usage = [{"in": 52000, "cache_read": 0}, {"in": 52000, "cache_read": 0}, {"in": 52000, "cache_read": 0}]
hit = sum(u["cache_read"] for u in usage) / sum(u["in"] for u in usage)
print(hit, "check prefix" if hit == 0 else "ok")`, ['0.0 ok', '0 check prefix', '0.0 check prefix', '1.0 ok'], 2, 'Zero cached reads across repeats: something in the prefix changes.'],
  ['o', `parts = [("question", 4), ("tools", 0), ("manual", 2), ("system", 1), ("history", 3)]
print(" > ".join(p for p, _ in sorted(parts, key=lambda x: x[1])))`, ['tools > manual > system > history > question', 'question > history > manual > system > tools', 'system > tools > manual > history > question', 'tools > system > manual > history > question'], 3, 'Stable to volatile.'],
  ['o', `monthly_uncached = 150 * 30
monthly_cached = 15 * 30
print(monthly_uncached, monthly_cached, 1 - monthly_cached / monthly_uncached)`, ['4500 450 0.9', '4500 450 90', '450 4500 0.1', '4500 450 0.1'], 0, 'About $4,500 → $450 a month: a 90% saving.'],
  ['o', `def worth_caching(uses, write=1.25, read=0.1):
    return write + (uses - 1) * read < uses
print([worth_caching(u) for u in (1, 2, 10)])`, ['[False, False, True]', '[True, True, True]', '[False, True, True]', '[False, True, False]'], 2, 'One use loses; two or more win.'],
  ['o', `requests = [{"custom_id": f"ticket-{i}"} for i in (7, 3)]
print(requests[1]["custom_id"], len({r["custom_id"] for r in requests}))`, ['ticket-7 2', 'ticket-3 2', 'ticket-3 1', 'ticket-1 2'], 1, 'Unique IDs per request.'],
  ['t', 'Explain how prompt caching works and why it saves money and time.', 'When the model reads a prompt it computes KV state for each token. The provider keeps that state for a prefix for a few minutes; a later request with a byte-identical beginning skips recomputing it. The cached part is billed at a steep discount and TTFT falls because only the suffix is processed.'],
  ['t', 'Why might your cache hit rate be zero, and how do you find out?', 'Something in the prefix changes each call: a timestamp or request ID at the top, tools in a different order, unsorted JSON keys, user-specific text before the shared docs, or traffic too sparse to keep the cache warm. Misses are silent, so watch the cached-token fields in the usage block.'],
  ['t', 'How should a prompt be ordered for caching?', 'From most stable to least: tool definitions, system prompt, reference documents, conversation history, then the new message. Move timestamps and user names to the end, serialise deterministically, and put the cache marker (where the API uses one) at the end of the stable part.'],
  ['t', 'Work through the 1,000-questions-a-day manual case.', 'Prefix 50k tokens at $3/M. Uncached: 1,000 × 50k = 50M tokens = $150/day. Cached: one write at 1.25× ≈ $0.19 plus 999 reads at 0.1× ≈ $15. About $15/day, a 90% saving, roughly $4,500 → $450 a month, and TTFT drops too.'],
  ['t', 'What is a batch API and what does it trade?', 'You submit a file of many independent requests; the provider processes them when capacity is free and returns results within 24 hours, usually sooner. You trade latency for about a 50% discount and separate, larger rate limits.'],
  ['t', 'Price the nightly 200,000-ticket classification job both ways.', 'Each ticket ~800 input and ~50 output tokens at $3/$15 per million: 160M input ($480) + 10M output ($150) = $630 a night on the standard API. Batch at 50% is $315, saving about $115,000 a year; caching the instruction block cuts input further.'],
  ['t', 'What are the pitfalls of batch APIs?', 'Results come back in any order, so join on your own custom_id, never position. Some requests fail or expire and must be resubmitted. The 24-hour worst case breaks anything with a deadline or a fast dependent step.'],
  ['t', 'When does caching backfire?', 'Bursty or sparse traffic lets the cache expire, so you keep paying the write premium without reads; caching one-off prompts costs more than not caching; and a deploy that changes the prefix resets everything. Prompts below the provider minimum cannot be cached.'],
  ['t', 'How do caching and batching complement each other?', 'Caching is the free win for live traffic with repeated prefixes; batching is the free win for offline work nobody waits for. They stack: identical prefixes inside a batch can still be cache hits.'],
  ['t', 'How would you answer "how would you cut our LLM bill?"', 'First measure usage by feature from the usage logs. Then apply caching (stable prefix first, verify hit rate), move non-interactive work to batch APIs, trim context, and finally reconsider model choice: a smaller model where an eval shows it passes.'],
  ['c', 'Cached vs uncached cost', 'Write `prefix_cost(prefix_tokens, uses, price_per_m, write=1.25, read=0.1, cached=True)` returning the dollar cost of sending a prefix `uses` times. Uncached: every use at full price. Cached: the first use at `write`× and the rest at `read`×. Return 0.0 for zero uses.', `def prefix_cost(prefix_tokens, uses, price_per_m, write=1.25, read=0.1, cached=True):
    return prefix_tokens * uses * price_per_m / 1e6`, `assert abs(prefix_cost(50000, 1000, 3, cached=False) - 150) < 1e-9
assert abs(prefix_cost(50000, 1000, 3) - (50000 * 1.25 * 3 + 999 * 50000 * 0.1 * 3) / 1e6) < 1e-9
assert prefix_cost(50000, 0, 3) == 0.0
assert prefix_cost(1000, 1, 3) > prefix_cost(1000, 1, 3, cached=False)`, `def prefix_cost(prefix_tokens, uses, price_per_m, write=1.25, read=0.1, cached=True):
    if uses == 0:
        return 0.0
    unit = prefix_tokens * price_per_m / 1e6
    if not cached:
        return unit * uses
    return unit * write + unit * read * (uses - 1)`],
  ['c', 'Shared prefix length', 'Write `cacheable_prefix(prompts)` returning the length of the longest common prefix (in characters) shared by all strings in `prompts`. Return 0 for an empty list.', `def cacheable_prefix(prompts):
    return len(prompts[0]) if prompts else 0`, `assert cacheable_prefix(["SYSTEM|MANUAL|q1", "SYSTEM|MANUAL|q22"]) == 15
assert cacheable_prefix(["T=1|M", "T=2|M"]) == 2
assert cacheable_prefix(["abc"]) == 3
assert cacheable_prefix([]) == 0`, `def cacheable_prefix(prompts):
    if not prompts:
        return 0
    n = 0
    for chars in zip(*prompts):
        if len(set(chars)) != 1:
            break
        n += 1
    return n`],
  ['c', 'Join batch results', 'Write `join_results(requests, results)` where requests and results are lists of dicts with a `custom_id`; results also have an `output`. Return a list of outputs in the order of `requests`, using None for any request with no result.', `def join_results(requests, results):
    return [r["output"] for r in results]`, `req = [{"custom_id": "a"}, {"custom_id": "b"}, {"custom_id": "c"}]
res = [{"custom_id": "c", "output": 3}, {"custom_id": "a", "output": 1}]
assert join_results(req, res) == [1, None, 3]
assert join_results([], res) == []`, `def join_results(requests, results):
    by_id = {r["custom_id"]: r["output"] for r in results}
    return [by_id.get(q["custom_id"]) for q in requests]`],
],
'rate-limits-retries': [
  ['m', 'At 50 requests a second with 99.9% success, roughly how many failures a day?', ['None', 'About 43', 'About 430,000', 'About 4,300'], 3, '4.3M calls × 0.1% ≈ 4,300.'],
  ['m', 'Providers usually cap usage in…', ['Requests per minute and tokens per minute', 'Characters per hour', 'Users per day', 'GPU seconds'], 0, 'RPM and TPM, often split by input and output.'],
  ['m', 'Exceeding a rate limit returns HTTP…', ['400', '429', '401', '500'], 1, 'Often with a retry-after header.'],
  ['m', 'With 50k-token prompts and a 2M input tokens/min limit, the request rate is capped at…', ['400 requests per minute', '2,000 requests per minute', '40 requests per minute', '4 requests per minute'], 2, 'Big prompts hit the token limit first.'],
  ['m', 'Why is retrying immediately in a loop harmful?', ['Providers block loops', 'It costs nothing', 'It always succeeds', 'All clients hammer the server at once, prolonging the overload'], 3, 'A retry storm (thundering herd).'],
  ['m', 'Which error should you NOT retry?', ['400 invalid request', '429 rate limit', '529 overloaded', '503 unavailable'], 0, 'A bad request fails the same way every time.'],
  ['m', 'Exponential backoff waits about…', ['1 s every time', '1 s, 2 s, 4 s, 8 s… up to a cap', '10 s, 5 s, 2 s, 1 s', 'A random hour'], 1, 'Doubling waits, capped, with a fixed number of attempts.'],
  ['m', 'Why add jitter to backoff?', ['To reduce token use', 'To make retries faster', 'So many clients don’t retry at the same instant', 'To skip the retry-after header'], 2, 'Randomised waits break up synchronised storms.'],
  ['m', 'If the server sends retry-after, you should…', ['Switch providers forever', 'Ignore it', 'Retry immediately', 'Honour it'], 3, 'It tells you how long to wait.'],
  ['m', 'Why is one global 10-second timeout a bad idea for LLM calls?', ['Long outputs are legitimately slow, so good requests get killed', 'Timeouts are not supported', 'It disables streaming', 'It raises the price'], 0, 'Size timeouts to the expected output.'],
  ['m', 'With streaming, which two timeouts make sense?', ['Time to first token, and an idle timeout between chunks', 'Total tokens and total cost', 'Request size and response size', 'Only a daily timeout'], 0, 'Two clocks for a stream.'],
  ['m', '4 attempts with a 30 s timeout means a worst case of about…', ['8 minutes', '30 seconds', '4 seconds', '2 minutes of waiting'], 3, 'Cap the total time too.'],
  ['m', 'Why do retries need idempotency keys on tool actions?', ['Providers require them for all calls', 'Keys make calls faster', 'A lost response after the action ran could cause the action to run twice', 'They reduce token use'], 2, 'Retry the model freely; make actions idempotent.'],
  ['m', 'A good idempotency key for an agent action is…', ['The current timestamp', 'Conversation ID plus step number', 'A random number per attempt', 'The model name'], 1, 'Stable across retries of the same step.'],
  ['m', 'What does a circuit breaker do when it "opens"?', ['Sends traffic to the fallback for a while, then tests the primary', 'Retries the primary faster', 'Stops all traffic permanently', 'Raises max_tokens'], 0, 'It avoids waiting through retries against a provider that is down.'],
  ['m', 'What must be true of a fallback model?', ['It is free', 'It is always bigger', 'It is from the same provider', 'It has been tested with your prompts and evals'], 3, 'A different model may break your output format.'],
  ['m', 'With 20% independent failures and 4 attempts, the share still failing is…', ['4%', '20%', '0.16%', '0%'], 2, '0.2⁴ = 0.0016.'],
  ['m', 'A client-side token bucket helps by…', ['Raising provider limits', 'Queuing requests that would exceed your RPM/TPM before you get 429s', 'Caching answers', 'Compressing prompts'], 1, 'Better to not cause 429s than to handle them.'],
  ['m', 'Nested retries in SDK × code × queue (3 × 4 × 3) can produce up to…', ['36 attempts', '10 attempts', '12 attempts', '3 attempts'], 0, 'Retry in exactly one layer.'],
  ['m', 'In a regulated setting where a specific model was approved, if it fails you should…', ['Lower the temperature', 'Silently switch to any other model', 'Retry forever', 'Fail closed rather than fall back silently'], 3, 'Unapproved fallbacks are not allowed there.'],
  ['o', 'print(50 * 60 * 60 * 24, round(50 * 86400 * 0.001))', ['4320000 43200', '4320000 432', '432000 4320', '4320000 4320'], 3, '4.32M calls a day; 0.1% ≈ 4,320 failures.'],
  ['o', 'print(2_000_000 // 50_000)', ['40', '400', '4', '25'], 0, 'TPM / tokens per request = requests per minute.'],
  ['o', 'print([min(20.0, 1.0 * 2 ** i) for i in range(6)])', ['[1, 2, 4, 8, 16, 32]', '[1.0, 2.0, 4.0, 8.0, 16.0, 20.0]', '[1.0, 2.0, 4.0, 8.0, 16.0, 32.0]', '[2.0, 4.0, 8.0, 16.0, 20.0, 20.0]'], 1, 'Doubling, capped at 20.'],
  ['o', `RETRYABLE = {408, 409, 429, 500, 502, 503, 504, 529}
print([c for c in (400, 401, 429, 413, 529, 503) if c in RETRYABLE])`, ['[429, 503]', '[400, 401, 413]', '[429, 529, 503]', '[429, 413, 529, 503]'], 2, 'Only transient errors are retried.'],
  ['o', 'print(round(0.2 ** 4 * 100, 2), round(120000 * 0.2 ** 4))', ['0.2 24000', '0.16 190', '1.6 1920', '0.16 192'], 3, '0.16% of 120,000 ≈ 192 requests (the lesson rounds to ~190).'],
  ['o', `p = 0.2
expected_calls = sum(p ** i for i in range(4))
print(round(expected_calls, 3))`, ['1.248', '1.25', '4', '1.2'], 0, '1 + 0.2 + 0.04 + 0.008 = 1.248: about 25% more calls.'],
  ['o', 'print(3 * 4 * 3, 4 * 30)', ['10 120', '36 120', '36 34', '12 120'], 1, 'Nested retries multiply; attempts × timeout is 120 s.'],
  ['o', `done = set()
def refund(key, amount, ledger):
    if key in done:
        return "skipped"
    done.add(key)
    ledger.append(amount)
    return "ok"
ledger = []
print(refund("conv1:3", 50, ledger), refund("conv1:3", 50, ledger), sum(ledger))`, ['ok skipped 100', 'ok ok 100', 'ok skipped 50', 'skipped skipped 0'], 2, 'The repeated key is ignored: no double refund.'],
  ['o', `class Breaker:
    def __init__(self, limit):
        self.fails, self.limit = 0, limit
    def record(self, ok):
        self.fails = 0 if ok else self.fails + 1
        return "open" if self.fails >= self.limit else "closed"
b = Breaker(3)
print([b.record(ok) for ok in (False, False, True, False, False, False)])`, ['[\'open\', \'open\', \'closed\', \'open\', \'open\', \'open\']', '[\'closed\', \'closed\', \'open\', \'open\', \'open\', \'open\']', '[\'closed\', \'closed\', \'closed\', \'closed\', \'open\', \'open\']', '[\'closed\', \'closed\', \'closed\', \'closed\', \'closed\', \'open\']'], 3, 'A success resets the count; three consecutive failures open it.'],
  ['o', `import random
random.seed(1)
waits = [random.uniform(0, min(20, 2 ** i)) for i in range(3)]
print(all(0 <= w <= 2 ** i for i, w in enumerate(waits)), len(waits))`, ['True 3', 'False 3', 'True 2', 'True 4'], 0, 'Full jitter: each wait is random within its backoff ceiling.'],
  ['o', `tokens, capacity = 0, 100
queue = []
for req in (30, 40, 50, 10):
    if tokens + req <= capacity:
        tokens += req
    else:
        queue.append(req)
print(tokens, queue)`, ['70 [50, 10]', '130 []', '80 [50]', '80 [50, 10]'], 2, '30 + 40 = 70; 50 would exceed 100 and is queued; 10 fits (80).'],
  ['o', `def retryable(status):
    return status in {408, 409, 429} or 500 <= status <= 599
print(retryable(529), retryable(413), retryable(409))`, ['False False True', 'True False True', 'True True True', 'True False False'], 1, '529 is a 5xx; 413 (too large) is permanent; 409 is retryable.'],
  ['t', 'How do providers rate-limit you, and how can you avoid hitting the limit?', 'Per organisation and model, usually requests per minute and tokens per minute (often split input/output), plus spend caps, rising with usage tier. Exceeding one gives HTTP 429 with retry-after. Read the remaining-limit headers and keep a client-side token bucket to slow down before hitting it.'],
  ['t', 'Which errors are retryable and which are not?', 'Retry transient errors: 408, 409, 429, 500, 502, 503, 504, 529 and network errors. Never retry 400 bad request, 401/403 auth, 413 too large, too-long prompts, refusals or content-policy stops: the same request fails the same way.'],
  ['t', 'Describe exponential backoff with jitter.', 'After each failure wait longer, about 1, 2, 4, 8 seconds, capped at a maximum, for a fixed number of attempts. Make each wait partly random (jitter) so many clients do not retry in lockstep, and honour retry-after when the server sends it.'],
  ['t', 'How should you set timeouts for LLM calls?', 'Size them to the expected output: a short label maybe 15 s, a long report minutes, or stream it. With streaming use a time-to-first-token timeout and an idle timeout between chunks. Cap the total time across retries, since attempts × timeout adds up.'],
  ['t', 'Why must actions triggered by the model be idempotent?', 'Retrying a model call only costs money, but if a tool already sent an email or issued a refund and the response was lost, retrying the step repeats the action. Give each action an idempotency key (e.g. conversation ID + step) and have the tool skip keys it has processed.'],
  ['t', 'Explain a circuit breaker with a fallback provider.', 'After many failures in a short window (e.g. 20 in 30 s) the breaker opens and sends all traffic to a tested fallback (another region, model or provider) for a while, then lets a few test requests through to see if the primary recovered, closing again when it has.'],
  ['t', 'Summarise the 40-minute partial outage case.', '50 req/s, 20% overloaded errors for 40 minutes: 120,000 requests, 24,000 first-attempt failures. No retries: 24,000 errors. Up to 3 retries with independent failures: 0.2⁴ = 0.16%, about 190 failures, for ~25% more calls. With a breaker and fallback, failures drop near zero.'],
  ['t', 'Why is the independence assumption in retry maths optimistic?', 'During real incidents failures cluster: if the provider is overloaded, a retry seconds later is likely to fail too. So the real failure rate after retries is higher than p^attempts, which is why a fallback provider matters.'],
  ['t', 'How can resilience features backfire, and how do you catch it?', 'Nested retries multiply attempts (3 × 4 × 3 = 36); a fallback model quietly answers worse; retrying long prompts spikes cost; breakers get stuck open. Retry in exactly one layer and track error rate by status, retries per request, fallback share, p95 latency and cost per feature.'],
  ['t', 'Walk through a resilient LLM call in an interview.', 'Know the RPM/TPM limits and stay under them with a token bucket; classify errors into retryable and permanent; use exponential backoff with jitter and honour retry-after; set timeouts sized to output; make actions idempotent; fall back via a circuit breaker; monitor it all.'],
  ['c', 'Backoff schedule', 'Write `backoff(attempts, base=1.0, cap=20.0)` returning the list of maximum waits before each retry: for retry i (0-based, `attempts - 1` retries in all) the wait is `min(cap, base * pow(2, i))`. Return [] when attempts is 1 or less.', `def backoff(attempts, base=1.0, cap=20.0):
    return [base] * attempts`, `assert backoff(4) == [1.0, 2.0, 4.0]
assert backoff(7, cap=10.0) == [1.0, 2.0, 4.0, 8.0, 10.0, 10.0]
assert backoff(1) == []
assert backoff(3, base=0.5) == [0.5, 1.0]`, `def backoff(attempts, base=1.0, cap=20.0):
    return [min(cap, base * 2 ** i) for i in range(max(attempts - 1, 0))]`],
  ['c', 'Retry with a fake client', 'Write `call_with_retry(fn, attempts=4, sleep=lambda s: None)` that calls `fn()` and returns its result. If it raises an exception with a `status` attribute in {408, 409, 429, 500, 502, 503, 504, 529}, call `sleep(pow(2, i))` for retry i and try again, up to `attempts` calls in all; re-raise after the last attempt. Re-raise any other exception at once.', `def call_with_retry(fn, attempts=4, sleep=lambda s: None):
    return fn()`, `class E(Exception):
    def __init__(self, status):
        self.status = status
def flaky(fails, status=429):
    state = {"n": 0}
    def fn():
        state["n"] += 1
        if state["n"] <= fails:
            raise E(status)
        return "ok"
    return fn, state
fn, st = flaky(2)
slept = []
assert call_with_retry(fn, sleep=slept.append) == "ok" and st["n"] == 3 and slept == [1, 2]
fn, st = flaky(1, status=400)
try:
    call_with_retry(fn)
    assert False
except E:
    assert st["n"] == 1
fn, st = flaky(10)
try:
    call_with_retry(fn, attempts=3)
    assert False
except E:
    assert st["n"] == 3`, `RETRYABLE = {408, 409, 429, 500, 502, 503, 504, 529}

def call_with_retry(fn, attempts=4, sleep=lambda s: None):
    for i in range(attempts):
        try:
            return fn()
        except Exception as e:
            if getattr(e, "status", None) not in RETRYABLE or i == attempts - 1:
                raise
            sleep(2 ** i)`],
  ['c', 'Circuit breaker', 'Write a class `Breaker(limit, cooldown)` with `allow(now)` and `record(ok, now)`. It starts closed. `record(False, now)` counts consecutive failures; at `limit` failures it opens at time `now`. `record(True, now)` resets the count and closes it. `allow(now)` returns False while open and fewer than `cooldown` seconds have passed since it opened, else True.', `class Breaker:
    def __init__(self, limit, cooldown):
        pass
    def allow(self, now):
        return True
    def record(self, ok, now):
        pass`, `b = Breaker(3, 30)
for t in (0, 1, 2):
    b.record(False, t)
assert b.allow(10) is False
assert b.allow(32) is True
b.record(True, 33)
assert b.allow(34) is True
b2 = Breaker(2, 10)
b2.record(False, 0); b2.record(True, 1); b2.record(False, 2)
assert b2.allow(3) is True`, `class Breaker:
    def __init__(self, limit, cooldown):
        self.limit, self.cooldown = limit, cooldown
        self.fails = 0
        self.opened_at = None

    def allow(self, now):
        if self.opened_at is None:
            return True
        return now - self.opened_at >= self.cooldown

    def record(self, ok, now):
        if ok:
            self.fails = 0
            self.opened_at = None
            return
        self.fails += 1
        if self.fails >= self.limit:
            self.opened_at = now`],
],
};
