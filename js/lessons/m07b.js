// Module 07 (Lang 1) · extra lessons
export default {
'lc-runnables': {
  min: 9,
  learn: ['Run branches side by side with RunnableParallel', 'Pass inputs through with RunnablePassthrough and assign', 'Wrap functions with RunnableLambda', 'Add fallbacks and retries', 'Pass config: tags, metadata, callbacks'],
  met: ['Steps', 'Parallel', 'Resilience', 'Latency'],
  nodes: {
    inp: { k: 'text', x: 130, y: 240, w: 200, l: 'INPUT', t: '{"question": "refund window?"}' },
    par: { x: 380, y: 240, l: 'RunnableParallel', i: 'layers', w: 200 },
    ret: { x: 640, y: 110, l: 'retriever', i: 'search', w: 160 },
    pass: { x: 640, y: 240, l: 'passthrough', i: 'route', sub: 'question as-is', w: 170 },
    fn: { x: 640, y: 370, l: 'RunnableLambda', i: 'code', sub: 'detect_language()', w: 190 },
    out: { k: 'text', x: 890, y: 240, w: 200, l: 'OUTPUT DICT', t: '{context, question, lang}' },
  },
  steps: [
    { tag: 'SETUP', n: 'Beyond pipes', h: 'Real chains aren’t a straight line',
      p: ['A RAG chain needs the retrieved context **and** the original question at the same time, maybe also the user’s language. A plain `a | b | c` only passes one value along.', 'Runnables have helpers for exactly these shapes.'],
      c: ['key', 'Every helper is itself a Runnable, so they nest and pipe like anything else.'],
      show: ['inp', 'par'], f: [['inp', 'par', 'good']], m: ['1', 'no', 'none', '—'] },
    { tag: 'SOLUTION', n: 'Parallel', h: 'RunnableParallel: fan out, collect a dict',
      p: ['`RunnableParallel(context=retriever, question=RunnablePassthrough())` sends the input to each branch **concurrently** and returns `{"context": …, "question": …}`.', 'In LCEL a plain dict literal is shorthand for RunnableParallel.'],
      c: ['tip', 'Branches run concurrently, so total latency ≈ the slowest branch, not the sum.'],
      add: ['ret', 'pass', 'out'], f: [['inp', 'par', 'good'], ['par', 'ret', 'acc2'], ['par', 'pass', 'acc2'], ['ret', 'out', 'good'], ['pass', 'out', 'good']], d: ['+ 2 branches in parallel'], m: ['3', '+yes', 'none', '0.3 s'] },
    { tag: 'SOLUTION', n: 'Lambda & assign', h: 'RunnableLambda and .assign()',
      p: ['Wrap any function: `RunnableLambda(detect_language)`. Use `RunnablePassthrough.assign(lang=detect)` to **add** a key to the incoming dict without losing the others.', 'Plain functions in a chain are auto-wrapped as lambdas.'],
      c: ['tip', '`.assign()` is the cleanest way to enrich state step by step in LCEL.'],
      add: ['fn'], f: [['par', 'ret', 'acc2'], ['par', 'pass', 'acc2'], ['par', 'fn', 'acc2'], ['ret', 'out', 'good'], ['pass', 'out', 'good'], ['fn', 'out', 'good']], m: ['4', 'yes', 'none', '0.3 s'] },
    { tag: 'PROBLEM', n: 'Provider down', h: 'The model provider has an outage',
      p: ['Your primary model returns 529 "overloaded" errors for ten minutes. Every user request fails.', 'Transient errors and rate limits are normal at scale.'],
      c: ['warn', 'Plan for provider errors: they will happen during your busiest hour.'],
      o: { ret: { s: 'bad', badge: '529' } }, m: ['4', 'yes', '!none', '!errors'] },
    { tag: 'SOLUTION', n: 'Fallbacks & retry', h: 'with_retry() and with_fallbacks()',
      p: ['`model.with_retry(stop_after_attempt=3)` retries transient failures with backoff. `primary.with_fallbacks([backup_model])` switches to another model or provider when the primary fails.', 'Both work on any Runnable, including whole chains.'],
      c: ['tip', 'Fallback prompts may need tweaks per model. Test the fallback path, not just the happy path.'],
      o: { ret: { s: 'good', badge: null } }, d: ['+ 3 retries with backoff', '+ Fallback to a second provider'], m: ['4', 'yes', '+retry + fallback', '0.3 s'] },
    { tag: 'SOLUTION', n: 'Config', h: 'Config: tags, metadata, callbacks',
      p: ['Pass `config={"tags": ["prod"], "metadata": {"user_id": 7}, "max_concurrency": 5}` to invoke/batch. Tags and metadata flow into LangSmith traces.', '`configurable_fields` lets you switch the model or temperature per call.'],
      c: ['tip', 'Tag every production call with user, feature and prompt version for filtering traces.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Runnables toolbox',
      table: [['Helper', 'Does'], ['RunnableParallel / dict', 'Run branches, return dict'], ['RunnablePassthrough', 'Forward input unchanged'], ['.assign(k=fn)', 'Add a key'], ['RunnableLambda', 'Wrap a function'], ['.with_retry()', 'Retry transient errors'], ['.with_fallbacks()', 'Switch on failure']],
      c: ['tip', 'Compose small Runnables; resilience and tracing come along for free.'] },
  ],
  code: { title: 'LCEL', src: `from langchain_core.runnables import RunnablePassthrough, RunnableLambda

chain = (
    RunnablePassthrough.assign(context=lambda x: fmt(retriever.invoke(x["question"])),
                               lang=RunnableLambda(lambda x: detect_language(x["question"])))
    | prompt
    | primary_model.with_retry(stop_after_attempt=3).with_fallbacks([backup_model])
    | StrOutputParser()
)
chain.invoke({"question": "refund window?"}, config={"tags": ["prod"], "metadata": {"user_id": 7}})` },
  quiz: [
    ['Total latency of RunnableParallel with branches of 0.2 s and 0.5 s?', ['0.7 s', '~0.5 s', '0.2 s'], 1, 'Branches run concurrently.'],
    ['Add a key to the input dict without losing others?', ['RunnableLambda', 'RunnablePassthrough.assign', 'with_fallbacks'], 1, '.assign merges a new key.'],
  ],
},

'lc-tools-structured': {
  min: 9,
  learn: ['Create tools with @tool and type hints', 'Bind tools to a chat model', 'Execute tool calls and return ToolMessages', 'Get typed objects with with_structured_output', 'Choose between tools and structured output'],
  met: ['Tools', 'Typed output', 'Validation', 'Calls'],
  nodes: {
    fn: { k: 'text', x: 200, y: 110, w: 340, l: 'PYTHON', t: '@tool\ndef get_order(order_id: str) -> dict:\n    """Look up an order by ID."""' },
    model: { x: 560, y: 110, l: 'Chat model', i: 'llm', sub: '.bind_tools([...])', w: 200 },
    msg: { k: 'text', x: 860, y: 110, w: 250, l: 'AIMessage', t: 'tool_calls: [{name: get_order, args: {order_id: "4411"}}]' },
    tm: { k: 'text', x: 560, y: 330, w: 320, l: 'ToolMessage', t: '{"status": "delivered", "date": "2026-11-15"}' },
    so: { k: 'text', x: 200, y: 360, w: 300, l: 'STRUCTURED', t: 'Ticket(category="refund", urgency="high")' },
  },
  steps: [
    { tag: 'SETUP', n: '@tool', h: 'Turn a function into a tool',
      p: ['Decorate a typed Python function with `@tool`. LangChain builds the JSON schema from the type hints and uses the docstring as the description.', 'Use Pydantic `args_schema` for richer validation and field descriptions.'],
      c: ['key', 'The docstring is what the model reads to decide when to call the tool. Write it carefully.'],
      show: ['fn'], m: ['1', '—', 'types', '0'] },
    { tag: 'SOLUTION', n: 'bind_tools', h: 'Bind tools to the model',
      p: ['`llm_with_tools = llm.bind_tools([get_order, search_policy])`. The returned AIMessage may contain `tool_calls`: a list of `{name, args, id}`.', 'Use `tool_choice` to force a specific tool or any tool.'],
      c: ['tip', 'Same code works across providers. LangChain normalises each provider’s tool-call format.'],
      add: ['model', 'msg'], f: [['fn', 'model', 'acc2', 'schema'], ['model', 'msg', 'good']], m: ['2', '—', 'types', '1'] },
    { tag: 'SOLUTION', n: 'ToolMessage', h: 'Execute and reply with ToolMessage',
      p: ['Invoking a tool with the tool call (`get_order.invoke(call)`) returns a `ToolMessage` linked by `tool_call_id`. Append it to the messages and call the model again.', 'LangGraph’s `ToolNode` automates this loop.'],
      c: ['warn', 'Validate arguments and permissions inside the tool. The model can be wrong or manipulated.'],
      add: ['tm'], f: [['fn', 'model', 'acc2'], ['model', 'msg', 'good'], ['msg', 'tm', 'good', 'execute'], ['tm', 'model', 'good', 'append']], m: ['2', '—', 'types + checks', '2'] },
    { tag: 'SOLUTION', n: 'Structured output', h: 'with_structured_output for typed results',
      p: ['When you want **data**, not actions: `llm.with_structured_output(Ticket)` returns a Pydantic `Ticket` object, using native structured output or a forced tool call under the hood.', 'Pass `include_raw=True` to also get the raw message and parsing errors.'],
      c: ['key', 'Tools = the model asks you to *do* something. Structured output = the model *returns* data in a schema.'],
      add: ['so'], f: [['model', 'so', 'good', 'Ticket object']], d: ['+ Typed Pydantic result'], m: ['2', '+Pydantic', 'schema', '1'] },
    { tag: 'CASE', n: 'Routing', h: 'Case: structured output as a router',
      p: ['Classify each message into `Literal["billing", "tech", "sales"]` with structured output, then route to a different chain or agent.', 'Cheap, fast and fully typed. A common LangGraph pattern for conditional edges.'],
      c: ['tip', 'Use a small, fast model for classification-style structured output.'],
      o: { so: { t: 'Route(dept="billing", confidence=0.93)' } } },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: tools & structured output',
      table: [['Need', 'Use'], ['Model triggers actions', '@tool + bind_tools'], ['Run the calls', 'tool.invoke(call) / ToolNode'], ['Typed data back', 'with_structured_output(Model)'], ['Route requests', 'Structured output → branch']],
      c: ['tip', 'Write tool docstrings and schema field descriptions as carefully as prompts. They are prompts.'] },
  ],
  code: { title: 'LANGCHAIN', src: `from typing import Literal
from pydantic import BaseModel
from langchain_core.tools import tool

@tool
def get_order(order_id: str) -> dict:
    """Look up delivery status and date for an order ID like '4411'."""
    return db.orders.get(order_id)

ai = llm.bind_tools([get_order]).invoke("Where is order 4411?")
results = [get_order.invoke(c) for c in ai.tool_calls]          # ToolMessages

class Route(BaseModel):
    dept: Literal["billing", "tech", "sales"]
route = small_llm.with_structured_output(Route).invoke("I was double charged")` },
  quiz: [
    ['What does LangChain use as a tool’s description?', ['The function name only', 'The docstring', 'Nothing'], 1, 'The docstring becomes the description the model reads.'],
    ['You want a typed category, not an action. Use…', ['bind_tools', 'with_structured_output', 'RunnableParallel'], 1, 'Structured output returns data in a schema.'],
  ],
},
};
