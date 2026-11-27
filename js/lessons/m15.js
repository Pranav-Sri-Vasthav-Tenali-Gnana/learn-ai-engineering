// Module 15 (Lang 3) · LangGraph Fundamentals
export default {
'lg-reducers': {
  min: 8,
  learn: ['Design a typed state schema', 'Understand overwrite vs reducer updates', 'Write custom reducers', 'Separate input, output and private state', 'Keep state small and serialisable'],
  met: ['State keys', 'Reducers', 'Bugs', 'Size'],
  nodes: {
    st: { k: 'text', x: 220, y: 150, w: 360, l: 'STATE', t: 'class State(TypedDict):\n    messages: list\n    docs: list\n    attempts: int' },
    n1: { x: 620, y: 90, l: 'retrieve', i: 'search', sub: 'returns {docs: [...]}', w: 200 },
    n2: { x: 620, y: 260, l: 'retrieve_web', i: 'globe', sub: 'returns {docs: [...]}', w: 200 },
    res: { k: 'text', x: 620, y: 430, w: 400, l: 'MERGED STATE', t: 'docs: [web results only]  ← kb results lost!' },
  },
  steps: [
    { tag: 'SETUP', n: 'Schema', h: 'State is a typed schema',
      p: ['Define state with `TypedDict` (or Pydantic / dataclass). Each node returns a **partial update**: only the keys it changes.', 'LangGraph merges updates into the current state.'],
      c: ['key', 'Design state first: it’s the contract between every node in the graph.'],
      show: ['st'], m: ['3', '0', '—', 'small'] },
    { tag: 'PROBLEM', n: 'Overwrite', h: 'Default merge = overwrite',
      p: ['Two parallel nodes both return `{"docs": [...]}`. Without a reducer, the last write wins: the knowledge-base results vanish (or LangGraph raises a conflict error for parallel writes).', 'Lists that should accumulate get replaced.'],
      c: ['warn', 'Any key written by more than one node, or appended over time, needs a reducer.'],
      add: ['n1', 'n2', 'res'], o: { res: { s: 'bad' } }, f: [['n1', 'res', 'bad'], ['n2', 'res', 'bad']], d: ['- KB docs overwritten'], m: ['3', '0', '!1', 'small'] },
    { tag: 'SOLUTION', n: 'Reducers', h: 'Annotate keys with reducers',
      p: ['`docs: Annotated[list, operator.add]` concatenates updates. `messages: Annotated[list, add_messages]` appends and also updates messages by ID.', 'Counters can use `operator.add` on ints.'],
      c: ['tip', '`add_messages` handles message IDs, so you can replace or delete a specific message by sending one with the same ID.'],
      o: { st: { t: 'class State(TypedDict):\n    messages: Annotated[list, add_messages]\n    docs: Annotated[list, operator.add]\n    attempts: int' }, res: { s: 'good', t: 'docs: [kb results…, web results…]' } }, f: [['n1', 'res', 'good'], ['n2', 'res', 'good']], d: ['+ Reducers on docs, messages'], m: ['3', '+2', '+0', 'small'] },
    { tag: 'SOLUTION', n: 'Custom', h: 'Custom reducers',
      p: ['A reducer is any `(old, new) → merged` function: dedupe documents by ID, keep the top 10 by score, merge dicts.', 'Put business rules for merging in one place instead of every node.'],
      c: ['tip', 'Example: `def top_docs(old, new): return sorted({d.id: d for d in old + new}.values(), key=score)[:10]`.'] },
    { tag: 'SOLUTION', n: 'Input/output', h: 'Input, output and private state',
      p: ['`StateGraph(State, input=InputState, output=OutputState)` hides internal keys (scratchpads, attempts) from callers. Nodes can also use private schemas.', 'Callers send `{question}` and get `{answer, sources}`, nothing else.'],
      c: ['warn', 'Keep state serialisable and lean. It’s checkpointed every step, so huge blobs slow everything.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: state design',
      table: [['Situation', 'Use'], ['Chat messages', 'Annotated[list, add_messages]'], ['Accumulating list', 'Annotated[list, operator.add]'], ['Single value', 'Plain key (overwrite)'], ['Custom merge', 'Your reducer function'], ['Hide internals', 'input / output schemas']],
      c: ['tip', 'Most LangGraph bugs are state bugs. Name keys clearly and add reducers deliberately.'] },
  ],
  code: { title: 'LANGGRAPH', src: `import operator
from typing import Annotated, TypedDict
from langgraph.graph.message import add_messages

class InputState(TypedDict):
    question: str
class OutputState(TypedDict):
    answer: str
    sources: list[str]
class State(InputState, OutputState):
    messages: Annotated[list, add_messages]
    docs: Annotated[list, operator.add]      # parallel retrievers accumulate
    attempts: int                            # overwrite

builder = StateGraph(State, input=InputState, output=OutputState)` },
  quiz: [
    ['Two parallel nodes write `docs` with no reducer. Result?', ['Lists concatenate', 'Conflict / last write wins', 'Both ignored'], 1, 'Without a reducer, updates don’t merge.'],
    ['What does `add_messages` do?', ['Overwrites messages', 'Appends, and updates by message ID', 'Summarises'], 1, 'It’s an ID-aware append.'],
  ],
},

'lg-workflows': {
  min: 9,
  learn: ['Chain steps with a quality gate', 'Route with an LLM classifier', 'Fan out in parallel and join', 'Map-reduce over dynamic items with Send', 'Build evaluator-optimizer loops'],
  met: ['Pattern', 'Parallel', 'LLM calls', 'Latency'],
  nodes: {
    a: { x: 140, y: 250, l: 'input', i: 'play', w: 130 },
    b: { x: 380, y: 250, l: 'router', i: 'route', w: 150 },
    c1: { x: 640, y: 110, l: 'billing', i: 'dollar', w: 150 },
    c2: { x: 640, y: 250, l: 'tech', i: 'tool', w: 150 },
    c3: { x: 640, y: 390, l: 'sales', i: 'chat', w: 150 },
    j: { x: 880, y: 250, l: 'join', i: 'layers', w: 140 },
  },
  steps: [
    { tag: 'SETUP', n: 'Workflows', h: 'Not everything needs an agent',
      p: ['Many LLM apps are **workflows**: steps you can draw in advance, with model calls inside. They’re cheaper, faster and more predictable than open-ended agents.', 'LangGraph expresses all the common workflow patterns.'],
      c: ['key', 'Workflow = you decide the path. Agent = the model decides. Prefer workflows when the path is known.'],
      show: ['a', 'b'], f: [['a', 'b', 'good']], m: ['chain', 'no', '1', '—'] },
    { tag: 'SOLUTION', n: 'Routing', h: 'Routing: classify, then branch',
      p: ['A router node classifies the request (structured output) and a conditional edge sends it to the matching specialist chain.', 'Each branch gets a focused prompt and tools.'],
      c: ['tip', 'Use a small model for routing; route ambiguous cases to a general fallback.'],
      add: ['c1', 'c2', 'c3'], o: { c1: { s: 'good' } }, f: [['a', 'b', 'good'], ['b', 'c1', 'acc2', 'billing'], ['b', 'c2', 'dim'], ['b', 'c3', 'dim']], m: ['routing', 'no', '2', '1.2 s'] },
    { tag: 'SOLUTION', n: 'Parallel', h: 'Parallel fan-out and join',
      p: ['Add edges from one node to several: they run in the same super-step, in parallel. A join node with edges from all of them runs after all finish.', 'Example: check policy, check order status and check fraud score at once.'],
      c: ['tip', 'Parallel writes to the same key need a reducer (previous lesson).'],
      add: ['j'], o: { c1: { s: '' } }, f: [['a', 'b', 'good'], ['b', 'c1', 'acc2'], ['b', 'c2', 'acc2'], ['b', 'c3', 'acc2'], ['c1', 'j', 'good'], ['c2', 'j', 'good'], ['c3', 'j', 'good']], m: ['fan-out', '+3', '4', '+1.3 s'] },
    { tag: 'SOLUTION', n: 'Map-reduce', h: 'Map-reduce with Send',
      p: ['When the number of branches is only known at runtime (one per document, one per section), return `[Send("summarise", {"doc": d}) for d in docs]` from a conditional edge.', 'LangGraph runs one node instance per item in parallel; a reducer collects results.'],
      c: ['key', '`Send` = dynamic fan-out. Perfect for summarising N documents or researching N sub-questions.'],
      o: { c1: { l: 'summarise #1' }, c2: { l: 'summarise #2' }, c3: { l: 'summarise #N' }, j: { l: 'combine' } }, m: ['map-reduce', '+N', 'N+1', '≈ one item'] },
    { tag: 'SOLUTION', n: 'Evaluator loop', h: 'Evaluator–optimizer loop',
      p: ['Generate a draft → a grader node scores it → if below threshold, loop back with feedback; else finish. Cap the number of attempts in state.', 'Great for translations, SQL generation and report writing.'],
      c: ['warn', 'Always cap iterations (`attempts < 3`) in the routing function.'],
      o: { c2: { l: 'grade', i: 'check' }, c1: { l: 'generate', i: 'sparkle' } }, hide: ['c3', 'j'], f: [['a', 'c1', 'good'], ['c1', 'c2', 'acc2', 'draft'], ['c2', 'c1', 'bad', 'feedback'], ['c2', 'b', 'good', 'pass']], m: ['loop', 'no', '≤ 6', '3–6 s'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: workflow patterns',
      table: [['Pattern', 'LangGraph tool'], ['Prompt chain + gate', 'Edges + conditional edge'], ['Routing', 'Structured output + conditional edge'], ['Parallel', 'Multiple edges + join'], ['Map-reduce', 'Send + reducer'], ['Evaluator loop', 'Conditional edge back + attempt cap']],
      c: ['tip', 'Draw the workflow first. If you can draw it, build a workflow, not an agent.'] },
  ],
  code: { title: 'LANGGRAPH · SEND', src: `from langgraph.types import Send

def fan_out(state):                       # conditional edge
    return [Send("summarise", {"doc": d}) for d in state["docs"]]

def summarise(item):
    return {"summaries": [llm.invoke(f"Summarise: {item['doc']}").content]}

builder.add_node("summarise", summarise)
builder.add_node("combine", lambda s: {"report": llm.invoke("\\n".join(s["summaries"])).content})
builder.add_conditional_edges("load_docs", fan_out, ["summarise"])
builder.add_edge("summarise", "combine")   # summaries: Annotated[list, operator.add]` },
  quiz: [
    ['Number of parallel branches depends on runtime data. Use…', ['Static edges', 'Send', 'A bigger model'], 1, 'Send creates dynamic fan-out.'],
    ['Path is known in advance. Prefer…', ['An autonomous agent', 'A workflow graph', 'A swarm'], 1, 'Workflows are cheaper and predictable.'],
  ],
},

'lg-prebuilt': {
  min: 7,
  learn: ['Build an agent in one line with create_react_agent', 'Customise prompt, model and tools', 'Add memory and structured responses', 'Use ToolNode and tools_condition in custom graphs', 'Know when to go fully custom'],
  met: ['Lines of code', 'Custom logic', 'Features', 'Control'],
  nodes: {
    one: { k: 'text', x: 280, y: 130, w: 480, l: 'ONE LINE', t: 'agent = create_react_agent(model, tools, prompt=..., checkpointer=...)' },
    g: { x: 280, y: 330, l: 'Prebuilt graph', i: 'route', sub: 'agent ⇄ tools', w: 220 },
    custom: { x: 760, y: 330, l: 'Custom graph', i: 'code', sub: 'ToolNode + your nodes', w: 220 },
  },
  steps: [
    { tag: 'SETUP', n: 'One line', h: 'create_react_agent',
      p: ['`create_react_agent(model, tools)` builds the agent ⇄ tools graph from the State Graphs lesson, compiled and ready.', 'It accepts a model string like `"anthropic:claude-sonnet-5-5"`.'],
      c: ['key', 'Start with the prebuilt agent; drop down to a custom graph only when you need extra steps.'],
      show: ['one', 'g'], f: [['one', 'g', 'good']], m: ['+1', 'none', 'loop', 'medium'] },
    { tag: 'SOLUTION', n: 'Options', h: 'Useful options',
      p: ['`prompt=` system prompt (or a function of state). `checkpointer=` memory per thread. `store=` long-term memory. `response_format=Schema` returns a structured final answer. `pre_model_hook` can trim history before each call.', 'Covers most chat-agent needs.'],
      c: ['tip', 'Use `pre_model_hook` to trim or summarise long histories automatically.'],
      o: { g: { sub: 'prompt · memory · response_format' } }, m: ['5', 'some', '+memory, schema', 'medium'] },
    { tag: 'SOLUTION', n: 'Building blocks', h: 'ToolNode and tools_condition',
      p: ['In custom graphs, reuse the prebuilt pieces: `ToolNode(tools)` runs tool calls (in parallel) and returns ToolMessages; `tools_condition` routes to tools or END.', 'Add your own nodes around them: guardrails, retrieval, approval.'],
      c: ['tip', '`ToolNode` also catches tool errors and returns them to the model by default.'],
      add: ['custom'], f: [['one', 'g', 'good'], ['g', 'custom', 'acc2', 'outgrow']], m: ['40', '+full', 'any', '+high'] },
    { tag: 'TRADE-OFF', n: 'Go custom', h: 'When to go custom',
      p: ['Need a mandatory retrieval step, an approval gate before specific tools, a reflection loop, or multiple agents? Write your own StateGraph.', 'The prebuilt agent is a great default, not a ceiling.'],
      c: ['warn', 'Don’t bend the prebuilt agent with complex hooks. Writing the graph is often clearer.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: prebuilt vs custom',
      table: [['Need', 'Use'], ['Chat agent with tools', 'create_react_agent'], ['+ memory', 'checkpointer / store'], ['Typed final answer', 'response_format'], ['Extra steps / gates', 'Custom graph + ToolNode']],
      c: ['tip', 'Prototype with prebuilt, then customise where evals show you need to.'] },
  ],
  code: { title: 'LANGGRAPH', src: `from langgraph.prebuilt import create_react_agent
from langgraph.checkpoint.memory import InMemorySaver
from pydantic import BaseModel

class Answer(BaseModel):
    answer: str
    sources: list[str]

agent = create_react_agent("anthropic:claude-sonnet-5-5", tools=[search_policies, get_order],
                           prompt="You are Acme's support agent. Cite sources.",
                           checkpointer=InMemorySaver(), response_format=Answer)
out = agent.invoke({"messages": [("user", "Return order 4411?")]},
                   {"configurable": {"thread_id": "u7"}})
print(out["structured_response"])` },
  quiz: [
    ['What does ToolNode do?', ['Calls the LLM', 'Executes tool calls and returns ToolMessages', 'Stores memory'], 1, 'It runs the requested tools.'],
    ['You need a mandatory approval gate before refunds. Best choice?', ['Prebuilt agent as-is', 'Custom graph with an approval node', 'Higher temperature'], 1, 'Custom graphs add explicit steps.'],
  ],
},
};
