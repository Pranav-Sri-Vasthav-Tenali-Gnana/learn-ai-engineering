// Module 16 (Lang 4) · LangGraph Control & Persistence
// Note: 'lg-control' here overrides the shorter original in m07.js (files load in order m07 → m16).
export default {
'lg-control': {
  min: 12,
  learn: ['Persist state with checkpointers and thread IDs', 'Pause for human approval with interrupts, and resume with Command', 'Avoid the re-run trap when a node resumes', 'Stream tokens and node updates', 'Inspect, replay and fork history (time travel)'],
  met: ['Persistence', 'Human approval', 'Streaming', 'Recoverable'],
  nodes: {
    agent: { x: 200, y: 160, l: 'agent', i: 'brain', w: 150 },
    approve: { x: 480, y: 160, l: 'approve', i: 'user', sub: 'interrupt()', w: 170 },
    act: { x: 760, y: 160, l: 'send_refund', i: 'dollar', w: 170 },
    ckpt: { k: 'db', x: 480, y: 380, l: 'Checkpointer', i: 'db', sub: 'Postgres / SQLite', w: 200, h: 76 },
    ui: { k: 'text', x: 820, y: 380, w: 260, l: 'UI', t: '—' },
    srv: { x: 180, y: 380, l: 'Server', i: 'server', sub: 'pod 2 of 3', w: 160 },
  },
  steps: [
    { tag: 'SETUP', n: 'Fragile runs', h: 'Real agents need control',
      p: ['A refund agent decides to refund ₹48,200. Should it just do it? And if the server restarts mid-run, does the conversation vanish?', 'Production agents need **persistence** (survive restarts, remember the conversation), **approvals** (a person signs off risky actions), and **visibility** (users and engineers see what is happening).'],
      c: ['key', 'LangGraph’s control features all rest on one idea: **checkpoint state after every step**.'],
      show: ['agent', 'act'], f: [['agent', 'act', 'bad', 'refund ₹48,200']], o: { act: { s: 'bad' } }, m: ['!none', '!none', 'none', '!no'] },
    { tag: 'PROBLEM', n: 'Without checkpoints', h: 'What goes wrong without checkpoints',
      p: ['A deploy restarts the pod in the middle of a 4-minute run. Everything the agent had gathered (order lookup, policy check, draft reply) was in memory, so it is gone. The user’s retry starts from scratch, paying for every model call again.', 'Worse: if the refund tool had already run before the crash, the retry may refund the same order twice.'],
      c: ['warn', 'An agent without durable state is unsafe to retry and expensive to restart.'],
      add: ['srv'], o: { srv: { s: 'bad', sub: 'restarted by deploy' }, act: { s: 'bad', sub: 'ran twice?' } },
      f: [['srv', 'agent', 'bad', 'state lost'], ['agent', 'act', 'bad', 'retry']], d: ['- Run lost on restart', '- Risk of double refund'], m: ['!none', 'none', 'none', '!no'] },
    { tag: 'SOLUTION', n: 'Checkpointer', h: 'Checkpointers + thread_id',
      p: ['Compile with a checkpointer (`InMemorySaver` for tests, `SqliteSaver` locally, `PostgresSaver` in production). After every step, the graph’s state is saved under a `thread_id` you choose.', 'Invoke again with the same thread_id and the run continues from the last saved step: that is short-term memory and crash recovery in one.'],
      c: ['tip', 'Use one thread_id per conversation or per job; use Postgres in production.'],
      add: ['ckpt'], o: { srv: { s: '', sub: 'any pod can resume' }, act: { s: '', sub: '' } },
      f: [['agent', 'ckpt', 'dim', 'save'], ['act', 'ckpt', 'dim', 'save'], ['ckpt', 'srv', 'good', 'resume']], d: ['+ State saved each step'], m: ['+per step', 'none', 'none', '+yes'] },
    { tag: 'CONCEPT', n: 'Inside a checkpoint', h: 'What a checkpoint actually stores',
      p: ['LangGraph runs in **super-steps**: all nodes scheduled together run, then their updates are applied. After each super-step it writes a checkpoint holding the state **values**, which nodes run **next**, any **pending writes** from nodes that finished when a sibling failed, **metadata** (step number, source), and the id of the **parent** checkpoint.', 'Because each checkpoint points to its parent, a thread’s history is a chain you can walk backwards, which is what makes time travel possible.'],
      c: ['key', 'A thread is a linked list of state snapshots, one per super-step.'],
      o: { ckpt: { sub: 'values · next · writes · parent' }, ui: { t: 'step 3 · next: ["approve"] · parent: step 2' } },
      add: ['ui'], f: [['agent', 'ckpt', 'dim', 'step 1, 2'], ['ckpt', 'ui', 'acc2', 'get_state()']], m: ['per step', 'none', 'none', 'yes'] },
    { tag: 'SOLUTION', n: 'Interrupt', h: 'Human-in-the-loop with interrupt()',
      p: ['Inside a node, call `interrupt({"amount": 48200, "order": "4411"})`. The graph **pauses**, saves state, and returns the payload to your app (in the result under `__interrupt__`).', 'Your UI shows "Approve refund of ₹48,200?" The run can wait minutes or days; nothing is running while it waits.'],
      c: ['key', 'Because state is checkpointed, a paused graph costs nothing while it waits.'],
      add: ['approve'], o: { approve: { s: 'hot', badge: 'PAUSED' }, ui: { t: 'Approve refund ₹48,200 for #4411?  [Approve] [Edit] [Reject]' } },
      f: [['agent', 'approve', 'acc2', 'proposed refund'], ['approve', 'ui', 'acc2', 'interrupt payload'], ['approve', 'ckpt', 'dim']], d: ['+ Paused for approval'], m: ['per step', '+required', 'none', 'yes'] },
    { tag: 'SOLUTION', n: 'Resume', h: 'Resume with Command',
      p: ['When the human decides, call `graph.invoke(Command(resume={"approved": True, "amount": 40000}), config)` with the same thread_id. Inside the node, `interrupt()` now *returns* that value and execution continues.', 'Humans can approve, edit the arguments, or reject.'],
      c: ['tip', 'Pattern: interrupt before any irreversible tool, such as payments, emails or deletes.'],
      o: { approve: { s: 'good', badge: 'APPROVED' }, act: { s: 'good', sub: '₹40,000 (edited)' }, ui: { t: 'Approved with edit: ₹40,000' } },
      f: [['ui', 'approve', 'good', 'Command(resume)'], ['approve', 'act', 'good', '₹40,000'], ['act', 'ckpt', 'dim']], d: ['~ Amount edited by human'], m: ['per step', 'yes', 'none', 'yes'] },
    { tag: 'TRADE-OFF', n: 'Re-run trap', h: 'The trap: the node runs again from the top',
      p: ['On resume, LangGraph does not jump to the middle of your Python function. It **re-runs the interrupted node from its first line**, and `interrupt()` returns the resume value the second time.', 'So any side effect *before* `interrupt()` in the same node happens twice: a "pending refund" email sent once on pause and again on resume. Keep the code before an interrupt free of side effects, or put the side effect in its own node.'],
      c: ['warn', 'Rule: inside a node, nothing with side effects before `interrupt()`. Make the effects after it idempotent (a refund keyed by order id).'],
      o: { approve: { s: 'bad', badge: 'RE-RUN', sub: 'email sent twice' }, ui: { s: 'bad', t: 'notify_customer() ran on pause AND on resume' } },
      f: [['agent', 'approve', 'acc2'], ['approve', 'ckpt', 'bad', 're-run from top'], ['approve', 'ui', 'bad', 'duplicate effect']], m: ['per step', '!yes', 'none', 'yes'] },
    { tag: 'SOLUTION', n: 'Streaming', h: 'Stream what’s happening',
      p: ['`stream_mode="messages"` streams LLM tokens; `"updates"` streams each node’s state change; `"custom"` lets nodes emit progress events.', 'Users see "Searching orders… Checking policy… Drafting reply…" instead of a spinner.'],
      c: ['tip', 'Stream both tokens and step names. Perceived latency drops dramatically.'],
      o: { approve: { s: 'good', badge: '', sub: 'interrupt()' }, ui: { s: '', t: '▸ agent: checking order 4411…\n▸ approve: waiting for you\n▸ tokens: "Your refund of…"' } },
      f: [['agent', 'ui', 'acc2', 'updates'], ['approve', 'ui', 'acc2', 'custom'], ['act', 'ckpt', 'dim']], m: ['per step', 'yes', '+tokens + steps', 'yes'] },
    { tag: 'SOLUTION', n: 'Time travel', h: 'Time travel: inspect, replay and fork history',
      p: ['`graph.get_state_history(config)` lists every checkpoint of a thread, newest first. Invoke with a config that includes an older `checkpoint_id` to **replay** from there. Or call `update_state` on an old checkpoint to change a value, which creates a **fork**: a new branch of history from that point.', 'Great for debugging: "what if the agent had chosen a different tool at step 3?"'],
      c: ['tip', 'LangGraph Studio shows the checkpoint timeline visually and lets you fork with a click.'],
      o: { ckpt: { s: 'acc2', sub: 'step 1 · 2 · 3 ← fork here' }, ui: { t: 'Fork at step 3: amount = 30,000 → new branch' } },
      f: [['ckpt', 'agent', 'acc2', 'replay from step 3'], ['ckpt', 'ui', 'acc2', 'history']], m: ['per step', 'yes', 'tokens + steps', '+fork'] },
    { tag: 'CASE', n: 'Refund agent', h: 'A refund agent in production, with numbers',
      p: ['3,000 refund requests a day. Requests above ₹10,000 (12%, about 360 a day) interrupt for a finance reviewer. The median wait is 14 minutes and some wait overnight; no compute runs while they wait.', 'During one deploy, 37 runs were mid-flight. All resumed from their last checkpoint on other pods with no duplicate refunds, because the refund tool is keyed by order id and runs after the interrupt.'],
      c: ['key', 'Checkpoints turned a deploy from "users lose work" into a non-event.'],
      table: [['Measure', 'Value'], ['Requests per day', '3,000'], ['Interrupted for approval (> ₹10,000)', '12% (~360/day)'], ['Median approval wait', '14 min'], ['Steps per run', '~8'], ['Checkpoint size (avg)', '~40 KB'], ['Checkpoint storage per day', '~1 GB (before pruning)'], ['Runs resumed after deploy', '37 of 37, 0 duplicates']],
      o: { ckpt: { s: 'good', sub: '~1 GB/day, pruned at 30 days' }, srv: { s: 'good', sub: 'deploy: 37 runs resumed' }, ui: { t: '360 approvals/day · median wait 14 min' } },
      f: [['agent', 'approve', 'acc2', '12%'], ['approve', 'act', 'good'], ['act', 'ckpt', 'dim'], ['ckpt', 'srv', 'good', 'resume 37']], m: ['+per step', '+12% gated', 'tokens + steps', '+37/37'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When you don’t need all this',
      p: ['A single, stateless LLM call (classify this text, summarise this page) does not need a graph, a checkpointer or interrupts. A short chat where history fits in the request can keep it client-side.', 'Reach for checkpoints when runs are long, multi-step or expensive to repeat, when humans approve steps, or when conversations must survive restarts and work across server replicas.'],
      c: ['tip', 'Interview angle: "Checkpointer per super-step keyed by thread_id; interrupt before irreversible tools; resume with Command; idempotent effects after the interrupt; stream updates and tokens."'],
      o: { ckpt: { s: 'dim', sub: 'not needed' }, approve: { s: 'dim' }, ui: { t: 'One-shot classify call: no graph needed.' } },
      f: [['agent', 'act', 'good', 'single call']], m: ['—', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LangGraph control',
      table: [['Feature', 'API'], ['Persistence', 'compile(checkpointer=…) + thread_id'], ['Pause', 'interrupt(payload) → result["__interrupt__"]'], ['Resume', 'Command(resume=value)'], ['Re-run rule', 'No side effects before interrupt()'], ['Stream', 'stream_mode = messages / updates / custom'], ['History', 'get_state_history, checkpoint_id, update_state (fork)']],
      c: ['key', 'Checkpointing is the foundation: memory, approvals, recovery and time travel all come from it.'],
      o: { ckpt: { s: 'good', sub: 'Postgres / SQLite' }, approve: { s: 'good', badge: 'APPROVED', sub: 'interrupt()' }, act: { s: 'good', sub: 'idempotent by order id' }, srv: { s: '', sub: 'any pod can resume' }, ui: { t: 'Approve refund ₹48,200 for #4411?  [Approve] [Edit] [Reject]' } },
      f: [['agent', 'approve', 'acc2'], ['approve', 'ui', 'acc2'], ['ui', 'approve', 'good'], ['approve', 'act', 'good'], ['act', 'ckpt', 'dim'], ['ckpt', 'srv', 'good']], m: ['+per step', '+required', '+tokens + steps', '+yes'] },
  ],
  code: { title: 'LANGGRAPH (v1.x)', src: `from langgraph.types import interrupt, Command
from langgraph.checkpoint.postgres import PostgresSaver

def approve(state):
    # nothing with side effects above this line: the node re-runs on resume
    decision = interrupt({"order": state["order"], "amount": state["amount"]})
    return {"amount": decision.get("amount", state["amount"]),
            "approved": decision["approved"]}

def send_refund(state):
    if state["approved"]:
        payments.refund(order_id=state["order"], amount=state["amount"],
                        idempotency_key=f"refund-{state['order']}")
    return {}

with PostgresSaver.from_conn_string(DB_URL) as saver:
    saver.setup()                                   # creates tables once
    graph = builder.compile(checkpointer=saver)
    cfg = {"configurable": {"thread_id": "ticket-4411"}}

    result = graph.invoke({"order": "4411", "amount": 48200}, cfg)
    print(result["__interrupt__"])                  # payload for the reviewer UI

    # ...minutes or days later, possibly on another server:
    graph.invoke(Command(resume={"approved": True, "amount": 40000}), cfg)

    for snap in graph.get_state_history(cfg):       # time travel
        print(snap.config["configurable"]["checkpoint_id"], snap.next)` },
  quiz: [
    ['What lets a paused graph resume days later on another server?', ['Long timeouts', 'A durable checkpointer storing state by thread_id', 'Higher recursion_limit'], 1, 'State is persisted after every super-step.'],
    ['How do you continue after interrupt()?', ['Restart the graph', 'invoke(Command(resume=...)) with the same thread_id', 'Edit the code'], 1, 'Command(resume) passes the human’s value back into the node.'],
    ['A node sends an email, then calls interrupt(). What happens on resume?', ['The email is not sent again', 'The node re-runs from the top, so the email is sent twice', 'The graph crashes'], 1, 'Nodes restart from their first line on resume; keep side effects after the interrupt or in another node.'],
  ],
},

'lg-persistence': {
  min: 11,
  learn: ['Choose a checkpointer for dev and prod', 'Design thread IDs that separate conversations and tenants', 'Read and update thread state', 'Use the store for cross-thread data, with namespaces', 'Plan retention and keep state small'],
  met: ['Threads', 'Survives restart', 'Cross-thread memory', 'Storage'],
  nodes: {
    app: { x: 140, y: 200, l: 'Graph', i: 'route', sub: '3 replicas', w: 160 },
    ck: { k: 'db', x: 470, y: 110, l: 'Checkpointer', i: 'db', sub: 'thread state', w: 200, h: 76 },
    store: { k: 'db', x: 470, y: 330, l: 'Store', i: 'db', sub: 'namespaced key-value', w: 200, h: 76 },
    t: { k: 'chips', x: 820, y: 110, w: 300, l: 'THREADS', c: ['acme:u7:chat-1', 'acme:u7:chat-2', 'acme:u9:chat-1'] },
    ns: { k: 'chips', x: 820, y: 330, w: 300, l: 'STORE NAMESPACES', c: ['(memories, u7)', '(memories, u9)', '(prefs, u7)'] },
    mem: { k: 'text', x: 150, y: 440, w: 250, l: 'BEFORE', t: 'history = {} # Python dict in one process' },
  },
  steps: [
    { tag: 'SETUP', n: 'Two layers', h: 'Two kinds of persistence',
      p: ['**Checkpointer**: saves the full graph state after each step, per thread. Gives chat history, resume-after-crash, interrupts and time travel.', '**Store**: a separate, namespaced key-value store (with optional vector search) for data shared *across* threads, such as user preferences and long-term memories.'],
      c: ['key', 'Thread-scoped → checkpointer. User- or app-scoped → store.'],
      show: ['app', 'ck', 'store'], f: [['app', 'ck', 'good'], ['app', 'store', 'good']], m: ['—', '—', '—', '—'] },
    { tag: 'PROBLEM', n: 'Dict history', h: 'The obvious approach: keep history in a dict',
      p: ['The first version of most chatbots stores history in a Python dict keyed by session id. It works on a laptop. In production you run 3 replicas behind a load balancer: the user’s second message lands on a different replica, which has never heard of them. A restart wipes everyone.', 'You could hand-roll a database table for messages, but then you also need it for tool results, intermediate state and interrupts.'],
      c: ['warn', 'Anything stored in process memory is lost on restart and invisible to other replicas.'],
      add: ['mem'], o: { mem: { s: 'bad' }, ck: { s: 'dim' }, store: { s: 'dim' } },
      f: [['app', 'mem', 'bad', 'replica 2 only']], d: ['- Lost on restart', '- Not shared across replicas'], m: ['!1 process', '!no', 'no', 'RAM'] },
    { tag: 'SOLUTION', n: 'Checkpointers', h: 'Pick a checkpointer',
      p: ['`InMemorySaver` for tests and notebooks; `SqliteSaver` for local apps; `PostgresSaver` for production (community savers exist for Redis, MongoDB and others). Call `setup()` once to create tables, then compile: `builder.compile(checkpointer=saver)`.', 'Every replica points at the same database, so any replica can continue any thread.'],
      c: ['warn', 'InMemorySaver loses everything on restart. Never use it in production.'],
      add: ['t'], o: { mem: { s: 'dim', l: 'GONE', t: 'Replaced by PostgresSaver shared by all replicas.' }, ck: { s: 'good' }, store: { s: '' } },
      f: [['app', 'ck', 'good', 'all replicas'], ['ck', 't', 'acc2']], m: ['3', '+Postgres', '—', 'grows'] },
    { tag: 'CONCEPT', n: 'Thread IDs', h: 'Design thread IDs deliberately',
      p: ['The thread_id is the key to everything in a conversation, so design it: include the tenant and user (`acme:u7:chat-2`), generate a new one for each new conversation, and never let the client choose an arbitrary id without checking it belongs to that user.', 'Otherwise one user can pass another user’s thread_id and read their conversation.'],
      c: ['warn', 'Authorise thread access on the server: check the thread’s owner matches the logged-in user before every call.'],
      o: { t: { hl: [0, 1], bad: [2] } }, f: [['app', 'ck', 'good', 'thread_id from server'], ['ck', 't', 'acc2', 'owner check']], m: ['3', 'Postgres', '—', 'grows'] },
    { tag: 'SOLUTION', n: 'Thread state', h: 'Read and edit a thread',
      p: ['`graph.get_state(cfg)` returns the latest values and the next node to run. `graph.update_state(cfg, {...})` patches state, for example to fix a wrongly extracted field or inject a message, and records the change as a new checkpoint.', 'Support tools use this to inspect a stuck conversation; engineers use it to reproduce bugs.'],
      c: ['tip', 'Updates go through your reducers: patching `messages` appends unless you replace by message id.'],
      o: { t: { hl: [1], bad: [] }, ck: { sub: 'get_state · update_state' } },
      f: [['ck', 'app', 'acc2', 'get_state()'], ['app', 'ck', 'good', 'update_state()']], m: ['3', 'yes', '—', 'grows'] },
    { tag: 'SOLUTION', n: 'Store', h: 'The store for shared data',
      p: ['`store.put(("prefs", user_id), "lang", {"value": "hi"})` and `store.search(("memories", user_id), query="food")`. Nodes receive the store when the graph is compiled with `store=...`.', 'Create the store with an embedding index to enable semantic search over values; `PostgresStore` with pgvector is the usual production choice.'],
      c: ['key', 'Namespace by user or tenant so data never leaks across them.'],
      add: ['ns'], o: { store: { s: 'good' } }, f: [['app', 'ck', 'good'], ['app', 'store', 'good', 'put / search'], ['store', 'ns', 'acc2']], m: ['3', 'yes', '+yes', 'grows'] },
    { tag: 'CONCEPT', n: 'Which one?', h: 'Checkpointer or store? Sort the data',
      p: ['Ask: "if the user starts a new conversation tomorrow, should this still be there?" If no, it belongs to the thread (checkpointer). If yes, it belongs to the user or the app (store).', 'Some data moves between them: a fact learned in a chat ("I’m vegetarian") starts in the thread and is written to the store as a memory (Module 18).'],
      c: ['tip', 'Write this sorting down per field in your state schema. It prevents both leaks and forgotten preferences.'],
      table: [['Data', 'Where'], ['Messages of this chat', 'Checkpointer'], ['Draft awaiting approval', 'Checkpointer'], ['Preferred language', 'Store (prefs, user)'], ['Facts about the user', 'Store (memories, user)'], ['Company-wide FAQ answers', 'Store (faq, tenant)']],
      o: { ns: { hl: [0, 2] } }, f: [['app', 'ck', 'good', 'this chat'], ['app', 'store', 'good', 'every chat']], m: ['3', 'yes', 'yes', 'grows'] },
    { tag: 'TRADE-OFF', n: 'Growth', h: 'Checkpoints grow forever',
      p: ['Every super-step of every thread is saved, and each checkpoint includes the full state, so long conversations write ever-larger rows. Busy apps accumulate millions of checkpoints.', 'Set a retention policy (delete threads older than N days with the checkpointer’s `delete_thread`), and choose the **durability** mode: `"sync"` writes before the next step (safest), `"async"` writes in the background (faster), `"exit"` writes only when the run ends (fastest, loses mid-run recovery).'],
      c: ['warn', 'Plan TTLs and cleanup jobs from day one; it is also a privacy requirement.'],
      o: { ck: { s: 'bad', sub: '14M rows, growing' } }, f: [['app', 'ck', 'bad', 'every step'], ['app', 'store', 'good']], m: ['50k/day', 'yes', 'yes', '!+40 GB/mo'] },
    { tag: 'CASE', n: 'Sizing', h: 'Sizing persistence for a real assistant',
      p: ['A support assistant runs **50,000 conversations a day**, averaging 14 super-steps. Early on, each checkpoint stored the whole message list plus retrieved documents, averaging 60 KB: about **42 GB a day**.', 'Three changes: keep retrieved documents out of state (store ids, fetch on demand), trim messages to the last 20 plus a summary, and delete threads after 30 days. Checkpoints fell to ~8 KB and total storage settled around 170 GB.'],
      c: ['key', 'The cheapest checkpoint is a small state. Design the state schema for size, not convenience.'],
      table: [['Measure', 'Before', 'After'], ['Checkpoint size (avg)', '60 KB', '8 KB'], ['Writes per day', '700,000', '700,000'], ['Storage per day', '~42 GB', '~5.6 GB'], ['Retention', 'forever', '30 days'], ['Steady-state storage', 'unbounded', '~170 GB']],
      o: { ck: { s: 'good', sub: '8 KB/ckpt · 30-day TTL' }, mem: { s: 'acc2', l: 'STATE DIET', t: 'doc ids not docs · last 20 msgs + summary · TTL 30 days' } },
      f: [['app', 'ck', 'good', '8 KB'], ['app', 'store', 'good'], ['ck', 't', 'acc2', 'delete after 30 d']], m: ['50k/day', 'yes', 'yes', '+170 GB'] },
    { tag: 'CONCEPT', n: 'What not to store', h: 'What not to put in state, and when to skip persistence',
      p: ['Keep out of graph state: large blobs (PDFs, images: store a reference), secrets and tokens (they would be persisted in plain sight), and anything you are not allowed to retain. Everything in state is written to the database at every step.', 'Skip a checkpointer entirely for stateless one-shot graphs (an extraction pipeline that runs and returns), where there is no conversation to continue and no human to wait for.'],
      c: ['tip', 'Interview angle: "Checkpointer for thread state, store for cross-thread data, thread ids with tenant and user checked server-side, small state, retention from day one."'],
      o: { mem: { s: 'bad', l: 'NEVER IN STATE', t: 'API keys · access tokens · raw PDFs · data you may not retain' } },
      f: [['app', 'mem', 'bad', 'keep out'], ['app', 'ck', 'good']], m: ['—', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: persistence',
      table: [['Need', 'Use'], ['Chat history per conversation', 'Checkpointer + thread_id'], ['Resume after crash / interrupt', 'Checkpointer (Postgres in prod)'], ['User prefs, memories', 'Store (namespaced by user)'], ['Semantic recall', 'Store with embedding index'], ['Safety', 'Server-side thread ownership checks'], ['Cost', 'Small state, durability mode, TTLs']],
      c: ['key', 'Decide early which data is per-thread and which is per-user, and keep both small.'],
      o: { ck: { s: 'good', sub: 'thread state' }, store: { s: 'good', sub: 'namespaced key-value' }, mem: { s: 'good', l: 'AFTER', t: 'PostgresSaver + PostgresStore shared by all replicas' }, t: { hl: [], bad: [] }, ns: { hl: [] } },
      f: [['app', 'ck', 'good'], ['app', 'store', 'good'], ['ck', 't', 'acc2'], ['store', 'ns', 'acc2']], m: ['+per thread', '+yes', '+yes', '+bounded'] },
  ],
  code: { title: 'LANGGRAPH (v1.x)', src: `from langgraph.checkpoint.postgres import PostgresSaver
from langgraph.store.postgres import PostgresStore
from langgraph.store.base import BaseStore

def remember_prefs(state, config, *, store: BaseStore):
    user_id = config["configurable"]["user_id"]
    prefs = store.get(("prefs", user_id), "lang")          # cross-thread
    lang = prefs.value["value"] if prefs else "en"
    return {"lang": lang}

with PostgresSaver.from_conn_string(DB) as saver, \\
     PostgresStore.from_conn_string(DB) as store:
    saver.setup(); store.setup()
    graph = builder.compile(checkpointer=saver, store=store)

    thread = f"{tenant}:{user_id}:{chat_id}"                # built server-side
    assert owns_thread(current_user, thread)                # authorise every call
    cfg = {"configurable": {"thread_id": thread, "user_id": user_id}}

    graph.invoke({"messages": [("user", "hi")]}, cfg, durability="sync")
    print(graph.get_state(cfg).values["messages"][-1])

    store.put(("prefs", user_id), "lang", {"value": "hi"})
    saver.delete_thread(old_thread_id)                      # retention job` },
  quiz: [
    ['User’s preferred language, shared by all their chats, belongs in…', ['Checkpointer', 'Store', 'Prompt only'], 1, 'Cross-thread data goes in the store.'],
    ['Why can a dict of histories fail in production?', ['Dicts are slow', 'It is lost on restart and not shared across replicas', 'It uses too many tokens'], 1, 'Process memory is local and temporary.'],
    ['A client sends another user’s thread_id. What prevents a leak?', ['Nothing is needed', 'A server-side check that the thread belongs to the logged-in user', 'Using InMemorySaver'], 1, 'Thread ids are keys to data; authorise access to them.'],
  ],
},

'lg-hitl': {
  min: 11,
  learn: ['Approve, edit or reject a proposed tool call', 'Review and correct model output, and validate human input', 'Use the prebuilt human-in-the-loop middleware', 'Measure reviewer load and learn from edits', 'Decide when not to put a human in the loop'],
  met: ['Pattern', 'Risky actions gated', 'Reviewer load', 'Audit'],
  nodes: {
    agent: { x: 150, y: 200, l: 'agent', i: 'brain', w: 150 },
    gate: { x: 450, y: 200, l: 'human_review', i: 'user', sub: 'interrupt()', w: 190 },
    tool: { x: 760, y: 110, l: 'send_email', i: 'chat', w: 170 },
    back: { x: 760, y: 320, l: 'revise', i: 'sparkle', w: 150 },
    ui: { k: 'text', x: 470, y: 430, w: 460, l: 'REVIEWER SEES', t: 'send_email(to="cfo@acme.com", subject="Q3 numbers", body="…")\n[Approve] [Edit] [Reject with feedback]' },
    log: { k: 'db', x: 110, y: 430, l: 'Decision log', i: 'db', sub: 'who · what · when', w: 160, h: 66 },
  },
  steps: [
    { tag: 'SETUP', n: 'Where humans fit', h: 'Humans as part of the graph',
      p: ['Some steps need a person: approving a payment, correcting an extracted field, choosing between options.', 'With `interrupt()` a node pauses the graph, persists state, and waits indefinitely for input; the run continues when your app resumes it with `Command(resume=...)`.'],
      c: ['key', 'Human-in-the-loop is just another node, one that waits for a person instead of a model.'],
      show: ['agent', 'gate', 'ui'], f: [['agent', 'gate', 'acc2', 'proposed call']], o: { gate: { s: 'hot', badge: 'WAITING' } }, m: ['review', '+yes', '—', 'no'] },
    { tag: 'PROBLEM', n: 'Wrong ways', h: 'Two tempting ways that fail',
      p: ['**Ask in the chat**: the model writes "Shall I send it?" and waits for "yes". Nothing enforces it: a confused or injected model can call the tool anyway, and "yes" in a chat is easy to fake.', '**Block inside the node**: call `input()` or poll a database in a loop. The worker thread is held for hours, the wait dies on the next deploy, and you cannot scale to hundreds of pending approvals.'],
      c: ['warn', 'An approval the model can skip is not an approval. Enforce it in the graph, outside the model.'],
      o: { gate: { s: 'bad', badge: 'BLOCKING', sub: 'input() holds a worker' } }, f: [['agent', 'gate', 'bad', 'held 6 h'], ['agent', 'gate', 'acc2']], d: ['- Model can bypass chat approval', '- Blocking waits die on deploy'], m: ['chat', '!no', '!workers held', 'no'] },
    { tag: 'SOLUTION', n: 'Approve / reject', h: 'Pattern 1: approve or reject',
      p: ['Route every risky tool call through a review node that interrupts before the tool runs. Resume with `{"action": "approve"}` to run it, or `{"action": "reject", "reason": …}` to send the reason back to the agent as a message so it can try again.', 'Route from the review node with `Command(goto=...)`.'],
      c: ['tip', 'Gate by tool risk: reading data rarely needs approval; sending, paying and deleting do.'],
      add: ['tool', 'back'], o: { gate: { s: 'good', badge: 'APPROVED', sub: 'interrupt()' } }, f: [['agent', 'gate', 'acc2'], ['gate', 'tool', 'good', 'approve'], ['gate', 'back', 'dim', 'reject']], m: ['approve', '+yes', '$0 while paused', 'no'] },
    { tag: 'SOLUTION', n: 'Edit', h: 'Pattern 2: edit before running',
      p: ['Show the proposed arguments; the reviewer changes the recipient or amount; resume with the edited arguments and the tool runs with them.', 'Faster than rejecting and hoping the model gets it right next time.'],
      c: ['tip', 'Record original vs edited arguments. That’s gold for evals and future few-shot examples.'],
      o: { gate: { badge: 'EDITED' }, ui: { t: 'to: cfo@acme.com → finance-team@acme.com (edited)\n[Approve edited]' } }, f: [['agent', 'gate', 'acc2'], ['gate', 'tool', 'good', 'edited args']], m: ['edit', 'yes', '$0 while paused', 'no'] },
    { tag: 'SOLUTION', n: 'Review output', h: 'Pattern 3: review generated output',
      p: ['Interrupt after generation: a person reviews a drafted reply or extracted record, fixes it or sends feedback, and the graph continues or loops to `revise`.', 'Common for high-stakes content like legal, medical or financial text.'],
      c: ['tip', 'Show the reviewer the sources the draft used, not just the draft, so they can check it quickly.'],
      o: { gate: { badge: 'REVIEW' }, ui: { t: 'Draft reply to customer (sources: refund-policy §2)\n[Send] [Fix text] [Send back with feedback]' } }, f: [['agent', 'gate', 'acc2', 'draft'], ['gate', 'back', 'bad', 'feedback'], ['back', 'gate', 'acc2', 'new draft']], m: ['review', 'yes', '$0 while paused', 'no'] },
    { tag: 'SOLUTION', n: 'Validate input', h: 'Pattern 4: validate what the human typed',
      p: ['Humans make mistakes too: an amount typed as "40.000", an email without a domain. Put the interrupt in a loop: interrupt, validate the answer, and if it fails, interrupt again with an error message.', 'Because each interrupt is matched in order, a node can contain several interrupts; on resume, earlier ones receive their stored answers again.'],
      c: ['warn', 'Validate human input with the same rigour as model output. Both flow into real tools.'],
      o: { gate: { badge: 'INVALID', s: 'bad' }, ui: { s: 'bad', t: 'Amount "40.000" is not a valid number. Please re-enter.' } }, f: [['gate', 'ui', 'bad', 'ask again'], ['ui', 'gate', 'acc2', 'new value']], m: ['validate', 'yes', '$0 while paused', 'no'] },
    { tag: 'CONCEPT', n: 'Prebuilt', h: 'The prebuilt route: human-in-the-loop middleware',
      p: ['If you build agents with LangChain v1’s `create_agent`, `HumanInTheLoopMiddleware` adds this without a custom node: you list which tools need review (`interrupt_on={"send_email": True, "read_calendar": False}`) and which decisions are allowed (approve, edit, reject). It uses the same interrupt and resume machinery underneath.', 'Write your own review node when you need custom routing, validation loops or several reviewers.'],
      c: ['tip', 'The middleware still needs a checkpointer, because pausing means saving state.'],
      o: { gate: { s: 'good', badge: 'MIDDLEWARE', sub: 'interrupt_on per tool' }, ui: { s: '', t: 'send_email → review (approve · edit · reject)\nread_calendar → no review' } }, f: [['agent', 'gate', 'acc2', 'risky tools only'], ['gate', 'tool', 'good']], m: ['config', 'yes', '$0 while paused', 'no'] },
    { tag: 'CASE', n: 'Measured', h: 'An email agent with review, measured',
      p: ['A sales-ops agent drafts **1,200 outbound emails a day**, all reviewed. Week 1: 71% approved as-is, 22% edited, 7% rejected; median review time 40 seconds, so about 13 reviewer-hours a day.', 'The team logged every edit, added the 50 most common edits to the agent’s few-shot examples and fixed two prompt issues. By week 4 the edit rate fell to 12%, and approved-as-is emails under a risk score were switched to 10% spot-checks, cutting review to about 4 hours a day.'],
      c: ['key', 'Human review is also a data source. Every edit tells you how the agent should have behaved.'],
      add: ['log'], table: [['Week', 'Approved', 'Edited', 'Rejected', 'Review hours/day'], ['1', '71%', '22%', '7%', '~13'], ['2', '76%', '18%', '6%', '~12'], ['4', '84%', '12%', '4%', '~4 (spot-checks for low risk)']],
      o: { gate: { s: 'good', badge: 'LOGGED', sub: 'interrupt()' }, log: { s: 'good' }, ui: { s: 'good', t: 'Week 4: 84% approved · 12% edited · 4% rejected' } },
      f: [['agent', 'gate', 'acc2'], ['gate', 'tool', 'good', '84%'], ['gate', 'log', 'acc2', 'every decision'], ['log', 'agent', 'good', 'edits → few-shot']], m: ['approve/edit', 'yes', '+13 h → 4 h', '+logged'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'Failure modes of human review',
      p: ['**Rubber-stamping**: reviewers facing hundreds of near-identical requests stop reading; vary nothing, and they approve everything. **Stale approvals**: an approval given hours later may no longer fit the world (price changed, customer already refunded): re-check preconditions after resume. **Re-run side effects**: code before `interrupt()` in the same node runs again on resume.', 'Track approval rate and review time per reviewer; a 100% approval rate in 2 seconds is a warning sign.'],
      c: ['warn', 'After a long wait, validate again before acting. The approval was for the world as it was then.'],
      o: { gate: { s: 'bad', badge: 'STALE', sub: 'approved after 9 h' }, ui: { s: 'bad', t: 'Approved refund, but the order was already refunded at 14:02.' } }, f: [['agent', 'gate', 'acc2'], ['gate', 'tool', 'bad', 're-check first'], ['gate', 'log', 'acc2']], m: ['approve', 'yes', '!fatigue', 'logged'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to put a human in the loop',
      p: ['Reversible, low-impact actions (tagging a ticket, drafting a reply the user will send themselves) do not need approval; the user is already the reviewer. High-volume flows with good evals can use **risk-based** review: auto-approve under a threshold, review above it, and spot-check a sample of the auto-approved.', 'Interview angle: "Interrupt before irreversible effects, enforce it in the graph not the prompt, allow approve/edit/reject, validate inputs, re-check after waiting, log decisions and learn from edits."'],
      c: ['tip', 'The goal is fewer, better reviews over time, not a person clicking "approve" forever.'],
      o: { gate: { s: '', badge: 'RISK-BASED', sub: 'only above threshold' }, ui: { s: '', t: 'Risk < 0.2 → auto + 10% spot-check · Risk ≥ 0.2 → review' } }, f: [['agent', 'tool', 'good', 'low risk: auto'], ['agent', 'gate', 'acc2', 'high risk'], ['gate', 'tool', 'good']], m: ['risk-based', 'yes', 'low', 'logged'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: human-in-the-loop',
      table: [['Pattern', 'Resume with'], ['Approve / reject', '{"action": "approve" | "reject", "reason"}'], ['Edit args', '{"action": "edit", "args": {...}}'], ['Review output', '{"text": corrected} or feedback'], ['Validate input', 'Loop interrupt until valid'], ['Prebuilt', 'HumanInTheLoopMiddleware(interrupt_on=…)'], ['After waiting', 'Re-check preconditions, then act']],
      c: ['key', 'Put interrupts right before irreversible effects, log every human decision, and learn from the edits.'],
      o: { gate: { s: 'good', badge: 'APPROVED', sub: 'interrupt()' }, ui: { s: '', t: 'send_email(to="cfo@acme.com", subject="Q3 numbers", body="…")\n[Approve] [Edit] [Reject with feedback]' } },
      f: [['agent', 'gate', 'acc2'], ['gate', 'tool', 'good'], ['gate', 'back', 'dim'], ['gate', 'log', 'acc2']], m: ['all four', '+yes', '+risk-based', '+logged'] },
  ],
  code: { title: 'LANGGRAPH (v1.x)', src: `from langgraph.types import interrupt, Command

def human_review(state):
    msg = state["messages"][-1]
    call = msg.tool_calls[0]
    decision = interrupt({"tool": call["name"], "args": call["args"]})   # pause here

    if decision["action"] == "approve":
        return Command(goto="tools")
    if decision["action"] == "edit":
        edited = msg.model_copy(update={"tool_calls": [{**call, "args": decision["args"]}]})
        return Command(goto="tools", update={"messages": [edited]})   # same id → replaces
    return Command(goto="agent",
                   update={"messages": [{"role": "tool", "tool_call_id": call["id"],
                                         "content": f"Rejected by reviewer: {decision['reason']}"}]})

def ask_amount(state):
    prompt = "Refund amount in rupees?"
    while True:                                   # validation loop
        value = interrupt(prompt)
        try:
            return {"amount": int(str(value).replace(",", ""))}
        except ValueError:
            prompt = f"'{value}' is not a whole number. Refund amount in rupees?"

# Prebuilt alternative (LangChain v1):
# from langchain.agents import create_agent
# from langchain.agents.middleware import HumanInTheLoopMiddleware
# agent = create_agent(model, tools, checkpointer=saver,
#     middleware=[HumanInTheLoopMiddleware(interrupt_on={"send_email": True})])` },
  quiz: [
    ['Best place for an approval interrupt?', ['After the email is sent', 'Right before an irreversible tool runs', 'At graph start always'], 1, 'Gate the effect, not the aftermath.'],
    ['Why not let the model ask "shall I send?" in chat?', ['It is slower', 'Nothing enforces it; the model can call the tool anyway', 'Chat cannot show text'], 1, 'Approvals must be enforced in the graph, outside the model.'],
    ['An approval arrives 9 hours later. What should the graph do first?', ['Act immediately', 'Re-check preconditions (is it still valid?) before acting', 'Restart the thread'], 1, 'The world may have changed while waiting.'],
  ],
},

'lg-streaming': {
  min: 11,
  learn: ['Choose stream modes: values, updates, messages, custom', 'Stream LLM tokens from inside nodes and filter by node', 'Emit custom progress events, including from subgraphs', 'Wire streaming to a browser over SSE', 'Handle disconnects, buffering and guardrails'],
  met: ['Time to first output', 'Progress visible', 'Modes', 'UX'],
  nodes: {
    g: { x: 200, y: 200, l: 'Graph', i: 'route', sub: 'retrieve → grade → answer', w: 220 },
    s: { k: 'chips', x: 580, y: 110, w: 380, l: 'STREAM MODES', c: ['values', 'updates', 'messages', 'custom', 'debug'] },
    ui: { k: 'text', x: 580, y: 320, w: 420, l: 'USER SEES', t: '(spinner… 6 seconds)' },
    srv: { x: 560, y: 470, l: 'FastAPI /stream', i: 'server', sub: 'Server-Sent Events', w: 210 },
    br: { x: 880, y: 470, l: 'Browser', i: 'globe', sub: 'EventSource', w: 160 },
  },
  steps: [
    { tag: 'SETUP', n: 'Spinner', h: 'Six seconds of spinner',
      p: ['Your graph retrieves, grades, then writes an answer: 6 seconds end to end. With `invoke`, the user stares at a spinner the whole time, and many give up before the answer arrives.', 'Streaming shows progress and tokens as they happen.'],
      c: ['key', 'Perceived speed is about time to **first** useful output, not total time.'],
      show: ['g', 'ui'], o: { ui: { s: 'bad' } }, f: [['g', 'ui', 'dim', 'after 6 s']], m: ['!6 s', '!no', '0', '!poor'] },
    { tag: 'PROBLEM', n: 'Naive streaming', h: 'Why `model.stream()` alone isn’t enough',
      p: ['The quick fix is to call `model.stream()` in the answer node. But a graph has several nodes: the user still waits silently through retrieval and grading, and if the grader also calls a model, its tokens ("relevant: yes") can leak into the chat.', 'You need streaming that knows *which node* produced what, and can carry progress events as well as tokens.'],
      c: ['warn', 'Streaming every token from every model call shows users your internal reasoning and grading noise.'],
      o: { ui: { t: '(silence 3.1 s) … "yes yes no Opened electronics…"' } }, f: [['g', 'ui', 'bad', 'grader tokens leak']], m: ['3.1 s', 'no', '1', 'poor'] },
    { tag: 'SOLUTION', n: 'Modes', h: 'Stream modes',
      p: ['`values`: full state after each step. `updates`: only what each node changed. `messages`: LLM tokens as generated, each with metadata (which node, which model). `custom`: your own events. `debug`: everything, for development.', 'Pass a list to get several at once: `stream_mode=["updates", "messages"]`; each item then arrives as a `(mode, chunk)` pair.'],
      c: ['tip', 'Most UIs want `messages` for tokens plus `updates` or `custom` for step progress.'],
      add: ['s'], o: { s: { hl: [1, 2, 3] }, ui: { s: '', t: '(choose what to stream)' } }, f: [['g', 's', 'acc2', 'stream_mode']], m: ['—', '—', '3', '—'] },
    { tag: 'CONCEPT', n: 'values vs updates', h: '`values` vs `updates`: what is sent each step',
      p: ['`values` sends the entire state after every step. If state holds 40 messages and 5 retrieved documents, every event repeats all of it: simple for the client, heavy on the wire.', '`updates` sends only `{node_name: changes}`, e.g. `{"grade": {"relevant": 3}}`. Smaller, and it tells you which node just finished, which is exactly what a progress indicator needs.'],
      c: ['tip', 'Use `updates` for progress UIs and `values` when the client needs to re-render a whole state view (for example a debugging panel).'],
      o: { s: { hl: [0, 1] }, ui: { t: 'values: {messages:[…40], docs:[…5]}  vs  updates: {"grade": {"relevant": 3}}' } }, f: [['g', 's', 'acc2', 'per step'], ['s', 'ui', 'acc2', 'updates']], m: ['—', 'steps', '2', 'ok'] },
    { tag: 'SOLUTION', n: 'Tokens + progress', h: 'Tokens and progress together',
      p: ['Inside a node, `get_stream_writer()` lets you emit `{"status": "Searching 3 sources…"}`. Tokens from any model call inside nodes stream automatically in `messages` mode.', 'Filter `messages` by `metadata["langgraph_node"]` so only the answer node’s tokens reach the user. The UI shows status lines, then the answer typing out.'],
      c: ['tip', 'Tag internal model calls (e.g. `tags=["internal"]`) and drop them in the stream handler.'],
      o: { s: { hl: [2, 3] }, ui: { s: 'good', t: '▸ Searching policies… (0.2 s)\n▸ Checking relevance… (1.1 s)\n"Opened electronics get store cr|"' } }, f: [['g', 's', 'acc2'], ['s', 'ui', 'good', 'custom + answer tokens']], d: ['~ First output 6 s → 0.2 s'], m: ['+0.2 s', '+yes', '3', '+good'] },
    { tag: 'SOLUTION', n: 'Subgraphs', h: 'Streaming from subgraphs',
      p: ['If a node is itself a graph (a research sub-agent, say), its internal steps are hidden by default. Pass `subgraphs=True` and each event also carries a **namespace** showing where it came from, e.g. `("research:abc123",)`.', 'The UI can then show nested progress: "Research agent › searching web › reading 3 pages".'],
      c: ['tip', 'Namespaces also let you drop noisy sub-agent tokens while keeping their status events.'],
      o: { g: { sub: 'answer · research (subgraph)' }, ui: { t: '▸ research › search_web (0.4 s)\n▸ research › read 3 pages (1.6 s)\n▸ answer: "Based on…"' } }, f: [['g', 's', 'acc2', 'subgraphs=True'], ['s', 'ui', 'good', 'namespaced']], m: ['0.2 s', 'nested', '3', 'good'] },
    { tag: 'SOLUTION', n: 'To the browser', h: 'Streaming to a web UI',
      p: ['Expose `graph.astream(...)` through **Server-Sent Events** (FastAPI `StreamingResponse` with `text/event-stream`) or WebSockets. Send typed events (`status`, `token`, `done`, `error`) so the frontend renders each differently. LangGraph Platform and the `useStream` React hook do this wiring for you.', 'SSE is one-way, simple and passes through most proxies; use WebSockets when the client must also send messages mid-run.'],
      c: ['tip', 'Always send a final `done` (or `error`) event, so the client knows the stream ended deliberately.'],
      add: ['srv', 'br'], f: [['g', 'srv', 'good', 'astream'], ['srv', 'br', 'good', 'event: token'], ['s', 'ui', 'good']], m: ['0.2 s', 'yes', '3', 'good'] },
    { tag: 'CASE', n: 'Measured', h: 'Before and after streaming, measured',
      p: ['A policy assistant’s graph takes about 6.1 seconds end to end. Without streaming, 18% of users left or re-sent the question before the answer appeared. With status events plus filtered answer tokens, the first visible output arrived at 0.25 s and the abandonment rate fell to 7%, with **no change in total time**.', 'The event log for one request shows why it feels faster.'],
      c: ['key', 'Streaming improves the experience without making anything faster. Measure time to first output and abandonment, not only total latency.'],
      table: [['Time', 'Event sent', 'User sees'], ['0.25 s', 'status: Searching policies…', 'Progress line'], ['1.1 s', 'status: Checking relevance…', 'Progress line'], ['2.9 s', 'token: "Opened"', 'Answer starts typing'], ['6.1 s', 'done', 'Sources appear'], ['—', 'Abandonment 18% → 7%', '—']],
      o: { ui: { s: 'good', t: 'first output 0.25 s · total 6.1 s · abandonment 18% → 7%' }, br: { s: 'good' } }, f: [['g', 'srv', 'good'], ['srv', 'br', 'good', '0.25 s first event']], m: ['+0.25 s', '+yes', '3', '+7% abandon'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'Failure modes: buffering, disconnects, guardrails',
      p: ['**Buffering**: a reverse proxy or gzip middleware may hold events until the response ends, so streaming silently stops working in production (for nginx, disable proxy buffering for the route). **Disconnects**: when the browser closes, decide deliberately whether to cancel the run or let it finish and save the result. **Guardrails**: tokens shown before an output check ran cannot be unshown; check in chunks and be ready to replace the message.', 'Structured outputs (JSON for a form) are awkward to show partially; stream status for those and render the result at the end.'],
      c: ['warn', 'Test streaming through the real proxy and load balancer, not just against localhost.'],
      o: { srv: { s: 'bad', sub: 'proxy buffers events' }, br: { s: 'bad', sub: 'all at once after 6 s' } }, f: [['g', 'srv', 'good'], ['srv', 'br', 'bad', 'buffered']], m: ['!6 s again', 'no', '3', 'poor'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When streaming is not worth it',
      p: ['Background jobs (nightly report generation, batch extraction) have no one watching: just `invoke` and store the result. Very fast calls (under about half a second) gain little. Machine-to-machine APIs that need a complete, validated JSON object are simpler without streaming.', 'Interview angle: "updates or custom events for progress, messages filtered by node for tokens, subgraphs=True for nested agents, SSE with typed events and a final done, tested through the real proxy."'],
      c: ['tip', 'Always stream user-facing agents. It’s the cheapest UX win available.'],
      o: { srv: { s: '', sub: 'Server-Sent Events' }, br: { s: 'dim', sub: 'no user waiting' }, ui: { s: '', t: 'Nightly batch job: invoke() and save. No stream needed.' } }, f: [['g', 'srv', 'dim', 'invoke only']], m: ['n/a', 'n/a', '0', 'n/a'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: streaming',
      table: [['Mode / tool', 'Gives'], ['values', 'Whole state per step'], ['updates', 'Per-node changes (progress)'], ['messages', 'LLM tokens + metadata (filter by node)'], ['custom', 'Your events via get_stream_writer()'], ['subgraphs=True', 'Namespaced events from nested graphs'], ['SSE + typed events', 'Delivery to the browser, ending with done']],
      c: ['key', 'Stream progress early, stream only the answer’s tokens, and test through the real proxy.'],
      o: { srv: { s: 'good', sub: 'Server-Sent Events' }, br: { s: 'good', sub: 'EventSource' }, ui: { s: 'good', t: '▸ Searching policies… (0.2 s)\n▸ Checking relevance… (1.1 s)\n"Opened electronics get store cr|"' }, s: { hl: [1, 2, 3] } }, f: [['g', 's', 'acc2'], ['s', 'ui', 'good'], ['g', 'srv', 'good'], ['srv', 'br', 'good']], m: ['+0.25 s', '+yes', '3', '+good'] },
  ],
  code: { title: 'LANGGRAPH (v1.x) + FastAPI SSE', src: `import json
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from langgraph.config import get_stream_writer

def retrieve(state):
    get_stream_writer()({"status": "Searching policies..."})
    return {"docs": retriever.invoke(state["question"])}

app = FastAPI()

@app.get("/stream")
async def stream(q: str, thread_id: str):
    cfg = {"configurable": {"thread_id": thread_id}}

    async def events():
        try:
            async for mode, chunk in graph.astream({"question": q}, cfg,
                                                   stream_mode=["custom", "messages"]):
                if mode == "custom":
                    yield f"event: status\\ndata: {json.dumps(chunk)}\\n\\n"
                elif mode == "messages":
                    token, meta = chunk
                    if meta["langgraph_node"] == "answer" and token.content:
                        yield f"event: token\\ndata: {json.dumps(token.content)}\\n\\n"
            yield "event: done\\ndata: {}\\n\\n"
        except Exception as e:
            yield f"event: error\\ndata: {json.dumps(str(e))}\\n\\n"

    return StreamingResponse(events(), media_type="text/event-stream",
                             headers={"X-Accel-Buffering": "no"})   # nginx: don't buffer` },
  quiz: [
    ['Which mode streams LLM tokens?', ['values', 'messages', 'updates'], 1, '`messages` yields tokens with metadata.'],
    ['How do you stop the grader’s tokens reaching the user?', ['Use values mode', 'Filter messages by metadata["langgraph_node"]', 'Turn off streaming'], 1, 'Each token carries the node that produced it.'],
    ['Streaming works locally but arrives all at once in production. Likely cause?', ['The model', 'A proxy or middleware buffering the response', 'The checkpointer'], 1, 'Proxies and compression often buffer; disable buffering for the stream route.'],
  ],
},
};
