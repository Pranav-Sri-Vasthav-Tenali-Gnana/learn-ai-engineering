// Test Yourself · Module 20 (Lang 8) · LangGraph in Production
export default {
'lg-platform': [
  ['m', 'Besides the graph itself, what does a production agent need?', ['Only a bigger model', 'Durable state per conversation, background runs, a task queue, streaming, retries, scheduled jobs and double-texting rules', 'Only a frontend', 'Only a vector database'], 1, 'An agent server provides this around your graph.'],
  ['m', 'What does `langgraph.json` describe?', ['The model weights', 'Where the compiled graph is, its dependencies and env file', 'The user list', 'The prompt text'], 1, 'The CLI and server read it.'],
  ['m', 'What does `langgraph dev` do?', ['Builds a Docker image', 'Runs an in-memory server locally (port 2024) with hot reload', 'Deploys to the cloud', 'Deletes threads'], 1, '`langgraph build` makes the image.'],
  ['m', 'What does the deployed server use Postgres and Redis for?', ['Postgres for prompts, Redis for logs', 'Postgres stores threads and checkpoints; Redis signals and streams between the API and queue workers', 'Both for caching only', 'Neither'], 1, 'Durable state plus fast signalling.'],
  ['m', 'Should you pass your own checkpointer when deploying on the server?', ['Yes, always', 'No, the server injects a Postgres-backed one', 'Only MemorySaver', 'Only in dev'], 1, 'Your own would conflict with the managed persistence.'],
  ['m', 'What is the product called after the October 2025 rename?', ['LangGraph Cloud', 'LangSmith Deployment (runtime: the Agent Server)', 'LangChain Hub', 'LangServe'], 1, 'Concepts and CLI stayed the same.'],
  ['m', 'What is an assistant?', ['A user account', 'A graph plus configuration (model, prompt, tools)', 'A thread', 'A run'], 1, 'One graph can back many assistants.'],
  ['m', 'What is a thread?', ['A CPU thread', 'The state of one conversation', 'A graph node', 'A webhook'], 1, 'Checkpoints are stored per thread.'],
  ['m', 'What is a run?', ['A deployment', 'One execution of an assistant on a thread', 'A cron schedule', 'A dataset'], 1, 'Graph = code, assistant = code + config, thread = state, run = execution.'],
  ['m', 'Why use `client.runs.create(...)` for a 10-minute research job?', ['It is faster', 'It starts a background run and returns at once, so no HTTP connection is held open', 'It skips checkpoints', 'It is cheaper'], 1, 'Join, stream or use a webhook later.'],
  ['m', 'How do you get notified when a background run finishes?', ['Poll every second', 'Pass a `webhook` URL that the server calls on completion', 'Read the logs', 'You can’t'], 1, 'Webhooks fit runs of minutes or hours.'],
  ['m', 'How do you schedule a daily digest at 08:00?', ['A sleep loop', '`client.crons.create(assistant_id, schedule=..., input=...)` with a daily 08:00 cron expression', 'A webhook', 'A thread TTL'], 1, 'Crons schedule runs.'],
  ['m', 'Which setting decides what happens when a second message arrives mid-run?', ['recursion_limit', '`multitask_strategy`', 'stream_mode', 'ttl'], 1, 'reject, enqueue, interrupt or rollback.'],
  ['m', 'What does the `enqueue` strategy do?', ['Drops the new message', 'Runs the new message after the current run finishes', 'Cancels the current run', 'Runs both at once'], 1, 'Common in chat apps.'],
  ['m', 'What does `interrupt` do?', ['Rejects the new run', 'Stops the current run, keeping its progress, and starts the new one', 'Deletes the thread', 'Pauses for approval'], 1, 'Progress so far is kept.'],
  ['m', 'Why be careful with `rollback` for agents with side effects?', ['It is slow', 'Rollback removes the run from state, not from the world: an email already sent stays sent', 'It needs Redis', 'It loses the thread'], 1, 'State and the world can diverge.'],
  ['m', 'What can you do in Studio?', ['Only view logs', 'See the graph, run it, watch state per node, pause at interrupts, edit state and fork from any checkpoint', 'Edit model weights', 'Bill users'], 1, 'Fork just before a bad step to reproduce it.'],
  ['m', 'Data must stay in your cloud, but you want managed deployment tooling. Which option?', ['Cloud', 'Hybrid: LangChain runs the control plane, your cloud runs the data plane', 'langgraph dev', 'Self-hosted without Postgres'], 1, 'Choose by where data must live.'],
  ['m', 'How do you stop one user reading another user’s threads?', ['Hide thread IDs', 'Add a custom auth handler declared in `langgraph.json`', 'Use a longer API key', 'Use crons'], 1, 'Without it, anyone with the API key can read every thread.'],
  ['m', 'When do you NOT need an agent server?', ['For any production app', 'A stateless single-call chain, such as classifying a ticket', 'For research agents', 'For human-in-the-loop'], 1, 'A plain endpoint or serverless function is enough.'],
  ['o', `runs = ["r1"]
def on_message(strategy, new):
    if strategy == "reject" and runs:
        return "409"
    if strategy == "enqueue":
        runs.append(new)
        return "queued"
    return "?"
print(on_message("enqueue", "r2"), runs)`, ["queued ['r1', 'r2']", "409 ['r1']", "queued ['r2']", "? ['r1']"], 0, 'Enqueue appends the new run behind the current one.'],
  ['o', `state = ["hi", "draft"]
done_in_world = ["email sent"]
state = state[:1]  # rollback the current run
print(state, done_in_world)`, ["['hi'] ['email sent']", "['hi'] []", "['hi', 'draft'] ['email sent']", '[] []'], 0, 'Rollback rewinds state; the email stays sent.'],
  ['o', `assistants = {"acme": {"graph": "support", "model": "big"}, "zed": {"graph": "support", "model": "small"}}
print(len({a["graph"] for a in assistants.values()}), len(assistants))`, ['1 2', '2 2', '2 1', '1 1'], 0, 'Two assistants share one graph.'],
  ['o', `schedule = "0 8 * * *"
minute, hour, *_ = schedule.split()
print(f"{int(hour):02d}:{int(minute):02d}")`, ['08:00', '00:08', '8:0', '0 8'], 0, 'Cron fields are minute then hour.'],
  ['o', `cfg = {"graphs": {"agent": "./src/agent.py:graph"}, "dependencies": ["."], "env": ".env"}
path, name = cfg["graphs"]["agent"].split(":")
print(name, path)`, ['graph ./src/agent.py', './src/agent.py graph', 'agent graph', 'graph agent'], 0, 'The entry is module path, a colon, then the variable.'],
  ['o', `threads = {"t1": {"owner": "ana"}, "t2": {"owner": "ben"}, "t3": {"owner": "ana"}}
def visible(user):
    return sorted(t for t, v in threads.items() if v["owner"] == user)
print(visible("ana"))`, ["['t1', 't3']", "['t1', 't2', 't3']", "['t2']", '[]'], 0, 'An auth handler filters threads by owner.'],
  ['o', `progress = ["search", "read"]
def interrupt(new):
    kept = list(progress)
    return kept + [new]
print(interrupt("also check pricing"))`, ["['search', 'read', 'also check pricing']", "['also check pricing']", "['search', 'read']", '[]'], 0, 'Interrupt keeps progress and starts the new input.'],
  ['o', `import time
finished = []
def webhook(run_id, status):
    finished.append((run_id, status))
webhook("run-7", "success")
print(finished[0][1])`, ['success', 'run-7', "('run-7', 'success')", 'None'], 0, 'The server calls the webhook with the run’s result.'],
  ['o', `minutes = [3, 12, 7, 5]
timeout = 2
print(sum(m > timeout for m in minutes))`, ['4', '0', '2', '3'], 0, 'All four runs exceed a 2-minute HTTP timeout: background runs fix this.'],
  ['o', `checkpoints = {"t1": 40, "t2": 3, "t3": 120}
ttl_keep = {t for t, n in checkpoints.items() if n < 100}
print(sorted(ttl_keep))`, ["['t1', 't2']", "['t3']", "['t1', 't2', 't3']", "['t2']"], 0, 't3 is pruned under this simple retention rule.'],
  ['o', `strategies = ["reject", "enqueue", "interrupt", "rollback"]
keeps_progress = [s for s in strategies if s in ("enqueue", "interrupt")]
print(keeps_progress, strategies.index("rollback"))`, ["['enqueue', 'interrupt'] 3", "['interrupt'] 3", "['enqueue', 'interrupt'] 4", "['rollback'] 3"], 0, 'Enqueue and interrupt keep the current run’s work.'],
  ['o', `names = ["LangGraph Cloud", "LangGraph Platform", "LangSmith Deployment"]
print(names[-1], len(names))`, ['LangSmith Deployment 3', 'LangGraph Cloud 3', 'LangSmith Deployment 2', 'LangGraph Platform 3'], 0, 'The latest name is last in the list.'],
  ['t', 'What infrastructure does a managed agent server provide around your graph?', 'Durable per-thread state (checkpoints in Postgres), background runs that outlive HTTP requests, a task queue with workers (signalled via Redis), token streaming, retries, crons, webhooks, double-texting strategies, authentication hooks and Studio for debugging. You keep writing the graph; the server handles serving.'],
  ['t', 'Explain assistants, threads and runs with an example.', 'A support graph is code. An assistant pairs it with configuration, say one per customer with its own model and prompt. A thread holds one conversation’s state. A run executes an assistant on a thread, e.g. answering the user’s latest message. Many assistants can share one graph; many runs happen on one thread over time.'],
  ['t', 'A research agent takes 3–12 minutes per run. How do you serve it?', 'Not inside an HTTP request. Start a background run with `runs.create`, return immediately, and either stream it, join it later, or pass a webhook URL the server calls when it finishes. Checkpoints after every step let a run resume after a worker restart instead of being lost.'],
  ['t', 'Compare the four double-texting strategies and when to use each.', 'Reject: refuse the new message while a run is active, simple and safe. Enqueue: run it after the current one, natural for chat. Interrupt: stop the current run, keep its progress, start the new one, good when the new message changes the request. Rollback: discard the current run and start fresh, dangerous with side effects because actions taken are not undone.'],
  ['t', 'How do you choose between cloud, hybrid and self-hosted?', 'By where data must live and how much operations work you want. Cloud: LangChain runs everything, least ops. Hybrid: LangChain runs the control plane while servers and databases holding your data run in your cloud. Self-hosted: you run the image with your own Postgres and Redis, full control and full responsibility.'],
  ['t', 'How does Studio help you fix a bad agent step?', 'Studio shows the graph and the state after each node, linked to LangSmith traces. Find the checkpoint just before the bad step, edit state or inputs, and fork a new run from there. You reproduce the problem in minutes without replaying the whole conversation.'],
  ['t', 'List what goes wrong with a managed agent server and how to prevent it.', 'Wrong double-texting strategy, so users see answers to the wrong message: choose it deliberately. Forgotten auth, so anyone with the key reads every thread: add an auth handler. State growth: set TTLs and clean up threads. Lock-in through assistants, crons and webhooks. Cost from background runs and crons nobody watches: budgets and monitoring.'],
  ['t', 'Why should you not pass your own checkpointer when deploying to the server?', 'The server injects a Postgres-backed checkpointer that it manages for durability, queues and resumption. Passing your own (e.g. MemorySaver) would bypass or conflict with it, losing state across workers and restarts.'],
  ['t', 'A team’s Flask-served agent lost runs on every deploy. What changed when they moved to the agent server?', 'The graph code stayed the same; only serving changed. Background runs removed HTTP timeouts for 3–12 minute runs, webhooks reported completion, and checkpoints let each run resume from its last step after a worker restart, so lost runs dropped to nearly zero.'],
  ['t', 'When is an agent server unnecessary?', 'A stateless single-call chain runs fine in any web framework or serverless function. If new vendors are forbidden and you already run queues and Postgres, self-hosting with FastAPI may fit better. Short synchronous agents with no human-in-the-loop gain little from background runs and crons. Even then, `langgraph dev` plus Studio is a useful local loop.'],
  ['c', 'Double-texting strategies', 'Write `class ThreadRunner` with `active` (current run name or None), `queue` (list) and `state` (list of completed or kept steps). `submit(name, strategy)` handles a new run: if nothing is active it becomes active and returns `"started"`. Otherwise: `"reject"` returns `"rejected"`; `"enqueue"` appends to `queue` and returns `"queued"`; `"interrupt"` keeps state, makes the new run active, returns `"interrupted"`; `"rollback"` removes the current run’s steps from `state` (steps are strings starting with `active + ":"`), makes the new run active, returns `"rolled back"`. `step(text)` appends `f"{active}:{text}"` to `state`. `finish()` clears `active` and starts the next queued run if any.', `class ThreadRunner:
    def __init__(self):
        self.active = None
        self.queue = []
        self.state = []

    def submit(self, name, strategy):
        return "started"`, `r = ThreadRunner()
assert r.submit("a", "reject") == "started"
r.step("x")
assert r.submit("b", "reject") == "rejected"
assert r.submit("b", "enqueue") == "queued" and r.queue == ["b"]
r.finish()
assert r.active == "b" and r.queue == []
r.step("y")
assert r.submit("c", "interrupt") == "interrupted" and r.state == ["a:x", "b:y"]
r.step("z")
assert r.submit("d", "rollback") == "rolled back"
assert r.state == ["a:x", "b:y"] and r.active == "d"
r.finish()
assert r.active is None`, `class ThreadRunner:
    def __init__(self):
        self.active = None
        self.queue = []
        self.state = []

    def submit(self, name, strategy):
        if self.active is None:
            self.active = name
            return "started"
        if strategy == "reject":
            return "rejected"
        if strategy == "enqueue":
            self.queue.append(name)
            return "queued"
        if strategy == "interrupt":
            self.active = name
            return "interrupted"
        if strategy == "rollback":
            prefix = self.active + ":"
            self.state = [s for s in self.state if not s.startswith(prefix)]
            self.active = name
            return "rolled back"
        raise ValueError(strategy)

    def step(self, text):
        self.state.append(f"{self.active}:{text}")

    def finish(self):
        self.active = self.queue.pop(0) if self.queue else None`],
  ['c', 'When does a cron fire?', 'Write `matches(schedule, minute, hour, weekday)` for a 5-field cron string `"m h dom mon dow"`. Support only `*`, single numbers and comma lists in the minute, hour and day-of-week fields (ignore day-of-month and month). `weekday` is 0–6 with 0 = Sunday. Return True if the time matches.', `def matches(schedule, minute, hour, weekday):
    return False`, `assert matches("0 8 * * *", 0, 8, 3)
assert not matches("0 8 * * *", 1, 8, 3)
assert matches("30 9,17 * * 1,2,3,4,5", 30, 17, 5)
assert not matches("30 9,17 * * 1,2,3,4,5", 30, 17, 0)
assert matches("* * * * *", 59, 23, 6)`, `def matches(schedule, minute, hour, weekday):
    m, h, _dom, _mon, dow = schedule.split()
    def ok(field, value):
        return field == "*" or value in [int(x) for x in field.split(",")]
    return ok(m, minute) and ok(h, hour) and ok(dow, weekday)`],
  ['c', 'Auth handler for threads', 'Write `class ThreadStore` with `create(user, thread_id)`, `read(user, thread_id)` and `list(user)`. Each thread is owned by its creator. `read` returns `{"id": thread_id, "owner": user}` for the owner and raises `PermissionError` for anyone else; an unknown thread raises `KeyError`. `list(user)` returns the user’s thread ids sorted. Creating an existing id raises `ValueError`.', `class ThreadStore:
    def create(self, user, thread_id):
        pass`, `s = ThreadStore()
s.create("ana", "t1"); s.create("ben", "t2"); s.create("ana", "t0")
assert s.read("ana", "t1") == {"id": "t1", "owner": "ana"}
assert s.list("ana") == ["t0", "t1"] and s.list("zoe") == []
for exc, args in [(PermissionError, ("ben", "t1")), (KeyError, ("ana", "t9"))]:
    try:
        s.read(*args); raise AssertionError("no error")
    except exc:
        pass
try:
    s.create("ben", "t1"); raise AssertionError("no ValueError")
except ValueError:
    pass`, `class ThreadStore:
    def __init__(self):
        self.owner = {}

    def create(self, user, thread_id):
        if thread_id in self.owner:
            raise ValueError(thread_id)
        self.owner[thread_id] = user

    def read(self, user, thread_id):
        if thread_id not in self.owner:
            raise KeyError(thread_id)
        if self.owner[thread_id] != user:
            raise PermissionError(thread_id)
        return {"id": thread_id, "owner": user}

    def list(self, user):
        return sorted(t for t, u in self.owner.items() if u == user)`],
],
'lg-self-host': [
  ['m', 'Why can any web framework serve a LangGraph graph?', ['Graphs are HTTP servers', 'A compiled graph is just a Python object you call with ainvoke or astream', 'LangGraph ships FastAPI', 'Only FastAPI can'], 1, 'You then build serving infrastructure yourself.'],
  ['m', 'Where should the graph be compiled in a FastAPI app?', ['In every request handler', 'Once, in the `lifespan` handler, stored on `app.state`', 'In a background thread per user', 'In the frontend'], 1, 'Compiling per request adds latency and leaks resources.'],
  ['m', 'Why use the async APIs (`ainvoke`, `astream`, async checkpointer)?', ['They are required by Python', 'So one worker can serve many concurrent chats while waiting on I/O', 'They are cheaper per token', 'They skip checkpoints'], 1, 'LLM apps are I/O bound.'],
  ['m', 'Which stream modes give tokens and node updates?', ['`["values"]`', '`["messages", "updates"]`', '`["debug"]`', '`["custom"]` only'], 1, 'messages for tokens, updates for node progress.'],
  ['m', 'Why send typed SSE events like `token`, `status`, `done` and `error`?', ['SSE requires them', 'So the UI can react to each kind: append text, show progress, finish, show an error', 'To compress the stream', 'For billing'], 1, 'Untyped streams force the UI to guess.'],
  ['m', 'Tokens arrive in one burst at the end. Likely cause?', ['The model is slow', 'A proxy is buffering the stream; set `X-Accel-Buffering: no`', 'The checkpointer', 'Too many replicas'], 1, 'Disable buffering at the proxy.'],
  ['m', 'Why send a comment line every 15 seconds on an SSE stream?', ['To keep the model awake', 'As a heartbeat, so the proxy doesn’t cut idle streams during slow tool calls', 'To measure latency', 'SSE requires it'], 1, 'Proxies close idle connections.'],
  ['m', 'Which checkpointer suits a self-hosted production app?', ['MemorySaver', '`AsyncPostgresSaver` on one shared connection pool', 'A JSON file per thread', 'SQLite on each replica'], 1, 'All replicas share durable state.'],
  ['m', 'When do you call the checkpointer’s `setup()`?', ['On every request', 'Once, to create tables, ideally in a deploy step', 'Never', 'On every thread'], 1, 'New library versions may need migrations.'],
  ['m', 'What happens with a new database connection per request under load?', ['It is faster', 'Postgres runs out of connections', 'Nothing', 'Checkpoints are skipped'], 1, 'Share one pool created at startup.'],
  ['m', 'Two runs on one thread both read checkpoint 7 and write checkpoint 8. What is this?', ['Normal operation', 'A race condition: one run’s work disappears or answers interleave', 'A cache hit', 'Double texting solved'], 1, 'A thread is a single-writer resource.'],
  ['m', 'How do you allow only one run per thread?', ['Use a bigger model', 'Take a lock keyed by thread ID, e.g. `pg_try_advisory_lock(hashtext(thread_id))` or a Redis lock with expiry', 'Use sticky sessions', 'Disable streaming'], 1, 'Reject with 409 or queue the second message.'],
  ['m', 'Why release the lock in a `finally` block and give Redis locks an expiry?', ['For speed', 'So a crash or exception cannot leave a thread locked forever', 'Redis needs it for streaming', 'It is optional'], 1, 'Stuck locks are a classic self-hosting bug.'],
  ['m', 'What HTTP status fits rejecting a second message while the thread is busy?', ['200', '409 Conflict', '500', '301'], 1, 'With a friendly “still answering” message.'],
  ['m', 'Where should a 5-minute agent run execute?', ['Inside the HTTP request', 'On a worker from a job queue; the API returns a run ID', 'In the browser', 'In the load balancer'], 1, 'Celery, arq or a Postgres job table.'],
  ['m', 'A worker crashes mid-run. What happens with checkpoints?', ['The run restarts from scratch', 'Another worker resumes the thread from its last checkpoint', 'The thread is deleted', 'The user must resend'], 1, 'Checkpoints turn a crash into a pause.'],
  ['m', 'Why must replicas be stateless?', ['To save memory', 'So any replica can serve any thread, since all state lives in Postgres', 'Load balancers require it', 'For faster tokens'], 1, 'Then scaling is just more replicas.'],
  ['m', 'Five replicas with a pool of 20 each open how many database connections?', ['20', '100', '25', '5'], 1, 'Keep replicas × pool size below the database limit.'],
  ['m', 'A resumed run repeats the node that was running when the worker died. What must be true of tools?', ['They must be fast', 'They must be idempotent', 'They must be async', 'They must be cached'], 1, 'Otherwise side effects happen twice.'],
  ['m', 'When should you NOT self-host?', ['When data must stay inside your network', 'When you have no platform team to build locks, queues and resumption, or for a stateless one-shot chain', 'When you already run Postgres', 'Never'], 1, 'Self-host when data location or existing infrastructure demands it.'],
  ['o', `def sse(event, data):
    return f"event: {event}" + chr(10) + f"data: {data}" + chr(10) + chr(10)

print(repr(sse("token", "Hel")))`, ["'event: token\\ndata: Hel\\n\\n'", "'event: token data: Hel'", "'token: Hel\\n'", "'data: Hel\\n\\n'"], 0, 'An SSE event ends with a blank line.'],
  ['o', `locks = set()
def try_lock(tid):
    if tid in locks:
        return False
    locks.add(tid)
    return True
print(try_lock("t1"), try_lock("t1"), try_lock("t2"))`, ['True False True', 'True True True', 'False False True', 'True False False'], 0, 'The second attempt on t1 fails while it is held.'],
  ['o', `locks = {"t1"}
def run(tid):
    try:
        raise RuntimeError("tool failed")
    finally:
        locks.discard(tid)
try:
    run("t1")
except RuntimeError:
    pass
print(locks)`, ['set()', "{'t1'}", 'None', "{'tool failed'}"], 0, 'finally releases the lock even when the run fails.'],
  ['o', `replicas, pool, limit = 5, 20, 100
print(replicas * pool, replicas * pool <= limit)`, ['100 True', '100 False', '25 True', '120 False'], 0, 'Exactly at the limit, with nothing left for admin connections.'],
  ['o', `checkpoint = {"step": 3, "done": ["plan", "search", "read"]}
nodes = ["plan", "search", "read", "write", "check"]
print(nodes[len(checkpoint["done"]):])`, ["['write', 'check']", "['plan', 'search', 'read']", "['check']", '[]'], 0, 'The resumed run continues from the next node.'],
  ['o', `events = [("token", "Hi"), ("status", "searching orders"), ("token", " there"), ("done", "")]
text = "".join(d for e, d in events if e == "token")
print(text, [e for e, _ in events].count("status"))`, ['Hi there 1', 'Hi 1', 'Hi there 0', 'Hisearching orders there 1'], 0, 'The UI joins token events and shows status separately.'],
  ['o', `import zlib
tid = "thread-42"
key = zlib.crc32(tid.encode()) % 1000
print(key == zlib.crc32(b"thread-42") % 1000)`, ['True', 'False', '42', 'None'], 0, 'Hashing a thread ID gives a stable lock key.'],
  ['o', `class App:
    compiled = 0
def compile_graph():
    App.compiled += 1
    return "graph"
graph = compile_graph()  # at startup
for _ in range(1000):
    pass  # requests reuse graph
print(App.compiled)`, ['1', '1000', '1001', '0'], 0, 'Compile once at startup, reuse per request.'],
  ['o', `state = [7]
def write(run):
    cur = state[-1]
    return cur + 1
a, b = write("A"), write("B")
state += [a, b]
print(state)`, ['[7, 8, 8]', '[7, 8, 9]', '[7, 8]', '[8, 8]'], 0, 'Both runs read 7 and both write 8: the race.'],
  ['o', `idle = [5, 12, 16, 31, 44]
beats = [t for t in range(15, 45, 15)]
print(beats)`, ['[15, 30]', '[15, 30, 45]', '[0, 15, 30]', '[15]'], 0, 'range stops before 45.'],
  ['o', `jobs = [{"id": 1, "done": False}, {"id": 2, "done": True}]
def worker():
    for j in jobs:
        if not j["done"]:
            j["done"] = True
            return j["id"]
print(worker(), worker())`, ['1 None', '1 2', '2 None', 'None None'], 0, 'Job 2 was already done, so the second call finds nothing.'],
  ['o', `sizes = {"jan": 2.1, "feb": 4.3, "mar": 6.2}
print(f"{sizes['mar'] - sizes['jan']:.1f} GB")`, ['4.1 GB', '6.2 GB', '4.10 GB', '2.1 GB'], 0, 'Checkpoint tables grow every month: prune old threads.'],
  ['t', 'What is the minimum production setup for a self-hosted LangGraph agent?', 'A web API (e.g. FastAPI) that compiles the graph once at startup; a durable async Postgres checkpointer on a shared pool; streaming with typed SSE events; per-thread concurrency control (lock with expiry); workers for long runs; tracing. Replicas stay stateless behind a load balancer.'],
  ['t', 'Why compile the graph and open the pool in FastAPI’s lifespan handler?', 'Compiling and connecting are expensive. Doing them once at startup and storing them on `app.state` means each request only calls `astream`/`ainvoke` with a thread_id. Doing them per request adds latency and leaks connections under load.'],
  ['t', 'How do you stream an agent’s output to a browser reliably?', 'A POST endpoint iterates `graph.astream(stream_mode=["messages", "updates"])` and yields Server-Sent Events via StreamingResponse, with typed events (token, status, done, error). Behind nginx or a cloud proxy, disable buffering (`X-Accel-Buffering: no`) and send a heartbeat comment every ~15 seconds so idle streams aren’t cut during slow tools.'],
  ['t', 'Explain the double-send race on a thread and how you prevent it.', 'Two concurrent runs read the same checkpoint, both append and both write the next checkpoint, so one run’s work vanishes or the answers interleave. Prevent it with a per-thread lock (Postgres advisory lock on a hash of the thread ID, or a Redis lock with expiry). If taken, return 409 or queue the message. Release in `finally`; expire Redis locks.'],
  ['t', 'Why move long agent runs onto a worker queue, and how do checkpoints help?', 'A multi-minute run inside an HTTP request hits timeouts and dies on restarts. The API enqueues a job and returns a run ID; workers run the graph; the UI streams or polls. Because the graph checkpoints after each step, if a worker crashes another resumes from the last checkpoint instead of starting over.'],
  ['t', 'How do you scale a self-hosted agent horizontally?', 'Run 3+ stateless container replicas behind a load balancer, with all conversation state in Postgres so any replica serves any thread. Add health checks that test the database, graceful shutdown that lets streams finish, and size pools so replicas × pool size stays under the database connection limit.'],
  ['t', 'List what commonly breaks in self-hosted agents and the fix for each.', 'Stuck locks: release in finally and use expiries. Buffered streams: disable proxy buffering, heartbeats. Checkpoint bloat: prune old threads. Schema upgrades: run setup()/migrations in a deploy step. Resume surprises: a resumed run repeats the in-flight node, so make tools idempotent. Write runbooks for stuck locks and pruning.'],
  ['t', 'A bank’s first self-hosted version failed at about 120 concurrent chats. What were the likely causes and fixes?', 'It opened a database connection per request, exhausting Postgres, and had no per-thread lock, so double sends lost messages. Fixes: one shared async pool created at startup, advisory locks per thread, stateless replicas. After the fixes it handled 400 concurrent chats in a load test with double sends and slow tools.'],
  ['t', 'Reject or queue a second message on a busy thread: which and why?', 'Rejecting with a friendly 409 (“still answering”) is simplest and needs no extra machinery. Queueing feels nicer because the message isn’t lost, but needs a worker or queue and ordering guarantees. Start with reject; move to queueing if users commonly send follow-ups mid-answer.'],
  ['t', 'When should you self-host rather than use the managed server?', 'When data must stay inside your network or you already run FastAPI, Postgres and queues with a platform team to own locks, workers, resumption and pruning. Without such a team, the managed or hybrid server is usually cheaper. For a stateless one-shot chain, none of this is needed.'],
  ['c', 'SSE event formatter', 'Write `to_sse(events)` taking a list of `(type, data)` tuples and returning one string: each event as `"event: <type>\\n"`, then one `"data: <line>\\n"` per line of `data` (split on newlines; empty data gives one `"data: \\n"`), then a blank line `"\\n"`. A `("heartbeat", ...)` event instead becomes the comment line `": ping\\n\\n"`.', `def to_sse(events):
    return ""`, `NL = chr(10)
assert to_sse([("token", "Hi")]) == "event: token" + NL + "data: Hi" + NL + NL
assert to_sse([("done", "")]) == "event: done" + NL + "data: " + NL + NL
assert to_sse([("token", "a" + NL + "b")]) == "event: token" + NL + "data: a" + NL + "data: b" + NL + NL
assert to_sse([("heartbeat", None), ("token", "x")]) == ": ping" + NL + NL + "event: token" + NL + "data: x" + NL + NL
assert to_sse([]) == ""`, `def to_sse(events):
    nl = chr(10)
    out = []
    for kind, data in events:
        if kind == "heartbeat":
            out.append(": ping" + nl + nl)
            continue
        out.append("event: " + kind + nl)
        for line in (data or "").split(nl):
            out.append("data: " + line + nl)
        out.append(nl)
    return "".join(out)`],
  ['c', 'Per-thread lock with expiry', 'Write `class ThreadLocks` with `acquire(thread_id, owner, now, ttl)` returning True if the lock is free, expired (held since more than `ttl` seconds ago, i.e. `now - since >= ttl`) or already held by the same owner (refresh `since` to `now`); otherwise False. `release(thread_id, owner)` frees it only if `owner` holds it and returns whether it did.', `class ThreadLocks:
    def acquire(self, thread_id, owner, now, ttl):
        return True`, `L = ThreadLocks()
assert L.acquire("t1", "w1", 0, 30)
assert not L.acquire("t1", "w2", 10, 30)
assert L.acquire("t1", "w1", 20, 30)
assert not L.acquire("t1", "w2", 49, 30)
assert L.acquire("t1", "w2", 50, 30)
assert not L.release("t1", "w1")
assert L.release("t1", "w2")
assert L.acquire("t1", "w3", 51, 30)
assert L.acquire("t2", "w1", 51, 30)`, `class ThreadLocks:
    def __init__(self):
        self.held = {}

    def acquire(self, thread_id, owner, now, ttl):
        cur = self.held.get(thread_id)
        if cur is None or cur[0] == owner or now - cur[1] >= ttl:
            self.held[thread_id] = (owner, now)
            return True
        return False

    def release(self, thread_id, owner):
        cur = self.held.get(thread_id)
        if cur and cur[0] == owner:
            del self.held[thread_id]
            return True
        return False`],
  ['c', 'Resume from a checkpoint', 'Write `run_graph(nodes, checkpoint, crash_at=None)`. `nodes` is a list of `(name, fn)` where `fn(state)` returns a new state (a dict). `checkpoint` is `{"next": index, "state": dict}`; it is updated after each node completes (save a copy of the state). If `crash_at` equals a node’s name, raise `RuntimeError` before running it. Return the final state. Running again with the same checkpoint must continue from where it stopped.', `def run_graph(nodes, checkpoint, crash_at=None):
    state = {}
    for name, fn in nodes:
        state = fn(state)
    return state`, `calls = []
def mk(n):
    def f(s):
        calls.append(n)
        return {**s, n: True}
    return f
nodes = [(n, mk(n)) for n in ["plan", "search", "write"]]
cp = {"next": 0, "state": {}}
try:
    run_graph(nodes, cp, crash_at="write"); raise AssertionError("no crash")
except RuntimeError:
    pass
assert cp == {"next": 2, "state": {"plan": True, "search": True}}
final = run_graph(nodes, cp)
assert final == {"plan": True, "search": True, "write": True}
assert calls == ["plan", "search", "write"] and cp["next"] == 3`, `def run_graph(nodes, checkpoint, crash_at=None):
    state = dict(checkpoint["state"])
    for i in range(checkpoint["next"], len(nodes)):
        name, fn = nodes[i]
        if name == crash_at:
            raise RuntimeError("worker died at " + name)
        state = fn(state)
        checkpoint["next"] = i + 1
        checkpoint["state"] = dict(state)
    return state`],
],
'lg-production': [
  ['m', 'Where do most agent incidents come from, per the lesson?', ['A weak model', 'Missing limits, unsafe tools or no visibility', 'Slow GPUs', 'Bad UI'], 1, 'Engineering around the model matters most.'],
  ['m', 'A research agent made 300 tool calls and spent about $140 in one conversation. Why?', ['The model was too small', 'Nothing bounded it: no step limit, budget or alert', 'The search tool was fast', 'Streaming was on'], 1, 'Nothing stopped it because nothing was told to.'],
  ['m', 'Which guard stops a runaway loop first?', ['A bigger model', '`recursion_limit` plus a per-conversation budget', 'A longer timeout', 'More replicas'], 1, 'Bound steps and money.'],
  ['m', 'Which errors should be retried with backoff?', ['All errors', 'Transient ones such as 429 and 503', '400 Bad Request', 'Permission errors'], 1, 'Retrying a bad request repeats the failure.'],
  ['m', 'What does `with_fallbacks` provide?', ['Caching', 'A second model or provider when the first fails', 'Faster tokens', 'Idempotency'], 1, 'Survive provider outages.'],
  ['m', 'What should happen when a limit is hit?', ['Keep spinning quietly', 'Stop and tell the user clearly, and log which limit fired', 'Raise the limit automatically', 'Restart the run'], 1, 'Spikes in fired limits are early warnings.'],
  ['m', 'Why make write tools idempotent?', ['It makes them faster', 'Retries, resumes and double-texting can call a tool twice; repeats must not refund or send twice', 'It improves prompts', 'Models require it'], 1, 'Assume any tool will be called more than once.'],
  ['m', 'How do you derive an idempotency key?', ['A random number per call', 'From the thread and step, so a repeat of the same intent has the same key', 'From the timestamp', 'From the model name'], 1, 'Random keys would defeat the purpose.'],
  ['m', 'Where should permissions be enforced?', ['In the system prompt', 'In tool code, using the authenticated user from the run config', 'In the UI only', 'By the model'], 1, 'Prompts can be talked around; code checks cannot.'],
  ['m', 'Which actions belong behind human approval with `interrupt`?', ['Reading FAQs', 'Refunds over $200, emails to many recipients, deletes', 'Every tool call', 'Search queries'], 1, 'Risky, hard-to-undo actions.'],
  ['m', 'Where should API keys and database passwords live?', ['In the system prompt', 'In a secrets manager, reaching tools through environment or config', 'In the thread state', 'In traces'], 1, 'The model could repeat anything in its prompt.'],
  ['m', 'How do you check that redaction works after launch?', ['Trust the library', 'Search traces for a test email address; if it appears unmasked, there’s a gap', 'Ask the model', 'Count tokens'], 1, 'Verify on real traces.'],
  ['m', 'Which alert would have caught the 300-call loop within minutes?', ['Disk usage', 'Tool calls per conversation (or cost per hour)', 'CPU temperature', 'Deploy count'], 1, 'Alert on a few meaningful thresholds.'],
  ['m', 'What does a gradual rollout look like?', ['100% at once', '5% behind a feature flag, watch dashboards for a day, then 50%, then 100%', 'Only staff forever', 'Random days'], 1, 'Limit the blast radius of a bad version.'],
  ['m', 'What should the rollback plan contain?', ['A prayer', 'The previous image, previous prompt tag and flag off, practised once before launch', 'Only a Slack message', 'Deleting all threads'], 1, 'A rollback never practised is a hope.'],
  ['m', 'What is “checklist rot”?', ['A slow checklist', 'Ticked at launch, then a new tool is added without an idempotency key', 'Too many alerts', 'An outdated model'], 1, 'Re-run the checklist for every new tool.'],
  ['m', 'What is the risk of a recursion limit of 5?', ['None', 'It stops legitimate multi-step tasks, so users give up', 'It costs more', 'It disables streaming'], 1, 'Review limits against real traces.'],
  ['m', 'Every box is ticked but nobody owns on-call. What is this?', ['Alert fatigue', 'False confidence', 'Checklist rot', 'Overfitting'], 1, 'A checklist needs owners.'],
  ['m', 'What does an internal prototype for 5 colleagues with read-only tools need?', ['The full checklist with red team', 'Limits, tracing and a cost cap', 'Nothing at all', 'Only canary rollouts'], 1, 'Scale the checklist to the blast radius.'],
  ['m', 'In the case study, what changed between the incident month and the month after?', ['The model', 'Limits, tool fixes and alerts; the model stayed the same', 'The frontend', 'The provider'], 1, 'Reliability came from engineering around the model.'],
  ['o', `calls = 0
LIMIT = 25
def agent_step():
    global calls
    calls += 1
    return "retry"
while agent_step() == "retry":
    if calls >= LIMIT:
        print("stopped at", calls)
        break`, ['stopped at 25', 'stopped at 24', 'stopped at 300', 'stopped at 26'], 0, 'The step limit bounds the loop.'],
  ['o', `spent = 0.0
budget = 2.00
costs = [0.45, 0.6, 0.5, 0.7, 0.3]
for i, c in enumerate(costs):
    if spent + c > budget:
        print("budget hit at call", i)
        break
    spent += c`, ['budget hit at call 3', 'budget hit at call 4', 'budget hit at call 2', 'budget hit at call 5'], 0, '0.45 + 0.6 + 0.5 = 1.55; adding 0.7 would exceed 2.00.'],
  ['o', `def should_retry(status):
    return status in (429, 503)
print([s for s in [200, 400, 429, 500, 503] if should_retry(s)])`, ['[429, 503]', '[400, 429, 500, 503]', '[429, 500, 503]', '[]'], 0, 'Only transient statuses are retried.'],
  ['o', `done = set()
refunds = []
def refund(key, amount):
    if key in done:
        return "duplicate"
    done.add(key)
    refunds.append(amount)
    return "ok"
print(refund("t1:s4", 40), refund("t1:s4", 40), sum(refunds))`, ['ok duplicate 40', 'ok ok 80', 'ok duplicate 80', 'duplicate duplicate 0'], 0, 'The repeat with the same key is ignored.'],
  ['o', `orders = {"4411": "ana", "5522": "ben"}
def get_order(order_id, user):
    if orders.get(order_id) != user:
        return "forbidden"
    return "order " + order_id
print(get_order("4411", "ben"), get_order("5522", "ben"))`, ['forbidden order 5522', 'order 4411 order 5522', 'forbidden forbidden', 'order 4411 forbidden'], 0, 'The permission check is in code, not the prompt.'],
  ['o', `import re
log = "Customer priya@example.com asked about order 4411"
print(re.sub(r"\\S+@\\S+", "<email>", log))`, ['Customer <email> asked about order 4411', 'Customer priya@example.com asked about order 4411', 'Customer <email> asked about order <email>', '<email>'], 0, 'Mask personal data before it reaches logs and traces.'],
  ['o', `def needs_approval(action, amount=0, recipients=1):
    return action == "delete" or amount > 200 or recipients > 10
print(needs_approval("refund", 150), needs_approval("refund", 250), needs_approval("email", recipients=500))`, ['False True True', 'True True True', 'False False True', 'False True False'], 0, 'Only risky actions go through interrupt.'],
  ['o', `stages = [5, 50, 100]
healthy = [True, False]
pct = 0
for s, ok in zip(stages, healthy):
    pct = s
    if not ok:
        pct = 0
        break
print(pct)`, ['0', '50', '5', '100'], 0, 'Problems at 50% flip the flag off: rollback.'],
  ['o', `def call(primary_ok):
    try:
        if not primary_ok:
            raise TimeoutError
        return "primary"
    except TimeoutError:
        return "fallback"
print(call(True), call(False))`, ['primary fallback', 'fallback fallback', 'primary primary', 'fallback primary'], 0, 'A fallback model answers when the primary fails.'],
  ['o', `fired = {"recursion_limit": 0, "budget": 0}
for event in ["recursion_limit", "budget", "recursion_limit", "recursion_limit"]:
    fired[event] += 1
print(max(fired, key=fired.get), fired["recursion_limit"])`, ['recursion_limit 3', 'budget 1', 'recursion_limit 4', 'budget 3'], 0, 'A spike in recursion-limit stops hints at a broken tool.'],
  ['o', `def validate(amount, limit=500):
    if not isinstance(amount, (int, float)) or amount <= 0 or amount > limit:
        raise ValueError(amount)
    return amount
out = []
for a in [40, -5, "40", 900]:
    try:
        out.append(validate(a))
    except ValueError:
        out.append("bad")
print(out)`, ["[40, 'bad', 'bad', 'bad']", "[40, -5, '40', 900]", "[40, 'bad', '40', 'bad']", "['bad', 'bad', 'bad', 'bad']"], 0, 'Validate every model-supplied argument in code.'],
  ['o', `alerts_per_day = 30
acted_on = 1
print(f"{acted_on / alerts_per_day:.0%}")`, ['3%', '30%', '0%', '1%'], 0, 'Alert fatigue: almost nothing gets acted on.'],
  ['t', 'Walk through how you bound an agent so it cannot run away.', 'Pass `recursion_limit` on every invoke (e.g. 25). Put timeouts on model and tool calls. Retry only transient errors (429, 503) with backoff and fall back to another model with `with_fallbacks`. Enforce cost budgets per conversation and per user per day. When a limit fires, stop, tell the user, and log which limit fired; alert on spikes.'],
  ['t', 'Why must write tools be idempotent, and how do you make them so?', 'Retries after timeouts, resumes after crashes and double-texting all call a tool again with the same intent; without idempotency a refund or email happens twice. Derive an idempotency key from the thread and step, and have the tool or payment API ignore repeats with that key. Validate every argument in code as well.'],
  ['t', 'Why is the system prompt not a security boundary?', 'The prompt is a suggestion the model follows most of the time, and users can talk it around with injection or persistence. Permissions must be checked inside the tool using the authenticated user from the run config (“can this user see order 4411?”), which no prompt can change. Risky actions additionally go behind human approval.'],
  ['t', 'How do you keep secrets and personal data contained in an agent system?', 'Secrets live in a secrets manager and reach tools via environment or config, never through the prompt where the model could repeat them. Redact or mask personal data before logs and traces, and verify by searching traces for a test address. Set retention for conversations and checkpoints and delete threads on request.'],
  ['t', 'What visibility does a production agent need?', 'Tracing with metadata (user, version, assistant); dashboards for latency, cost, errors, tool-call counts and feedback; a few owned alerts on cost per hour, error rate, recursion-limit counts and tool calls per conversation. The 300-call loop would have been caught in minutes by such an alert.'],
  ['t', 'Describe a safe release process for an agent change.', 'Run the evaluation suite in CI on every prompt, model or graph change. Roll out gradually behind a feature flag: 5% for a day while watching dashboards, then 50%, then 100%. Have a written rollback plan (previous image, previous prompt tag, flag off) and practise it once before launch, along with a load test and a red-team session.'],
  ['t', 'How do production checklists fail?', 'Checklist rot: a new tool added later without an idempotency key or permission check. Limits too tight, blocking legitimate tasks. Alert fatigue: too many alerts, the real one ignored. False confidence: every box ticked but no on-call owner. Re-run the checklist for each new tool and major change and review limits against traces.'],
  ['t', 'How do you scale the checklist to the agent’s risk?', 'Ask what the worst thing the agent can do is, and to whom. An internal read-only prototype needs limits, tracing and a cost cap. A batch job without tools needs budgets and output validation. Anything that moves money or data, or faces customers, needs the full list: idempotent permission-checked tools, approvals, PII masking, alerts, evals, gradual rollout and a drilled rollback.'],
  ['t', 'A refund tool timed out, was retried, and refunded twice. How do you prevent it?', 'Make the tool idempotent: compute a key from the thread and step and pass it to the payment API, which ignores a repeat with the same key (or check a processed-keys table before acting). Retry only transient errors, validate the amount against limits in code, and put refunds above a threshold behind human approval.'],
  ['t', 'The case study kept the same model yet reduced incidents. What does that tell you?', 'Most production reliability comes from engineering around the model: step and cost limits, idempotent and permission-checked tools, approvals, secrets handling, tracing and alerts, evals and rollout discipline. Swapping in a bigger model would not have stopped a 300-call loop or a double refund.'],
  ['c', 'Budgeted agent loop', 'Write `run_agent(step, max_steps, budget)`. `step(i)` returns `(cost, done)`. Call it for i = 0, 1, ... and stop when `done` is True (return `("done", steps, spent)`), when `max_steps` calls have been made without finishing (return `("step_limit", steps, spent)`), or before a call whose cost would push spending over `budget` — check after receiving the cost: if `spent + cost > budget` do not add it and return `("budget", steps, spent)` where `steps` excludes that call. Round `spent` to 2 decimals.', `def run_agent(step, max_steps, budget):
    return ("done", 0, 0.0)`, `assert run_agent(lambda i: (0.1, i == 2), 10, 5) == ("done", 3, 0.3)
assert run_agent(lambda i: (0.1, False), 4, 5) == ("step_limit", 4, 0.4)
assert run_agent(lambda i: (0.6, False), 10, 2.0) == ("budget", 3, 1.8)`, `def run_agent(step, max_steps, budget):
    spent = 0.0
    steps = 0
    while steps < max_steps:
        cost, done = step(steps)
        if spent + cost > budget:
            return ("budget", steps, round(spent, 2))
        spent += cost
        steps += 1
        if done:
            return ("done", steps, round(spent, 2))
    return ("step_limit", steps, round(spent, 2))`],
  ['c', 'Idempotent, permission-checked refund tool', 'Write `class Refunds` with `__init__(self, owners, limit)` where `owners` maps order id → user. `refund(user, order_id, amount, key)`: raise `PermissionError` if the user doesn’t own the order, `ValueError` if amount is not a positive number at most `limit`. If `key` was already processed, return the original result without refunding again. Otherwise record the refund in `self.paid` (list of `(order_id, amount)`) and return `f"refunded {amount} on {order_id}"`.', `class Refunds:
    def __init__(self, owners, limit):
        self.paid = []

    def refund(self, user, order_id, amount, key):
        self.paid.append((order_id, amount))
        return f"refunded {amount} on {order_id}"`, `r = Refunds({"4411": "ana", "5522": "ben"}, 200)
assert r.refund("ana", "4411", 40, "t1:s3") == "refunded 40 on 4411"
assert r.refund("ana", "4411", 40, "t1:s3") == "refunded 40 on 4411"
assert r.paid == [("4411", 40)]
for args, exc in [(("ben", "4411", 10, "k2"), PermissionError), (("ana", "4411", 500, "k3"), ValueError), (("ana", "4411", 0, "k4"), ValueError)]:
    try:
        r.refund(*args); raise AssertionError("no error")
    except exc:
        pass
assert r.paid == [("4411", 40)]`, `class Refunds:
    def __init__(self, owners, limit):
        self.owners = owners
        self.limit = limit
        self.done = {}
        self.paid = []

    def refund(self, user, order_id, amount, key):
        if key in self.done:
            return self.done[key]
        if self.owners.get(order_id) != user:
            raise PermissionError(order_id)
        if not isinstance(amount, (int, float)) or amount <= 0 or amount > self.limit:
            raise ValueError(amount)
        self.paid.append((order_id, amount))
        self.done[key] = f"refunded {amount} on {order_id}"
        return self.done[key]`],
  ['c', 'Gradual rollout decision', 'Write `rollout(stages, metrics, max_error, max_cost)`. `stages` is a list of percentages, e.g. `[5, 50, 100]`; `metrics[i]` is `{"error": rate, "cost": dollars per 1k chats}` observed at stage i (it may be shorter than `stages` if observation is ongoing). Walk the stages in order: if a stage’s metrics breach either limit, return `("rollback", 0)`; if a stage has no metrics yet, return `("hold", that stage’s percentage)`. If all stages pass, return `("complete", 100)`.', `def rollout(stages, metrics, max_error, max_cost):
    return ("complete", 100)`, `S = [5, 50, 100]
assert rollout(S, [{"error": 0.01, "cost": 3}], 0.02, 5) == ("hold", 50)
assert rollout(S, [{"error": 0.01, "cost": 3}, {"error": 0.05, "cost": 3}], 0.02, 5) == ("rollback", 0)
assert rollout(S, [{"error": 0.0, "cost": 6}], 0.02, 5) == ("rollback", 0)
assert rollout(S, [{"error": 0.01, "cost": 3}] * 3, 0.02, 5) == ("complete", 100)
assert rollout(S, [], 0.02, 5) == ("hold", 5)`, `def rollout(stages, metrics, max_error, max_cost):
    for i, pct in enumerate(stages):
        if i >= len(metrics):
            return ("hold", pct)
        m = metrics[i]
        if m["error"] > max_error or m["cost"] > max_cost:
            return ("rollback", 0)
    return ("complete", 100)`],
],
};
