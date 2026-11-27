// Module 16 (Lang 4) · LangGraph Control & Persistence
export default {
'lg-persistence': {
  min: 8,
  learn: ['Choose a checkpointer for dev and prod', 'Use thread_id to separate conversations', 'Read and update thread state', 'Use the store for cross-thread data', 'Clean up old threads'],
  met: ['Threads', 'Survives restart', 'Cross-thread memory', 'Storage'],
  nodes: {
    app: { x: 140, y: 200, l: 'Graph', i: 'route', w: 150 },
    ck: { k: 'db', x: 470, y: 110, l: 'Checkpointer', i: 'db', sub: 'thread state', w: 200, h: 76 },
    store: { k: 'db', x: 470, y: 330, l: 'Store', i: 'db', sub: 'namespaced key-value', w: 200, h: 76 },
    t: { k: 'chips', x: 820, y: 110, w: 300, l: 'THREADS', c: ['thread u7-chat1', 'thread u7-chat2', 'thread u9-chat1'] },
    ns: { k: 'chips', x: 820, y: 330, w: 300, l: 'STORE NAMESPACES', c: ['(memories, u7)', '(memories, u9)', '(prefs, u7)'] },
  },
  steps: [
    { tag: 'SETUP', n: 'Two layers', h: 'Two kinds of persistence',
      p: ['**Checkpointer**: saves the full graph state after each step, per thread. Gives chat history, resume-after-crash, interrupts and time travel.', '**Store**: a separate, namespaced key-value (+ vector search) for data shared across threads, such as user preferences and memories.'],
      c: ['key', 'Thread-scoped → checkpointer. User- or app-scoped → store.'],
      show: ['app', 'ck', 'store'], f: [['app', 'ck', 'good'], ['app', 'store', 'good']], m: ['—', '—', '—', '—'] },
    { tag: 'SOLUTION', n: 'Checkpointers', h: 'Pick a checkpointer',
      p: ['`InMemorySaver` for tests and notebooks; `SqliteSaver` for local apps; `PostgresSaver` (or Redis, Mongo community savers) for production.', 'Compile once: `builder.compile(checkpointer=saver)`.'],
      c: ['warn', 'InMemorySaver loses everything on restart. Never use it in production.'],
      add: ['t'], m: ['3', '+Postgres', '—', 'grows'] },
    { tag: 'SOLUTION', n: 'Thread state', h: 'Read and edit a thread',
      p: ['`graph.get_state(cfg)` returns the latest values and the next node to run. `graph.update_state(cfg, {...})` patches state, e.g. to fix a wrong field or inject a message.', 'Useful for support tools and debugging.'],
      c: ['tip', 'Thread IDs are your key: use stable IDs like `user-7:chat-2`.'] },
    { tag: 'SOLUTION', n: 'Store', h: 'The store for shared data',
      p: ['`store.put(("prefs", user_id), "lang", {"value": "hi"})` and `store.search(("memories", user_id), query="food")`. Nodes get it via the `store` argument when compiled with `store=`.', 'Use PostgresStore with an embedding index for semantic search.'],
      c: ['key', 'Namespace by user or tenant so data never leaks across them.'],
      add: ['ns'], m: ['3', 'yes', '+yes', 'grows'] },
    { tag: 'TRADE-OFF', n: 'Growth', h: 'Checkpoints grow forever',
      p: ['Every step of every thread is saved. Busy apps accumulate millions of checkpoints.', 'Set a retention policy: delete old threads, or keep only the latest checkpoints.'],
      c: ['warn', 'Plan TTLs and cleanup jobs from day one; also a privacy requirement.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: persistence',
      table: [['Need', 'Use'], ['Chat history per conversation', 'Checkpointer + thread_id'], ['Resume after crash / interrupt', 'Checkpointer'], ['User prefs, memories', 'Store (namespaced)'], ['Semantic recall', 'Store with index'], ['Production', 'Postgres saver + store']],
      c: ['tip', 'Decide early which data is per-thread and which is per-user.'] },
  ],
  code: { title: 'LANGGRAPH', src: `from langgraph.checkpoint.postgres import PostgresSaver
from langgraph.store.postgres import PostgresStore

with PostgresSaver.from_conn_string(DB) as saver, PostgresStore.from_conn_string(DB) as store:
    saver.setup(); store.setup()
    graph = builder.compile(checkpointer=saver, store=store)
    cfg = {"configurable": {"thread_id": "user-7:chat-2", "user_id": "7"}}
    graph.invoke({"messages": [("user", "hi")]}, cfg)
    print(graph.get_state(cfg).values["messages"][-1])` },
  quiz: [
    ['User’s preferred language, shared by all their chats, belongs in…', ['Checkpointer', 'Store', 'Prompt only'], 1, 'Cross-thread data goes in the store.'],
    ['Production checkpointer?', ['InMemorySaver', 'PostgresSaver', 'None'], 1, 'Durable storage survives restarts.'],
  ],
},

'lg-hitl': {
  min: 8,
  learn: ['Approve or reject a proposed action', 'Edit tool arguments before execution', 'Review and correct model output', 'Validate human input in a loop', 'Place interrupts in the right spot'],
  met: ['Pattern', 'Risky actions gated', 'Wait cost', 'Audit'],
  nodes: {
    agent: { x: 150, y: 200, l: 'agent', i: 'brain', w: 150 },
    gate: { x: 450, y: 200, l: 'human_review', i: 'user', sub: 'interrupt()', w: 190 },
    tool: { x: 760, y: 110, l: 'send_email', i: 'chat', w: 170 },
    back: { x: 760, y: 320, l: 'revise', i: 'sparkle', w: 150 },
    ui: { k: 'text', x: 450, y: 420, w: 480, l: 'REVIEWER SEES', t: 'send_email(to="cfo@acme.com", subject="Q3 numbers", body="…")\n[Approve] [Edit] [Reject with feedback]' },
  },
  steps: [
    { tag: 'SETUP', n: 'Where humans fit', h: 'Humans as part of the graph',
      p: ['Some steps need a person: approving a payment, correcting an extracted field, choosing between options.', 'With `interrupt()` a node pauses the graph, persists state, and waits indefinitely for input.'],
      c: ['key', 'Human-in-the-loop is just another node, one that waits for a person instead of a model.'],
      show: ['agent', 'gate', 'ui'], f: [['agent', 'gate', 'acc2', 'proposed call']], o: { gate: { s: 'hot', badge: 'WAITING' } }, m: ['review', '+yes', '$0 while paused', '+logged'] },
    { tag: 'SOLUTION', n: 'Approve / reject', h: 'Pattern 1: approve or reject',
      p: ['Interrupt before a sensitive tool. Resume with `{"action": "approve"}` to run it, or `{"action": "reject", "reason": …}` to send the reason back to the agent.', 'Route with `Command(goto=...)` from the review node.'],
      c: ['tip', 'Gate by tool risk: reading data rarely needs approval; sending, paying and deleting do.'],
      add: ['tool', 'back'], o: { gate: { s: 'good', badge: 'APPROVED' } }, f: [['agent', 'gate', 'acc2'], ['gate', 'tool', 'good', 'approve'], ['gate', 'back', 'dim', 'reject']] },
    { tag: 'SOLUTION', n: 'Edit', h: 'Pattern 2: edit before running',
      p: ['Show the proposed arguments; the reviewer changes the recipient or amount; resume with the edited args and the tool runs with them.', 'Faster than rejecting and hoping the model gets it right next time.'],
      c: ['tip', 'Record original vs edited arguments. That’s gold for evals and future few-shot examples.'],
      o: { ui: { t: 'to: cfo@acme.com → finance-team@acme.com (edited)\n[Approve edited]' } } },
    { tag: 'SOLUTION', n: 'Review output', h: 'Pattern 3: review generated output',
      p: ['Interrupt after generation: a person reviews a drafted reply or extracted record, fixes it or sends feedback, and the graph continues or loops to `revise`.', 'Common for high-stakes content like legal, medical or financial text.'],
      c: ['warn', 'Validate human input too. Loop the interrupt until the value passes checks.'],
      o: { gate: { badge: 'REVIEW' } }, f: [['agent', 'gate', 'acc2', 'draft'], ['gate', 'back', 'bad', 'feedback'], ['back', 'gate', 'acc2', 'new draft']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: human-in-the-loop',
      table: [['Pattern', 'Resume with'], ['Approve / reject', '{"action": "approve" | "reject"}'], ['Edit args', '{"action": "edit", "args": {...}}'], ['Review output', '{"text": corrected} or feedback'], ['Validate input', 'Loop until valid']],
      c: ['tip', 'Put interrupts right before irreversible effects, and log every human decision.'] },
  ],
  code: { title: 'LANGGRAPH', src: `from langgraph.types import interrupt, Command

def human_review(state):
    call = state["messages"][-1].tool_calls[0]
    decision = interrupt({"tool": call["name"], "args": call["args"]})
    if decision["action"] == "approve":
        return Command(goto="tools")
    if decision["action"] == "edit":
        call["args"] = decision["args"]
        return Command(goto="tools", update={"messages": [state["messages"][-1]]})
    return Command(goto="agent", update={"messages": [("user", f"Rejected: {decision['reason']}")]})` },
  quiz: [
    ['Best place for an approval interrupt?', ['After the email is sent', 'Right before an irreversible tool runs', 'At graph start always'], 1, 'Gate the effect, not the aftermath.'],
    ['What do you resume an interrupted graph with?', ['A new thread', 'Command(resume=...)', 'update_state only'], 1, 'Command(resume) delivers the human input.'],
  ],
},

'lg-streaming': {
  min: 7,
  learn: ['Choose stream modes: values, updates, messages, custom', 'Stream LLM tokens from inside nodes', 'Emit custom progress events', 'Combine several modes', 'Wire streaming to a web UI'],
  met: ['Time to first output', 'Progress visible', 'Modes', 'UX'],
  nodes: {
    g: { x: 200, y: 200, l: 'Graph', i: 'route', sub: 'retrieve → grade → answer', w: 220 },
    s: { k: 'chips', x: 580, y: 110, w: 380, l: 'STREAM MODES', c: ['values', 'updates', 'messages', 'custom', 'debug'] },
    ui: { k: 'text', x: 580, y: 330, w: 420, l: 'USER SEES', t: '(spinner… 6 seconds)' },
  },
  steps: [
    { tag: 'SETUP', n: 'Spinner', h: 'Six seconds of spinner',
      p: ['Your graph retrieves, grades, then writes an answer: 6 seconds end to end. With `invoke`, the user stares at a spinner the whole time.', 'Streaming shows progress and tokens as they happen.'],
      c: ['key', 'Perceived speed is about time to **first** useful output, not total time.'],
      show: ['g', 'ui'], o: { ui: { s: 'bad' } }, m: ['!6 s', '!no', '0', '!poor'] },
    { tag: 'SOLUTION', n: 'Modes', h: 'Stream modes',
      p: ['`values`: full state after each step. `updates`: only what each node changed. `messages`: LLM tokens as generated (with node metadata). `custom`: your own events. `debug`: everything.', 'Pass a list to get several at once: `stream_mode=["updates", "messages"]`.'],
      c: ['tip', 'Most UIs want `messages` for tokens plus `updates` or `custom` for step progress.'],
      add: ['s'], o: { s: { hl: [1, 2, 3] } } },
    { tag: 'SOLUTION', n: 'Tokens + progress', h: 'Tokens and progress together',
      p: ['Inside a node, `get_stream_writer()` lets you emit `{"status": "Searching 3 sources…"}`. Tokens from any model call inside nodes stream automatically in `messages` mode.', 'The UI shows status lines, then the answer typing out.'],
      c: ['tip', 'Filter `messages` by node name so you only stream the final answer’s tokens, not the grader’s.'],
      o: { ui: { s: 'good', t: '▸ Searching policies… (0.2 s)\n▸ Checking relevance… (1.1 s)\n"Opened electronics get store cr|"' } }, d: ['~ First output 6 s → 0.2 s'], m: ['+0.2 s', '+yes', '3', '+good'] },
    { tag: 'SOLUTION', n: 'To the browser', h: 'Streaming to a web UI',
      p: ['Expose `graph.astream(...)` through Server-Sent Events or WebSockets (e.g. FastAPI `StreamingResponse`). LangGraph Platform and the `useStream` React hook do this for you.', 'Send event types so the frontend can render status vs tokens differently.'],
      c: ['warn', 'Handle client disconnects: cancel the run or let it finish in the background deliberately.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: streaming',
      table: [['Mode', 'Gives'], ['values', 'Whole state per step'], ['updates', 'Per-node changes'], ['messages', 'LLM tokens + metadata'], ['custom', 'Your progress events'], ['debug', 'Everything (dev)']],
      c: ['tip', 'Always stream user-facing agents. It’s the cheapest UX win available.'] },
  ],
  code: { title: 'LANGGRAPH', src: `from langgraph.config import get_stream_writer

def retrieve(state):
    get_stream_writer()({"status": "Searching policies..."})
    return {"docs": retriever.invoke(state["question"])}

async for mode, chunk in graph.astream({"question": q}, stream_mode=["custom", "messages"]):
    if mode == "custom":
        send_sse("status", chunk["status"])
    elif mode == "messages":
        token, meta = chunk
        if meta["langgraph_node"] == "answer":
            send_sse("token", token.content)` },
  quiz: [
    ['Which mode streams LLM tokens?', ['values', 'messages', 'updates'], 1, '`messages` yields tokens with metadata.'],
    ['How to emit "Searching…" from a node?', ['print()', 'get_stream_writer() with custom mode', 'raise an exception'], 1, 'Custom events go through the stream writer.'],
  ],
},
};
