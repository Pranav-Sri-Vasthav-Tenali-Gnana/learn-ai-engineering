// Module 20 (Lang 8) · Deploying LangGraph
export default {
'lg-platform': {
  min: 12,
  learn: ['Describe what the managed LangGraph server provides', 'Configure langgraph.json and run it locally', 'Use assistants, threads, runs, crons and webhooks', 'Choose a double-texting strategy', 'Pick cloud, hybrid or self-hosted deployment'],
  met: ['Infra you write', 'Persistence', 'Background runs', 'Debugging'],
  nodes: {
    code: { k: 'text', x: 190, y: 110, w: 300, l: 'langgraph.json', t: '{ "graphs": {\n   "support": "./agent.py:graph" },\n  "dependencies": ["."],\n  "env": ".env" }' },
    srv: { x: 520, y: 110, l: 'LangGraph Server', i: 'server', sub: 'API + task queue', w: 220 },
    sdk: { x: 840, y: 110, l: 'Client SDK', i: 'code', sub: 'threads · runs · stream', w: 200 },
    pg: { k: 'db', x: 190, y: 330, l: 'Postgres + Redis', i: 'db', sub: 'state · queue signals', w: 200, h: 76 },
    studio: { x: 520, y: 320, l: 'Studio', i: 'eye', sub: 'visual debugger', w: 220 },
    api: { k: 'chips', x: 840, y: 330, w: 280, l: 'API RESOURCES', c: ['assistants', 'threads', 'runs', 'crons', 'store'] },
    note: { k: 'text', x: 520, y: 470, w: 420, l: 'NOTE', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Beyond a script', h: 'Production agents need infrastructure',
      p: ['Your graph works in a notebook. To serve real users it also needs: durable state per conversation, background runs that outlive an HTTP request, a task queue, token streaming, retries, scheduled jobs, and rules for what happens when a user sends a second message while the first is still running.', 'Building all of that yourself is weeks of work that is not your product.'],
      c: ['key', 'You write the graph; an agent server provides the serving infrastructure around it.'],
      show: ['code', 'note'], o: { note: { s: 'bad', l: 'DIY LIST', t: 'persistence · task queue · streaming · retries\ncrons · double-texting · auth · scaling' } }, f: [['code', 'note', 'bad', 'still to build']], m: ['!lots', '?', '?', '?'] },
    { tag: 'SOLUTION', n: 'Server', h: 'langgraph.json → LangGraph Server',
      p: ['`langgraph.json` points at your compiled graph, its dependencies and env file. `langgraph dev` runs an in-memory server locally (port 2024) with hot reload. `langgraph build` produces a Docker image for deployment.', 'The deployed server stores threads and checkpoints in **Postgres** and uses **Redis** to signal and stream between the API and its queue workers.'],
      c: ['tip', 'Do not pass your own checkpointer when deploying on the server: it injects a Postgres-backed one.'],
      add: ['srv', 'pg'], o: { note: { s: '', l: 'COMMANDS', t: 'langgraph dev → local server + Studio\nlanggraph build -t support-agent → image' } }, f: [['code', 'srv', 'good', 'build'], ['srv', 'pg', 'good', 'checkpoints']], m: ['+config only', '+built-in', '?', '?'] },
    { tag: 'CONCEPT', n: 'Names', h: 'A note on product names',
      p: ['LangChain has renamed this product more than once. It launched as **LangGraph Cloud**, became **LangGraph Platform**, and in October 2025 was renamed **LangSmith Deployment**, with LangGraph Studio becoming LangSmith Studio. Current docs call the runtime the **Agent Server**.', 'The concepts below (assistants, threads, runs, `langgraph.json`, the CLI and SDK) stayed the same through the renames. Check the current docs for pricing and plan names.'],
      c: ['tip', 'In interviews, say what it does: a server that runs LangGraph graphs with persistence, queues and streaming.'],
      o: { srv: { sub: 'now: Agent Server' }, note: { s: '', l: 'NAMES', t: 'LangGraph Cloud → LangGraph Platform\n→ LangSmith Deployment (Oct 2025) · Agent Server' } }, f: [['code', 'srv', 'good'], ['srv', 'pg', 'dim']], m: ['config only', 'built-in', '?', '?'] },
    { tag: 'SOLUTION', n: 'Resources', h: 'Assistants, threads and runs',
      p: ['An **assistant** is a graph plus configuration: model, prompt, tools. One graph can back many assistants, say one per customer. A **thread** holds the state of one conversation. A **run** executes an assistant on a thread.', 'The SDK (`langgraph_sdk`, Python and JS) wraps the REST API: `client.threads.create()`, `client.runs.stream(...)`.'],
      c: ['key', 'Graph = code. Assistant = code + config. Thread = conversation state. Run = one execution.'],
      add: ['sdk', 'api'], o: { srv: { sub: 'API + task queue' }, api: { hl: [0, 1, 2] }, note: { s: '', l: 'EXAMPLE', t: 'assistant "support-acme" = graph support + model + prompt\nthread t-81 · run r-5 streaming' } }, f: [['sdk', 'srv', 'acc2', 'runs.stream()'], ['srv', 'pg', 'good']], m: ['config only', 'built-in', '?', '?'] },
    { tag: 'SOLUTION', n: 'Background', h: 'Background runs, crons and webhooks',
      p: ['Long jobs should not hold an HTTP connection open. `client.runs.create(...)` starts a **background run** and returns at once; you can `join` it later, stream it, or pass a `webhook` URL that the server calls when the run finishes.', '**Crons** schedule runs, for example a daily digest: `client.crons.create(assistant_id, schedule="0 8 * * *", input=...)`.'],
      c: ['tip', 'Background runs plus webhooks fit jobs of minutes or hours, such as research agents.'],
      o: { api: { hl: [2, 3] }, note: { s: '', l: 'BACKGROUND', t: 'runs.create → 202 accepted, run r-6 queued\nwebhook POST /done when finished · cron 08:00 daily' } }, f: [['sdk', 'srv', 'acc2', 'runs.create'], ['srv', 'sdk', 'good', 'webhook']], m: ['config only', 'built-in', '+yes', '?'] },
    { tag: 'SOLUTION', n: 'Double texting', h: 'When the user sends a second message mid-run',
      p: ['Users send "wait, also…" before the first answer finishes. The `multitask_strategy` decides what happens: **reject** the new run, **enqueue** it to run after the current one, **interrupt** the current run (keeping its progress) and start the new one, or **rollback** the current run entirely and start the new one.', 'Chat apps often use enqueue or interrupt; agents that take side effects should be careful with rollback, since side effects already done are not undone.'],
      c: ['warn', 'Rollback removes the run from state, not from the world. An email already sent stays sent.'],
      o: { api: { hl: [2] }, note: { s: '', l: 'MULTITASK STRATEGY', t: 'reject · enqueue · interrupt · rollback\nrun r-7 arrived while r-6 running → enqueue' } }, f: [['sdk', 'srv', 'acc2', '2nd message'], ['srv', 'pg', 'good', 'queue']], m: ['config only', 'built-in', 'yes', '?'] },
    { tag: 'SOLUTION', n: 'Studio', h: 'Debug in Studio',
      p: ['Studio draws your graph, lets you run it, and shows state changing node by node. You can pause at interrupts, edit state, and fork a new run from any earlier checkpoint.', 'It connects to `langgraph dev` on your machine or to a deployment, and links each run to its LangSmith trace.'],
      c: ['tip', 'Fork from the checkpoint just before a bad step to reproduce and fix it in minutes.'],
      add: ['studio'], o: { api: { hl: [] }, note: { s: '', l: 'STUDIO', t: 'thread t-81 → checkpoint 4 → edit state → fork run' } }, f: [['studio', 'srv', 'acc2', 'inspect'], ['srv', 'pg', 'good', 'history']], m: ['config only', 'built-in', 'yes', '+visual'] },
    { tag: 'SOLUTION', n: 'Deploy options', h: 'Cloud, hybrid or self-hosted',
      p: ['**Cloud**: LangChain runs everything; you deploy from a GitHub repo. **Hybrid**: LangChain runs the control plane (UI, deployment management) while the data plane, the servers and databases holding your data, runs in your cloud. **Self-hosted**: you run the image with your own Postgres and Redis.', 'Add **authentication** with a custom auth handler declared in `langgraph.json`, so each user only sees their own threads.'],
      c: ['key', 'Choose by where your data must live and how much operations work you want to own.'],
      o: { note: { s: '', l: 'OPTIONS', t: 'cloud: least ops · hybrid: data in your VPC\nself-hosted: full control, full ops' }, pg: { sub: 'yours (hybrid / self-host)' } }, f: [['code', 'srv', 'good', 'deploy'], ['srv', 'pg', 'acc2', 'your VPC']], m: ['config only', 'built-in', 'yes', 'visual'] },
    { tag: 'CASE', n: 'Measured', h: 'Case: a research agent moved to the server',
      p: ['A team ran a research agent behind their own Flask app. Runs took **3 to 12 minutes**, so HTTP requests timed out, and a deploy restart lost every run in progress. They moved the graph to the agent server unchanged, with background runs and webhooks.', 'Lost runs dropped to nearly zero because each run resumes from its last checkpoint after a worker restart.'],
      c: ['tip', 'The graph code did not change; only how it is served did.'],
      table: [['Measure (one month)', 'Own Flask app', 'Agent server'], ['Runs lost on deploy or crash', '~4%', '<0.1% (resumed)'], ['Infra code maintained', '~2,400 lines', '~60 lines (config + auth)'], ['Time to debug a bad run', '~1 hour', '~10 min (Studio fork)'], ['p95 time to first token', '2.4 s', '1.9 s']],
      o: { pg: { sub: 'state · queue signals' }, note: { s: 'good', l: 'RESULT', t: 'background runs + webhooks · 0 timeouts · resumed after restarts' } }, f: [['sdk', 'srv', 'acc2'], ['srv', 'pg', 'good'], ['srv', 'sdk', 'good', 'webhook'], ['studio', 'srv', 'acc2']], m: ['+60 lines', '+built-in', '+yes', '+visual'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'What goes wrong with a managed agent server',
      p: ['**Wrong strategy**: the default double-texting choice does not fit your app, and users see answers to the wrong message. **Forgotten auth**: without an auth handler every caller with the API key can read every thread. **State growth**: threads and checkpoints accumulate; set TTLs or clean up. **Lock-in**: assistants, crons and webhooks are this server’s API, so moving off it means rebuilding them.', 'Also watch cost: background runs and crons keep running and spending tokens even when nobody is watching.'],
      c: ['warn', 'A managed server removes infrastructure work, not design decisions. Choose strategies, auth and retention deliberately.'],
      o: { api: { hl: [], bad: [1] }, note: { s: 'bad', l: 'RISKS', t: 'no auth handler → any caller reads any thread ✗\ncheckpoints 380 GB, no TTL ✗' } }, f: [['sdk', 'srv', 'bad', 'any thread'], ['srv', 'pg', 'bad', 'grows']], m: ['60 lines', '!no TTL', 'yes', 'visual'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When you do not need an agent server',
      p: ['A stateless single-call chain (classify this ticket) runs fine in any web framework or serverless function. If your company forbids new vendors and you already run queues and Postgres, self-hosting with FastAPI (next lesson) may fit better. And short, synchronous agents with no human-in-the-loop gain less from background runs and crons.', 'Interview angle: "Graph + langgraph.json; assistants, threads, runs; background runs with webhooks; crons; double-texting strategy; Studio fork; cloud, hybrid or self-hosted by data location; auth handler and TTLs."'],
      c: ['tip', 'Even if you self-host, `langgraph dev` plus Studio is a fast local debugging loop.'],
      hide: ['studio', 'api'], o: { api: { bad: [] }, srv: { s: 'dim', sub: 'not needed here' }, note: { s: '', l: 'SIMPLER', t: 'stateless classify call → one serverless function' } }, f: [['sdk', 'srv', 'dim', 'skip']], m: ['0', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the managed LangGraph server',
      table: [['Piece', 'Role'], ['langgraph.json', 'Points to graphs, deps, env, auth'], ['Server', 'API, queue, Postgres + Redis'], ['Assistant / thread / run', 'Config / state / execution'], ['Background + webhooks', 'Long jobs without open requests'], ['Crons', 'Scheduled runs'], ['Multitask strategy', 'reject, enqueue, interrupt, rollback'], ['Studio', 'Visual debugging and forking']],
      c: ['key', 'You keep writing graphs; the server handles state, queues and streaming around them.'],
      add: ['studio', 'api'], o: { srv: { s: 'good', sub: 'API + task queue' }, api: { hl: [0, 1, 2, 3], bad: [] }, note: { s: 'good', l: 'NOTE', t: 'graph code unchanged · infra provided' } }, f: [['code', 'srv', 'good'], ['srv', 'pg', 'good'], ['sdk', 'srv', 'acc2'], ['studio', 'srv', 'acc2']], m: ['+config only', '+built-in', '+yes', '+visual'] },
  ],
  code: { title: 'LANGGRAPH SDK', src: `# langgraph dev      (local server on :2024 + Studio)
from langgraph_sdk import get_client

client = get_client(url="http://localhost:2024")

# one graph, many assistants
acme = await client.assistants.create("support", config={"configurable": {"model": "claude-sonnet-5-5"}},
                                      name="support-acme")

thread = await client.threads.create()
async for chunk in client.runs.stream(thread["thread_id"], acme["assistant_id"],
        input={"messages": [{"role": "user", "content": "Where is order 4411?"}]},
        stream_mode="messages-tuple", multitask_strategy="enqueue"):
    print(chunk.event, chunk.data)

# long job: background run + webhook
run = await client.runs.create(thread["thread_id"], "research",
        input={"topic": "EU AI Act timelines"}, webhook="https://example.com/hooks/done")

# daily digest at 08:00
await client.crons.create("digest", schedule="0 8 * * *", input={"team": "support"})` },
  quiz: [
    ['What is an "assistant" in the LangGraph server?', ['A user account', 'A graph plus configuration', 'A thread'], 1, 'Assistants pair one graph with a configuration; many can share a graph.'],
    ['Which setting decides what happens when a second message arrives mid-run?', ['recursion_limit', 'multitask_strategy (double texting)', 'stream_mode'], 1, 'reject, enqueue, interrupt or rollback.'],
    ['Data must stay in your cloud, but you want managed deployment tooling. Which option?', ['Cloud', 'Hybrid', 'langgraph dev'], 1, 'Hybrid keeps the data plane in your environment.'],
  ],
},

'lg-self-host': {
  min: 12,
  learn: ['Serve a graph with FastAPI and compile it once', 'Stream typed events over Server-Sent Events', 'Use a pooled Postgres checkpointer', 'Allow only one run per thread at a time', 'Scale stateless containers and survive restarts'],
  met: ['Endpoints', 'Streaming', 'Persistence', 'Scale'],
  nodes: {
    ui: { x: 110, y: 200, l: 'Web UI', i: 'chat', w: 140 },
    api: { x: 380, y: 200, l: 'FastAPI', i: 'server', sub: 'POST /chat (SSE)', w: 200 },
    g: { x: 680, y: 110, l: 'Compiled graph', i: 'route', sub: 'compiled once', w: 190 },
    pg: { k: 'db', x: 680, y: 330, l: 'Postgres', i: 'db', sub: 'checkpoints + store', w: 190, h: 76 },
    note: { k: 'text', x: 890, y: 210, w: 200, l: 'EVENTS', t: '—' },
    lock: { x: 380, y: 420, l: 'Per-thread lock', i: 'lock', sub: 'advisory lock', w: 200 },
    worker: { x: 680, y: 460, l: 'Worker queue', i: 'gear', sub: 'long runs', w: 190 },
    lb: { x: 110, y: 420, l: 'Load balancer', i: 'route', sub: '3 replicas', w: 150 },
  },
  steps: [
    { tag: 'SETUP', n: 'DIY', h: 'Self-hosting: you own the server',
      p: ['Maybe you need everything inside your own network, or your company already runs FastAPI, Postgres and a queue. A compiled LangGraph graph is just a Python object, so any web framework can serve it.', 'In exchange you build what a managed server gives you: persistence, streaming, concurrency control, background work and scaling.'],
      c: ['key', 'Minimum production setup: web API, durable checkpointer, streaming, per-thread concurrency control and tracing.'],
      show: ['ui', 'api', 'g'], f: [['ui', 'api', 'good', 'message'], ['api', 'g', 'good']], m: ['1', '?', '?', '1 box'] },
    { tag: 'SOLUTION', n: 'Endpoint', h: 'Compile once, at startup',
      p: ['Build and compile the graph once in FastAPI’s `lifespan` handler and store it on `app.state`. Each request then only calls `astream` or `ainvoke` with a `thread_id` in the config.', 'Compiling or opening database connections inside the request handler adds latency and leaks resources under load.'],
      c: ['tip', 'Use the async APIs (`ainvoke`, `astream`, async checkpointer) so one worker can serve many concurrent chats.'],
      o: { api: { sub: 'lifespan: compile once' } }, f: [['ui', 'api', 'good'], ['api', 'g', 'good', 'astream(thread_id)']], m: ['+1', '?', '?', '1 box'] },
    { tag: 'SOLUTION', n: 'SSE', h: 'Stream typed events over SSE',
      p: ['A `POST /chat/{thread_id}` endpoint iterates `graph.astream(..., stream_mode=["messages", "updates"])` and yields **Server-Sent Events** through `StreamingResponse`. Send typed events: `token`, `status` ("searching orders…"), `done` and `error`, so the UI can react to each.', 'Behind nginx or a cloud proxy, turn off response buffering (`X-Accel-Buffering: no`) and send a comment line every 15 seconds as a heartbeat, or the proxy may cut idle streams.'],
      c: ['warn', 'If tokens arrive in one burst at the end, a proxy is buffering your stream.'],
      add: ['note'], o: { api: { sub: 'POST /chat (SSE)' }, note: { s: '', l: 'EVENTS', t: 'event: status\nevent: token ×212\nevent: done' } }, f: [['g', 'api', 'good', 'chunks'], ['api', 'ui', 'good', 'SSE']], m: ['1', '+SSE', '?', '1 box'] },
    { tag: 'SOLUTION', n: 'Postgres', h: 'Durable persistence with a pool',
      p: ['Use `AsyncPostgresSaver` (and `AsyncPostgresStore` for long-term memory) backed by one connection pool created at startup, and call `setup()` once to create the tables.', 'With all state in Postgres, any replica can serve any thread, and a restarted process can resume a thread from its last checkpoint.'],
      c: ['warn', 'A new database connection per request exhausts Postgres under load. Share one pool.'],
      add: ['pg'], o: { note: { s: '', l: 'POOL', t: 'pool max 20 per replica\nPostgres max 100 conns' } }, f: [['api', 'g', 'good'], ['g', 'pg', 'good', 'checkpoints']], m: ['1', 'SSE', '+Postgres', '1 box'] },
    { tag: 'PROBLEM', n: 'Double send', h: 'Two runs on one thread corrupt it',
      p: ['A user presses Enter twice. Two requests run the same thread at the same time, both read checkpoint 7, both append messages and both write checkpoint 8. One run’s work silently disappears, or the conversation ends up with two interleaved half-answers.', 'This is the subtle problem a managed server solves with its multitask strategy.'],
      c: ['key', 'A thread is a single-writer resource. Two concurrent writers on one thread is a race condition.'],
      o: { note: { s: 'bad', l: 'RACE', t: 'run A reads ckpt 7\nrun B reads ckpt 7\nboth write ckpt 8 ✗' } }, f: [['ui', 'api', 'bad', 'sent twice'], ['api', 'g', 'bad', '2 runs, 1 thread'], ['g', 'pg', 'bad']], m: ['1', 'SSE', '!race', '1 box'] },
    { tag: 'SOLUTION', n: 'Thread lock', h: 'One run per thread at a time',
      p: ['Before running, take a lock keyed by thread ID: a Postgres advisory lock (`pg_try_advisory_lock(hashtext(thread_id))`) or a Redis lock with an expiry. If the lock is taken, either reject with HTTP 409 ("still answering") or enqueue the message for after the current run.', 'Always release the lock in a `finally` block, and give Redis locks a timeout so a crashed process cannot hold one forever.'],
      c: ['tip', 'Rejecting with a friendly message is simplest; queueing feels nicer but needs a worker.'],
      add: ['lock'], o: { note: { s: 'good', l: 'LOCK', t: 'run A holds lock t-81\nrun B → 409 "still answering"' } }, f: [['api', 'lock', 'acc2', 'try lock'], ['api', 'g', 'good', '1 run'], ['g', 'pg', 'good']], m: ['1', 'SSE', '+locked', '1 box'] },
    { tag: 'SOLUTION', n: 'Workers', h: 'Long runs belong on a worker queue',
      p: ['An agent run that takes 5 minutes should not live inside an HTTP request. The API puts a job on a queue (Celery, arq, a Postgres job table) and returns a run ID; workers execute the graph; the UI follows progress through a stream or polling.', 'If a worker crashes, another picks the job up and resumes the thread from its last checkpoint instead of starting over.'],
      c: ['key', 'Checkpoints turn a crash into a pause. That is the main reason to persist after every step.'],
      add: ['worker'], o: { note: { s: '', l: 'JOB', t: 'job j-44 queued\nworker-2 resumes from ckpt 5' } }, f: [['api', 'worker', 'acc2', 'enqueue'], ['worker', 'pg', 'good', 'resume']], m: ['2', 'SSE', 'locked', '1 box'] },
    { tag: 'SOLUTION', n: 'Scale', h: 'Stateless containers behind a load balancer',
      p: ['Package the app in a container, run 3 or more replicas behind a load balancer, and keep them stateless: no conversation data in process memory. Add a health check that also tests the database, and handle shutdown gracefully so running streams finish before the container stops.', 'Size the connection pools so replicas × pool size stays below the database’s connection limit.'],
      c: ['warn', '5 replicas × pool 20 = 100 connections. Many managed Postgres plans allow about that many in total.'],
      add: ['lb'], o: { note: { s: '', l: 'SIZING', t: '3 replicas × pool 20\n= 60 of 100 conns' } }, f: [['lb', 'api', 'good', 'route'], ['api', 'g', 'good'], ['g', 'pg', 'good']], d: ['+ 3 replicas'], m: ['2', 'SSE', 'locked', '+3 boxes'] },
    { tag: 'CASE', n: 'Measured', h: 'Case: a self-hosted support agent under load',
      p: ['A bank kept everything inside its network and served a support agent with FastAPI, a pooled Postgres checkpointer, advisory locks and 3 replicas. A load test ran **400 concurrent chats**.', 'Before the fixes, the first version opened a connection per request and had no thread lock; it failed at about 120 concurrent chats and lost messages on double sends.'],
      c: ['tip', 'Load-test with realistic double sends and slow tool calls, not just simple requests.'],
      table: [['Measure (load test)', 'First version', 'After fixes'], ['Concurrent chats before errors', '~120', '400+'], ['DB connections in use', 'up to 380 (limit hit)', '60 (pooled)'], ['Lost messages on double send', '~1 in 40', '0 (409 + retry in UI)'], ['p95 time to first token', '3.8 s', '1.6 s']],
      o: { note: { s: 'good', l: 'LOAD TEST', t: '400 chats · 0 lost\npool 60/100 conns' } }, f: [['lb', 'api', 'good'], ['api', 'lock', 'acc2'], ['g', 'pg', 'good'], ['api', 'worker', 'acc2']], m: ['2', 'SSE', 'locked', '+400 chats'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'What breaks in self-hosted agents',
      p: ['**Stuck locks**: a crash without `finally` or expiry leaves a thread locked forever. **Buffered streams**: a proxy holds tokens until the end. **Checkpoint bloat**: every step writes a checkpoint, and tables grow by gigabytes a month; prune old threads. **Schema upgrades**: a new library version can need checkpointer migrations; run `setup()` in a deploy step. **Resume surprises**: a resumed run repeats the node that was running when the worker died, so tools must be idempotent.', 'All of these are invisible in a demo and common in production.'],
      c: ['warn', 'Self-hosting gives full control and full responsibility. Write runbooks for stuck locks and pruning.'],
      o: { lock: { s: 'bad', sub: 'stuck: no expiry ✗' }, pg: { s: 'bad', sub: 'checkpoints 420 GB ✗' }, note: { s: 'bad', l: 'INCIDENT', t: 'thread t-81 locked 3 h\nproxy buffered tokens' } }, f: [['api', 'lock', 'bad', 'never released'], ['g', 'pg', 'bad', 'bloat']], m: ['2', '!buffered', '!bloat', '3 boxes'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to self-host',
      p: ['If you have no platform team, the managed server (or its hybrid mode) is usually cheaper than building locks, queues and resumption yourself. For a stateless one-shot chain, you need none of this: a plain endpoint or serverless function is enough.', 'Interview angle: "Compile once in lifespan; async everywhere; SSE with typed events and no proxy buffering; pooled AsyncPostgresSaver; per-thread lock with expiry; workers for long runs that resume from checkpoints; stateless replicas sized to the connection limit."'],
      c: ['tip', 'Self-host when data location or existing infrastructure demands it, not by default.'],
      hide: ['lock', 'worker', 'lb'], o: { lock: { s: '', sub: 'advisory lock' }, pg: { s: 'dim', sub: 'not needed (stateless)' }, note: { s: '', l: 'SIMPLER', t: 'stateless chain →\none serverless function' } }, f: [['ui', 'api', 'dim'], ['api', 'g', 'dim', 'one call']], m: ['1', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: self-hosting LangGraph',
      table: [['Concern', 'Solution'], ['API', 'FastAPI; compile once in lifespan'], ['Streaming', 'astream → typed SSE; no proxy buffering'], ['State', 'AsyncPostgresSaver + shared pool'], ['Concurrency', 'Per-thread lock with expiry; 409 or queue'], ['Long runs', 'Worker queue; resume from checkpoint'], ['Scale', 'Stateless replicas sized to DB limits']],
      c: ['key', 'Keep app servers stateless and threads single-writer; then scaling is just more replicas.'],
      add: ['lock', 'worker', 'lb'], o: { lock: { s: 'good', sub: 'advisory lock + expiry' }, pg: { s: 'good', sub: 'checkpoints + store' }, note: { s: 'good', l: 'EVENTS', t: 'event: token\nevent: done' } }, f: [['lb', 'api', 'good'], ['api', 'lock', 'acc2'], ['api', 'g', 'good'], ['g', 'pg', 'good'], ['api', 'ui', 'good', 'SSE']], m: ['+2', '+SSE', '+Postgres', '+3 boxes'] },
  ],
  code: { title: 'FASTAPI + LANGGRAPH', src: `import json
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from psycopg_pool import AsyncConnectionPool
from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver

@asynccontextmanager
async def lifespan(app):
    async with AsyncConnectionPool(DB_URL, max_size=20,
                                   kwargs={"autocommit": True, "prepare_threshold": 0}) as pool:
        saver = AsyncPostgresSaver(pool)
        await saver.setup()                          # better: run once in a deploy step
        app.state.pool = pool
        app.state.graph = builder.compile(checkpointer=saver)   # compile once
        yield

app = FastAPI(lifespan=lifespan)

@app.post("/chat/{thread_id}")
async def chat(thread_id: str, body: dict):
    conn = await app.state.pool.getconn()
    got = (await (await conn.execute("SELECT pg_try_advisory_lock(hashtext(%s))", (thread_id,))).fetchone())[0]
    if not got:
        await app.state.pool.putconn(conn)
        raise HTTPException(409, "Still answering your previous message")
    cfg = {"configurable": {"thread_id": thread_id}}

    async def events():
        try:
            async for token, meta in app.state.graph.astream(
                    {"messages": [("user", body["text"])]}, cfg, stream_mode="messages"):
                yield f"event: token\\ndata: {json.dumps({'t': token.content})}\\n\\n"
            yield "event: done\\ndata: {}\\n\\n"
        finally:
            await conn.execute("SELECT pg_advisory_unlock(hashtext(%s))", (thread_id,))
            await app.state.pool.putconn(conn)

    return StreamingResponse(events(), media_type="text/event-stream",
                             headers={"X-Accel-Buffering": "no"})` },
  quiz: [
    ['Why share one connection pool?', ['It makes the LLM faster', 'Per-request connections exhaust the database under load', 'FastAPI requires it'], 1, 'A pool caps and reuses connections.'],
    ['How do you scale self-hosted LangGraph horizontally?', ['Sticky sessions with state in memory', 'Stateless replicas with all state in Postgres', 'One very large server'], 1, 'Externalised state lets any replica serve any thread.'],
    ['A user double-sends. What prevents two runs corrupting one thread?', ['A bigger model', 'A per-thread lock (reject or queue the second run)', 'A longer timeout'], 1, 'A thread must have a single writer at a time.'],
  ],
},

'lg-production': {
  min: 12,
  learn: ['Bound agents with recursion limits, timeouts and budgets', 'Make write tools idempotent and permission-checked in code', 'Protect secrets and personal data', 'Trace, alert and evaluate before and after launch', 'Roll out gradually with a practised rollback'],
  met: ['Checklist', 'Risks covered', 'Observability', 'Ready'],
  nodes: {
    list: { k: 'chips', x: 500, y: 100, w: 900, l: 'LAUNCH CHECKLIST', c: ['recursion_limit', 'timeouts', 'retries + fallbacks', 'idempotent tools', 'approval gates', 'secrets in vault', 'PII redaction', 'LangSmith tracing', 'eval suite in CI', 'alerts', 'cost budget', 'rollback plan'] },
    user: { k: 'user', x: 100, y: 300, l: 'Users', sub: 'real traffic' },
    agent: { x: 300, y: 300, l: 'Agent', i: 'brain', sub: 'LangGraph', w: 160 },
    tools: { x: 540, y: 300, l: 'Tools', i: 'tool', sub: 'refund · email · search', w: 190 },
    ls: { x: 800, y: 300, l: 'LangSmith', i: 'chart', sub: 'traces · alerts', w: 190 },
    note: { k: 'text', x: 500, y: 450, w: 700, l: 'STATUS', t: '0 of 12 done' },
  },
  steps: [
    { tag: 'SETUP', n: 'Demo ≠ prod', h: 'The demo worked. Production is different.',
      p: ['In the demo, five friendly questions all worked. Real traffic brings malicious inputs, provider outages, runaway loops, retried tool calls, users who paste customer data, and cost spikes at 3 a.m.', 'This lesson walks through a launch checklist, one area at a time.'],
      c: ['key', 'Most agent incidents come from missing limits, unsafe tools or no visibility, not from a weak model.'],
      show: ['list', 'note', 'user', 'agent'], o: { list: { mono: true } }, f: [['user', 'agent', 'acc2', 'real traffic']], m: ['0 / 12', 'few', 'none', '!no'] },
    { tag: 'PROBLEM', n: 'Incident', h: 'An agent with no limits',
      p: ['A research agent hit a search tool that returned an error page. The model kept retrying with slightly different queries: **300 tool calls** and about **$140** in one conversation before someone noticed the next morning. Nothing stopped it, because nothing was told to.', 'Other incidents like this one: a refund tool retried after a timeout refunded twice; a support agent emailed a customer another customer’s order details.'],
      c: ['warn', 'An unbounded loop with a large model can burn real money in minutes.'],
      add: ['tools'], o: { list: { mono: true }, note: { s: 'bad', t: 'one conversation: 300 tool calls · $140 · noticed 9 hours later' } }, f: [['user', 'agent', 'acc2'], ['agent', 'tools', 'bad', 'loop ×300']], m: ['0 / 12', '!none', 'none', 'no'] },
    { tag: 'SOLUTION', n: 'Limits', h: 'Bound everything: steps, time, money',
      p: ['Pass `recursion_limit` on every invoke (for example 25 steps). Put timeouts on model and tool calls. Retry only transient errors (429, 503) with backoff, and fall back to a second model or provider with `with_fallbacks`. Enforce a cost budget per conversation and per user per day.', 'When a limit is hit, stop and tell the user clearly, instead of spinning.'],
      c: ['tip', 'Log which limit fired. A spike in "recursion limit reached" is an early warning of a broken tool.'],
      o: { list: { mono: true, hl: [0, 1, 2, 10] }, note: { s: '', t: '4 of 12: recursion_limit 25 · timeouts 30 s · retries + fallback · $2 per chat budget' } }, f: [['user', 'agent', 'acc2'], ['agent', 'tools', 'good', '≤ 25 steps']], m: ['4 / 12', 'some', 'none', 'no'] },
    { tag: 'SOLUTION', n: 'Idempotent', h: 'Tools that are safe to retry',
      p: ['Retries, resumes after a crash and double-texting all mean a tool can be called twice with the same intent. Make write tools **idempotent**: derive an idempotency key from the thread and step, and have the tool (or the payment API) ignore a repeat with the same key.', 'Validate every argument in code: amounts within limits, IDs that exist, formats that parse.'],
      c: ['key', 'Assume the model will eventually call any tool with any arguments, more than once. Make that safe.'],
      o: { list: { mono: true, hl: [0, 1, 2, 3, 10] }, tools: { sub: 'idempotency key t-81:s4' }, note: { s: '', t: '5 of 12: refund retried → same key → second call ignored' } }, f: [['agent', 'tools', 'good', 'refund ×2 → 1']], m: ['5 / 12', 'some', 'none', 'no'] },
    { tag: 'SOLUTION', n: 'Permissions', h: 'Permissions in code, approvals for risky actions',
      p: ['Check permissions inside the tool using the authenticated user from the run config, never from what the model says: "can this user see order 4411?". A prompt instruction like "only show the user their own orders" can be talked around; a check in code cannot.', 'Put risky actions (refunds over $200, emails to many recipients, deletes) behind a human approval step with `interrupt`.'],
      c: ['warn', 'The prompt is a suggestion to the model. The tool code is the security boundary.'],
      o: { list: { mono: true, hl: [0, 1, 2, 3, 4, 10] }, tools: { sub: 'checks user_id in code' }, note: { s: '', t: '6 of 12: order lookup checks owner · refunds > $200 wait for approval' } }, f: [['user', 'agent', 'acc2', 'user_id in config'], ['agent', 'tools', 'acc2', 'permission check']], m: ['6 / 12', 'most', 'none', 'no'] },
    { tag: 'SOLUTION', n: 'Secrets & PII', h: 'Keep secrets and personal data contained',
      p: ['API keys and database passwords live in a secrets manager and reach tools through environment or config, never through the prompt, where the model could repeat them. Redact or mask personal data before it is written to logs and traces.', 'Decide how long conversations and checkpoints are retained, and delete threads when users ask.'],
      c: ['tip', 'Search your traces for a test email address after launch. If you find it unmasked, your redaction has a gap.'],
      o: { list: { mono: true, hl: [0, 1, 2, 3, 4, 5, 6, 10] }, tools: { sub: 'refund · email · search' }, note: { s: '', t: '8 of 12: keys in vault · emails and card numbers masked in traces · 90-day retention' } }, f: [['agent', 'tools', 'good'], ['user', 'agent', 'acc2', 'masked']], m: ['8 / 12', 'most', 'none', 'no'] },
    { tag: 'SOLUTION', n: 'Observe', h: 'Tracing, dashboards and alerts',
      p: ['Turn on LangSmith tracing with metadata (user, version, assistant). Build dashboards for latency, cost, errors, tool-call counts and feedback, and alert on a few thresholds: cost per hour, error rate, and "recursion limit reached" counts.', 'The 300-call loop would have triggered a tool-calls-per-conversation alert within minutes.'],
      c: ['key', 'If you cannot see it, you cannot fix it. Visibility is not optional for agents.'],
      add: ['ls'], o: { list: { mono: true, hl: [0, 1, 2, 3, 4, 5, 6, 7, 9, 10] }, note: { s: '', t: '10 of 12: tracing on · alerts: cost/hour > $25, tool calls/chat > 40, errors > 2%' } }, f: [['agent', 'ls', 'acc2', 'traces'], ['tools', 'ls', 'acc2']], m: ['10 / 12', 'most', '+full', 'no'] },
    { tag: 'SOLUTION', n: 'Release', h: 'Evals in CI, gradual rollout, practised rollback',
      p: ['Run the evaluation suite in CI on every prompt, model or graph change. Roll out new versions gradually: 5% of traffic behind a feature flag, watch the dashboards for a day, then 50%, then 100%.', 'Write the rollback plan (previous image, previous prompt tag, flag off) and practise it once before launch. Run a load test and a red-team session too.'],
      c: ['tip', 'A rollback you have never practised is a hope, not a plan.'],
      o: { list: { mono: true, hl: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }, note: { s: 'good', t: '12 of 12: evals in CI · 5% → 50% → 100% rollout · rollback drilled in 4 min' } }, f: [['user', 'agent', 'good', '5% canary'], ['agent', 'ls', 'good', 'watch']], m: ['+12 / 12', '+all', 'full', '+yes'] },
    { tag: 'CASE', n: 'Measured', h: 'Case: the same agent, before and after the checklist',
      p: ['The team behind the 300-call incident applied the checklist over three weeks, then compared the month before with the month after, at about **30,000 conversations a month**.', 'The model did not change. The limits, tool fixes and alerts did all of the work.'],
      c: ['key', 'Most production reliability comes from engineering around the model, not from the model.'],
      table: [['Measure (per month)', 'Before checklist', 'After checklist'], ['Runaway conversations (> 40 tool calls)', '17', '0 (limit at 25)'], ['Duplicate refunds', '6', '0 (idempotency keys)'], ['Worst single-conversation cost', '$140', '$2 (budget)'], ['Time to detect incidents', '~9 hours', '~6 minutes (alerts)'], ['Rollback time', 'unknown (never tried)', '4 minutes']],
      o: { list: { mono: true, hl: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }, note: { s: 'good', t: 'after: 0 runaways · 0 duplicate refunds · max $2 per chat · alerts in ~6 min' } }, f: [['user', 'agent', 'good'], ['agent', 'tools', 'good'], ['tools', 'ls', 'good'], ['agent', 'ls', 'good']], m: ['12 / 12', 'all', 'full', 'yes'] },
    { tag: 'TRADE-OFF', n: 'Failure modes', h: 'How checklists fail',
      p: ['**Checklist rot**: it was ticked at launch, then a new tool was added without an idempotency key. **Limits set too tight**: a recursion limit of 5 stops legitimate multi-step tasks, and users give up. **Alert fatigue**: 30 alerts a day and the real one is ignored. **False confidence**: every box is ticked, but nobody owns the on-call rotation.', 'Re-run the checklist on every new tool and every major change, and review limits against real traces.'],
      c: ['warn', 'A checklist is a habit, not a one-time ceremony.'],
      o: { list: { mono: true, hl: [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], bad: [3] }, tools: { s: 'bad', sub: 'new tool: no idempotency ✗' }, note: { s: 'bad', t: 'month 4: new "resend invoice" tool skipped the checklist → 212 duplicate emails' } }, f: [['agent', 'tools', 'bad', 'retry → duplicate']], m: ['!11 / 12', 'most', 'full', '!no'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When the full checklist is too much',
      p: ['An internal prototype used by 5 colleagues with read-only tools does not need canary rollouts and a red team; limits, tracing and a cost cap are enough. A batch job with no tools needs budgets and output validation, not approval gates. Scale the checklist to the blast radius: what is the worst thing this agent can do, and to whom?', 'Interview angle: "Limits on steps, time and money; retries plus fallbacks; idempotent, validated, permission-checked tools; approvals for risky actions; secrets out of prompts; PII masked; tracing and a few owned alerts; evals in CI; gradual rollout and a drilled rollback."'],
      c: ['tip', 'Read-only and internal: lighter checklist. Writes money or data, or faces customers: the full list.'],
      hide: ['ls'], o: { list: { mono: true, hl: [0, 1, 7, 10], bad: [] }, tools: { s: '', sub: 'read-only search' }, note: { s: '', t: 'internal prototype, read-only tools: limits + tracing + cost cap is enough' } }, f: [['user', 'agent', 'dim', '5 colleagues'], ['agent', 'tools', 'dim', 'read-only']], m: ['4 / 12', 'enough', 'some', 'yes'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: production checklist',
      table: [['Area', 'Must have'], ['Limits', 'recursion_limit, timeouts, cost budgets'], ['Resilience', 'Retry transient errors, model fallbacks'], ['Tools', 'Idempotent, validated, permission-checked'], ['Risky actions', 'Human approval via interrupt'], ['Data', 'Secrets vault, PII masking, retention'], ['Visibility', 'Tracing, dashboards, few owned alerts'], ['Change', 'Evals in CI, gradual rollout, drilled rollback']],
      c: ['key', 'Tick every line before launch, and again for every new tool and every major change.'],
      add: ['ls'], o: { list: { mono: true, hl: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], bad: [] }, tools: { s: 'good', sub: 'idempotent · checked' }, note: { s: 'good', t: '12 of 12: ready to launch' } }, f: [['user', 'agent', 'good'], ['agent', 'tools', 'good'], ['agent', 'ls', 'acc2'], ['tools', 'ls', 'acc2']], m: ['+12 / 12', '+all', '+full', '+yes'] },
  ],
  code: { title: 'PRODUCTION GUARDS', src: `import hashlib
from langchain.chat_models import init_chat_model
from langchain_core.tools import tool
from langchain_core.runnables import RunnableConfig
from langgraph.types import interrupt

primary = init_chat_model("anthropic:claude-sonnet-5-5", timeout=30, max_retries=2)
backup = init_chat_model("openai:gpt-5-mini", timeout=30)
llm = primary.with_fallbacks([backup])               # provider outage → backup model

@tool
def refund(order_id: str, amount: float, config: RunnableConfig) -> str:
    """Refund an order."""
    user = config["configurable"]["user_id"]          # from auth, not from the model
    order = orders.get(order_id)
    if order is None or order.owner != user:
        return "Order not found."                     # permission check in code
    if not 0 < amount <= order.total:
        return "Invalid amount."
    if amount > 200 and not interrupt({"approve_refund": order_id, "amount": amount}):
        return "Refund not approved."
    key = hashlib.sha256(f"{config['configurable']['thread_id']}:{order_id}:{amount}".encode()).hexdigest()
    payments.refund(order_id, amount, idempotency_key=key)   # repeat calls are ignored
    return "Refund issued."

result = graph.invoke(inputs, {"configurable": {"thread_id": tid, "user_id": uid},
                               "recursion_limit": 25})` },
  quiz: [
    ['Why make write tools idempotent?', ['It makes them faster', 'Retries and resumes will not repeat side effects', 'It improves prompts'], 1, 'Retried calls must not refund or send twice.'],
    ['Where should permissions be enforced?', ['In the system prompt', 'In tool code, using the authenticated user', 'In the UI only'], 1, 'Prompts can be talked around; code checks cannot.'],
    ['An agent made 300 tool calls in one conversation. Which guard stops this first?', ['A bigger model', 'recursion_limit plus a per-conversation budget', 'A longer timeout'], 1, 'Step and cost limits bound runaway loops.'],
  ],
},
};
