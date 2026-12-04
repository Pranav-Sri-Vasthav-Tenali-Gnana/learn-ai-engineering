// Module 15 (Lang 3) · LangGraph Fundamentals. lg-state-graphs lives here (it overrides the older copy in m07.js).
// Code reflects LangGraph 1.x and LangChain 1.x (create_agent replaces langgraph.prebuilt.create_react_agent).
export default {
'lg-state-graphs': {
  min: 11,
  learn: ['Define typed state for a graph', 'Write nodes as functions that return state updates', 'Connect nodes with normal and conditional edges, or route with Command', 'Build and trace a tool-calling agent loop as a graph', 'Know when a graph is more than you need'],
  met: ['Nodes', 'Edges', 'Loops', 'State keys'],
  nodes: {
    start: { x: 110, y: 250, l: 'START', i: 'play', w: 120, h: 50 },
    agent: { x: 380, y: 250, l: 'agent', i: 'brain', sub: 'call model', w: 160 },
    tools: { x: 660, y: 120, l: 'tools', i: 'tool', sub: 'run tool calls', w: 160 },
    end: { x: 660, y: 390, l: 'END', i: 'flag', w: 120, h: 50 },
    state: { k: 'text', x: 880, y: 300, w: 220, l: 'STATE', t: 'messages: [\n  user: "Weather in Pune?"\n]' },
  },
  steps: [
    { tag: 'SETUP', n: 'Why graphs', h: 'Agents loop. Chains don’t.',
      p: ['An agent calls the model, maybe runs tools, then calls the model again, as many times as needed. That is a **cycle**, which a linear chain can’t express.', 'LangGraph models the app as a graph: nodes do work, edges decide what runs next, and state carries data between them.'],
      c: ['key', 'A LangGraph app = **State** + **Nodes** + **Edges**, compiled into a runnable.'],
      show: ['start', 'agent', 'end'], f: [['start', 'agent', 'good'], ['agent', 'end', 'good']], m: ['1', '2', 'no', '0'] },
    { tag: 'SOLUTION', n: 'State', h: 'State: the shared notebook',
      p: ['Define state as a `TypedDict` (or a Pydantic model or dataclass). Every node reads it and returns **updates**.', 'For chat agents, `MessagesState` gives a `messages` list with a reducer that **appends** new messages instead of overwriting them.'],
      c: ['key', 'Reducers decide how updates merge: `add_messages` appends, plain keys overwrite (next lesson).'],
      add: ['state'], m: ['1', '2', 'no', '+messages'] },
    { tag: 'SOLUTION', n: 'Nodes', h: 'Nodes: plain functions',
      p: ['A node is a function `state → partial update`. The `agent` node calls the model with `state["messages"]` and returns `{"messages": [response]}`.', 'A `tools` node (the prebuilt `ToolNode`) executes any tool calls in the last message and returns ToolMessages.'],
      c: ['tip', 'Nodes are just Python. Test them one at a time with a hand-made state dict.'],
      add: ['tools'], o: { state: { t: 'messages: [\n  user: "Weather in Pune?",\n  ai: tool_call get_weather(Pune)\n]' } }, f: [['start', 'agent', 'good']], m: ['2', '1', 'no', 'messages'] },
    { tag: 'SOLUTION', n: 'Conditional edge', h: 'Conditional edges: route on state',
      p: ['After `agent`, a router function looks at the last message: if it has tool calls, go to `tools`; otherwise go to `END`.', 'The prebuilt `tools_condition` does exactly this.'],
      c: ['key', 'Conditional edges are where decisions live: `add_conditional_edges("agent", router)`.'],
      f: [['start', 'agent', 'good'], ['agent', 'tools', 'acc2', 'has tool calls'], ['agent', 'end', 'dim', 'no tool calls']], m: ['2', '3', 'no', 'messages'] },
    { tag: 'SOLUTION', n: 'Loop back', h: 'Close the loop',
      p: ['Add a normal edge `tools → agent`. After the tools run, the model sees the results and decides again. That cycle *is* the agent loop.', 'When the model answers without tool calls, the router sends it to END.'],
      c: ['tip', 'Pass `recursion_limit` in the config to cap the number of steps a run may take.'],
      o: { state: { t: 'messages: [\n  user, ai(tool_call),\n  tool: "31°C sunny",\n  ai: "It’s 31°C in Pune"\n]' }, end: { s: 'good' } },
      f: [['start', 'agent', 'good'], ['agent', 'tools', 'acc2', 'tool calls'], ['tools', 'agent', 'good', 'results'], ['agent', 'end', 'good', 'final answer']], d: ['+ Cycle: agent ⇄ tools'], m: ['2', '4', '+yes', 'messages'] },
    { tag: 'SOLUTION', n: 'Compile & run', h: 'Compile, then invoke or stream',
      p: ['`graph = builder.compile()` produces a Runnable: `graph.invoke({"messages": [...]})`, or `graph.stream(..., stream_mode="updates")` to watch each node fire.', 'Compile is also where you attach a checkpointer (persistence, Lang 4). You can draw the graph with `graph.get_graph().draw_mermaid()`.'],
      c: ['tip', 'LangChain’s `create_agent` builds this same loop for you; write it by hand once to understand it.'],
      o: { agent: { s: 'good' }, tools: { s: 'good' }, state: { t: 'graph = builder.compile()\ngraph.stream(..., stream_mode=\n  "updates")' } },
      f: [['start', 'agent', 'good'], ['agent', 'tools', 'acc2'], ['tools', 'agent', 'good'], ['agent', 'end', 'good']] },
    { tag: 'CASE', n: 'One run, traced', h: 'Trace one run, step by step',
      p: ['"Weather in Pune and Delhi?" Streaming with `stream_mode="updates"` prints one update per node as it finishes. LangGraph runs in **super-steps**: all nodes that are ready run together, then their updates are merged into state.', 'This run takes 3 super-steps and 2.3 seconds; the state grows from 1 message to 5.'],
      c: ['key', 'The trace is the debugging tool: which node ran, what it returned, how state changed.'],
      table: [['Super-step', 'Node', 'Update', 'Time'], ['1', 'agent', 'ai: 2 tool calls (Pune, Delhi)', '0.9 s'], ['2', 'tools', '2 ToolMessages (run in parallel)', '0.3 s'], ['3', 'agent', 'ai: final answer', '1.1 s'], ['—', 'END', 'state: 5 messages', '2.3 s total']],
      o: { state: { t: 'step 1 agent → 2 tool calls\nstep 2 tools → 2 results\nstep 3 agent → answer' }, tools: { sub: '2 calls in parallel' } },
      f: [['start', 'agent', 'good', '1'], ['agent', 'tools', 'acc2', '2'], ['tools', 'agent', 'good', '3'], ['agent', 'end', 'good']], m: ['2', '4', 'yes', '5 msgs'] },
    { tag: 'SOLUTION', n: 'Command', h: 'Route from inside a node with Command',
      p: ['Sometimes a node knows where to go next as part of its work. It can return `Command(update={...}, goto="tools")`: one object that both updates state and picks the next node.', 'This is handy for handoffs between agents (Lang 5) and for nodes that branch on what they just computed.'],
      c: ['tip', 'Use conditional edges when the routing rule is separate and reusable; use Command when the decision is part of the node’s own logic.'],
      o: { agent: { sub: 'returns Command(goto=…)' }, state: { t: 'return Command(\n  update={"messages": [ai]},\n  goto="tools")' } },
      f: [['start', 'agent', 'good'], ['agent', 'tools', 'acc2', 'Command goto'], ['tools', 'agent', 'good']], m: ['2', '2 + Command', 'yes', 'messages'] },
    { tag: 'CONCEPT', n: 'Workflows too', h: 'Graphs for workflows, not only agents',
      p: ['Not every graph is an agent. A RAG workflow might be `retrieve → grade → (rewrite → retrieve) | generate → check_grounding`, with conditional edges only at real decision points.', 'Deterministic steps plus model decisions only where needed: easier to test, cheaper to run.'],
      c: ['key', 'Use model-driven routing sparingly; make the rest explicit edges. Predictable graphs are debuggable graphs.'],
      o: { agent: { l: 'retrieve', i: 'search', sub: 'fixed step' }, tools: { l: 'grade', i: 'check', sub: 'relevant?' }, end: { l: 'generate', i: 'sparkle', w: 150 }, state: { t: 'docs, grade, answer' } },
      f: [['start', 'agent', 'good'], ['agent', 'tools', 'good'], ['tools', 'agent', 'bad', 'rewrite'], ['tools', 'end', 'good', 'relevant']], m: ['3', '4', 'retry', 'docs, answer'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When a graph is more than you need',
      p: ['A straight pipeline (prompt → model → parser, or a fixed RAG chain) is clearer in LCEL. A standard tool-calling agent is one line with `create_agent`, which is itself a LangGraph graph.', 'Write your own graph when you need control: mandatory steps, approval gates, custom loops, several agents, or persistence you can inspect. Interview angle: "Why LangGraph over a while loop?" Checkpoints, interrupts, streaming and tracing for free.'],
      c: ['warn', 'A loop that never reaches END raises a recursion error at the limit. Check the router: it is almost always the bug.'],
      table: [['Need', 'Use'], ['Linear pipeline', 'LCEL'], ['Standard tool agent', 'create_agent'], ['Mandatory steps, gates, custom loops', 'Your own StateGraph'], ['Pause for humans, resume later', 'StateGraph + checkpointer']],
      o: { agent: { l: 'agent', i: 'brain', sub: 'call model' }, tools: { l: 'tools', i: 'tool', sub: 'run tool calls' }, end: { l: 'END', i: 'flag', w: 120 }, state: { t: 'Need control? → StateGraph\nStandard? → create_agent' } },
      f: [['start', 'agent', 'good'], ['agent', 'tools', 'dim'], ['tools', 'agent', 'dim'], ['agent', 'end', 'dim']], m: ['—', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: LangGraph state graphs',
      table: [['Concept', 'API'], ['State', 'TypedDict / MessagesState'], ['Reducer', 'Annotated[list, add_messages]'], ['Node', 'builder.add_node(name, fn)'], ['Edge', 'builder.add_edge(a, b)'], ['Router', 'add_conditional_edges(a, fn)'], ['Route from a node', 'return Command(update=…, goto=…)'], ['Run', 'compile() → invoke / stream']],
      c: ['tip', 'Draw the graph on paper first: boxes for steps, diamonds for decisions. Then code it 1:1.'],
      o: { state: { t: 'messages: [\n  user, ai(tool_call),\n  tool, ai(answer)\n]' }, end: { s: 'good' } },
      f: [['start', 'agent', 'good'], ['agent', 'tools', 'acc2'], ['tools', 'agent', 'good'], ['agent', 'end', 'good']], m: ['2', '4', 'yes', 'messages'] },
  ],
  code: { title: 'LANGGRAPH 1.x', src: `from langgraph.graph import StateGraph, MessagesState, START, END
from langgraph.prebuilt import ToolNode, tools_condition
from langchain.chat_models import init_chat_model

tools = [get_weather]
model = init_chat_model("anthropic:claude-sonnet-5-5").bind_tools(tools)

def agent(state: MessagesState):
    return {"messages": [model.invoke(state["messages"])]}

builder = StateGraph(MessagesState)
builder.add_node("agent", agent)
builder.add_node("tools", ToolNode(tools))
builder.add_edge(START, "agent")
builder.add_conditional_edges("agent", tools_condition)    # -> "tools" or END
builder.add_edge("tools", "agent")                         # the loop
graph = builder.compile()

for update in graph.stream({"messages": [{"role": "user", "content": "Weather in Pune and Delhi?"}]},
                           {"recursion_limit": 10}, stream_mode="updates"):
    print(update)` },
  quiz: [
    ['What does the `add_messages` reducer do?', ['Overwrites messages', 'Appends new messages to the list', 'Deletes old messages'], 1, 'It merges updates by appending (and updating by id).'],
    ['Which edge creates the agent loop?', ['START → agent', 'tools → agent', 'agent → END'], 1, 'Tools feed results back to the agent node.'],
    ['A node must update state AND choose the next node. Use…', ['A second graph', 'return Command(update=…, goto=…)', 'A global variable'], 1, 'Command combines a state update with routing.'],
  ],
},

'lg-reducers': {
  min: 11,
  learn: ['Design a typed state schema', 'Understand overwrite vs reducer updates, especially for parallel nodes', 'Use add_messages to append, replace and remove messages', 'Write custom reducers and separate input, output, private state and runtime context', 'Keep state small and serialisable'],
  met: ['State keys', 'Reducers', 'Bugs', 'Size'],
  nodes: {
    st: { k: 'text', x: 220, y: 150, w: 360, l: 'STATE', t: 'class State(TypedDict):\n    messages: list\n    docs: list\n    attempts: int' },
    n1: { x: 620, y: 90, l: 'retrieve_kb', i: 'search', sub: 'returns {docs: [...]}', w: 200 },
    n2: { x: 620, y: 260, l: 'retrieve_web', i: 'globe', sub: 'returns {docs: [...]}', w: 200 },
    n3: { x: 870, y: 175, l: 'retrieve_tickets', i: 'folder', sub: '{docs: [...]}', w: 200 },
    res: { k: 'text', x: 620, y: 430, w: 400, l: 'MERGED STATE', t: 'docs: [web results only]  ← kb results lost!' },
  },
  steps: [
    { tag: 'SETUP', n: 'Schema', h: 'State is a typed schema',
      p: ['Define state with `TypedDict` (or Pydantic, or a dataclass). Each node returns a **partial update**: only the keys it changes.', 'LangGraph merges every update into the current state, key by key.'],
      c: ['key', 'Design state first: it is the contract between every node in the graph.'],
      show: ['st'], m: ['3', '0', '—', 'small'] },
    { tag: 'PROBLEM', n: 'Overwrite', h: 'Default merge = overwrite',
      p: ['By default a key is simply replaced by the latest value. That is right for `attempts` or `answer`, wrong for lists that should accumulate.', 'Worse, when two nodes running **in parallel** both write `docs` in the same super-step, LangGraph can’t pick a winner and raises an `InvalidUpdateError`.'],
      c: ['warn', 'Any key written by more than one node, or appended to over time, needs a reducer.'],
      add: ['n1', 'n2', 'res'], o: { res: { s: 'bad', t: 'InvalidUpdateError: docs written twice\nin one step (no reducer)' } }, f: [['n1', 'res', 'bad'], ['n2', 'res', 'bad']], d: ['- Parallel writes conflict'], m: ['3', '0', '!1', 'small'] },
    { tag: 'SOLUTION', n: 'Reducers', h: 'Annotate keys with reducers',
      p: ['`docs: Annotated[list, operator.add]` concatenates updates. `messages: Annotated[list, add_messages]` appends messages and updates existing ones by id.', 'Counters can use `operator.add` on ints, so each node returns `{"cost": 0.002}` and the total accumulates.'],
      c: ['tip', 'A reducer receives `(current, update)` and returns the new value. That is all it is.'],
      o: { st: { t: 'class State(TypedDict):\n    messages: Annotated[list, add_messages]\n    docs: Annotated[list, operator.add]\n    attempts: int' }, res: { s: 'good', t: 'docs: [kb results…, web results…]' } }, f: [['n1', 'res', 'good'], ['n2', 'res', 'good']], d: ['+ Reducers on docs, messages'], m: ['3', '+2', '+0', 'small'] },
    { tag: 'SOLUTION', n: 'add_messages', h: 'add_messages: append, replace, remove',
      p: ['Every message has an id. Return a message with an **existing** id and `add_messages` replaces it instead of appending (useful for editing a draft). Return `RemoveMessage(id=…)` and it is deleted.', 'That is how you trim history inside a graph: a node returns removals for the oldest messages, or a summary plus removals.'],
      c: ['tip', 'Trimming by removal keeps the checkpointed state small, not just the prompt.'],
      hide: ['n1', 'n2'], o: { res: { s: 'acc2', l: 'MESSAGES UPDATE', t: '[RemoveMessage(id="m1"), RemoveMessage(id="m2"),\n AIMessage("Summary of turns 1–20…")]' } }, m: ['3', '2', '0', '-60% msgs'] },
    { tag: 'SOLUTION', n: 'Custom', h: 'Custom reducers carry business rules',
      p: ['A reducer can be any `(old, new) → merged` function: dedupe documents by id, keep the top 10 by score, merge dicts, keep the latest by timestamp.', 'Put the merging rule in one place instead of repeating it in every node.'],
      c: ['tip', 'Keep reducers pure and fast: they run on every update to that key.'],
      show: ['st', 'n1', 'n2', 'n3', 'res'], o: { st: { t: 'def top_docs(old, new):\n    by_id = {d.id: d for d in old + new}\n    return sorted(by_id.values(),\n        key=score, reverse=True)[:10]' }, res: { s: 'good', l: 'MERGED STATE', t: 'docs: 10 best, no duplicates' } },
      f: [['n1', 'res', 'good'], ['n2', 'res', 'good'], ['n3', 'res', 'good']], d: ['+ Dedupe + top-10 reducer'], m: ['3', '+custom', '0', 'small'] },
    { tag: 'CASE', n: 'Three retrievers', h: 'Three parallel retrievers, measured',
      p: ['A research graph fans out to three retrievers in parallel, each returning 8 documents of ~2 KB. The reducer decides what the next node, and every checkpoint, has to carry.', 'With the dedupe-and-top-10 reducer, the generator sees 10 distinct documents instead of 24 with 9 duplicates, and each checkpoint is less than half the size.'],
      c: ['key', 'Reducers are not just correctness: they control prompt size and checkpoint size too.'],
      table: [['Reducer on docs', 'Result', 'Docs to generator', 'State size'], ['None', 'InvalidUpdateError', '—', '—'], ['operator.add', '24 docs, 9 duplicates', '24', '~48 KB'], ['dedupe + top 10', '10 distinct, best first', '10', '~20 KB']],
      o: { res: { t: '24 in → 9 duplicates dropped → top 10 kept' } }, m: ['3', 'custom', '0', '+20 KB'] },
    { tag: 'SOLUTION', n: 'Input/output', h: 'Input and output schemas',
      p: ['`StateGraph(State, input_schema=InputState, output_schema=OutputState)` hides internal keys (scratchpads, attempts, docs) from callers.', 'Callers send `{question}` and get back `{answer, sources}`, nothing else. Internals can change without breaking clients.'],
      c: ['tip', 'Older code used `input=` and `output=`; LangGraph renamed them to `input_schema` and `output_schema`.'],
      hide: ['n3'], o: { st: { t: 'InputState:  question\nOutputState: answer, sources\nState: + docs, attempts (internal)' }, n1: { l: 'caller', i: 'user', sub: 'sends {question}' }, n2: { l: 'caller', i: 'user', sub: 'gets {answer, sources}' }, res: { s: '', l: 'PUBLIC', t: 'in: {question} → out: {answer, sources}' } },
      f: [['n1', 'res', 'acc2', 'in'], ['res', 'n2', 'good', 'out']], m: ['5', '2', '0', 'small'] },
    { tag: 'SOLUTION', n: 'Context', h: 'Private state and runtime context',
      p: ['Two nodes can pass data through a **private** schema that the rest of the graph never sees. And things that are not state at all (the user id, a database connection, which model to use) belong in **runtime context**: declared with `context_schema` and passed as `context=` when you invoke.', 'Context is read-only, not checkpointed, and can’t be changed by the model.'],
      c: ['key', 'State = what the run produces and remembers. Context = what the run is given: identity, connections, settings.'],
      o: { st: { t: 'context_schema: {user_id, tenant, db}\nstate: messages, docs, answer' }, n1: { l: 'invoke', i: 'play', sub: 'context={"user_id": "u7"}' }, n2: { l: 'node', i: 'code', sub: 'runtime.context.user_id' }, res: { s: 'good', l: 'NOT IN STATE', t: 'user_id never checkpointed, never model-set' } },
      f: [['n1', 'n2', 'acc2', 'context'], ['n2', 'res', 'good']], m: ['5', '2', '0', 'small'] },
    { tag: 'PROBLEM', n: 'Bloat', h: 'State bloat: everything is checkpointed',
      p: ['A team put whole PDFs (2 MB each) into state. With a checkpointer, state is saved after every super-step: a 30-step run wrote about 60 MB for one thread, and every resume had to load it back.', 'Store ids or URLs in state and keep blobs in object storage or the store. Keep state to what nodes actually need to decide and answer.'],
      c: ['warn', 'Keep state serialisable and lean. Embeddings, files and client objects don’t belong in it.'],
      o: { st: { s: 'bad', t: 'pdf_bytes: 2 MB\nembeddings: [1536 floats × 400]\nclient: <DB connection>' }, n1: { l: 'checkpoint', i: 'db', sub: 'every super-step' }, n2: { l: 'resume', i: 'clock', sub: 'loads 60 MB' }, res: { s: 'bad', l: 'COST', t: '30 steps × 2 MB = ~60 MB per thread' } },
      f: [['n1', 'res', 'bad'], ['n2', 'res', 'bad']], d: ['- Blobs in state'], m: ['3', '2', '!slow', '!60 MB'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'Reducers you don’t need, and the interview angle',
      p: ['Don’t add reducers to single-value keys (answer, status): overwrite is exactly right there. Don’t push everything into `messages` either: structured keys (`docs`, `plan`, `approved`) are easier to route on and test.', 'Interview angle: "How do parallel nodes write to the same key?" With a reducer, otherwise it is an error. "What goes in state vs context?" Results vs inputs like identity and connections.'],
      c: ['tip', 'Most LangGraph bugs are state bugs. Name keys clearly and add reducers deliberately.'],
      table: [['Key', 'Reducer?'], ['messages', 'add_messages'], ['docs from parallel nodes', 'operator.add or custom'], ['answer, status', 'None (overwrite)'], ['user_id, db client', 'Not state: runtime context']],
      o: { st: { s: '', t: 'messages: add_messages\ndocs: top_docs\nanswer: (overwrite)\nuser_id → context' }, n1: { l: 'retrieve_kb', i: 'search', sub: 'returns {docs: [...]}' }, n2: { l: 'retrieve_web', i: 'globe', sub: 'returns {docs: [...]}' }, res: { s: 'good', l: 'MERGED STATE', t: 'docs: 10 best · answer: overwritten' } },
      f: [['n1', 'res', 'good'], ['n2', 'res', 'good']], m: ['4', '2', '0', 'small'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: state design',
      table: [['Situation', 'Use'], ['Chat messages', 'Annotated[list, add_messages]'], ['Accumulating list', 'Annotated[list, operator.add]'], ['Merge with rules', 'Your reducer function'], ['Single value', 'Plain key (overwrite)'], ['Hide internals', 'input_schema / output_schema'], ['Identity, connections', 'context_schema (not state)'], ['Big blobs', 'Outside state; keep ids']],
      c: ['tip', 'Small, typed, deliberate state makes every other part of LangGraph easier.'],
      show: ['st', 'n1', 'n2', 'n3', 'res'], o: { n3: { s: 'good' } }, f: [['n1', 'res', 'good'], ['n2', 'res', 'good'], ['n3', 'res', 'good']], m: ['4', '2', '0', 'small'] },
  ],
  code: { title: 'LANGGRAPH 1.x', src: `import operator
from dataclasses import dataclass
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph
from langgraph.graph.message import add_messages
from langgraph.runtime import Runtime

def top_docs(old: list, new: list) -> list:              # custom reducer
    by_id = {d["id"]: d for d in old + new}
    return sorted(by_id.values(), key=lambda d: d["score"], reverse=True)[:10]

class InputState(TypedDict):
    question: str
class OutputState(TypedDict):
    answer: str
    sources: list[str]
class State(InputState, OutputState):
    messages: Annotated[list, add_messages]
    docs: Annotated[list, top_docs]           # parallel retrievers merge here
    attempts: int                             # overwrite

@dataclass
class Context:
    user_id: str                              # given to the run, never checkpointed

def retrieve_kb(state: State, runtime: Runtime[Context]):
    return {"docs": kb_search(state["question"], user=runtime.context.user_id)}

builder = StateGraph(State, input_schema=InputState, output_schema=OutputState,
                     context_schema=Context)
# graph.invoke({"question": "..."}, context={"user_id": "u7"})` },
  quiz: [
    ['Two parallel nodes write `docs` with no reducer. Result?', ['Lists concatenate', 'An error: conflicting writes in one step', 'Both ignored'], 1, 'Without a reducer, parallel updates to one key can’t be merged.'],
    ['How do you delete an old message from `messages` state?', ['Set messages to []', 'Return RemoveMessage(id=…) through add_messages', 'You can’t'], 1, 'add_messages understands RemoveMessage.'],
    ['Where should a database connection or user id go?', ['In state', 'Runtime context', 'In messages'], 1, 'Context is given to the run, read-only and not checkpointed.'],
  ],
},

'lg-workflows': {
  min: 11,
  learn: ['Chain steps with a quality gate', 'Route with a classifier and a conditional edge', 'Fan out in parallel and join', 'Map-reduce over dynamic items with Send, and keep it within limits', 'Build evaluator-optimizer and orchestrator-worker loops'],
  met: ['Pattern', 'Parallel', 'LLM calls', 'Latency'],
  nodes: {
    a: { x: 140, y: 250, l: 'input', i: 'play', w: 130 },
    b: { x: 380, y: 250, l: 'router', i: 'route', w: 160 },
    c1: { x: 640, y: 110, l: 'billing', i: 'dollar', w: 170 },
    c2: { x: 640, y: 250, l: 'tech', i: 'tool', w: 170 },
    c3: { x: 640, y: 390, l: 'sales', i: 'chat', w: 170 },
    j: { x: 880, y: 250, l: 'join', i: 'layers', w: 150 },
  },
  steps: [
    { tag: 'SETUP', n: 'Workflows', h: 'Not everything needs an agent',
      p: ['Many LLM apps are **workflows**: steps you can draw in advance, with model calls inside. They are cheaper, faster and more predictable than open-ended agents.', 'LangGraph expresses all the common workflow patterns with the same three pieces: state, nodes and edges.'],
      c: ['key', 'Workflow = you decide the path. Agent = the model decides. Prefer workflows when the path is known.'],
      show: ['a', 'b'], f: [['a', 'b', 'good']], m: ['—', 'no', '0', '—'] },
    { tag: 'SOLUTION', n: 'Chain + gate', h: 'Prompt chain with a quality gate',
      p: ['Step 1 drafts an outline, step 2 writes the text, step 3 polishes it. Between steps, a **gate** (plain code or a cheap check) stops bad intermediate output from flowing on: "outline must have 3–6 sections".', 'Each step gets a small, focused prompt instead of one giant one.'],
      c: ['tip', 'Gates are conditional edges that route to END (or to a fix-up node) when a check fails.'],
      show: ['a', 'b', 'c2', 'j'], o: { b: { l: 'outline', i: 'doc' }, c2: { l: 'gate', i: 'check', sub: '3–6 sections?' }, j: { l: 'write', i: 'sparkle' } },
      f: [['a', 'b', 'good'], ['b', 'c2', 'good', 'outline'], ['c2', 'j', 'good', 'pass']], m: ['chain', 'no', '3', '4 s'] },
    { tag: 'SOLUTION', n: 'Routing', h: 'Routing: classify, then branch',
      p: ['A router node classifies the request (structured output, small model) and a conditional edge sends it to the matching specialist chain.', 'Each branch gets a focused prompt and tools.'],
      c: ['tip', 'Send low-confidence or unknown classes to a general fallback branch, not to a random specialist.'],
      show: ['a', 'b', 'c1', 'c2', 'c3'], o: { b: { l: 'router', i: 'route', sub: 'Literal[billing, tech, sales]' }, c2: { l: 'tech', i: 'tool', sub: '' }, c1: { s: 'good' } }, f: [['a', 'b', 'good'], ['b', 'c1', 'acc2', 'billing'], ['b', 'c2', 'dim'], ['b', 'c3', 'dim']], m: ['routing', 'no', '2', '1.2 s'] },
    { tag: 'SOLUTION', n: 'Parallel', h: 'Parallel fan-out and join',
      p: ['Add edges from one node to several: they run in the same super-step, in parallel. A join node with edges from all of them runs after they have all finished.', 'Example: for a refund request, check the policy, the order status and the fraud score at once.'],
      c: ['tip', 'Parallel writes to the same key need a reducer (previous lesson).'],
      add: ['j'], o: { b: { l: 'refund request', i: 'route', sub: 'fan out' }, c1: { s: '', l: 'policy check', i: 'doc' }, c2: { l: 'order status', i: 'db' }, c3: { l: 'fraud score', i: 'shield' }, j: { l: 'decide', i: 'layers' } }, f: [['a', 'b', 'good'], ['b', 'c1', 'acc2'], ['b', 'c2', 'acc2'], ['b', 'c3', 'acc2'], ['c1', 'j', 'good'], ['c2', 'j', 'good'], ['c3', 'j', 'good']], m: ['fan-out', '+3', '4', '+1.2 s'] },
    { tag: 'CASE', n: 'Parallel, priced', h: 'Sequential vs parallel, with numbers',
      p: ['The three checks take 0.9 s, 1.2 s and 0.6 s. Chained one after another, the decision arrives after 2.7 s plus the decide step. In parallel, the wait is the slowest check: 1.2 s.', 'Same calls, same cost, less than half the waiting.'],
      c: ['key', 'Any steps that don’t read each other’s output are candidates for parallel branches.'],
      table: [['Check', 'Time'], ['policy check (LLM)', '0.9 s'], ['order status (API)', '1.2 s'], ['fraud score (model)', '0.6 s'], ['Sequential', '2.7 s'], ['Parallel', '1.2 s (slowest)'], ['+ decide (LLM)', '+0.8 s']],
      o: { c1: { sub: '0.9 s' }, c2: { sub: '1.2 s', s: 'acc2' }, c3: { sub: '0.6 s' }, j: { sub: 'after 1.2 s' } }, m: ['fan-out', '3', '2', '+2.0 s total'] },
    { tag: 'SOLUTION', n: 'Map-reduce', h: 'Map-reduce with Send',
      p: ['When the number of branches is only known at runtime (one per document, one per section), a conditional edge returns `[Send("summarise", {"doc": d}) for d in docs]`.', 'LangGraph runs one instance of the node per item, in parallel, and a reducer on the results key collects them for the combine step.'],
      c: ['key', '`Send` = dynamic fan-out. Perfect for summarising N documents or researching N sub-questions.'],
      o: { b: { l: 'load docs', i: 'folder', sub: 'N = 12 today' }, c1: { l: 'summarise #1', i: 'sparkle', sub: '' }, c2: { l: 'summarise #2', i: 'sparkle', sub: '', s: '' }, c3: { l: 'summarise #N', i: 'sparkle', sub: '' }, j: { l: 'combine', sub: '' } },
      f: [['a', 'b', 'good'], ['b', 'c1', 'acc2', 'Send'], ['b', 'c2', 'acc2', 'Send'], ['b', 'c3', 'acc2', 'Send'], ['c1', 'j', 'good'], ['c2', 'j', 'good'], ['c3', 'j', 'good']], m: ['map-reduce', '+N', 'N+1', '≈ one item'] },
    { tag: 'PROBLEM', n: 'At scale', h: 'Map-reduce at scale hits limits',
      p: ['Feed it 400 documents and LangGraph starts 400 model calls at once: the provider answers with 429 rate-limit errors. Then the 400 summaries are too long for one combine call.', 'Cap concurrency with `max_concurrency` in the run config, and reduce in stages: combine groups of 20, then combine the group summaries.'],
      c: ['warn', 'Dynamic fan-out needs two limits: how many run at once, and how much the reduce step can read.'],
      o: { b: { s: 'bad', sub: 'N = 400' }, c1: { s: 'bad', badge: '429' }, j: { s: 'bad', sub: '400 summaries > context' } },
      f: [['b', 'c1', 'bad', '400 at once'], ['b', 'c2', 'bad'], ['b', 'c3', 'bad'], ['c3', 'j', 'bad']], d: ['- Rate limits', '- Reduce overflows'], m: ['map-reduce', '!400', '401', '!errors'] },
    { tag: 'SOLUTION', n: 'Evaluator loop', h: 'Evaluator–optimizer loop',
      p: ['Generate a draft → a grader node scores it against criteria → below the threshold, loop back with the feedback; otherwise finish. Keep an `attempts` counter in state.', 'Good for translations, SQL generation and report writing, wherever a checkable standard exists.'],
      c: ['warn', 'Always cap iterations (`attempts < 3`) in the routing function.'],
      show: ['a', 'b', 'c1', 'c2'], o: { b: { s: '', l: 'done', i: 'flag', sub: 'score ≥ 8' }, c1: { s: '', badge: null, l: 'generate', i: 'sparkle', sub: 'uses feedback' }, c2: { l: 'grade', i: 'check', sub: 'score 0–10' } },
      f: [['a', 'c1', 'good'], ['c1', 'c2', 'acc2', 'draft'], ['c2', 'c1', 'bad', 'feedback'], ['c2', 'b', 'good', 'pass']], m: ['loop', 'no', '≤ 6', '3–6 s'] },
    { tag: 'SOLUTION', n: 'Orchestrator', h: 'Orchestrator–worker: the model picks the subtasks',
      p: ['In map-reduce, your code decides the items. In **orchestrator–worker**, a planner model decides them: "this report needs sections on pricing, risks and timeline", then `Send` dispatches one worker per section and a synthesiser merges them.', 'It sits between a workflow and an agent: the model chooses *what* to do, the graph fixes *how*.'],
      c: ['tip', 'Have the planner return structured output (a list of subtasks), and cap the list length.'],
      show: ['a', 'b', 'c1', 'c2', 'c3', 'j'], o: { b: { l: 'orchestrator', i: 'brain', sub: 'plans 3 sections' }, c1: { l: 'worker: pricing', i: 'code', sub: '' }, c2: { l: 'worker: risks', i: 'code', sub: '' }, c3: { l: 'worker: timeline', i: 'code', sub: '' }, j: { l: 'synthesise', i: 'layers', s: '', sub: '' } },
      f: [['a', 'b', 'good'], ['b', 'c1', 'acc2', 'Send'], ['b', 'c2', 'acc2', 'Send'], ['b', 'c3', 'acc2', 'Send'], ['c1', 'j', 'good'], ['c2', 'j', 'good'], ['c3', 'j', 'good']], m: ['orchestrator', '+3', '5', '4 s'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When to stop drawing and use an agent',
      p: ['If you keep adding branches for cases the model could handle on its own, or the order of steps really depends on what each step finds, a tool-calling agent may be simpler than an ever-growing graph.', 'Interview angle: name the pattern (chain, routing, parallel, map-reduce, evaluator loop, orchestrator–worker), say why its path is fixed, and where the model still decides.'],
      c: ['key', 'If you can draw it, build a workflow. If you can’t, build an agent, and keep it small.'],
      table: [['Situation', 'Pattern'], ['Fixed steps, quality checks', 'Chain + gates'], ['Different request types', 'Routing'], ['Independent checks', 'Parallel + join'], ['N items known at runtime', 'Map-reduce (Send)'], ['Subtasks chosen by a model', 'Orchestrator–worker'], ['Path depends on findings', 'Agent']],
      show: ['a', 'b'], o: { b: { l: 'agent', i: 'brain', sub: 'when you can’t draw it' } }, f: [['a', 'b', 'acc2']], m: ['choose', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: workflow patterns',
      table: [['Pattern', 'LangGraph tool'], ['Prompt chain + gate', 'Edges + conditional edge'], ['Routing', 'Structured output + conditional edge'], ['Parallel', 'Multiple edges + join'], ['Map-reduce', 'Send + reducer + max_concurrency'], ['Evaluator loop', 'Conditional edge back + attempt cap'], ['Orchestrator–worker', 'Planner output → Send']],
      c: ['tip', 'Draw the workflow first. If you can draw it, build a workflow, not an agent.'],
      show: ['a', 'b', 'c1', 'c2', 'c3', 'j'], o: { b: { l: 'router', i: 'route', sub: '' }, c1: { l: 'billing', i: 'dollar' }, c2: { l: 'tech', i: 'tool' }, c3: { l: 'sales', i: 'chat' }, j: { l: 'join', i: 'layers' } },
      f: [['a', 'b', 'good'], ['b', 'c1', 'acc2'], ['b', 'c2', 'acc2'], ['b', 'c3', 'acc2'], ['c1', 'j', 'good'], ['c2', 'j', 'good'], ['c3', 'j', 'good']], m: ['all', 'yes', 'varies', 'varies'] },
  ],
  code: { title: 'LANGGRAPH 1.x · SEND', src: `import operator
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.types import Send

class State(TypedDict):
    docs: list[str]
    summaries: Annotated[list, operator.add]     # collects the map results
    report: str

def fan_out(state: State):                       # conditional edge
    return [Send("summarise", {"doc": d}) for d in state["docs"]]

def summarise(item: dict):
    return {"summaries": [llm.invoke(f"Summarise: {item['doc']}").content]}

def combine(state: State):
    return {"report": llm.invoke("Combine:\\n" + "\\n".join(state["summaries"])).content}

builder = StateGraph(State)
builder.add_node("summarise", summarise)
builder.add_node("combine", combine)
builder.add_conditional_edges(START, fan_out, ["summarise"])
builder.add_edge("summarise", "combine")
builder.add_edge("combine", END)
graph = builder.compile()
graph.invoke({"docs": docs}, {"max_concurrency": 10})   # stay under rate limits` },
  quiz: [
    ['The number of parallel branches depends on runtime data. Use…', ['Static edges', 'Send', 'A bigger model'], 1, 'Send creates dynamic fan-out.'],
    ['Three independent checks take 0.9 s, 1.2 s and 0.6 s. In parallel, the wait is about…', ['2.7 s', '1.2 s', '0.6 s'], 1, 'Parallel branches finish with the slowest one.'],
    ['Map-reduce over 400 docs fails with 429 errors. First fix?', ['Remove the reducer', 'Set max_concurrency in the run config', 'Use one giant prompt'], 1, 'Cap how many branches run at once.'],
  ],
},

'lg-prebuilt': {
  min: 11,
  learn: ['Build a standard agent in one call with create_agent', 'Configure prompt, memory, context and structured responses', 'Customise the loop with middleware', 'Reuse ToolNode and tools_condition in custom graphs', 'Know when to go fully custom, and how to migrate from create_react_agent'],
  met: ['Lines of code', 'Custom logic', 'Features', 'Control'],
  nodes: {
    one: { k: 'text', x: 280, y: 130, w: 480, l: 'ONE CALL', t: 'agent = create_agent(model, tools, system_prompt=..., checkpointer=...)' },
    mw: { k: 'chips', x: 760, y: 130, w: 320, l: 'MIDDLEWARE', c: ['summarise history', 'human approval', 'call limits'] },
    g: { x: 280, y: 330, l: 'Prebuilt agent', i: 'route', sub: 'model ⇄ tools', w: 220 },
    custom: { x: 760, y: 330, l: 'Custom graph', i: 'code', sub: 'ToolNode + your nodes', w: 220 },
  },
  steps: [
    { tag: 'SETUP', n: 'One call', h: 'create_agent: the standard agent',
      p: ['`create_agent(model, tools)` from `langchain.agents` builds the model ⇄ tools loop from the State Graphs lesson as a compiled LangGraph graph, ready to invoke or stream.', 'It accepts a model string like `"anthropic:claude-sonnet-5-5"` or a chat model object.'],
      c: ['key', 'Start with the prebuilt agent; drop down to a custom graph only when you need extra steps.'],
      show: ['one', 'g'], f: [['one', 'g', 'good']], m: ['+3', 'none', 'loop', 'medium'] },
    { tag: 'SOLUTION', n: 'Options', h: 'The options that cover most agents',
      p: ['`system_prompt=` sets the instructions. `checkpointer=` gives memory per thread. `store=` adds long-term memory. `response_format=Schema` returns a typed final answer in `result["structured_response"]`. `context_schema=` declares runtime context such as the user id.', 'That is most chat agents, with no graph code at all.'],
      c: ['tip', 'Pass identity through `context=` at invoke time, so tools read the user id from the runtime, not from the model.'],
      o: { g: { sub: 'prompt · memory · response_format' }, one: { t: 'create_agent(model, tools, system_prompt=…,\n  checkpointer=…, response_format=Answer)' } }, m: ['8', 'some', '+memory, schema', 'medium'] },
    { tag: 'SOLUTION', n: 'Middleware', h: 'Middleware: hooks around the loop',
      p: ['Middleware wraps the agent loop at fixed points: before and after each model call, around the model call itself, and around each tool call. Built-in middleware covers common needs: summarising long histories, pausing for **human approval** before chosen tools, and limiting the number of model or tool calls.', 'You can write your own, for example to trim messages, swap to a cheaper model for short threads, or redact data before it reaches the model.'],
      c: ['key', 'Middleware is how you customise the standard agent without rewriting its graph.'],
      add: ['mw'], f: [['one', 'g', 'good'], ['mw', 'g', 'acc2', 'hooks']], d: ['+ Summaries, approvals, limits'], m: ['12', '+hooks', '+HITL, limits', 'medium'] },
    { tag: 'SOLUTION', n: 'Building blocks', h: 'ToolNode and tools_condition',
      p: ['In custom graphs, reuse the prebuilt pieces from `langgraph.prebuilt`: `ToolNode(tools)` runs tool calls (in parallel) and returns ToolMessages; `tools_condition` routes to tools or END.', 'Add your own nodes around them: guardrails, mandatory retrieval, approval.'],
      c: ['tip', '`ToolNode` catches tool errors and returns them to the model as messages by default.'],
      add: ['custom'], f: [['one', 'g', 'good'], ['mw', 'g', 'acc2'], ['g', 'custom', 'acc2', 'outgrow']], m: ['40', '+full', 'any', '+high'] },
    { tag: 'CASE', n: 'Side by side', h: 'Same agent, prebuilt vs hand-written',
      p: ['A support agent with 4 tools, thread memory, a typed answer and approval before refunds. Built with `create_agent` + one middleware it is about 15 lines; written as a custom StateGraph it is about 70.', 'Both behave the same in the eval suite (41 of 45 tasks). The prebuilt version is less code to maintain; the custom one makes the refund gate and every edge explicit.'],
      c: ['key', 'Same behaviour, different cost of change. Choose by how much the flow will need to bend later.'],
      table: [['Aspect', 'create_agent + middleware', 'Custom StateGraph'], ['Lines of code', '~15', '~70'], ['Eval score', '41 / 45', '41 / 45'], ['Refund approval', 'Human-in-the-loop middleware', 'Explicit approval node'], ['Adding a mandatory step', 'Awkward', 'One node, two edges']],
      o: { g: { s: 'good', sub: '~15 lines · 41/45' }, custom: { s: 'good', sub: '~70 lines · 41/45' } }, f: [['one', 'g', 'good'], ['mw', 'g', 'acc2'], ['g', 'custom', 'dim', 'same score']], m: ['15 vs 70', 'both', 'same', 'more in custom'] },
    { tag: 'PROBLEM', n: 'Bending it', h: 'When the prebuilt agent starts to fight you',
      p: ['Policy says every answer must first search the policy base. In the prebuilt agent, searching is the model’s choice: on 6% of questions it answers from memory and skips the search.', 'You can push with prompts and middleware, but a rule that must **always** happen belongs in the graph as a step, not in the model’s judgment.'],
      c: ['warn', 'Don’t bend the prebuilt agent with ever more complex hooks. Writing the graph is often clearer.'],
      o: { g: { s: 'bad', sub: 'skips search 6% of the time' }, mw: { c: ['force search?', 'prompt hacks', 'more hooks…'], bad: [0, 1, 2] } }, f: [['one', 'g', 'good'], ['mw', 'g', 'bad', 'fighting it']], d: ['- Mandatory step not guaranteed'], m: ['15', 'hooks', '!94% compliant', 'low'] },
    { tag: 'TRADE-OFF', n: 'Go custom', h: 'When to go custom',
      p: ['Need a mandatory retrieval step, an approval gate wired to specific tools, a reflection loop, several agents, or state beyond messages? Write your own StateGraph and reuse `ToolNode` inside it.', 'The prebuilt agent is a great default, not a ceiling.'],
      c: ['tip', 'A common path: prototype with create_agent, measure with evals, then rewrite only the part that needs control.'],
      o: { g: { s: '', sub: 'model ⇄ tools' }, mw: { c: ['summarise history', 'human approval', 'call limits'], bad: [] }, custom: { s: 'good', sub: 'retrieve → agent ⇄ tools' } }, f: [['g', 'custom', 'good', 'rewrite the part that needs control']], m: ['70', 'full', '100% search', 'high'] },
    { tag: 'CONCEPT', n: 'Migrating', h: 'Migrating from create_react_agent',
      p: ['Older code (and many tutorials) use `create_react_agent` from `langgraph.prebuilt`. It still works in LangGraph 1.x but is deprecated in favour of `create_agent` from `langchain.agents`.', 'Most changes are renames: `prompt=` becomes `system_prompt=`, and `pre_model_hook` / `post_model_hook` become middleware.'],
      c: ['tip', 'Interviewers may ask about either. Know that both build the same tool-calling loop on LangGraph.'],
      table: [['create_react_agent (old)', 'create_agent (1.x)'], ['from langgraph.prebuilt', 'from langchain.agents'], ['prompt=…', 'system_prompt=…'], ['pre_model_hook (trim)', 'Summarisation / custom middleware'], ['interrupt_before=["tools"]', 'Human-in-the-loop middleware'], ['response_format=Schema', 'response_format=Schema']],
      o: { one: { t: 'create_react_agent(model, tools, prompt=…)\n→ create_agent(model, tools, system_prompt=…)' } }, f: [['one', 'g', 'acc2', 'rename']], m: ['same', 'same', 'same', 'same'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When not to use an agent at all',
      p: ['If the steps are fixed, a workflow graph (previous lesson) or plain LCEL beats any agent. If there is a single tool that is always needed, call it in code first.', 'Interview angle: "prebuilt or custom?" Answer with the requirements that force control (mandatory steps, gates, multiple agents), and show you would start simple and measure.'],
      c: ['key', 'Workflow if you can draw it; create_agent if the model must choose tools; custom graph when the agent needs guaranteed structure.'],
      table: [['Need', 'Use'], ['Fixed steps', 'Workflow graph / LCEL'], ['Chat agent with tools', 'create_agent'], ['+ memory, typed answer', 'checkpointer, response_format'], ['+ approvals, limits, summaries', 'Middleware'], ['Mandatory steps, many agents', 'Custom StateGraph + ToolNode']],
      show: ['one', 'g', 'custom'], o: { one: { t: 'Can you draw it? → workflow\nModel picks tools? → create_agent' } }, f: [['one', 'g', 'dim'], ['one', 'custom', 'dim']], m: ['—', '—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: prebuilt vs custom',
      table: [['Need', 'Use'], ['Chat agent with tools', 'create_agent'], ['Memory', 'checkpointer / store'], ['Typed final answer', 'response_format'], ['Identity, settings', 'context_schema + context='], ['Approvals, summaries, limits', 'Middleware'], ['Extra steps, gates', 'Custom graph + ToolNode']],
      c: ['tip', 'Prototype with prebuilt, then customise where evals show you need to.'],
      show: ['one', 'mw', 'g', 'custom'], o: { one: { t: 'agent = create_agent(model, tools, system_prompt=..., checkpointer=...)' }, g: { s: 'good', sub: 'model ⇄ tools' } }, f: [['one', 'g', 'good'], ['mw', 'g', 'acc2'], ['g', 'custom', 'acc2', 'when needed']], m: ['15', 'hooks', 'most needs', 'medium'] },
  ],
  code: { title: 'LANGCHAIN 1.x · create_agent', src: `from dataclasses import dataclass
from pydantic import BaseModel
from langchain.agents import create_agent
from langchain.agents.middleware import HumanInTheLoopMiddleware, SummarizationMiddleware
from langgraph.checkpoint.memory import InMemorySaver      # Postgres saver in production

class Answer(BaseModel):
    answer: str
    sources: list[str]

@dataclass
class Context:
    user_id: str

agent = create_agent(
    "anthropic:claude-sonnet-5-5",
    tools=[search_policies, get_order, refund_order],
    system_prompt="You are Acme's support agent. Cite sources.",
    response_format=Answer,
    context_schema=Context,
    checkpointer=InMemorySaver(),
    middleware=[
        SummarizationMiddleware(model="anthropic:claude-haiku-5-5"),   # long threads
        HumanInTheLoopMiddleware(interrupt_on={"refund_order": True}),  # approve refunds
    ],
)
out = agent.invoke({"messages": [{"role": "user", "content": "Return order 4411?"}]},
                   {"configurable": {"thread_id": "u7"}}, context=Context(user_id="u7"))
print(out["structured_response"])` },
  quiz: [
    ['What does ToolNode do?', ['Calls the LLM', 'Executes tool calls and returns ToolMessages', 'Stores memory'], 1, 'It runs the requested tools.'],
    ['You need approval before refunds in a create_agent agent. Simplest option?', ['Raise the temperature', 'Human-in-the-loop middleware on that tool', 'A second model'], 1, 'Middleware can pause before chosen tool calls.'],
    ['Every answer MUST search the policy base first. Best design?', ['Prompt the prebuilt agent harder', 'A custom graph with a mandatory retrieve node', 'More middleware hooks'], 1, 'Rules that must always happen belong in the graph, not the model’s judgment.'],
  ],
},
};
