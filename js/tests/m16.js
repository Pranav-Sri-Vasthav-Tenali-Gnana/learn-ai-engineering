// Test Yourself · Module 16 (Lang 4) · LangGraph Control & Persistence
export default {
'lg-control': [
  ['m', 'What does a LangGraph checkpointer save, and when?', ['The final answer, once the run ends', 'The full graph state after every super-step, keyed by thread_id', 'Only the message list, every few minutes', 'The compiled graph definition, at compile time'], 1, 'A checkpoint is written after each super-step under the thread_id in the config, which is what makes resume, approvals and time travel possible.'],
  ['m', 'Which checkpointer is the usual choice for a production LangGraph service running several replicas?', ['InMemorySaver', 'SqliteSaver on each pod', 'PostgresSaver (or another shared, durable saver)', 'No checkpointer; keep history in the client'], 2, 'Every replica must read and write the same durable store; in-memory or per-pod SQLite state is lost or invisible to other pods.'],
  ['m', 'What is a LangGraph super-step?', ['One LLM token', 'A batch of nodes scheduled together that run, after which all their updates are applied', 'One full run of the graph', 'A retry of a failed node'], 1, 'Nodes scheduled in the same step run (possibly in parallel), then their writes are applied together; a checkpoint follows each super-step.'],
  ['m', 'Which of these is NOT part of a checkpoint?', ['The state values', 'Which nodes run next', 'Pending writes from nodes that finished when a sibling failed', 'The Python source code of every node'], 3, 'A checkpoint stores values, next nodes, pending writes, metadata and the parent id, not your code.'],
  ['m', 'Why does each checkpoint record the id of its parent checkpoint?', ['To compress storage', 'So a thread’s history forms a chain you can walk backwards, enabling replay and forks', 'To encrypt the state', 'So the model can read earlier prompts'], 1, 'The parent link turns a thread into a linked list of snapshots, which is the basis of time travel.'],
  ['m', 'What happens when a node calls `interrupt({"amount": 48200})`?', ['The process sleeps until someone answers', 'The graph pauses, state is checkpointed and the payload is returned to the caller under `__interrupt__`', 'The graph raises and the run is lost', 'The model is asked to approve the amount'], 1, 'Interrupt saves state and hands the payload to your app; nothing runs while it waits.'],
  ['m', 'How do you continue a graph paused by `interrupt()`?', ['Call `graph.invoke(None)` on a new thread', 'Call `graph.invoke(Command(resume=value), config)` with the same thread_id', 'Recompile the graph', 'Edit the checkpoint table by hand'], 1, 'Command(resume=...) on the same thread makes `interrupt()` return that value inside the node.'],
  ['m', 'On resume, where does execution of the interrupted node restart?', ['At the line after `interrupt()`', 'At the first line of the node; `interrupt()` then returns the resume value', 'At the start of the whole graph', 'At the next node'], 1, 'LangGraph re-runs the interrupted node from the top; this is why code before `interrupt()` must be free of side effects.'],
  ['m', 'A node sends a “refund pending” email and then calls `interrupt()`. What is the fix?', ['Raise the recursion limit', 'Move the email after the interrupt or into its own node, and make effects idempotent', 'Use InMemorySaver', 'Wrap the email in try/except'], 1, 'Anything before the interrupt runs again on resume, so the email would go out twice.'],
  ['m', 'A graph waits 14 hours for a finance reviewer. What does that wait cost in compute?', ['One worker thread for 14 hours', 'Essentially nothing; state sits in the checkpointer and no code runs', 'A model call every minute', 'A WebSocket connection per run'], 1, 'Because the state is persisted, a paused graph holds no process or thread.'],
  ['m', 'Which `stream_mode` streams LLM tokens as they are generated?', ['values', 'updates', 'messages', 'debug only'], 2, '`messages` yields token chunks with metadata such as the producing node.'],
  ['m', 'Which `stream_mode` yields only what each node changed, as `{node_name: changes}`?', ['values', 'updates', 'messages', 'custom'], 1, '`updates` is compact and tells you which node just finished.'],
  ['m', 'What is `stream_mode="custom"` for?', ['Choosing a custom model', 'Nodes emitting their own events, such as progress messages', 'Streaming the checkpoint table', 'Custom retry logic'], 1, 'Nodes use the stream writer to emit events like “Checking policy…”.'],
  ['m', 'In what order does `graph.get_state_history(config)` return checkpoints?', ['Oldest first', 'Newest first', 'Random', 'Alphabetical by node'], 1, 'History is listed newest first; walk it to find the checkpoint you want.'],
  ['m', 'How do you replay a thread from an older point?', ['Delete newer rows', 'Invoke with a config that includes that older `checkpoint_id`', 'Call interrupt() again', 'Create a new thread with the same messages'], 1, 'Passing a checkpoint_id makes execution resume from that snapshot.'],
  ['m', 'What does calling `update_state` on an old checkpoint create?', ['An error', 'A fork: a new branch of history from that point', 'A deletion of later checkpoints', 'A new thread_id'], 1, 'The original history stays; a new checkpoint with the patched values starts a branch.'],
  ['m', 'Why should a refund tool be keyed by order id when the graph can be retried?', ['It makes the tool faster', 'So a retry or re-run cannot pay the same order twice (idempotency)', 'Because LangGraph requires it', 'So the model can read the id'], 1, 'Crashes and resumes can repeat work; idempotent effects make repetition harmless.'],
  ['m', 'Which workload needs a checkpointer the least?', ['A multi-step refund agent with approvals', 'A support chat that must survive deploys', 'A single stateless call that classifies a ticket', 'A research agent that runs for 10 minutes'], 2, 'A one-shot, stateless call has nothing to resume or remember.'],
  ['m', 'During a deploy, 37 runs are mid-flight. What lets them finish on other pods?', ['Sticky sessions', 'A shared durable checkpointer plus the same thread_id on retry', 'A longer timeout', 'Streaming mode'], 1, 'Any pod can load the last checkpoint for the thread and continue.'],
  ['m', 'Where should an approval interrupt sit relative to an irreversible tool?', ['After the tool runs', 'Immediately before it, in the graph', 'In the system prompt', 'At the end of the conversation'], 1, 'Gate the effect itself; an approval after the fact is just a notification.'],
  ['o', `history = []
state = {"step": 0}
for node in ["lookup", "policy", "draft"]:
    state = {**state, "step": state["step"] + 1, "last": node}
    history.append(state)
print(len(history), history[-1]["last"], history[0]["step"])`, ['3 draft 1', '3 draft 3', '1 draft 1', '3 lookup 1'], 0, 'One snapshot per step; each is a new dict, so the first still says step 1.'],
  ['o', `sent = []
def node(resume=None):
    sent.append("pending email")
    if resume is None:
        return "PAUSED"
    return "refund " + resume
print(node())
print(node("approved"))
print(len(sent))`, ['PAUSED\nrefund approved\n1', 'PAUSED\nrefund approved\n2', 'refund approved\n2', 'PAUSED\n2'], 1, 'This models the re-run trap: the node runs from the top on resume, so the side effect before the pause happens twice.'],
  ['o', `done = {}
def refund(order_id, amount):
    if order_id in done:
        return "skip"
    done[order_id] = amount
    return "paid"
print(refund("4411", 48200), refund("4411", 48200), len(done))`, ['paid paid 2', 'paid skip 1', 'skip skip 0', 'paid skip 2'], 1, 'Keying the effect by order id makes a repeated call harmless.'],
  ['o', `ckpts = {"c1": None, "c2": "c1", "c3": "c2", "c4": "c3"}
cur, chain = "c4", []
while cur:
    chain.append(cur)
    cur = ckpts[cur]
print(" <- ".join(chain))`, ['c1 <- c2 <- c3 <- c4', 'c4 <- c3 <- c2 <- c1', 'c4 <- c3 <- c2', 'c4'], 1, 'Following parent links from the newest checkpoint walks the history newest first.'],
  ['o', `history = [{"id": 1, "tool": "search"}, {"id": 2, "tool": "refund"}]
fork = dict(history[0], tool="lookup", parent=1)
branch = history[:1] + [fork]
print([h["tool"] for h in history], [h["tool"] for h in branch])`, ["['search', 'refund'] ['search', 'lookup']", "['search', 'lookup'] ['search', 'lookup']", "['lookup', 'refund'] ['search', 'lookup']", "['search', 'refund'] ['lookup']"], 0, 'A fork adds a new branch; the original history is untouched.'],
  ['o', `state = {"messages": ["hi", "hello"], "docs": ["d1", "d2", "d3"]}
update = {"grade": {"relevant": 2}}
values_event = {**state, "relevant": 2}
print(len(values_event), len(update), list(update)[0])`, ['3 1 grade', '2 1 grade', '3 2 relevant', '5 1 grade'], 0, 'A values event repeats the whole state; an updates event carries only the node that changed and its delta.'],
  ['o', `events = [("grade", "yes"), ("answer", "Refunds "), ("grade", "no"), ("answer", "take 5 days")]
print("".join(t for n, t in events if n == "answer"))`, ['yesRefunds notake 5 days', 'Refunds take 5 days', 'Refunds', 'yes no'], 1, 'Filtering tokens by producing node keeps grader output out of the chat.'],
  ['o', `def node():
    answer = yield {"amount": 48200}
    return answer["amount"]
g = node()
print(next(g))
try:
    g.send({"approved": True, "amount": 40000})
except StopIteration as e:
    print(e.value)`, ["{'amount': 48200}\n40000", "{'amount': 48200}\n48200", '40000', "{'amount': 48200}"], 0, 'A generator models interrupt/resume: the first value is the payload shown to the human, the sent value is what the reviewer decided (here an edited amount).'],
  ['o', `store = {}
def invoke(thread, msg):
    store.setdefault(thread, []).append(msg)
    return len(store[thread])
print(invoke("t1", "hi"), invoke("t2", "yo"), invoke("t1", "again"))`, ['1 2 3', '1 1 2', '1 1 1', '2 1 2'], 1, 'State is isolated per thread_id; t1 has two messages, t2 one.'],
  ['o', `requests = 3000
reviewed = round(requests * 0.12)
print(reviewed, requests - reviewed)`, ['360 2640', '36 2964', '300 2700', '360 3000'], 0, '12% of 3,000 requests interrupt for review; the rest run straight through.'],
  ['o', `state = {"notes": []}
updates = [{"notes": ["web"]}, {"notes": ["docs"]}]
for u in updates:
    state["notes"] = state["notes"] + u["notes"]
print(state["notes"], len(updates))`, ["['web', 'docs'] 2", "['docs'] 2", "['web'] 1", "[['web'], ['docs']] 2"], 0, 'Two parallel nodes in one super-step both write; an append reducer merges both updates before the checkpoint.'],
  ['o', `saved = {"t1": {"next": "approve"}}
def resume(thread):
    return saved[thread]["next"]
print(resume("t1"))
print(resume("t9"))`, ["approve\nKeyError: 't9'", 'approve\nNone', "KeyError: 't9'", 'approve\napprove'], 0, 'Resuming needs a saved checkpoint for that thread; an unknown thread has nothing to continue.'],
  ['t', 'Explain what a LangGraph checkpoint contains and how checkpoints enable resume after a crash, human approval and time travel.', 'After every super-step the checkpointer writes a snapshot keyed by thread_id: the state values, the nodes due to run next, pending writes from nodes that already finished, metadata such as the step number, and the id of the parent checkpoint.\nCrash recovery: invoking again with the same thread_id loads the latest snapshot and continues from the next nodes instead of starting over. Approval: interrupt() is just a checkpoint plus a payload; nothing runs until Command(resume=...) arrives. Time travel: because each snapshot points at its parent, you can list history, replay from an old checkpoint_id, or update_state on it to fork a new branch.'],
  ['t', 'Describe the “re-run trap” with interrupt() and how you design nodes to avoid it.', 'When a graph resumes, LangGraph does not jump into the middle of the Python function; it runs the interrupted node again from its first line, and this time interrupt() returns the resume value. Any side effect placed before interrupt() in that node (sending an email, writing a row, charging a card) therefore happens twice.\nAvoid it by keeping code before interrupt() pure (reading state, building the payload), putting side effects after the interrupt or in a separate downstream node, and making effects idempotent, for example a refund keyed by order id, so even an unexpected repeat is harmless.'],
  ['t', 'Why must a production LangGraph deployment use a shared, durable checkpointer rather than InMemorySaver?', 'InMemorySaver keeps checkpoints in one process. A restart or deploy wipes every conversation and paused approval, and with several replicas behind a load balancer the next request may land on a pod that has never seen the thread.\nA shared durable saver such as PostgresSaver lets any replica load any thread, survives deploys, and lets runs paused for hours resume elsewhere. InMemorySaver is for tests and notebooks only.'],
  ['t', 'Compare the `values`, `updates`, `messages` and `custom` stream modes. Which would you use for a chat UI?', 'values emits the whole state after every step: simple but heavy and repetitive. updates emits only {node: changes}, which is small and tells you which node finished. messages emits LLM tokens with metadata such as the producing node. custom carries events your nodes emit themselves, like progress messages.\nA chat UI usually combines messages (filtered to the answer node) for typing tokens with updates or custom for step progress such as “Searching orders… Checking policy…”.'],
  ['t', 'How would you use time travel to debug an agent that chose the wrong tool at step 3?', 'List the thread’s checkpoints with get_state_history and find the snapshot just before step 3. Inspect its values and next nodes to see exactly what the model saw.\nThen replay from that checkpoint_id to reproduce the decision, or call update_state on it to change a value (for example a corrected field or an injected hint) and run forward; that creates a fork, so the original history stays intact for comparison. Studio shows the same timeline visually.'],
  ['t', 'A refund agent must never pay an order twice, even across crashes and approvals. Which design choices guarantee that?', 'Put an interrupt immediately before the refund tool so a human approves the exact arguments, and keep the code before that interrupt free of side effects because the node re-runs on resume.\nMake the refund itself idempotent: key it by order id (or an idempotency key stored in state) so a retry after a crash or a duplicate resume is a no-op. Persist state with a durable checkpointer so a resumed run knows what already happened, and after a long wait re-check that the order is still unrefunded before paying.'],
  ['t', 'When would you not bother with checkpoints, interrupts or a graph at all?', 'A single stateless model call, such as classifying a ticket or summarising a page, has nothing to resume and no human to wait for, so a graph and checkpointer only add latency, storage and moving parts. A short chat whose history fits in each request can keep that history on the client.\nReach for checkpoints when runs are long, multi-step or expensive to repeat, when humans approve steps, or when conversations must survive restarts and move between replicas.'],
  ['t', 'What is a super-step, and why does it matter for parallel nodes and failures?', 'LangGraph executes in super-steps: every node scheduled for the step runs, possibly in parallel, and their state updates are applied together through the reducers before the next step. A checkpoint is written after each super-step.\nIf one parallel node fails, the writes of siblings that already finished are kept as pending writes in the checkpoint, so on retry only the failed node runs again rather than repeating the successful ones.'],
  ['t', 'Walk through the full lifecycle of a human approval in LangGraph, from the model’s proposal to the tool running.', 'The agent node proposes a tool call. A review node calls interrupt() with a payload describing the action; the graph checkpoints and the invoke call returns the payload under __interrupt__. Your app stores nothing extra; it shows the payload in a UI.\nWhen the reviewer decides, the app calls invoke(Command(resume=decision), config) with the same thread_id. The review node re-runs from the top, interrupt() returns the decision, and the node routes to the tool (with possibly edited arguments) or back to the agent with a rejection reason.'],
  ['t', 'How does streaming change perceived latency, and what should a multi-node agent stream?', 'Users judge speed by time to first useful output, not total time. A 6-second run shown as a spinner feels broken; the same run that shows “Searching orders…” at 0.2 s and then types the answer feels fast.\nStream step progress (updates or custom events) from every node and only the final answer node’s tokens from messages mode, filtered by node metadata, so internal grader or router calls never appear in the chat.'],
  ['c', 'A tiny checkpointer', 'Write a class `Checkpointer` with `put(thread_id, values)` that stores a snapshot (a copy of the dict) with an increasing integer id (1, 2, 3… per checkpointer) and the id of the previous checkpoint of the same thread as its parent (None for the first); `parent(cid)` returning a checkpoint’s parent id; `get(thread_id)` returning the latest values (None for an unknown thread); and `history(thread_id)` returning the list of values newest first. `put` returns the new checkpoint id.', `class Checkpointer:
    def __init__(self):
        self.rows = []

    def put(self, thread_id, values):
        self.rows.append((thread_id, values))
        return len(self.rows)

    def get(self, thread_id):
        for t, v in self.rows:
            if t == thread_id:
                return v

    def history(self, thread_id):
        return [v for t, v in self.rows if t == thread_id]`, `cp = Checkpointer()
s = {"step": 1}
a = cp.put("t1", s)
s["step"] = 99
b = cp.put("t2", {"step": 1})
c = cp.put("t1", {"step": 2})
assert (a, b, c) == (1, 2, 3)
assert cp.get("t1") == {"step": 2}
assert cp.get("nope") is None
assert cp.history("t1") == [{"step": 2}, {"step": 1}]
assert cp.parent(c) == a and cp.parent(a) is None and cp.parent(b) is None`, `class Checkpointer:
    def __init__(self):
        self.rows = {}
        self.latest = {}

    def put(self, thread_id, values):
        cid = len(self.rows) + 1
        self.rows[cid] = (thread_id, dict(values), self.latest.get(thread_id))
        self.latest[thread_id] = cid
        return cid

    def parent(self, cid):
        return self.rows[cid][2]

    def get(self, thread_id):
        cid = self.latest.get(thread_id)
        return None if cid is None else self.rows[cid][1]

    def history(self, thread_id):
        out, cid = [], self.latest.get(thread_id)
        while cid is not None:
            out.append(self.rows[cid][1])
            cid = self.rows[cid][2]
        return out`],
  ['c', 'Fork from an old checkpoint', 'Checkpoints are dicts `{"id", "parent", "values"}` in a list. Write `fork(history, checkpoint_id, patch, new_id)` that returns a new checkpoint whose parent is `checkpoint_id` and whose values are the old values updated with `patch`, appends it to `history`, and never mutates the old checkpoint’s values. Also write `lineage(history, cid)` returning the ids from `cid` back to the root.', `def fork(history, checkpoint_id, patch, new_id):
    old = [c for c in history if c["id"] == checkpoint_id][0]
    old["values"].update(patch)
    return old

def lineage(history, cid):
    return [cid]`, `h = [{"id": "a", "parent": None, "values": {"tool": "search"}},
     {"id": "b", "parent": "a", "values": {"tool": "refund"}},
     {"id": "c", "parent": "b", "values": {"tool": "email"}}]
f = fork(h, "a", {"tool": "lookup"}, "d")
assert f == {"id": "d", "parent": "a", "values": {"tool": "lookup"}}
assert h[0]["values"] == {"tool": "search"} and h[-1] is f and len(h) == 4
assert lineage(h, "c") == ["c", "b", "a"]
assert lineage(h, "d") == ["d", "a"]`, `def fork(history, checkpoint_id, patch, new_id):
    old = next(c for c in history if c["id"] == checkpoint_id)
    new = {"id": new_id, "parent": checkpoint_id, "values": {**old["values"], **patch}}
    history.append(new)
    return new

def lineage(history, cid):
    by_id = {c["id"]: c for c in history}
    out = []
    while cid is not None:
        out.append(cid)
        cid = by_id[cid]["parent"]
    return out`],
  ['c', 'Resume-safe approval node', 'Write `review_node(state, resume, outbox)` modelling a node that re-runs on resume. On the first call (`resume is None`) it must return `{"interrupt": {"amount": state["amount"]}}` and send nothing. On resume it appends exactly one message `"refund " + order_id` to `outbox` if `resume["approved"]` is true and that message is not already in `outbox` (idempotent), and returns `{"status": "paid"}`; otherwise it returns `{"status": "rejected"}`.', `def review_node(state, resume, outbox):
    outbox.append("refund " + state["order_id"])
    if resume is None:
        return {"interrupt": {"amount": state["amount"]}}
    return {"status": "paid"}`, `out = []
st = {"order_id": "4411", "amount": 48200}
assert review_node(st, None, out) == {"interrupt": {"amount": 48200}} and out == []
assert review_node(st, {"approved": True}, out) == {"status": "paid"}
assert review_node(st, {"approved": True}, out) == {"status": "paid"}
assert out == ["refund 4411"]
assert review_node({"order_id": "9", "amount": 1}, {"approved": False}, out) == {"status": "rejected"}
assert out == ["refund 4411"]`, `def review_node(state, resume, outbox):
    if resume is None:
        return {"interrupt": {"amount": state["amount"]}}
    if not resume.get("approved"):
        return {"status": "rejected"}
    msg = "refund " + state["order_id"]
    if msg not in outbox:
        outbox.append(msg)
    return {"status": "paid"}`],
],
'lg-persistence': [
  ['m', 'What is the core difference between a checkpointer and a store in LangGraph?', ['There is none', 'The checkpointer saves per-thread graph state; the store holds namespaced data shared across threads', 'The store is faster, the checkpointer is cheaper', 'The checkpointer is for messages, the store for tools'], 1, 'Thread-scoped data goes to the checkpointer; user- or app-scoped data to the store.'],
  ['m', 'A user’s preferred language should apply to all their future chats. Where does it belong?', ['In the thread’s checkpoint', 'In the store, under a namespace for that user', 'In the system prompt only', 'In a cookie'], 1, 'It must outlive any single conversation, so it is cross-thread data.'],
  ['m', 'Why does a dict of chat histories in process memory break in production?', ['Dicts are slow', 'It is lost on restart and invisible to other replicas behind the load balancer', 'Dicts cannot hold lists', 'It uses too many tokens'], 1, 'Process memory is local and temporary.'],
  ['m', 'Which saver fits a local single-user app that should survive restarts?', ['InMemorySaver', 'SqliteSaver', 'No saver', 'A JSON file per message'], 1, 'SQLite is durable and simple for one process; Postgres is for production services.'],
  ['m', 'What must you call once before using PostgresSaver?', ['`setup()` to create its tables', '`migrate_all()`', '`compile(debug=True)`', 'Nothing'], 0, 'setup() creates the checkpoint tables; then compile the graph with the saver.'],
  ['m', 'Which thread_id design is safest for a multi-tenant app?', ['A sequential integer the client picks', 'A string with tenant and user, generated server-side, and checked against the logged-in user', 'The user’s email address', 'The same id for every chat'], 1, 'Thread ids are keys to data; scope them and authorise every access.'],
  ['m', 'A client sends another user’s thread_id. What prevents a data leak?', ['Using InMemorySaver', 'A server-side ownership check before every call', 'Encrypting the thread_id', 'Rate limiting'], 1, 'Without an ownership check, anyone who knows or guesses an id can read the conversation.'],
  ['m', 'What does `graph.get_state(cfg)` return?', ['Only the last message', 'The latest state values and which node runs next', 'The full history', 'The compiled graph'], 1, 'It is a snapshot of the newest checkpoint for that thread.'],
  ['m', 'What happens when you call `update_state(cfg, {"messages": [msg]})` and `messages` uses an append reducer?', ['The list is replaced', 'The message is appended, and the change is recorded as a new checkpoint', 'Nothing is saved', 'It raises because state is read-only'], 1, 'Updates go through reducers; to replace a message, send one with the same id.'],
  ['m', 'How do nodes get access to the store?', ['A global variable', 'Compile the graph with `store=...`; nodes receive it', 'Each node opens its own database connection', 'Through the checkpointer'], 1, 'The compiled graph injects the store into nodes that ask for it.'],
  ['m', 'What enables semantic search such as `store.search(ns, query="food")`?', ['Creating the store with an embedding index', 'A bigger checkpointer', 'Streaming mode', 'Sorting keys'], 0, 'With an index the store embeds values and searches by meaning; PostgresStore with pgvector is common in production.'],
  ['m', 'Why namespace store keys by user or tenant, e.g. `("memories", user_id)`?', ['To save space', 'So one user’s data can never be read or searched by another', 'Because keys must be tuples', 'To speed up writes'], 1, 'Namespaces are the isolation boundary for cross-thread data.'],
  ['m', 'Which question best decides “checkpointer or store” for a field?', ['Is it a string?', 'If the user starts a new conversation tomorrow, should this still be there?', 'Is it larger than 1 KB?', 'Does the model need it?'], 1, 'No → thread state; yes → user or app data in the store.'],
  ['m', 'Why do checkpoints grow quickly for long conversations?', ['They store embeddings', 'Every super-step of every thread is saved, and each includes the full state', 'They store the model weights', 'They are never compressed by the database'], 1, 'Large state × many steps × many threads adds up fast.'],
  ['m', 'Which durability mode writes only when the run ends?', ['sync', 'async', 'exit', 'never'], 2, '`exit` is fastest but loses mid-run recovery; `sync` is safest.'],
  ['m', 'Which is the safest durability mode, writing each checkpoint before the next step starts?', ['exit', 'async', 'sync', 'lazy'], 2, '`sync` guarantees the checkpoint exists before execution continues.'],
  ['m', 'How should you handle a 3 MB PDF a user uploaded mid-conversation?', ['Put the bytes in state', 'Store it elsewhere and keep only a reference in state', 'Base64-encode it into a message', 'Keep it in the store under the thread id'], 1, 'Everything in state is written at every step; references keep checkpoints small.'],
  ['m', 'Why must API tokens never be placed in graph state?', ['They are too long', 'State is persisted to the database at every step, so secrets would be stored in plain sight', 'The model would refuse them', 'Reducers cannot merge them'], 1, 'Treat state as a log that is written and retained.'],
  ['m', 'Which method removes a thread’s checkpoints for a retention policy?', ['`drop_graph`', 'The checkpointer’s `delete_thread`', '`update_state(cfg, None)`', '`interrupt()`'], 1, 'Run a scheduled job that deletes threads older than your retention window.'],
  ['m', 'When can you skip a checkpointer entirely?', ['Never', 'For a stateless one-shot pipeline with no conversation and no human waits', 'When using Postgres', 'When streaming'], 1, 'Nothing needs resuming or remembering.'],
  ['o', `replicas = [{}, {}, {}]
def handle(replica, user, msg):
    hist = replicas[replica].setdefault(user, [])
    hist.append(msg)
    return len(hist)
print(handle(0, "u7", "hi"), handle(1, "u7", "my order?"))`, ['1 2', '1 1', '2 2', '0 1'], 1, 'The second message hit a replica that never saw the first: per-process memory is not shared.'],
  ['o', `db = {}
def handle(user, msg):
    db.setdefault(user, []).append(msg)
    return len(db[user])
print([handle("u7", m) for m in ["hi", "order?", "thanks"]])`, ['[1, 1, 1]', '[1, 2, 3]', '[3, 3, 3]', '[0, 1, 2]'], 1, 'With one shared store, every handler sees the whole history.'],
  ['o', `owners = {"acme:u7:chat-2": "u7"}
def load(thread_id, user):
    if owners.get(thread_id) != user:
        raise PermissionError("not your thread")
    return "ok"
print(load("acme:u7:chat-2", "u7"))
print(load("acme:u7:chat-2", "u9"))`, ['ok\nok', 'ok\nPermissionError: not your thread', 'PermissionError: not your thread', 'ok\nNone'], 1, 'The ownership check blocks u9 from reading u7’s thread.'],
  ['o', `store = {}
def put(ns, key, value):
    store[(ns, key)] = value
put(("prefs", "u7"), "lang", "hi")
put(("prefs", "u9"), "lang", "en")
print(store[(("prefs", "u7"), "lang")], len(store))`, ['en 2', 'hi 2', 'hi 1', 'en 1'], 1, 'Same key, different namespaces: two separate entries.'],
  ['o', `store = {("memories", "u7"): ["likes paneer", "vegetarian", "lives in Pune"], ("memories", "u9"): ["likes fish"]}
hits = [m for m in store[("memories", "u7")] if "veg" in m or "paneer" in m]
print(hits)`, ["['likes paneer', 'vegetarian']", "['vegetarian']", "['likes paneer', 'vegetarian', 'likes fish']", '[]'], 0, 'Searching inside u7’s namespace never touches u9’s memories.'],
  ['o', `def add_messages(old, new):
    by_id = {m["id"]: m for m in old}
    for m in new:
        by_id[m["id"]] = m
    return list(by_id.values())
old = [{"id": 1, "t": "hi"}, {"id": 2, "t": "amt 4800"}]
new = [{"id": 2, "t": "amt 48000"}]
print([m["t"] for m in add_messages(old, new)])`, ["['hi', 'amt 4800', 'amt 48000']", "['hi', 'amt 48000']", "['amt 48000', 'hi']", "['amt 48000']"], 1, 'A message with an existing id replaces it in place instead of appending.'],
  ['o', `state = {"messages": ["hi", "refund?"]}
patch = {"messages": ["(agent note) verified"]}
state["messages"] = state["messages"] + patch["messages"]
print(len(state["messages"]), state["messages"][-1])`, ['1 (agent note) verified', '3 (agent note) verified', '2 refund?', '3 hi'], 1, 'With an append reducer a patch adds to the list rather than overwriting it.'],
  ['o', `convs, steps, kb = 50_000, 14, 60
gb_per_day = convs * steps * kb / 1_000_000
print(gb_per_day)`, ['4.2', '42.0', '420.0', '42'], 1, '50,000 × 14 × 60 KB = 42,000,000 KB ≈ 42 GB a day.'],
  ['o', `daily = 50_000 * 14 * 8 / 1_000_000
print(round(daily, 1), round(daily * 30))`, ['5.6 168', '5.6 170', '56.0 1680', '8.0 240'], 0, 'At 8 KB per checkpoint and 30-day retention, storage plateaus near 170 GB.'],
  ['o', `threads = {"t1": 3, "t2": 40, "t3": 31, "t4": 30}
kept = sorted(t for t, age in threads.items() if age <= 30)
print(kept)`, ["['t1', 't4']", "['t1']", "['t2', 't3']", "['t1', 't3', 't4']"], 0, 'A 30-day retention keeps threads aged 30 days or less.'],
  ['o', `def run(mode, crash_at):
    saved = []
    for step in range(1, 5):
        if step == crash_at:
            return saved
        if mode == "sync":
            saved.append(step)
    saved.append("final")
    return saved
print(run("sync", 3), run("exit", 3), run("exit", 99))`, ["[1, 2] [] ['final']", "[1, 2] [1, 2] ['final']", "[1, 2, 3] [] []", "[] [] ['final']"], 0, 'sync keeps progress up to the crash; exit mode saves nothing until the end.'],
  ['o', `msgs = [f"m{i}" for i in range(1, 26)]
kept = ["summary"] + msgs[-20:]
print(len(kept), kept[1])`, ['21 m6', '20 m5', '21 m5', '25 m1'], 0, 'Keeping the last 20 of 25 messages starts at m6, plus one summary entry.'],
  ['t', 'Explain the difference between LangGraph’s checkpointer and store, with an example of data for each.', 'The checkpointer saves the whole graph state after every super-step, keyed by thread_id. It gives one conversation its history, crash recovery, interrupts and time travel. Example: the messages of today’s support chat and the order id being discussed.\nThe store is a separate namespaced key-value store, optionally with vector search, for data that must outlive a thread: user preferences, long-term memories, app-wide facts. Example: “prefers Hindi” stored under (“prefs”, user_id), visible in every future conversation.'],
  ['t', 'How would you design and protect thread IDs in a multi-tenant SaaS assistant?', 'Generate thread ids on the server for each new conversation and include tenant and user, for example acme:u7:chat-2, so they are scoped and readable in logs. Record the owner of each thread.\nNever trust a thread_id sent by the client: before every invoke, get_state or stream, check that the thread belongs to the authenticated user and tenant. Otherwise any user who guesses or sees an id can read or continue someone else’s conversation.'],
  ['t', 'Your checkpoint table grew to terabytes. What would you change?', 'First shrink each checkpoint: keep large retrieved documents and files out of state (store ids and fetch on demand), trim message history to the last N turns plus a running summary, and remove fields nobody reads after the run.\nThen bound growth over time: a retention policy that deletes threads older than N days with delete_thread, and choose durability deliberately (async or exit for runs where mid-run recovery matters less). Retention is also a privacy requirement, so set it from day one.'],
  ['t', 'Compare the sync, async and exit durability modes. When would you choose each?', 'sync writes each checkpoint before the next step starts: safest, slight latency cost; use it for runs with side effects or approvals where losing progress is unacceptable. async writes in the background: faster, with a small window where a crash can lose the latest step. exit writes only when the run finishes: fastest, but a crash mid-run loses everything.\nChoose exit or async for short, cheap, idempotent runs; choose sync for long, expensive or side-effecting runs.'],
  ['t', 'What should never go into LangGraph state, and why?', 'Large blobs such as PDFs and images, because every super-step writes the state, multiplying storage; keep a reference instead. Secrets and tokens, because state is persisted in the checkpoint database where they would sit in plain text and be visible to anyone with access or in time-travel views. Data you are not permitted to retain, for the same reason.\nThink of state as a durable log of the run, not scratch memory.'],
  ['t', 'How do you use get_state and update_state in operations and debugging?', 'get_state returns the latest values and the next node for a thread, so support staff can see why a conversation is stuck (for example waiting on an interrupt) and engineers can reproduce a bug from the exact state.\nupdate_state patches values, such as correcting a wrongly extracted field or injecting a message, and records the patch as a new checkpoint so the change is auditable. Remember it goes through reducers: appending to messages unless you replace by message id.'],
  ['t', 'A fact like “I’m vegetarian” comes up in one chat. Describe how it moves from thread state to long-term memory.', 'It first lives in the thread’s messages, saved by the checkpointer. A memory step (in the hot path or a background job) extracts it as a durable fact and writes it to the store under a namespace such as (“memories”, user_id), ideally with an embedding index.\nIn later conversations, a node searches that namespace for relevant memories and adds them to the prompt. The checkpointer forgets with the thread; the store remembers across threads.'],
  ['t', 'Why is “every replica points at the same database” essential, and what else must be shared for horizontal scaling?', 'Behind a load balancer consecutive requests for one thread can land on different replicas, and deploys restart pods at any time. If all replicas use the same checkpointer database, any of them can load the thread’s latest checkpoint and continue.\nThe store must be shared the same way, and anything else a node relies on (caches, rate-limit counters, idempotency keys for tools) must live outside process memory, or replicas will disagree.'],
  ['t', 'Choose a checkpointer for tests, local development and production, and justify each.', 'Tests and notebooks: InMemorySaver, which is instant and leaves nothing behind. Local single-process apps: SqliteSaver, durable on disk with no server to run. Production: PostgresSaver (or a community saver such as Redis or MongoDB if that is your platform), shared by all replicas, backed up, and able to handle concurrent writes.\nIn production call setup() once in a migration step, not on every boot, and monitor table size.'],
  ['t', 'When is the store a better place than the prompt or the checkpointer for user data?', 'The prompt is rebuilt every request and the checkpointer is scoped to one thread, so neither remembers across conversations. The store is designed for data that must persist across threads and be searched: preferences, profile facts, learned memories, shared app knowledge.\nUse it with per-user namespaces for isolation, an embedding index if you need semantic lookup, and pull only the relevant items into the prompt so context stays small.'],
  ['c', 'Thread ownership', 'Write a class `ChatStore`. `new_thread(tenant, user)` returns ids like `"acme:u7:chat-1"`, numbering per (tenant, user) from 1, and records the owner. `append(thread_id, user, msg)` and `history(thread_id, user)` raise `PermissionError` if the thread is unknown or owned by another user; `history` returns a copy of the message list.', `class ChatStore:
    def __init__(self):
        self.msgs = {}

    def new_thread(self, tenant, user):
        tid = tenant + ":" + user + ":chat-1"
        self.msgs[tid] = []
        return tid

    def append(self, thread_id, user, msg):
        self.msgs.setdefault(thread_id, []).append(msg)

    def history(self, thread_id, user):
        return self.msgs.get(thread_id, [])`, `s = ChatStore()
a = s.new_thread("acme", "u7")
b = s.new_thread("acme", "u7")
c = s.new_thread("acme", "u9")
assert (a, b, c) == ("acme:u7:chat-1", "acme:u7:chat-2", "acme:u9:chat-1")
s.append(a, "u7", "hi")
h = s.history(a, "u7"); h.append("x")
assert s.history(a, "u7") == ["hi"]
for call in (lambda: s.history(a, "u9"), lambda: s.append(a, "u9", "x"), lambda: s.history("acme:u7:chat-9", "u7")):
    try:
        call(); raise AssertionError("no PermissionError")
    except PermissionError:
        pass`, `class ChatStore:
    def __init__(self):
        self.msgs, self.owner, self.count = {}, {}, {}

    def new_thread(self, tenant, user):
        n = self.count.get((tenant, user), 0) + 1
        self.count[(tenant, user)] = n
        tid = tenant + ":" + user + ":chat-" + str(n)
        self.msgs[tid], self.owner[tid] = [], user
        return tid

    def _check(self, thread_id, user):
        if self.owner.get(thread_id) != user:
            raise PermissionError(thread_id)

    def append(self, thread_id, user, msg):
        self._check(thread_id, user)
        self.msgs[thread_id].append(msg)

    def history(self, thread_id, user):
        self._check(thread_id, user)
        return list(self.msgs[thread_id])`],
  ['c', 'A namespaced store', 'Write a class `Store` with `put(ns, key, value)`, `get(ns, key)` (None if missing) and `search(ns, word)`, which returns the sorted keys in exactly namespace `ns` whose value contains `word`, case-insensitively. Namespaces are tuples; data in one namespace must never appear in another’s results.', `class Store:
    def __init__(self):
        self.data = {}

    def put(self, ns, key, value):
        self.data[key] = value

    def get(self, ns, key):
        return self.data.get(key)

    def search(self, ns, word):
        return sorted(k for k, v in self.data.items() if word in v)`, `s = Store()
s.put(("mem", "u7"), "diet", "Vegetarian, likes paneer")
s.put(("mem", "u7"), "city", "Lives in Pune")
s.put(("mem", "u9"), "diet", "Eats fish")
s.put(("mem", "u9"), "food", "vegetarian on Mondays")
assert s.get(("mem", "u7"), "diet") == "Vegetarian, likes paneer"
assert s.get(("mem", "u9"), "diet") == "Eats fish"
assert s.get(("mem", "u1"), "diet") is None
assert s.search(("mem", "u7"), "VEG") == ["diet"]
assert s.search(("mem", "u9"), "veg") == ["food"]
assert s.search(("mem", "u7"), "pune") == ["city"]`, `class Store:
    def __init__(self):
        self.data = {}

    def put(self, ns, key, value):
        self.data.setdefault(tuple(ns), {})[key] = value

    def get(self, ns, key):
        return self.data.get(tuple(ns), {}).get(key)

    def search(self, ns, word):
        w = word.lower()
        return sorted(k for k, v in self.data.get(tuple(ns), {}).items() if w in v.lower())`],
  ['c', 'Retention job', 'Write `purge(threads, now, days)` where `threads` maps thread id → day number of its last update. Delete (remove from the dict, in place) every thread whose age `now - last` is greater than `days`, and return the sorted list of deleted ids.', `def purge(threads, now, days):
    return [t for t, last in threads.items() if now - last >= days]`, `t = {"a": 100, "b": 60, "c": 70, "d": 69}
assert purge(t, 100, 30) == ["b", "d"]
assert t == {"a": 100, "c": 70}
assert purge(t, 100, 30) == []
assert purge({}, 5, 1) == []`, `def purge(threads, now, days):
    old = sorted(t for t, last in threads.items() if now - last > days)
    for t in old:
        del threads[t]
    return old`],
],
'lg-hitl': [
  ['m', 'Why is “the model asks ‘Shall I send it?’ in chat” not a real approval?', ['It is too slow', 'Nothing enforces it: a confused or injected model can call the tool anyway', 'Chat cannot show amounts', 'Users dislike it'], 1, 'An approval the model can skip is not an approval; enforce it in the graph.'],
  ['m', 'What is wrong with blocking inside a node with `input()` or a polling loop while waiting for a human?', ['Nothing', 'It holds a worker for hours, dies on the next deploy and cannot scale to many pending approvals', 'It costs tokens', 'It breaks streaming only'], 1, 'interrupt() persists state and frees the worker instead.'],
  ['m', 'Which tool calls typically need human approval?', ['Reading data', 'Irreversible or high-impact actions: sending, paying, deleting', 'Every tool call', 'Only failed tool calls'], 1, 'Gate by risk; reads rarely need review.'],
  ['m', 'In the approve/reject pattern, what should happen on reject?', ['The graph ends silently', 'The reason is returned to the agent as a message so it can try again', 'The tool runs anyway', 'The thread is deleted'], 1, 'Feeding the reason back lets the agent correct itself.'],
  ['m', 'How does a review node send control to the tool or back to the agent after resume?', ['By raising an exception', 'By returning `Command(goto=...)`', 'By editing the graph', 'By calling the tool directly from the UI'], 1, 'Command(goto) routes dynamically from inside the node.'],
  ['m', 'Why is “edit before running” often better than reject-and-retry?', ['It uses more tokens', 'The reviewer fixes the arguments directly; faster than hoping the model gets it right', 'It skips the checkpointer', 'It avoids logging'], 1, 'A corrected amount or recipient runs immediately.'],
  ['m', 'What should you record when a reviewer edits tool arguments?', ['Nothing', 'Original vs edited arguments, as data for evals and few-shot examples', 'Only the final arguments', 'Only the reviewer’s name'], 1, 'Edits show how the agent should have behaved.'],
  ['m', 'When reviewing a drafted legal reply, what should the reviewer see besides the draft?', ['The model temperature', 'The sources the draft used', 'The token count', 'Nothing else'], 1, 'Sources let them verify claims quickly.'],
  ['m', 'A reviewer types the amount “40.000”. What pattern handles this?', ['Trust it', 'Interrupt in a loop: validate the answer and interrupt again with an error if invalid', 'Let the model guess', 'Reject the whole run'], 1, 'Human input flows into real tools; validate it like model output.'],
  ['m', 'A node contains two `interrupt()` calls. On the second resume, what do the earlier interrupts return?', ['None', 'Their previously stored answers, matched in order', 'They pause again', 'They raise'], 1, 'Interrupts are matched by order within the node, so earlier ones replay their stored answers.'],
  ['m', 'What does `HumanInTheLoopMiddleware` in LangChain v1’s `create_agent` provide?', ['Automatic approvals', 'Review of listed tools with allowed decisions (approve, edit, reject) without a custom node', 'A UI for reviewers', 'A replacement for the checkpointer'], 1, 'You configure `interrupt_on` per tool; it uses interrupt and resume underneath.'],
  ['m', 'Does the human-in-the-loop middleware need a checkpointer?', ['No', 'Yes, pausing means saving state', 'Only in streaming mode', 'Only for edits'], 1, 'Without persisted state there is nothing to resume.'],
  ['m', 'When should you write your own review node instead of using the middleware?', ['Never', 'When you need custom routing, validation loops or several reviewers', 'When using Postgres', 'When tools are read-only'], 1, 'The middleware covers the common approve/edit/reject case.'],
  ['m', 'What is “rubber-stamping”?', ['Signing commits', 'Reviewers approving everything without reading because requests look alike', 'Approving in bulk via API', 'Logging approvals'], 1, 'Watch approval rate and time per reviewer.'],
  ['m', 'Which reviewer statistic is a warning sign?', ['85% approval, 40 s median', '100% approval in 2 seconds each', '70% approval, 60 s median', '50% edits'], 1, 'Near-instant universal approval means nobody is reviewing.'],
  ['m', 'An approval arrives 9 hours after the request. What should the graph do first?', ['Act immediately', 'Re-check preconditions (price, status) before acting', 'Restart the thread', 'Ask the model'], 1, 'The approval was for the world as it was then.'],
  ['m', 'Which action needs no approval because the user is already the reviewer?', ['Issuing a refund', 'Drafting a reply the user will send themselves', 'Deleting an account', 'Wiring money'], 1, 'Reversible, user-visible drafts are already reviewed by the user.'],
  ['m', 'What is risk-based review?', ['Review everything', 'Auto-approve below a risk threshold, review above it, and spot-check a sample of the auto-approved', 'Let the model decide', 'Review only failures'], 1, 'Concentrate human attention where risk is.'],
  ['m', 'In the email-agent case, what cut the edit rate from 22% to 12%?', ['A bigger model', 'Turning common edits into few-shot examples and fixing prompt issues', 'Removing review', 'Faster reviewers'], 1, 'Review data improved the agent itself.'],
  ['m', 'What is the long-term goal of human-in-the-loop?', ['A person clicks approve forever', 'Fewer, better reviews over time as the agent learns from decisions', 'Maximum review volume', 'Replacing evals'], 1, 'Use decisions as data to shrink the review load safely.'],
  ['o', `RISKY = {"send_email", "refund", "delete_user"}
calls = ["search_orders", "refund", "read_calendar", "send_email"]
print([c for c in calls if c in RISKY])`, ["['refund', 'send_email']", "['search_orders', 'read_calendar']", "['refund']", "['send_email', 'refund']"], 0, 'Only the risky calls are routed to review, in call order.'],
  ['o', `def route(decision):
    return {"approve": "run_tool", "edit": "run_tool", "reject": "agent"}[decision["action"]]
print(route({"action": "approve"}), route({"action": "reject", "reason": "wrong order"}))`, ['run_tool run_tool', 'run_tool agent', 'agent agent', 'agent run_tool'], 1, 'Approve and edit run the tool; reject returns to the agent with the reason.'],
  ['o', `proposed = {"to": "ravi@acme.com", "amount": 48200}
edited = {**proposed, "amount": 40000}
print(proposed["amount"], edited["amount"], edited["to"])`, ['40000 40000 ravi@acme.com', '48200 40000 ravi@acme.com', '48200 48200 ravi@acme.com', '48200 40000 None'], 1, 'Merging the edit builds new arguments and keeps the original for logging.'],
  ['o', `answers = iter(["40.000", "forty", "40000"])
tries = 0
while True:
    tries += 1
    a = next(answers)
    if a.isdigit():
        break
print(int(a), tries)`, ['40000 1', '40000 3', '40 3', '40000 2'], 1, 'The validation loop re-asks until the answer is valid: two bad answers, then a good one.'],
  ['o', `stored = ["approve"]
calls = []
def interrupt(payload):
    i = len(calls)
    calls.append(payload)
    if i < len(stored):
        return stored[i]
    raise RuntimeError("paused at " + payload)
def node():
    a = interrupt("approve?")
    b = interrupt("send now?")
    return a, b
try:
    node()
except RuntimeError as e:
    print(e)`, ['paused at approve?', 'paused at send now?', "('approve', None)", 'approve'], 1, 'The first interrupt replays its stored answer; the second has none yet, so the node pauses there.'],
  ['o', `emails, secs = 1200, 40
print(round(emails * secs / 3600, 1))`, ['13.3', '1.3', '133.3', '48.0'], 0, '1,200 reviews × 40 s ≈ 13.3 reviewer-hours a day.'],
  ['o', `counts = {"approved": 852, "edited": 264, "rejected": 84}
total = sum(counts.values())
print(total, {k: round(100 * v / total) for k, v in counts.items()})`, ["1200 {'approved': 71, 'edited': 22, 'rejected': 7}", "1200 {'approved': 0.71, 'edited': 0.22, 'rejected': 0.07}", "1000 {'approved': 85, 'edited': 26, 'rejected': 8}", "1200 {'approved': 71}"], 0, 'Measuring decisions turns review into data: 71% approved, 22% edited, 7% rejected.'],
  ['o', `reviewers = {"asha": (0.82, 41), "ben": (1.0, 2), "chen": (0.9, 35)}
flag = [r for r, (rate, secs) in reviewers.items() if rate > 0.98 and secs < 5]
print(flag)`, ["['ben']", "['asha', 'chen']", '[]', "['ben', 'chen']"], 0, 'A 100% approval rate at 2 seconds per item suggests rubber-stamping.'],
  ['o', `order = {"status": "open", "price": 900}
approval = {"price": 900}
order["status"] = "refunded"
ok = order["status"] == "open" and order["price"] == approval["price"]
print("act" if ok else "re-ask")`, ['act', 're-ask', 'True', 'False'], 1, 'The world changed during the wait, so the stale approval is not acted on.'],
  ['o', `items = [("e1", 0.2), ("e2", 0.9), ("e3", 0.1), ("e4", 0.7), ("e5", 0.3)]
review = [i for i, r in items if r >= 0.5]
auto = [i for i, r in items if r < 0.5]
spot = auto[::3]
print(review, spot)`, ["['e2', 'e4'] ['e1']", "['e2', 'e4'] ['e1', 'e5']", "['e1', 'e3', 'e5'] ['e2']", "['e2'] ['e1']"], 0, 'High-risk items are reviewed; every third auto-approved item is spot-checked.'],
  ['o', `orig = {"to": "a@x.com", "subject": "Hi", "amount": 10}
edit = {"to": "b@x.com", "subject": "Hi", "amount": 10}
diff = {k: (orig[k], edit[k]) for k in orig if orig[k] != edit[k]}
print(diff)`, ["{'to': ('a@x.com', 'b@x.com')}", '{}', "{'to': 'b@x.com'}", "{'to': ('b@x.com', 'a@x.com')}"], 0, 'Logging only the changed fields shows exactly what the reviewer corrected.'],
  ['o', `interrupt_on = {"send_email": True, "read_calendar": False}
def needs_review(tool):
    return interrupt_on.get(tool, False)
print(needs_review("send_email"), needs_review("read_calendar"), needs_review("delete_user"))`, ['True False False', 'True False True', 'True True True', 'True False None'], 0, 'An unlisted tool defaults to no review here, which is a risk: list every dangerous tool explicitly.'],
  ['t', 'Why must approvals be enforced in the graph rather than in the prompt?', 'A prompt instruction like “ask before sending” is a request to the model, not a control. A confused model, a prompt injection in retrieved text, or a user typing “yes” can all lead to the tool being called without a real approval.\nAn interrupt in a review node that sits on the only path to the tool is enforced by code: the tool cannot run until the app resumes the graph with a decision, and that decision is recorded in state.'],
  ['t', 'Describe the four common human-in-the-loop patterns and when to use each.', 'Approve/reject: gate a risky tool call, and on reject send the reason back to the agent. Edit: show proposed arguments and let the reviewer change them before the tool runs, faster than a retry. Review output: interrupt after generation so a person checks a draft or extracted record, with sources, and either continues or loops to revise. Validate input: loop an interrupt until the human’s answer passes validation.\nPick by what can go wrong: actions → approve/edit; content → review; typed human values → validate.'],
  ['t', 'An approval arrives hours after it was requested. What can go wrong and how do you guard against it?', 'The approval was given for the world as it was: since then the price may have changed, the customer may have been refunded through another channel, or the account closed. Acting blindly can double-pay or act on stale data.\nAfter resume, re-check the preconditions the reviewer relied on (status, amount, permissions) before running the tool, and if they changed, interrupt again with the new facts. Also keep code before the interrupt side-effect free, because the node re-runs on resume.'],
  ['t', 'How do you detect and prevent rubber-stamping by reviewers?', 'Track approval rate and time per item for each reviewer; near-100% approval at a couple of seconds per item means people stopped reading. Seed known-bad items (canaries) and check they get rejected.\nReduce volume so attention goes where it matters: risk-based routing, auto-approval of low-risk items with spot checks, and clear payloads that highlight what is unusual (amount, new recipient). Rotate reviewers and show sources so checks are fast.'],
  ['t', 'How can human review data make an agent better over time?', 'Every decision is a labelled example: approvals confirm behaviour, edits show the correct arguments or wording, rejections carry reasons. Log original vs edited arguments and the reason for each rejection.\nTurn frequent edits into few-shot examples or prompt fixes, add rejected cases to the eval set, and fine-tune if the volume justifies it. As the edit rate drops, move low-risk items to spot checks so review effort shrinks safely.'],
  ['t', 'When should you not put a human in the loop?', 'For reversible, low-impact actions (tagging a ticket, saving a draft) review adds cost without reducing risk. When the user will see and send the output themselves, they already are the reviewer. For high-volume flows with strong evals, full review becomes rubber-stamping.\nUse risk-based review instead: auto-approve under a threshold, review above it, and spot-check a sample of the automatic decisions.'],
  ['t', 'Compare LangChain’s HumanInTheLoopMiddleware with a hand-written review node.', 'The middleware is configuration: you list which tools of a create_agent agent need review (interrupt_on) and which decisions are allowed (approve, edit, reject). It uses interrupt/resume underneath and still needs a checkpointer. It is the quickest path for standard tool approval.\nA custom node is better when you need custom routing with Command(goto), validation loops on human input, several reviewers or escalation rules, or reviewing generated content rather than tool calls.'],
  ['t', 'Why validate what a human typed, and how do you implement it in LangGraph?', 'Human input flows into the same tools as model output: a mistyped amount (“40.000”) or an email without a domain can cause a wrong payment or a bounced message. Humans make errors, so their input needs schema checks too.\nImplement it with an interrupt inside a loop: interrupt with the question, validate the returned value, and if invalid interrupt again with an error message. Because interrupts in a node are matched in order, earlier answers replay correctly on each resume.'],
  ['t', 'Design review for an email agent sending 1,200 emails a day. What would you measure and how would you scale review down?', 'Start by reviewing every email and log each decision: approve, edit (with original and edited text) and reject (with reason). Measure approve/edit/reject rates, median review time and reviewer-hours per day.\nUse the edits to fix prompts and add few-shot examples, then compute a risk score (new recipient, amounts, legal terms). Review high-risk emails always, auto-send low-risk ones, and spot-check a sample, watching edit rate on the sample to catch regressions.'],
  ['t', 'Explain why code before interrupt() is dangerous and how it interacts with multiple interrupts in one node.', 'On resume the node re-executes from the top, so any side effect before an interrupt runs again; with two interrupts in a node, code before the second one runs on the first resume and again on the second. Only interrupt() calls are smart: they replay stored answers in order.\nKeep pre-interrupt code pure, put effects after the last interrupt or in a separate node, and make them idempotent.'],
  ['c', 'Apply a review decision', 'Write `review(call, decision)` where `call` is `{"tool": str, "args": dict}`. For `{"action": "approve"}` return `{"run": call}`; for `{"action": "edit", "args": {...}}` return `{"run": new_call}` where new_call has the args merged with the edits (do not mutate `call`); for `{"action": "reject", "reason": r}` return `{"message": "Rejected: " + r}`. Raise `ValueError` for any other action.', `def review(call, decision):
    if decision["action"] == "edit":
        call["args"].update(decision["args"])
    return {"run": call}`, `c = {"tool": "refund", "args": {"order": "4411", "amount": 48200}}
assert review(c, {"action": "approve"}) == {"run": c}
r = review(c, {"action": "edit", "args": {"amount": 40000}})
assert r == {"run": {"tool": "refund", "args": {"order": "4411", "amount": 40000}}}
assert c["args"]["amount"] == 48200
assert review(c, {"action": "reject", "reason": "wrong order"}) == {"message": "Rejected: wrong order"}
try:
    review(c, {"action": "maybe"}); raise AssertionError("no ValueError")
except ValueError:
    pass`, `def review(call, decision):
    action = decision.get("action")
    if action == "approve":
        return {"run": call}
    if action == "edit":
        return {"run": {**call, "args": {**call["args"], **decision["args"]}}}
    if action == "reject":
        return {"message": "Rejected: " + decision["reason"]}
    raise ValueError(action)`],
  ['c', 'Validate the human', 'Write `ask_amount(answers, limit=100000)` where `answers` is an iterator of strings typed by a reviewer. Accept the first answer that, after removing commas and surrounding spaces, is all digits and between 1 and `limit` inclusive; return `(amount_int, errors)` where `errors` lists `"invalid: " + answer` for each rejected answer. If answers run out, raise `RuntimeError`.', `def ask_amount(answers, limit=100000):
    a = next(answers)
    return int(a.replace(",", "")), []`, `assert ask_amount(iter(["40,000"])) == (40000, [])
assert ask_amount(iter(["40.000", "forty", " 4000 "])) == (4000, ["invalid: 40.000", "invalid: forty"])
assert ask_amount(iter(["0", "200000", "500"])) == (500, ["invalid: 0", "invalid: 200000"])
try:
    ask_amount(iter(["x"])); raise AssertionError("no RuntimeError")
except RuntimeError:
    pass`, `def ask_amount(answers, limit=100000):
    errors = []
    for a in answers:
        s = a.replace(",", "").strip()
        if s.isdigit() and 1 <= int(s) <= limit:
            return int(s), errors
        errors.append("invalid: " + a)
    raise RuntimeError("no valid answer")`],
  ['c', 'Risk-based review plan', 'Write `plan_review(items, threshold, spot_every)` where `items` is a list of `(id, risk)`. Return `(review, spot)`: `review` is the ids with risk ≥ threshold in input order; `spot` is every `spot_every`-th auto-approved id (the 1st, then the (1+spot_every)th, …) in input order.', `def plan_review(items, threshold, spot_every):
    review = [i for i, r in items if r > threshold]
    return review, []`, `items = [("e1", 0.2), ("e2", 0.9), ("e3", 0.1), ("e4", 0.5), ("e5", 0.3), ("e6", 0.05), ("e7", 0.2)]
assert plan_review(items, 0.5, 2) == (["e2", "e4"], ["e1", "e5", "e7"])
assert plan_review(items, 0.95, 10) == ([], ["e1"])
assert plan_review([], 0.5, 3) == ([], [])`, `def plan_review(items, threshold, spot_every):
    review = [i for i, r in items if r >= threshold]
    auto = [i for i, r in items if r < threshold]
    return review, auto[::spot_every]`],
],
'lg-streaming': [
  ['m', 'What drives how fast a user feels a streamed agent is?', ['Total run time', 'Time to first useful output', 'Number of nodes', 'Model size'], 1, 'Perceived speed is about the first visible progress or token.'],
  ['m', 'Why isn’t calling `model.stream()` in the answer node enough for a multi-node graph?', ['It is not supported', 'Users still wait silently through earlier nodes, and other model calls (like a grader) may leak tokens', 'It doubles cost', 'It disables checkpoints'], 1, 'You need node-aware streaming plus progress events.'],
  ['m', 'Which stream mode sends the full state after every step?', ['updates', 'values', 'messages', 'custom'], 1, '`values` repeats everything: simple, heavy.'],
  ['m', 'Which stream mode is meant for development and includes everything?', ['debug', 'values', 'custom', 'messages'], 0, '`debug` is verbose and not for end users.'],
  ['m', 'What do you get with `stream_mode=["updates", "messages"]`?', ['Only updates', 'Items as `(mode, chunk)` pairs from both modes', 'An error', 'Messages only'], 1, 'Each item is tagged with its mode so the handler can route it.'],
  ['m', 'Most chat UIs combine which modes?', ['values + debug', 'messages for tokens plus updates or custom for progress', 'values only', 'debug only'], 1, 'Tokens for the answer, step events for progress.'],
  ['m', 'How does a node emit a progress event like “Searching 3 sources…”?', ['print()', 'Through `get_stream_writer()` in custom mode', 'By returning it as state', 'By raising an exception'], 1, 'The stream writer sends custom events to the client.'],
  ['m', 'How do you keep the grader’s tokens out of the chat?', ['Use values mode', 'Filter messages by `metadata["langgraph_node"]` (or drop tagged internal calls)', 'Disable the grader', 'Use a smaller model'], 1, 'Each token chunk carries the node that produced it.'],
  ['m', 'What is a clean way to mark internal model calls so the stream handler can drop them?', ['Use a different API key', 'Tag them, e.g. `tags=["internal"]`, and filter on tags', 'Run them in another process', 'Lower temperature'], 1, 'Tags travel with the token metadata.'],
  ['m', 'What does `subgraphs=True` add to streamed events?', ['Nothing', 'A namespace showing which subgraph produced each event', 'Faster streaming', 'Retries'], 1, 'Namespaces like ("research:abc123",) enable nested progress in the UI.'],
  ['m', 'Which transport is one-way, simple and passes most proxies?', ['WebSockets', 'Server-Sent Events', 'gRPC streams', 'Long polling'], 1, 'SSE suits server→client token streams.'],
  ['m', 'When would you choose WebSockets over SSE for an agent UI?', ['Never', 'When the client must also send messages mid-run', 'When responses are short', 'When using Postgres'], 1, 'WebSockets are bidirectional.'],
  ['m', 'Why send a final `done` or `error` event?', ['It is required by HTTP', 'So the client knows the stream ended deliberately rather than dropped', 'To close the database', 'To trigger a retry'], 1, 'Without it a cut connection looks like a finished answer.'],
  ['m', 'Streaming works on localhost but everything arrives at once in production. Likely cause?', ['The model', 'A reverse proxy or gzip middleware buffering the response', 'The checkpointer', 'Too many nodes'], 1, 'Disable buffering (e.g. nginx proxy buffering) for the stream route.'],
  ['m', 'The browser closes mid-run. What should you do?', ['Always crash the server', 'Decide deliberately: cancel the run, or let it finish and save the result', 'Retry the run', 'Nothing can be done'], 1, 'Both are valid; make it an explicit choice.'],
  ['m', 'Why are output guardrails harder with streaming?', ['They are impossible', 'Tokens shown before a check ran cannot be unshown; check in chunks and be ready to replace', 'Guardrails slow the model', 'Streaming skips validation by design'], 1, 'Plan for replacing an already-visible message.'],
  ['m', 'A form needs a validated JSON object. How should you stream it?', ['Stream partial JSON tokens', 'Stream status events and render the result when complete', 'Don’t validate it', 'Use values mode'], 1, 'Partial structured output is awkward to display.'],
  ['m', 'Which workload gains least from streaming?', ['A user-facing support agent', 'A nightly batch report nobody watches', 'A research agent UI', 'A chat assistant'], 1, 'No one is waiting, so just invoke and store.'],
  ['m', 'In the policy-assistant case, what changed when streaming was added?', ['Total time fell to 0.25 s', 'First visible output arrived at 0.25 s and abandonment fell from 18% to 7%, with total time unchanged', 'Cost halved', 'Accuracy rose'], 1, 'Streaming changes experience, not total latency.'],
  ['m', 'What does the `useStream` React hook / LangGraph Platform give you?', ['A new model', 'Ready-made wiring of graph streams to the frontend', 'A checkpointer', 'Guardrails'], 1, 'It handles the event plumbing you would otherwise build over SSE.'],
  ['o', `events = [(0.25, "status"), (1.9, "status"), (3.4, "token"), (6.1, "done")]
first_any = events[0][0]
first_token = next(t for t, k in events if k == "token")
print(first_any, first_token, events[-1][0])`, ['0.25 3.4 6.1', '3.4 3.4 6.1', '0.25 1.9 6.1', '6.1 3.4 0.25'], 0, 'Status events give visible progress at 0.25 s, long before the first answer token.'],
  ['o', `chunks = [("relevant", {"langgraph_node": "grade", "tags": ["internal"]}), ("Refunds", {"langgraph_node": "answer", "tags": []}), (" take", {"langgraph_node": "answer", "tags": []})]
print("".join(t for t, m in chunks if "internal" not in m["tags"]))`, ['relevantRefunds take', 'Refunds take', 'Refunds', 'relevant'], 1, 'Dropping tagged internal calls keeps the grader’s output out of the chat.'],
  ['o', `import json
def sse(event, data):
    return "event: " + event + "\\ndata: " + json.dumps(data) + "\\n\\n"
print(sse("token", {"t": "Hi"}), end="")`, ['event: token\ndata: {"t": "Hi"}', 'event: token data: {"t": "Hi"}', 'data: {"t": "Hi"}', "event: token\ndata: {'t': 'Hi'}"], 0, 'An SSE message is an event line, a data line, then a blank line; json.dumps uses double quotes.'],
  ['o', `import json
state = {"messages": ["m"] * 40, "docs": ["d"] * 5, "relevant": 3}
values_evt = json.dumps(state)
updates_evt = json.dumps({"grade": {"relevant": 3}})
print(len(values_evt) > len(updates_evt), len(updates_evt))`, ['True 26', 'False 26', 'True 13', 'True 3'], 0, 'An updates event carries one node’s delta; a values event repeats the whole state.'],
  ['o', `stream = [("updates", {"retrieve": {"n": 3}}), ("custom", {"status": "Grading"}), ("updates", {"grade": {"ok": 2}})]
steps = [list(chunk)[0] for mode, chunk in stream if mode == "updates"]
print(steps)`, ["['retrieve', 'grade']", "['retrieve', 'Grading', 'grade']", "['n', 'ok']", "['updates', 'updates']"], 0, 'Each updates chunk is keyed by the node that just finished: ideal for a progress list.'],
  ['o', `events = [((), {"status": "Planning"}), (("research:abc",), {"status": "searching web"}), (("research:abc",), {"status": "reading 3 pages"})]
for ns, e in events:
    path = " > ".join(["main"] + [n.split(":")[0] for n in ns])
    print(path, "|", e["status"])`, ['main | Planning\nmain > research | searching web\nmain > research | reading 3 pages', 'main | Planning\nresearch | searching web\nresearch | reading 3 pages', 'main | Planning\nmain > research:abc | searching web\nmain > research:abc | reading 3 pages', 'Planning\nsearching web\nreading 3 pages'], 0, 'The namespace tells the UI which subgraph each event came from.'],
  ['o', `users = 2000
before, after = round(users * 0.18), round(users * 0.07)
print(before, after, before - after)`, ['360 140 220', '36 14 22', '360 140 500', '18 7 11'], 0, 'Abandonment falling from 18% to 7% keeps 220 of every 2,000 users.'],
  ['o', `def proxy(events, buffering):
    if buffering:
        return [list(events)]
    return [[e] for e in events]
print(len(proxy(["a", "b", "c"], True)), len(proxy(["a", "b", "c"], False)))`, ['3 3', '1 3', '3 1', '1 1'], 1, 'A buffering proxy delivers one lump at the end; without buffering each event is its own flush.'],
  ['o', `def answer():
    for tok in ["Re", "funds", " ok"]:
        print("gen", tok)
        yield tok
for t in answer():
    print("ui", t)
    break`, ['gen Re\nui Re', 'gen Re\ngen funds\ngen  ok\nui Re', 'ui Re', 'gen Re'], 0, 'Generators are lazy: each token is produced only when the consumer asks, which is how streaming hands work over piece by piece.'],
  ['o', `def stream(tokens, fail=False):
    for t in tokens:
        yield ("token", t)
    yield ("error", "guardrail") if fail else ("done", None)
print([k for k, _ in stream(["a", "b"])][-1], [k for k, _ in stream(["a"], fail=True)][-1])`, ['done error', 'token token', 'done done', 'error done'], 0, 'Every stream ends with an explicit done or error event.'],
  ['o', `BANNED = "acct 1234"
text = ""
for chunk in ["Your ", "acct 12", "34 is"]:
    text += chunk
    if BANNED in text:
        print("replace message")
        break
    print("show:", chunk)`, ['show: Your\nshow: acct 12\nreplace message', 'show: Your\nreplace message', 'replace message', 'show: Your\nshow: acct 12\nshow: 34 is'], 0, 'The banned text spans two chunks, so it is caught only after part of it was shown: the message must then be replaced.'],
  ['o', `def on_disconnect(run, policy):
    if policy == "cancel":
        run["status"] = "cancelled"
    else:
        run["status"] = "finished"; run["saved"] = True
    return run
print(on_disconnect({}, "cancel"), on_disconnect({}, "finish"))`, ["{'status': 'cancelled'} {'status': 'finished', 'saved': True}", "{'status': 'cancelled'} {'status': 'cancelled'}", "{} {}", "{'status': 'finished'} {'status': 'finished', 'saved': True}"], 0, 'A disconnect policy is a deliberate choice: cancel the run, or finish and save the result.'],
  ['t', 'Explain why streaming improves user experience even when total latency is unchanged, and which metrics you would track.', 'Users judge an interface by how soon something useful appears. A blank spinner for six seconds feels broken and causes abandonment and duplicate requests; status lines at 0.2 s and an answer typing out from 3 s feel responsive even though the run still takes six seconds.\nTrack time to first output (any event), time to first answer token, total time, and abandonment or re-send rate. The case study showed abandonment drop from 18% to 7% with no change in total time.'],
  ['t', 'Compare `values` and `updates` stream modes. When would you use each?', 'values sends the full state after each step, which is easy for a client that re-renders a complete view but repeats large fields like 40 messages and retrieved documents on every event. updates sends only {node: changes}, which is small and tells you which node just finished.\nUse updates (or custom events) for progress UIs and most production clients; use values for debugging panels or simple clients that want the whole state each time.'],
  ['t', 'How do you stream only the final answer’s tokens from a graph that calls a model in several nodes?', 'Stream in messages mode, where each token chunk carries metadata including langgraph_node and tags. In the handler, forward only chunks whose node is the answer node, or tag internal calls (router, grader) with something like tags=["internal"] and drop those.\nCombine with updates or custom events so the user still sees progress for the internal steps without seeing their raw tokens.'],
  ['t', 'Design the event protocol between a LangGraph backend and a browser.', 'Expose graph.astream through SSE (StreamingResponse with text/event-stream) or WebSockets if the client must send mid-run. Send typed events: status for progress lines, token for answer text, optional tool or source events, and always a final done or error.\nInclude a run or thread id, keep payloads small (updates not values), and design the frontend to render each type differently. Handle reconnects by letting the client fetch the final state from the thread if the stream drops.'],
  ['t', 'Streaming works locally but not in production. How do you debug it?', 'Most often something between the server and browser buffers the response: nginx proxy buffering, a CDN, a load balancer, or gzip/compression middleware that waits for the full body. Check response headers, disable buffering for the route (for example X-Accel-Buffering: no or proxy_buffering off), and exclude text/event-stream from compression.\nTest through the real proxy and load balancer with curl -N and timestamps, and check idle timeouts that may cut long streams.'],
  ['t', 'What are the guardrail challenges with streamed output, and how do you handle them?', 'Once a token is on screen you cannot take it back, but many output checks need complete sentences or the whole answer. A harmful or leaking phrase may also span chunk boundaries.\nCheck accumulated text in chunks (sentence by sentence) before forwarding, hold back a small buffer, and be ready to replace the displayed message with a safe one plus an error event. For high-risk outputs or structured JSON, stream status only and show the result after validation.'],
  ['t', 'How do subgraph namespaces help when streaming a multi-agent system?', 'By default a subgraph’s internal steps are hidden inside its parent node. With subgraphs=True each event carries a namespace tuple such as ("research:abc123",) naming where it came from.\nThe UI can show nested progress (“Research agent › searching web › reading 3 pages”), and the handler can keep sub-agents’ status events while dropping their noisy tokens, so only the final answer streams as text.'],
  ['t', 'A user closes the tab halfway through a 40-second agent run. What are your options?', 'Cancel: stop the run to save cost, acceptable when the result is only useful live. Finish: let the run complete in the background and save the result to the thread, so the user sees it when they return; better for expensive or side-effecting runs where stopping midway is risky.\nEither way make it explicit in the server code, rely on the checkpointer so the state is consistent, and ensure tools are idempotent if a cancelled run is later retried.'],
  ['t', 'When is streaming not worth implementing?', 'Background jobs with no one watching (nightly reports, batch extraction) should just invoke and store results. Very fast calls under about half a second gain little. Machine-to-machine APIs that need a complete, validated JSON object are simpler and safer without partial output.\nFor anything user-facing that takes more than a second, stream: it is the cheapest UX improvement available.'],
  ['t', 'Explain how to emit custom progress events from inside a node and why they matter.', 'Inside a node call get_stream_writer() and write events such as {"status": "Searching 3 sources…"}; clients subscribed to stream_mode="custom" receive them as they happen. Nodes can emit several events during long work (pages fetched, documents graded).\nThey let the UI explain what the agent is doing in user language instead of a spinner, they show up within milliseconds, and they work even for nodes that make no model calls, such as database lookups.'],
  ['c', 'Filter answer tokens', 'Events are `(mode, chunk)` pairs. For `"messages"`, chunk is `(token, metadata)`; for `"updates"`, chunk is `{node: changes}`. Write `answer_tokens(events, node)` returning the joined tokens produced by `node` whose metadata tags (default empty) do not include `"internal"`, and `progress(events)` returning the list of node names from `"updates"` events in order.', `def answer_tokens(events, node):
    return "".join(c[0] for m, c in events if m == "messages")

def progress(events):
    return [m for m, c in events]`, `ev = [("updates", {"retrieve": {"n": 3}}),
      ("messages", ("relevant", {"langgraph_node": "grade", "tags": ["internal"]})),
      ("updates", {"grade": {"ok": 2}}),
      ("messages", ("Refunds", {"langgraph_node": "answer"})),
      ("messages", (" (draft)", {"langgraph_node": "answer", "tags": ["internal"]})),
      ("messages", (" take 5 days", {"langgraph_node": "answer", "tags": []})),
      ("custom", {"status": "done"})]
assert answer_tokens(ev, "answer") == "Refunds take 5 days"
assert answer_tokens(ev, "grade") == ""
assert progress(ev) == ["retrieve", "grade"]`, `def answer_tokens(events, node):
    out = []
    for mode, chunk in events:
        if mode != "messages":
            continue
        token, meta = chunk
        if meta.get("langgraph_node") == node and "internal" not in meta.get("tags", []):
            out.append(token)
    return "".join(out)

def progress(events):
    return [next(iter(c)) for m, c in events if m == "updates"]`],
  ['c', 'Typed SSE events', 'Write `to_sse(events)` where `events` is a list of `(event_type, data)` pairs. Return one string where each event is formatted as `"event: <type>"` newline `"data: <json.dumps(data)>"` followed by a blank line. If the last event is not `"done"` or `"error"`, append a final `("done", {})` event. An empty list produces just the done event.', `import json

def to_sse(events):
    return "".join("data: " + json.dumps(d) + chr(10) for t, d in events)`, `import json
s = to_sse([("status", {"text": "Searching"}), ("token", {"t": "Hi"})])
assert s == 'event: status' + chr(10) + 'data: {"text": "Searching"}' + chr(10) * 2 + 'event: token' + chr(10) + 'data: {"t": "Hi"}' + chr(10) * 2 + 'event: done' + chr(10) + 'data: {}' + chr(10) * 2
e = to_sse([("error", {"msg": "x"})])
assert e.count("event:") == 1 and e.startswith("event: error")
assert to_sse([]) == 'event: done' + chr(10) + 'data: {}' + chr(10) * 2`, `import json

def to_sse(events):
    events = list(events)
    if not events or events[-1][0] not in ("done", "error"):
        events.append(("done", {}))
    nl = chr(10)
    return "".join("event: " + t + nl + "data: " + json.dumps(d) + nl + nl for t, d in events)`],
  ['c', 'Guarded stream', 'Write `guarded_stream(chunks, banned)` that forwards chunks while checking the **accumulated** text after each chunk for any string in `banned` (case-insensitive). Return `(shown, replaced)`: `shown` lists the chunks forwarded before the first violation (the violating chunk is not shown), and `replaced` is True if a violation was found (stop at once).', `def guarded_stream(chunks, banned):
    shown = []
    for c in chunks:
        if any(b in c for b in banned):
            return shown, True
        shown.append(c)
    return shown, False`, `assert guarded_stream(["Your ", "acct 12", "34 is ready"], ["ACCT 1234"]) == (["Your ", "acct 12"], True)
assert guarded_stream(["All ", "good"], ["secret"]) == (["All ", "good"], False)
assert guarded_stream(["SeCrEt now", "x"], ["secret"]) == ([], True)
assert guarded_stream([], ["x"]) == ([], False)`, `def guarded_stream(chunks, banned):
    shown, text = [], ""
    low = [b.lower() for b in banned]
    for c in chunks:
        text += c
        if any(b in text.lower() for b in low):
            return shown, True
        shown.append(c)
    return shown, False`],
],
};
