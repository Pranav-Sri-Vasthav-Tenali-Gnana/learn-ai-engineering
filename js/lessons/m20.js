// Module 20 (Lang 8) · Deploying LangGraph
export default {
'lg-platform': {
  min: 8,
  learn: ['Describe what LangGraph Platform provides', 'Configure langgraph.json', 'Use assistants, threads and runs', 'Debug visually in LangGraph Studio', 'Call deployments with the SDK'],
  met: ['Infra you write', 'Persistence', 'Background runs', 'Debugging'],
  nodes: {
    code: { k: 'text', x: 190, y: 120, w: 300, l: 'langgraph.json', t: '{"graphs": {"support": "./agent.py:graph"},\n "dependencies": ["."], "env": ".env"}' },
    srv: { x: 520, y: 120, l: 'LangGraph Server', i: 'server', sub: 'API + queue + Postgres', w: 220 },
    studio: { x: 520, y: 330, l: 'LangGraph Studio', i: 'eye', sub: 'visual debugger', w: 220 },
    sdk: { x: 840, y: 120, l: 'Client SDK', i: 'code', sub: 'threads · runs · stream', w: 210 },
    api: { k: 'chips', x: 840, y: 330, w: 280, l: 'API RESOURCES', c: ['assistants', 'threads', 'runs', 'crons', 'store'] },
  },
  steps: [
    { tag: 'SETUP', n: 'Beyond a script', h: 'Production agents need infrastructure',
      p: ['Long-running agents need persistence, background execution, task queues, streaming endpoints, retries, cron jobs and concurrency control (what if the user sends two messages at once?).', 'LangGraph Platform packages that around your graph.'],
      c: ['key', 'You write the graph; the server provides the agent-serving infrastructure.'],
      show: ['code'], m: ['!lots', '?', '?', '?'] },
    { tag: 'SOLUTION', n: 'Server', h: 'langgraph.json → LangGraph Server',
      p: ['Point `langgraph.json` at your compiled graph. `langgraph dev` runs it locally; `langgraph build` makes a Docker image; deploy to the cloud service or self-host.', 'Postgres-backed persistence and a task queue come built in.'],
      c: ['tip', 'Don’t pass your own checkpointer when deploying; the server injects one.'],
      add: ['srv'], f: [['code', 'srv', 'good', 'build']], m: ['+config only', '+built-in', '+yes', '?'] },
    { tag: 'SOLUTION', n: 'Resources', h: 'Assistants, threads, runs',
      p: ['An **assistant** is a graph + configuration (model, prompt). A **thread** holds conversation state. A **run** executes an assistant on a thread: streaming, background, or scheduled via **crons**.', 'Double-texting strategies (reject, enqueue, interrupt, rollback) handle concurrent messages.'],
      c: ['key', 'One graph can back many assistants with different configs (e.g. per customer).'],
      add: ['sdk', 'api'], f: [['code', 'srv', 'good'], ['sdk', 'srv', 'acc2', 'runs.stream()']] },
    { tag: 'SOLUTION', n: 'Studio', h: 'Debug in LangGraph Studio',
      p: ['Studio draws your graph, lets you run it, watch state change node by node, pause at interrupts, edit state and re-run from any checkpoint.', 'It connects to `langgraph dev` locally or to a deployment.'],
      c: ['tip', 'Use Studio’s fork-from-checkpoint to reproduce and fix bad runs quickly.'],
      add: ['studio'], f: [['code', 'srv', 'good'], ['sdk', 'srv', 'acc2'], ['studio', 'srv', 'acc2', 'inspect']], m: ['config only', 'built-in', 'yes', '+visual'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LangGraph Platform',
      table: [['Piece', 'Role'], ['langgraph.json', 'Points to your graphs'], ['Server', 'API, queue, persistence'], ['Assistant', 'Graph + config'], ['Thread / Run', 'State / execution'], ['Studio', 'Visual debugging'], ['SDK', 'Python / JS client']],
      c: ['tip', 'Even if you self-host, `langgraph dev` + Studio is the fastest local debugging loop.'] },
  ],
  code: { title: 'LANGGRAPH SDK', src: `# langgraph dev   (local server + Studio)
from langgraph_sdk import get_client

client = get_client(url="http://localhost:2024")
thread = await client.threads.create()
async for chunk in client.runs.stream(thread["thread_id"], "support",
        input={"messages": [{"role": "user", "content": "Where is order 4411?"}]},
        stream_mode="messages-tuple", multitask_strategy="enqueue"):
    print(chunk.event, chunk.data)` },
  quiz: [
    ['What is an "assistant" in LangGraph Platform?', ['A user', 'A graph plus configuration', 'A thread'], 1, 'Assistants pair a graph with config.'],
    ['Handles two messages sent at once?', ['Checkpointer', 'Double-texting / multitask strategy', 'Studio'], 1, 'Strategies define concurrent-run behaviour.'],
  ],
},

'lg-self-host': {
  min: 8,
  learn: ['Serve a graph with FastAPI', 'Stream over Server-Sent Events', 'Use a Postgres checkpointer with a connection pool', 'Handle concurrency per thread', 'Containerise and scale'],
  met: ['Endpoints', 'Streaming', 'Persistence', 'Scale'],
  nodes: {
    ui: { x: 130, y: 200, l: 'Web UI', i: 'chat', w: 140 },
    api: { x: 420, y: 200, l: 'FastAPI', i: 'server', sub: 'POST /chat (SSE)', w: 200 },
    g: { x: 720, y: 110, l: 'Compiled graph', i: 'route', w: 190 },
    pg: { k: 'db', x: 720, y: 330, l: 'Postgres', i: 'db', sub: 'checkpoints + store', w: 190, h: 76 },
  },
  steps: [
    { tag: 'SETUP', n: 'DIY', h: 'Self-hosting: you own the server',
      p: ['Prefer your own stack, or need it fully inside your network? A LangGraph graph is a Python object: wrap it in any web framework.', 'You take on persistence, streaming, concurrency and scaling yourself.'],
      c: ['key', 'Minimum production setup: web API + durable checkpointer + streaming + tracing.'],
      show: ['ui', 'api', 'g'], f: [['ui', 'api', 'good'], ['api', 'g', 'good']], m: ['1', '?', '?', '1 box'] },
    { tag: 'SOLUTION', n: 'SSE', h: 'Stream with Server-Sent Events',
      p: ['A `POST /chat` endpoint runs `graph.astream(...)` and yields events as SSE via `StreamingResponse`. The browser’s EventSource (or fetch streaming) renders tokens and status.', 'Include the thread ID in the request.'],
      c: ['tip', 'Send typed events (status, token, done, error) so the UI can react properly.'],
      m: ['1', '+SSE', '?', '1 box'] },
    { tag: 'SOLUTION', n: 'Postgres', h: 'Durable persistence with a pool',
      p: ['Use `AsyncPostgresSaver` with a connection pool created at app start-up, shared by all requests. Do the same for the store.', 'Now any instance can serve any thread.'],
      c: ['warn', 'Creating a DB connection per request will exhaust Postgres under load. Use a pool.'],
      add: ['pg'], f: [['ui', 'api', 'good'], ['api', 'g', 'good'], ['g', 'pg', 'good', 'checkpoints']], m: ['1', 'SSE', '+Postgres', '+N boxes'] },
    { tag: 'SOLUTION', n: 'Concurrency', h: 'One run per thread at a time',
      p: ['If a user double-sends, two runs on the same thread can corrupt the conversation. Use a per-thread lock (e.g. Postgres advisory lock or Redis) or reject/queue the second request.', 'Put long tasks on a worker queue.'],
      c: ['key', 'Concurrency control per thread is the subtle part platforms handle for you.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: self-hosting',
      table: [['Concern', 'Solution'], ['API', 'FastAPI endpoint'], ['Streaming', 'astream → SSE'], ['State', 'AsyncPostgresSaver + pool'], ['Concurrency', 'Per-thread lock / queue'], ['Scale', 'Stateless containers behind LB'], ['Visibility', 'LangSmith tracing']],
      c: ['tip', 'Keep app servers stateless: all state in Postgres, so you can scale horizontally.'] },
  ],
  code: { title: 'FASTAPI', src: `from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver
import json

@asynccontextmanager
async def lifespan(app):
    async with AsyncPostgresSaver.from_conn_string(DB_URL) as saver:
        await saver.setup()
        app.state.graph = builder.compile(checkpointer=saver)
        yield
app = FastAPI(lifespan=lifespan)

@app.post("/chat/{thread_id}")
async def chat(thread_id: str, body: dict):
    cfg = {"configurable": {"thread_id": thread_id}}
    async def events():
        async for token, meta in app.state.graph.astream({"messages": [("user", body["text"])]},
                                                         cfg, stream_mode="messages"):
            yield f"data: {json.dumps({'t': token.content})}\\n\\n"
    return StreamingResponse(events(), media_type="text/event-stream")` },
  quiz: [
    ['Why a shared connection pool?', ['Faster LLM', 'Avoid exhausting DB connections under load', 'Required by FastAPI'], 1, 'Per-request connections don’t scale.'],
    ['How to scale self-hosted LangGraph horizontally?', ['Sticky sessions only', 'Stateless app servers + Postgres state', 'One big server'], 1, 'Externalised state lets any instance serve any thread.'],
  ],
},

'lg-production': {
  min: 7,
  learn: ['Bound agents with limits and timeouts', 'Make tools idempotent and safe', 'Protect secrets and data', 'Trace and evaluate before and after launch', 'Plan fallbacks and incident response'],
  met: ['Checklist', 'Risks covered', 'Observability', 'Ready'],
  nodes: {
    list: { k: 'chips', x: 500, y: 120, w: 820, l: 'LAUNCH CHECKLIST', c: ['recursion_limit', 'timeouts', 'retries + fallbacks', 'idempotent tools', 'approval gates', 'secrets in vault', 'PII redaction', 'LangSmith tracing', 'eval suite in CI', 'alerts', 'cost budget', 'rollback plan'] },
    note: { k: 'text', x: 500, y: 360, w: 700, l: 'STATUS', t: '0 of 12 done' },
  },
  steps: [
    { tag: 'SETUP', n: 'Demo ≠ prod', h: 'The demo worked. Production is different.',
      p: ['Real traffic brings malicious inputs, provider outages, runaway loops, duplicate tool calls and cost spikes.', 'Use this checklist before you launch.'],
      c: ['key', 'Most agent incidents come from missing limits, unsafe tools or zero visibility.'],
      show: ['list', 'note'], o: { list: { mono: true } }, m: ['0 / 12', 'few', 'none', '!no'] },
    { tag: 'SOLUTION', n: 'Limits', h: 'Bound everything',
      p: ['`recursion_limit` on every invoke, timeouts on model and tool calls, `with_retry` for transient errors, fallbacks to a second model, and a per-user / per-day cost budget.', 'An agent should fail fast and clearly, never spin forever.'],
      c: ['warn', 'An unbounded loop with a large model can burn real money in minutes.'],
      o: { list: { hl: [0, 1, 2, 10] }, note: { t: '4 of 12: limits, timeouts, retries, budget' } }, m: ['4 / 12', 'some', 'none', 'no'] },
    { tag: 'SOLUTION', n: 'Safe tools', h: 'Safe tools and data',
      p: ['Make write tools **idempotent** (idempotency keys) so retries don’t refund twice. Gate risky tools behind approval. Keep secrets in a vault, never in prompts. Redact PII in logs and traces.', 'Enforce permissions in tool code, not in the prompt.'],
      c: ['key', 'Assume the model will eventually call any tool with any arguments; make that safe.'],
      o: { list: { hl: [0, 1, 2, 3, 4, 5, 6, 10] }, note: { t: '8 of 12: + idempotency, approvals, secrets, PII' } }, m: ['8 / 12', 'most', 'none', 'no'] },
    { tag: 'SOLUTION', n: 'Observe & evaluate', h: 'See it, test it, recover from it',
      p: ['Tracing on (LangSmith), eval suite in CI, dashboards and alerts on latency/cost/errors/feedback, and a written rollback plan (previous prompt tag, previous image, feature flag off).', 'Run a load test and a red-team session before launch.'],
      c: ['tip', 'Practise the rollback once before you need it.'],
      o: { list: { hl: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] }, note: { s: 'good', t: '12 of 12: ready to launch' } }, m: ['+12 / 12', '+all', '+full', '+yes'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: production checklist',
      table: [['Area', 'Must have'], ['Limits', 'recursion_limit, timeouts, budgets'], ['Resilience', 'Retries, fallbacks'], ['Tools', 'Idempotent, validated, gated'], ['Data', 'Secrets vault, PII redaction'], ['Visibility', 'Tracing, dashboards, alerts'], ['Change', 'Evals in CI, rollback plan']],
      c: ['tip', 'Print this checklist. Tick every line before launch, and again after every major change.'] },
  ],
  quiz: [
    ['Why make write tools idempotent?', ['Speed', 'Retries won’t repeat side effects', 'Better prompts'], 1, 'Retried calls must not double-charge or double-send.'],
    ['Where should permissions be enforced?', ['In the system prompt', 'In tool code', 'In the UI only'], 1, 'Prompts can be bypassed; code can’t.'],
  ],
},
};
