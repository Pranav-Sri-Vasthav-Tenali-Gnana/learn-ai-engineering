// Test Yourself bank · m15
export default {
'lg-state-graphs': [
  ['m', 'Why can’t a linear chain express an agent?', ['Chains are too slow', 'An agent loops (model → tools → model…), and a chain has no cycles', 'Chains cannot call tools', 'Chains have no state'], 1, 'LangGraph adds cycles.'],
  ['m', 'What three pieces make up a LangGraph app?', ['Prompt, model, parser', 'State, nodes and edges, compiled into a runnable', 'Loader, splitter, store', 'Tools, memory, UI'], 1, 'Nodes do work, edges decide what runs next, state carries data.'],
  ['m', 'How is graph state typically defined?', ['As a JSON file', 'As a TypedDict (or Pydantic model or dataclass)', 'As a global variable', 'As a prompt'], 1, 'Every node reads state and returns updates.'],
  ['m', 'What does `MessagesState` provide?', ['A database', 'A `messages` list with a reducer that appends new messages', 'A vector store', 'A tool registry'], 1, 'The add_messages reducer appends instead of overwriting.'],
  ['m', 'What does the `add_messages` reducer do?', ['Overwrites the list', 'Appends new messages (and updates existing ones by id)', 'Sorts messages', 'Deletes old messages automatically'], 1, 'Plain keys overwrite; reducers decide how updates merge.'],
  ['m', 'What does a node return?', ['The whole new state', 'A partial update: only the keys it changes', 'A string', 'The next node name'], 1, 'LangGraph merges updates into state.'],
  ['m', 'What does the prebuilt `ToolNode` do?', ['Calls the model', 'Executes tool calls in the last message and returns ToolMessages', 'Routes to END', 'Stores history'], 1, 'It is the tools half of the loop.'],
  ['m', 'How should you test a node?', ['Only through the whole graph', 'Call the function with a hand-made state dict', 'Only in LangSmith', 'You cannot'], 1, 'Nodes are plain Python functions.'],
  ['m', 'After `agent`, what does the router check?', ['The token count', 'Whether the last message has tool calls: if so go to tools, otherwise END', 'The user id', 'The time'], 1, '`tools_condition` does exactly this.'],
  ['m', 'Where do decisions live in a graph?', ['In normal edges', 'In conditional edges: `add_conditional_edges("agent", router)`', 'In the checkpointer', 'In compile()'], 1, 'Routers inspect state and choose the next node.'],
  ['m', 'Which edge creates the agent loop?', ['agent → END', 'tools → agent', 'START → tools', 'END → agent'], 1, 'After tools run, the model sees the results and decides again.'],
  ['m', 'How do you cap the number of steps a run may take?', ['max_tokens', '`recursion_limit` in the config', 'A smaller model', 'Fewer tools'], 1, 'Hitting the limit raises a recursion error.'],
  ['m', 'What does `builder.compile()` produce?', ['A Python file', 'A Runnable you can invoke or stream', 'A Docker image', 'A prompt'], 1, 'Compile is also where a checkpointer is attached.'],
  ['m', 'What does `stream_mode="updates"` show?', ['Only the final answer', 'One update per node as it finishes', 'Token counts', 'Nothing until the end'], 1, 'Watch each node fire.'],
  ['m', 'What is a super-step?', ['A long node', 'A round in which all ready nodes run together and their updates are merged into state', 'A retry', 'A checkpoint'], 1, 'LangGraph executes in super-steps.'],
  ['m', 'A node must update state AND choose the next node. Use…', ['A conditional edge', '`Command(update={...}, goto="tools")`', 'A reducer', 'recursion_limit'], 1, 'One object both updates and routes.'],
  ['m', 'When should you prefer a conditional edge over Command?', ['Never', 'When the routing rule is separate and reusable', 'When the node computes the decision itself', 'Only for END'], 1, 'Command fits decisions that are part of the node’s own logic.'],
  ['m', 'In a RAG workflow graph (retrieve → grade → rewrite | generate → check), where should conditional edges go?', ['Between every pair of nodes', 'Only at real decision points', 'Nowhere', 'Only at START'], 1, 'Predictable graphs are debuggable graphs.'],
  ['m', 'A standard tool-calling agent with no special control needs. Simplest option?', ['A custom StateGraph', '`create_agent`, which is itself a LangGraph graph', 'A while loop', 'LCEL only'], 1, 'Write your own graph when you need control.'],
  ['m', 'A run raises a recursion error at the limit. Most likely bug?', ['The model', 'The router never sends the run to END', 'The checkpointer', 'The tools are slow'], 1, 'Check the router first.'],
  ['o', `def agent(state):
    msgs = state["messages"]
    if len(msgs) == 1:
        return {"messages": [{"role": "ai", "tool_calls": ["weather"]}]}
    return {"messages": [{"role": "ai", "tool_calls": []}]}
def tools(state):
    return {"messages": [{"role": "tool", "content": "31C"}]}
def router(state):
    return "tools" if state["messages"][-1].get("tool_calls") else "END"
state = {"messages": [{"role": "user"}]}
node, path = "agent", []
while node != "END":
    path.append(node)
    upd = agent(state) if node == "agent" else tools(state)
    state["messages"] += upd["messages"]
    node = router(state) if node == "agent" else "agent"
print(path, len(state["messages"]))`, ["['agent', 'tools', 'agent'] 4", "['agent', 'tools'] 3", "['agent', 'tools', 'agent', 'tools'] 5", "['agent'] 2"], 0, 'tools → agent closes the loop; no tool calls ends it.'],
  ['o', `def add_messages(current, update):
    return current + update
def overwrite(current, update):
    return update
print(add_messages(["hi"], ["hello"]), overwrite(["hi"], ["hello"]))`, ["['hi', 'hello'] ['hello']", "['hello'] ['hi', 'hello']", "['hi', 'hello'] ['hi', 'hello']", "['hi'] ['hello']"], 0, 'Reducers append; plain keys overwrite.'],
  ['o', `state = {"messages": ["u1"], "attempts": 0}
update = {"attempts": 1}
merged = {**state, **update}
print(merged)`, ["{'messages': ['u1'], 'attempts': 1}", "{'attempts': 1}", "{'messages': ['u1'], 'attempts': 0}", "{'messages': [], 'attempts': 1}"], 0, 'A partial update changes only its keys.'],
  ['o', `def tools_condition(state):
    last = state["messages"][-1]
    return "tools" if last.get("tool_calls") else "__end__"
print(tools_condition({"messages": [{"tool_calls": [1]}]}), tools_condition({"messages": [{"content": "done"}]}))`, ['tools __end__', '__end__ tools', 'tools tools', '__end__ __end__'], 0, 'Tool calls route to tools; otherwise the run ends.'],
  ['o', `def run(router, limit):
    steps = 0
    node = "agent"
    while node != "END":
        steps += 1
        if steps > limit:
            return "GraphRecursionError"
        node = router(node)
    return steps
print(run(lambda n: "tools" if n == "agent" else "agent", 25))`, ['GraphRecursionError', '25', '2', 'END'], 0, 'A router that never returns END hits the recursion limit.'],
  ['o', `msgs = [1]
updates_per_step = [[2], [3], [4, 5]]
for step in updates_per_step:
    msgs += step
print(len(updates_per_step), len(msgs))`, ['3 5', '3 4', '5 3', '4 5'], 0, 'Three super-steps grow state from 1 message to 5.'],
  ['o', `class Command:
    def __init__(self, update, goto):
        self.update, self.goto = update, goto
def classify(state):
    label = "billing" if "refund" in state["q"] else "tech"
    return Command(update={"label": label}, goto=label + "_agent")
c = classify({"q": "refund please"})
print(c.update, c.goto)`, ["{'label': 'billing'} billing_agent", "{'label': 'tech'} tech_agent", "{'label': 'billing'} billing", "{} billing_agent"], 0, 'Command updates state and picks the next node in one return.'],
  ['o', `edges = {"START": ["retrieve"], "retrieve": ["grade"], "grade": ["generate", "rewrite"], "rewrite": ["retrieve"], "generate": ["END"]}
decisions = [n for n, outs in edges.items() if len(outs) > 1]
print(decisions)`, ["['grade']", "['grade', 'rewrite']", "['retrieve', 'grade']", '[]'], 0, 'Conditional edges only where a real decision is made.'],
  ['o', `def draw(edges):
    lines = ["graph TD"]
    for a, outs in edges.items():
        for b in outs:
            lines.append("  " + a + " --> " + b)
    return lines
print(len(draw({"agent": ["tools", "END"], "tools": ["agent"]})))`, ['4', '3', '2', '5'], 0, 'One Mermaid line per edge plus the header.'],
  ['o', `updates = []
def stream(nodes, state):
    for name, fn in nodes:
        upd = fn(state)
        state.update(upd)
        yield {name: upd}
for u in stream([("agent", lambda s: {"n": 1}), ("tools", lambda s: {"n": s["n"] + 1})], {}):
    updates.append(u)
print(updates)`, ["[{'agent': {'n': 1}}, {'tools': {'n': 2}}]", "[{'n': 1}, {'n': 2}]", "[{'tools': {'n': 2}}]", "[{'agent': {'n': 1}}, {'tools': {'n': 1}}]"], 0, 'stream_mode="updates" yields one update per node.'],
  ['o', `ready = {"step1": ["a"], "step2": ["b", "c"], "step3": ["d"]}
print(len(ready), sum(len(v) for v in ready.values()))`, ['3 4', '4 3', '3 3', '1 4'], 0, 'Nodes that are ready together run in one super-step.'],
  ['o', `def recursion_ok(steps_needed, limit=25):
    return steps_needed <= limit
print(recursion_ok(7), recursion_ok(30), recursion_ok(30, limit=50))`, ['True False True', 'True True True', 'False False True', 'True False False'], 0, 'Raise recursion_limit only when a run legitimately needs more steps.'],
  ['t', 'Why does LangGraph exist when LCEL chains already compose components?', 'Agents need cycles: call the model, run tools, call the model again until done. LCEL expresses directed acyclic flows only.\nLangGraph models the app as state plus nodes plus edges, including conditional edges and loops, and adds checkpointing, interrupts, streaming and tracing. It is the runtime under create_agent.'],
  ['t', 'Explain state and reducers in a LangGraph graph.', 'State is a typed schema (TypedDict, Pydantic or dataclass) shared by all nodes. Each node returns a partial update, which LangGraph merges key by key.\nBy default a key is overwritten. A reducer, declared with Annotated, decides how updates merge: add_messages appends messages and updates existing ones by id, operator.add concatenates lists or sums numbers.'],
  ['t', 'Describe the tool-calling agent loop as a graph.', 'An agent node calls the model with state["messages"] and returns the reply. A conditional edge (tools_condition) checks the last message: tool calls go to a ToolNode, otherwise to END. The ToolNode runs the tools and returns ToolMessages.\nA normal edge from tools back to agent closes the loop, so the model sees results and decides again. recursion_limit caps the number of steps.'],
  ['t', 'Compare conditional edges and Command.', 'A conditional edge attaches a separate router function to a node; the router reads state and returns the next node name. It suits reusable rules such as tools_condition.\nCommand(update=..., goto=...) is returned by a node to update state and choose the next node in one step. It suits decisions that are part of the node’s own work and handoffs between agents.'],
  ['t', 'What are super-steps and why do they matter?', 'LangGraph runs in rounds: all nodes whose inputs are ready run together in a super-step, then their updates are merged into state before the next round.\nThis gives parallelism for free when several nodes are ready, defines when checkpoints are written, and explains why two parallel nodes writing the same key need a reducer.'],
  ['t', 'How do you debug a LangGraph run?', 'Stream with stream_mode="updates" (or inspect a LangSmith trace) to see which node ran, what it returned and how state changed at each super-step. Draw the graph with get_graph().draw_mermaid() to check the wiring.\nTest nodes individually with hand-made state dicts, and when a run hits the recursion limit check the router first.'],
  ['t', 'Why use LangGraph instead of a hand-written while loop?', 'A while loop works for a demo, but LangGraph gives checkpointing (resume, memory per thread), interrupts for human approval, streaming of node updates and tokens, tracing, recursion limits and parallel execution, all without extra code.\nThe graph also documents the control flow explicitly, which makes it easier to test and change.'],
  ['t', 'How should a RAG workflow be modelled as a graph?', 'Make deterministic steps explicit nodes and edges (retrieve, grade, generate, check grounding) and put conditional edges only at real decision points, such as whether the documents are relevant enough or a rewrite is needed.\nThis keeps the flow predictable, cheaper and easier to test than letting a model choose every step.'],
  ['t', 'When is a custom graph more than you need?', 'A straight pipeline (prompt → model → parser, or a fixed RAG chain) is clearer in LCEL, and a standard tool-calling agent is one call to create_agent.\nWrite your own graph when you need control: mandatory steps, approval gates, custom loops, several agents or inspectable persistence.'],
  ['t', 'How would you plan a LangGraph app before coding it?', 'Draw it on paper: boxes for steps, diamonds for decisions, arrows for edges, and list what each step reads and writes. That gives the state schema, nodes and edges.\nThen code it one to one, test each node with hand-made state, and decide which keys need reducers because several nodes write them.'],
  ['c', 'A tiny state graph runner', 'Write `class Graph` with `add_node(name, fn)`, `add_edge(a, b)`, `add_conditional_edges(a, router)` and `invoke(state, start, limit=25)`. Running a node calls `fn(state)` which returns a partial update merged into a copy of state. The next node comes from the router (if one is set for that node, called with the new state) or the normal edge. Stop when the next node is `"END"` and return the state. Raise `RecursionError` if more than `limit` nodes would run.', `class Graph:
    def __init__(self):
        self.nodes = {}

    def add_node(self, name, fn):
        self.nodes[name] = fn`, `g = Graph()
g.add_node("agent", lambda s: {"calls": s["calls"] + 1, "done": s["calls"] >= 2})
g.add_node("tools", lambda s: {"results": s["results"] + ["r"]})
g.add_conditional_edges("agent", lambda s: "END" if s["done"] else "tools")
g.add_edge("tools", "agent")
start = {"calls": 0, "results": [], "done": False}
out = g.invoke(start, "agent")
assert out == {"calls": 3, "results": ["r", "r"], "done": True}
assert start == {"calls": 0, "results": [], "done": False}
loop = Graph()
loop.add_node("a", lambda s: {})
loop.add_edge("a", "a")
try:
    loop.invoke({}, "a", limit=5)
    assert False
except RecursionError:
    pass`, `class Graph:
    def __init__(self):
        self.nodes, self.edges, self.routers = {}, {}, {}

    def add_node(self, name, fn):
        self.nodes[name] = fn

    def add_edge(self, a, b):
        self.edges[a] = b

    def add_conditional_edges(self, a, router):
        self.routers[a] = router

    def invoke(self, state, start, limit=25):
        state, node, steps = dict(state), start, 0
        while node != "END":
            steps += 1
            if steps > limit:
                raise RecursionError("recursion limit reached")
            state = {**state, **self.nodes[node](state)}
            node = self.routers[node](state) if node in self.routers else self.edges[node]
        return state`],
  ['c', 'tools_condition and a ToolNode', 'Write `tools_condition(state)` returning `"tools"` if the last message in `state["messages"]` has a non-empty `"tool_calls"` list, else `"END"`. Write `tool_node(state, tools)` that runs every call `{"name", "args", "id"}` in the last message’s tool_calls and returns `{"messages": [...]}` with one `{"role": "tool", "tool_call_id": id, "content": str(result)}` per call; if the tool raises, content is `"Error: " + str(e)` (errors go back to the model).', `def tools_condition(state):
    return "END"

def tool_node(state, tools):
    return {"messages": []}`, `s = {"messages": [{"role": "user"}, {"role": "ai", "tool_calls": [{"name": "add", "args": {"a": 1, "b": 2}, "id": "c1"}, {"name": "div", "args": {"a": 1, "b": 0}, "id": "c2"}]}]}
tools = {"add": lambda a, b: a + b, "div": lambda a, b: a / b}
assert tools_condition(s) == "tools"
assert tools_condition({"messages": [{"role": "ai", "tool_calls": []}]}) == "END"
assert tools_condition({"messages": [{"role": "ai"}]}) == "END"
out = tool_node(s, tools)["messages"]
assert out[0] == {"role": "tool", "tool_call_id": "c1", "content": "3"}
assert out[1] == {"role": "tool", "tool_call_id": "c2", "content": "Error: division by zero"}`, `def tools_condition(state):
    last = state["messages"][-1]
    return "tools" if last.get("tool_calls") else "END"

def tool_node(state, tools):
    out = []
    for call in state["messages"][-1].get("tool_calls", []):
        try:
            content = str(tools[call["name"]](**call["args"]))
        except Exception as e:
            content = "Error: " + str(e)
        out.append({"role": "tool", "tool_call_id": call["id"], "content": content})
    return {"messages": out}`],
  ['c', 'Command-style routing', 'Write `run_commands(nodes, start, state, limit=10)`. Each node function returns either a dict (a plain update; then stop) or a tuple `("goto", next_node, update)`. Merge each update into a copy of state; follow `goto` until a node returns a plain dict or `next_node` is `"END"`. Return `(state, path)` where path lists the nodes that ran. Raise `RecursionError` beyond `limit` nodes.', `def run_commands(nodes, start, state, limit=10):
    return state, []`, `nodes = {
    "classify": lambda s: ("goto", "billing" if "refund" in s["q"] else "tech", {"label": "x"}),
    "billing": lambda s: ("goto", "END", {"answer": "billing team"}),
    "tech": lambda s: {"answer": "tech team"},
}
st, path = run_commands(nodes, "classify", {"q": "refund please"})
assert st == {"q": "refund please", "label": "x", "answer": "billing team"}
assert path == ["classify", "billing"]
st, path = run_commands(nodes, "classify", {"q": "crash"})
assert st["answer"] == "tech team" and path == ["classify", "tech"]
try:
    run_commands({"a": lambda s: ("goto", "a", {})}, "a", {}, limit=3)
    assert False
except RecursionError:
    pass`, `def run_commands(nodes, start, state, limit=10):
    state, node, path = dict(state), start, []
    while True:
        if len(path) >= limit:
            raise RecursionError("limit")
        path.append(node)
        out = nodes[node](state)
        if isinstance(out, tuple):
            _, nxt, update = out
            state = {**state, **update}
            if nxt == "END":
                return state, path
            node = nxt
        else:
            state = {**state, **out}
            return state, path`],
],
'lg-reducers': [
  ['m', 'Why design the state schema first?', ['It is required by Python', 'It is the contract between every node in the graph', 'It speeds up the model', 'It replaces edges'], 1, 'Nodes read and write state; its shape drives everything.'],
  ['m', 'What does a node return?', ['The full state', 'A partial update with only the keys it changes', 'Nothing', 'A list of edges'], 1, 'LangGraph merges updates key by key.'],
  ['m', 'What is the default merge for a state key?', ['Append', 'Overwrite with the latest value', 'Sum', 'Ignore'], 1, 'Right for attempts or answer, wrong for accumulating lists.'],
  ['m', 'Two parallel nodes write `docs` with no reducer in the same super-step. Result?', ['The last one wins', 'InvalidUpdateError', 'They are concatenated', 'One is dropped silently'], 1, 'LangGraph cannot pick a winner.'],
  ['m', 'Which keys need a reducer?', ['Every key', 'Keys written by more than one node, or appended to over time', 'Only strings', 'None'], 1, 'Single-value keys are fine with overwrite.'],
  ['m', 'What does `docs: Annotated[list, operator.add]` do?', ['Sorts docs', 'Concatenates each update onto the list', 'Overwrites docs', 'Counts docs'], 1, 'operator.add joins lists.'],
  ['m', 'How can nodes accumulate a total cost?', ['Each node reads and rewrites the total', 'Annotate `cost` with operator.add so each node returns its own cost', 'Use a global variable', 'Store it in messages'], 1, 'The reducer sums the updates.'],
  ['m', 'What is a reducer’s signature?', ['`(state) → node`', '`(current, update) → new value`', '`(node, edge) → bool`', '`() → None`'], 1, 'That is all a reducer is.'],
  ['m', 'You return a message whose id already exists in `messages`. With add_messages…', ['It is appended as a duplicate', 'It replaces the existing message', 'It raises an error', 'It is ignored'], 1, 'Useful for editing a draft.'],
  ['m', 'How do you delete an old message from `messages` state?', ['Return an empty list', 'Return `RemoveMessage(id=…)`', 'Set messages to None', 'Call del in the node'], 1, 'add_messages handles removals.'],
  ['m', 'Why trim history by removal rather than only in the prompt?', ['It is faster to type', 'It keeps the checkpointed state small, not just the prompt', 'Prompts cannot be trimmed', 'Required by LangSmith'], 1, 'Every super-step saves state.'],
  ['m', 'What are custom reducers good for?', ['Calling models', 'Business rules for merging: dedupe by id, keep top 10 by score, latest by timestamp', 'Routing', 'Streaming'], 1, 'Put the merging rule in one place.'],
  ['m', 'Why keep reducers pure and fast?', ['They run once', 'They run on every update to that key', 'They are cached', 'They run on a GPU'], 1, 'Slow reducers slow every step.'],
  ['m', 'Three parallel retrievers return 24 documents with 9 duplicates. A dedupe-and-top-10 reducer gives the generator…', ['24 documents', '10 distinct documents', '15 documents', '9 documents'], 1, 'Reducers also control prompt and checkpoint size.'],
  ['m', 'What does `StateGraph(State, input_schema=InputState, output_schema=OutputState)` achieve?', ['Faster runs', 'Hides internal keys from callers: they send {question} and get {answer, sources}', 'Adds persistence', 'Validates tools'], 1, 'Internals can change without breaking clients.'],
  ['m', 'Older code used `input=` and `output=` on StateGraph. They are now…', ['Removed', '`input_schema=` and `output_schema=`', '`in_state` and `out_state`', '`context_schema`'], 1, 'A rename.'],
  ['m', 'Where should a database connection or user id go?', ['In state', 'In runtime context (context_schema, passed as context= at invoke)', 'In messages', 'In the prompt'], 1, 'Context is read-only, not checkpointed and not model-controlled.'],
  ['m', 'Which statement about runtime context is true?', ['It is checkpointed every step', 'It is read-only and the model cannot change it', 'It is merged with reducers', 'It replaces state'], 1, 'State is what the run produces; context is what it is given.'],
  ['m', 'A team stored 2 MB PDFs in state with a checkpointer. What happened?', ['Nothing unusual', 'A 30-step run wrote about 60 MB per thread and every resume loaded it back', 'The PDFs were compressed away', 'The graph refused to compile'], 1, 'Store ids or URLs, keep blobs elsewhere.'],
  ['m', 'Should every piece of data go into `messages`?', ['Yes, always', 'No; structured keys like docs, plan or approved are easier to route on and test', 'Only tool results', 'Only numbers'], 1, 'Messages are for conversation.'],
  ['o', `import operator
def merge(state, updates, reducers):
    for upd in updates:
        for k, v in upd.items():
            if k in reducers:
                state[k] = reducers[k](state.get(k, [] if k == "docs" else 0), v)
            else:
                state[k] = v
    return state
s = merge({}, [{"docs": ["a"], "cost": 0.002}, {"docs": ["b"], "cost": 0.003}], {"docs": operator.add, "cost": operator.add})
print(s["docs"], round(s["cost"], 3))`, ["['a', 'b'] 0.005", "['b'] 0.003", "['a', 'b'] 0.003", "['a'] 0.005"], 0, 'Reducers concatenate lists and sum numbers.'],
  ['o', `def apply(state, parallel_updates, reducers):
    keys = {}
    for upd in parallel_updates:
        for k in upd:
            keys[k] = keys.get(k, 0) + 1
    for k, n in keys.items():
        if n > 1 and k not in reducers:
            return "InvalidUpdateError: " + k
    return "ok"
print(apply({}, [{"docs": [1]}, {"docs": [2]}, {"plan": "x"}], {}))`, ['InvalidUpdateError: docs', 'ok', 'InvalidUpdateError: plan', "{'docs': [2]}"], 0, 'Two parallel writes to one key need a reducer.'],
  ['o', `def add_messages(current, update):
    out = list(current)
    ids = [m["id"] for m in out]
    for m in update:
        if m.get("remove"):
            out = [x for x in out if x["id"] != m["id"]]
            ids = [x["id"] for x in out]
        elif m["id"] in ids:
            out[ids.index(m["id"])] = m
        else:
            out.append(m)
            ids.append(m["id"])
    return out
cur = [{"id": 1, "t": "hi"}, {"id": 2, "t": "draft"}]
new = add_messages(cur, [{"id": 2, "t": "final"}, {"id": 3, "t": "ok"}, {"id": 1, "remove": True}])
print([m["t"] for m in new])`, ["['final', 'ok']", "['hi', 'draft', 'final', 'ok']", "['draft', 'ok']", "['hi', 'final', 'ok']"], 0, 'Same id replaces, new id appends, RemoveMessage deletes.'],
  ['o', `def top_docs(current, update, n=3):
    seen = {}
    for d in current + update:
        if d["id"] not in seen or d["score"] > seen[d["id"]]["score"]:
            seen[d["id"]] = d
    return sorted(seen.values(), key=lambda d: -d["score"])[:n]
cur = [{"id": "a", "score": 0.9}, {"id": "b", "score": 0.5}]
upd = [{"id": "b", "score": 0.7}, {"id": "c", "score": 0.6}, {"id": "d", "score": 0.4}]
print([(d["id"], d["score"]) for d in top_docs(cur, upd)])`, ["[('a', 0.9), ('b', 0.7), ('c', 0.6)]", "[('a', 0.9), ('c', 0.6), ('b', 0.5)]", "[('a', 0.9), ('b', 0.5), ('b', 0.7)]", "[('a', 0.9), ('b', 0.7), ('d', 0.4)]"], 0, 'A custom reducer dedupes by id and keeps the top n.'],
  ['o', `retrievers, per, dup = 3, 8, 9
total = retrievers * per
distinct = total - dup
print(total, distinct, min(distinct, 10))`, ['24 15 10', '24 15 15', '8 15 10', '24 9 10'], 0, 'The reducer decides what the next node carries.'],
  ['o', `full = {"question": "q", "docs": ["d"], "attempts": 2, "answer": "a", "sources": ["s"]}
output_keys = ["answer", "sources"]
print({k: full[k] for k in output_keys})`, ["{'answer': 'a', 'sources': ['s']}", "{'question': 'q', 'answer': 'a'}", '{}', "{'answer': 'a'}"], 0, 'output_schema returns only what callers need.'],
  ['o', `def node(state, context):
    return {"answer": "orders for user " + str(context["user_id"])}
print(node({"question": "my orders?"}, {"user_id": 7, "db": "conn"}))`, ["{'answer': 'orders for user 7'}", "{'answer': 'orders for user None'}", "{'user_id': 7}", "{'answer': 'orders for user conn'}"], 0, 'Identity comes from runtime context, not state or the model.'],
  ['o', `steps, mb_per_step = 30, 2
print(steps * mb_per_step, "MB")`, ['60 MB', '32 MB', '2 MB', '15 MB'], 0, 'State is checkpointed after every super-step.'],
  ['o', `import json
state = {"doc_ids": ["s3://bucket/a.pdf"], "plan": ["search", "answer"]}
print(len(json.dumps(state)) < 100, json.loads(json.dumps(state)) == state)`, ['True True', 'False True', 'True False', 'False False'], 0, 'Lean, serialisable state checkpoints cheaply.'],
  ['o', `msgs = [{"id": i} for i in range(1, 11)]
keep = 4
removals = [{"id": m["id"], "remove": True} for m in msgs[:-keep]]
print(len(removals), removals[-1]["id"])`, ['6 6', '4 4', '6 10', '10 6'], 0, 'A trim node returns removals for the oldest messages.'],
  ['o', `def latest(current, update):
    return update if update["ts"] > current["ts"] else current
print(latest({"ts": 5, "v": "old"}, {"ts": 3, "v": "stale"})["v"], latest({"ts": 5, "v": "old"}, {"ts": 9, "v": "new"})["v"])`, ['old new', 'stale new', 'old old', 'new new'], 0, 'A latest-by-timestamp reducer ignores stale writes.'],
  ['o', `state = {"answer": "draft", "status": "running"}
update = {"answer": "final"}
state.update(update)
print(state)`, ["{'answer': 'final', 'status': 'running'}", "{'answer': ['draft', 'final'], 'status': 'running'}", "{'answer': 'final'}", "{'answer': 'draft', 'status': 'running'}"], 0, 'Single-value keys are fine with overwrite.'],
  ['t', 'Explain how LangGraph merges node updates into state.', 'Each node returns a partial update containing only the keys it changes. LangGraph applies updates key by key: by default the new value overwrites the old one; keys annotated with a reducer (Annotated[type, reducer]) are merged by calling reducer(current, update).\nUpdates from all nodes in a super-step are applied together before the next super-step runs.'],
  ['t', 'What happens when parallel nodes write the same key, and how do you fix it?', 'If two nodes in the same super-step write a key that has no reducer, LangGraph cannot decide which value wins and raises InvalidUpdateError.\nAdd a reducer that combines the updates (operator.add to concatenate, or a custom dedupe/top-k function), or give each branch its own key and merge in a join node.'],
  ['t', 'How does add_messages handle ids, replacement and removal?', 'Every message has an id. add_messages appends messages with new ids, replaces a message whose id already exists (for example editing a draft), and deletes messages for which a RemoveMessage(id=...) is returned.\nThis lets a node trim or summarise history inside the graph so checkpointed state stays small.'],
  ['t', 'Give examples of custom reducers and why they help.', 'Deduplicate documents by id, keep the top 10 by score, merge dictionaries, keep the latest value by timestamp, or sum costs. Each is an (old, new) → merged function.\nThey put the merging rule in one place instead of repeating it in every node, and they control how big prompts and checkpoints get, as in the three-retriever example (10 distinct docs instead of 24).'],
  ['t', 'What are input and output schemas for?', 'StateGraph(State, input_schema=..., output_schema=...) defines what callers may send and what they get back, hiding internal keys such as scratchpads, attempts and intermediate docs.\nClients send {question} and receive {answer, sources}, so you can change internals without breaking them. Older code used input= and output=.'],
  ['t', 'State vs runtime context: what goes where?', 'State holds what the run produces and remembers: messages, docs, plans, answers. It is merged by reducers and checkpointed.\nRuntime context holds what the run is given: user id, tenant, database connections, settings such as which model to use. It is declared with context_schema, passed as context= at invoke, read-only, not checkpointed and not controllable by the model.'],
  ['t', 'Why is state bloat a problem and how do you avoid it?', 'With a checkpointer, state is saved after every super-step and loaded on every resume. Large blobs multiply: 2 MB PDFs over a 30-step run wrote about 60 MB for one thread.\nStore ids or URLs in state and keep files, embeddings and client objects in object storage, the store or runtime context. Keep state serialisable and limited to what nodes need to decide and answer.'],
  ['t', 'When should you not add a reducer, and when not use messages?', 'Single-value keys such as answer or status should overwrite; a reducer there only adds confusion.\nDo not push everything into messages either: structured keys like docs, plan or approved are easier to route on, test and inspect than parsing text out of message history.'],
  ['t', 'How would you answer "how do parallel nodes write to the same key?" in an interview?', 'With a reducer declared on that key, for example Annotated[list, operator.add] or a custom dedupe function, so updates from the same super-step are combined. Without one LangGraph raises InvalidUpdateError.\nAlternatively each branch writes its own key and a join node merges them. Mention that reducers also bound prompt and checkpoint size.'],
  ['t', 'Why are most LangGraph bugs state bugs?', 'Every node communicates only through state, so unclear key names, missing reducers, overwritten lists, oversized blobs or secrets placed in state show up as wrong routing, lost data, errors or slow resumes.\nDesign state first, name keys clearly, add reducers deliberately, separate input/output/private schemas and runtime context, and keep it lean.'],
  ['c', 'Merge updates with reducers', 'Write `apply_updates(state, updates, reducers)` where `updates` is a list of dicts produced in one super-step. Return a new state. For a key with a reducer, fold every update’s value in with `reducers[key](current, value)` (use the state’s current value; the key is guaranteed to exist). For a key without a reducer, if more than one update writes it raise `ValueError("InvalidUpdateError: <key>")`; otherwise overwrite. Do not mutate `state`.', `def apply_updates(state, updates, reducers):
    for u in updates:
        state.update(u)
    return state`, `import operator
s = {"docs": [], "cost": 0.0, "answer": None}
r = {"docs": operator.add, "cost": operator.add}
out = apply_updates(s, [{"docs": ["a"], "cost": 1.5}, {"docs": ["b"], "cost": 2.0, "answer": "x"}], r)
assert out == {"docs": ["a", "b"], "cost": 3.5, "answer": "x"}
assert s == {"docs": [], "cost": 0.0, "answer": None}
try:
    apply_updates(s, [{"answer": "a"}, {"answer": "b"}], r)
    assert False
except ValueError as e:
    assert str(e) == "InvalidUpdateError: answer"`, `def apply_updates(state, updates, reducers):
    counts = {}
    for u in updates:
        for k in u:
            counts[k] = counts.get(k, 0) + 1
    for k, n in counts.items():
        if n > 1 and k not in reducers:
            raise ValueError("InvalidUpdateError: " + k)
    out = dict(state)
    for u in updates:
        for k, v in u.items():
            out[k] = reducers[k](out[k], v) if k in reducers else v
    return out`],
  ['c', 'An add_messages reducer', 'Write `add_messages(current, update)` for messages that are dicts with an `"id"`. For each message in `update` in order: if it has `"remove": True`, delete the message with that id (ignore if absent); if its id exists, replace that message in place; otherwise append it. Return a new list without mutating `current`.', `def add_messages(current, update):
    return current + update`, `cur = [{"id": 1, "t": "hi"}, {"id": 2, "t": "draft"}]
out = add_messages(cur, [{"id": 2, "t": "final"}, {"id": 3, "t": "ok"}, {"id": 1, "remove": True}, {"id": 99, "remove": True}])
assert out == [{"id": 2, "t": "final"}, {"id": 3, "t": "ok"}]
assert cur == [{"id": 1, "t": "hi"}, {"id": 2, "t": "draft"}]
assert add_messages([], [{"id": 5, "t": "x"}]) == [{"id": 5, "t": "x"}]`, `def add_messages(current, update):
    out = list(current)
    for m in update:
        idx = next((i for i, x in enumerate(out) if x["id"] == m["id"]), None)
        if m.get("remove"):
            if idx is not None:
                out.pop(idx)
        elif idx is not None:
            out[idx] = m
        else:
            out.append(m)
    return out`],
  ['c', 'Dedupe and top-k reducer', 'Write `make_top_k(k)` returning a reducer `(current, update)` over lists of `{"id", "score"}`. Combine both lists, keep one entry per id (the one with the highest score; on equal scores keep the earlier one), and return the top `k` sorted by score descending (ties keep first-seen order).', `def make_top_k(k):
    def reducer(current, update):
        return current + update
    return reducer`, `top3 = make_top_k(3)
cur = [{"id": "a", "score": 0.9}, {"id": "b", "score": 0.5}]
upd = [{"id": "b", "score": 0.7}, {"id": "c", "score": 0.6}, {"id": "d", "score": 0.6}]
assert top3(cur, upd) == [{"id": "a", "score": 0.9}, {"id": "b", "score": 0.7}, {"id": "c", "score": 0.6}]
assert make_top_k(10)([], [{"id": "x", "score": 1}, {"id": "x", "score": 1}]) == [{"id": "x", "score": 1}]
assert make_top_k(2)([], []) == []`, `def make_top_k(k):
    def reducer(current, update):
        best, order = {}, []
        for d in current + update:
            if d["id"] not in best:
                best[d["id"]] = d
                order.append(d["id"])
            elif d["score"] > best[d["id"]]["score"]:
                best[d["id"]] = d
        ranked = sorted(order, key=lambda i: -best[i]["score"])
        return [best[i] for i in ranked[:k]]
    return reducer`],
],
'lg-workflows': [
  ['m', 'What distinguishes a workflow from an agent?', ['Workflows use no models', 'In a workflow you decide the path; in an agent the model decides', 'Agents are cheaper', 'Workflows cannot branch'], 1, 'Prefer workflows when the path is known.'],
  ['m', 'Why prefer workflows when the path is known?', ['They are more creative', 'They are cheaper, faster and more predictable', 'They need no state', 'They avoid edges'], 1, 'Fewer model decisions, fewer surprises.'],
  ['m', 'In a prompt chain (outline → write → polish), what does a gate do?', ['Speeds up the model', 'Stops bad intermediate output from flowing on, e.g. "outline must have 3–6 sections"', 'Caches results', 'Adds tools'], 1, 'Gates are conditional edges to END or a fix-up node.'],
  ['m', 'What is the benefit of splitting one big prompt into chained steps?', ['Fewer tokens always', 'Each step gets a small, focused prompt', 'No model calls needed', 'Automatic parallelism'], 1, 'Focused prompts are easier to get right and test.'],
  ['m', 'How does the routing pattern work?', ['Every branch runs', 'A router node classifies the request and a conditional edge sends it to the matching specialist', 'The user chooses', 'Random selection'], 1, 'Use structured output on a small model.'],
  ['m', 'Where should low-confidence or unknown classes go?', ['A random specialist', 'A general fallback branch', 'END with no answer', 'All branches'], 1, 'Do not guess a specialist.'],
  ['m', 'How do you run several nodes in parallel?', ['Use threads in each node', 'Add edges from one node to several; they run in the same super-step', 'Use Command', 'Use a reducer'], 1, 'Fan-out is just multiple edges.'],
  ['m', 'When does a join node with edges from three parallel nodes run?', ['After the first finishes', 'After all three have finished', 'Before them', 'Never'], 1, 'It waits for every incoming branch.'],
  ['m', 'Three independent checks take 0.9 s, 1.2 s and 0.6 s. In parallel, the wait is about…', ['2.7 s', '1.2 s', '0.9 s', '0.6 s'], 1, 'The slowest branch sets the wait.'],
  ['m', 'Does running the three checks in parallel change their cost?', ['It triples it', 'No: same calls, same cost, less waiting', 'It halves it', 'It removes model calls'], 1, 'Parallelism saves time, not tokens.'],
  ['m', 'Parallel nodes write to the same key. What do you need?', ['Command', 'A reducer on that key', 'A bigger recursion limit', 'A checkpointer'], 1, 'Otherwise InvalidUpdateError.'],
  ['m', 'The number of parallel branches depends on runtime data. Use…', ['Fixed edges', '`Send`, returned from a conditional edge', 'A while loop in a node', 'recursion_limit'], 1, 'Send = dynamic fan-out.'],
  ['m', 'What does `[Send("summarise", {"doc": d}) for d in docs]` do?', ['Summarises sequentially', 'Runs one instance of summarise per document, in parallel, each with its own input', 'Sends an email', 'Stores docs'], 1, 'A reducer on the results key collects outputs.'],
  ['m', 'Map-reduce over 400 docs fails with 429 errors. First fix?', ['Use a bigger model', 'Cap concurrency with `max_concurrency` in the run config', 'Remove the reducer', 'Raise recursion_limit'], 1, '400 simultaneous calls overwhelm the provider.'],
  ['m', 'The 400 summaries are too long for one combine call. What do you do?', ['Truncate randomly', 'Reduce in stages: combine groups of 20, then combine the group summaries', 'Skip the combine step', 'Use a smaller chunk size'], 1, 'Hierarchical reduction fits the context window.'],
  ['m', 'What does the evaluator–optimizer loop need to stay safe?', ['A larger model', 'A cap on iterations, e.g. attempts < 3 in the router', 'Parallel graders', 'No state'], 1, 'Without a cap it can loop forever.'],
  ['m', 'Where does the evaluator–optimizer pattern fit best?', ['Open-ended chat', 'Tasks with a checkable standard: translations, SQL, reports', 'Image generation only', 'Routing'], 1, 'The grader needs criteria.'],
  ['m', 'How does orchestrator–worker differ from map-reduce?', ['It has no workers', 'A planner model decides the subtasks; in map-reduce your code decides the items', 'It never uses Send', 'It is sequential'], 1, 'The model chooses what; the graph fixes how.'],
  ['m', 'What should the orchestrator’s planner return?', ['Free text', 'Structured output: a list of subtasks, with a capped length', 'Tool calls only', 'A score'], 1, 'Typed, bounded plans are dispatchable.'],
  ['m', 'You keep adding branches for cases the model could handle and the order depends on findings. What now?', ['Add more branches', 'Consider a small tool-calling agent instead', 'Remove state', 'Use more gates'], 1, 'If you cannot draw it, build an agent.'],
  ['o', `def gate(outline):
    return "write" if 3 <= len(outline) <= 6 else "fix_outline"
print(gate(["intro", "body"]), gate(["a", "b", "c", "d"]))`, ['fix_outline write', 'write write', 'write fix_outline', 'fix_outline fix_outline'], 0, 'A gate routes bad intermediate output to a fix-up step.'],
  ['o', `def route(label, confidence):
    specialists = {"billing", "tech", "sales"}
    if label not in specialists or confidence < 0.7:
        return "general"
    return label
print([route("billing", 0.9), route("tech", 0.5), route("legal", 0.95)])`, ["['billing', 'general', 'general']", "['billing', 'tech', 'legal']", "['billing', 'tech', 'general']", "['general', 'general', 'general']"], 0, 'Unknown or low-confidence classes go to the fallback.'],
  ['o', `checks = {"policy": 0.9, "order": 1.2, "fraud": 0.6}
decide = 0.4
print(round(sum(checks.values()) + decide, 1), round(max(checks.values()) + decide, 1))`, ['3.1 1.6', '2.7 1.2', '3.1 1.2', '1.6 3.1'], 0, 'Parallel branches wait for the slowest only.'],
  ['o', `class Send:
    def __init__(self, node, arg):
        self.node, self.arg = node, arg
def fan_out(state):
    return [Send("summarise", {"doc": d}) for d in state["docs"]]
sends = fan_out({"docs": ["a", "b", "c"]})
print(len(sends), sends[2].arg)`, ["3 {'doc': 'c'}", "1 {'doc': 'c'}", "3 {'doc': 'a'}", "3 c"], 0, 'One Send per item, each with its own input.'],
  ['o', `import operator
summaries = []
for doc in ["a", "bb", "ccc"]:
    summaries = operator.add(summaries, [doc.upper()])
print(summaries)`, ["['A', 'BB', 'CCC']", "['CCC']", "['a', 'bb', 'ccc']", "'ABBCCC'"], 0, 'A reducer on the results key collects each worker’s output.'],
  ['o', `import math
docs, max_conc = 400, 20
waves = math.ceil(docs / max_conc)
print(waves)`, ['20', '400', '21', '8'], 0, 'max_concurrency runs the fan-out in waves.'],
  ['o', `def reduce_in_stages(items, group):
    stages = 0
    while len(items) > 1:
        items = ["S(" + str(len(items[i:i + group])) + ")" for i in range(0, len(items), group)]
        stages += 1
    return stages, items
print(reduce_in_stages(list(range(400)), 20))`, ["(2, ['S(20)'])", "(1, ['S(400)'])", "(20, ['S(20)'])", "(2, ['S(400)'])"], 0, '400 → 20 group summaries → 1 final summary.'],
  ['o', `scores = [0.55, 0.72, 0.91]
def loop(threshold=0.8, max_attempts=3):
    attempts = 0
    for s in scores:
        attempts += 1
        if s >= threshold or attempts >= max_attempts:
            return attempts, s
print(loop(), loop(threshold=0.95))`, ['(3, 0.91) (3, 0.91)', '(2, 0.72) (3, 0.91)', '(3, 0.91) (1, 0.55)', '(1, 0.55) (3, 0.91)'], 0, 'The loop stops at the threshold or the attempt cap.'],
  ['o', `def router(state):
    if state["score"] >= 0.8:
        return "END"
    if state["attempts"] >= 3:
        return "END"
    return "generate"
print([router({"score": s, "attempts": a}) for s, a in [(0.5, 1), (0.5, 3), (0.9, 1)]])`, ["['generate', 'END', 'END']", "['generate', 'generate', 'END']", "['END', 'END', 'END']", "['generate', 'END', 'generate']"], 0, 'Always cap iterations in the routing function.'],
  ['o', `plan = ["pricing", "risks", "timeline", "team", "budget", "legal", "appendix"]
cap = 5
tasks = plan[:cap]
print(len(tasks), tasks[-1])`, ['5 budget', '7 appendix', '5 legal', '5 team'], 0, 'Cap the planner’s list before dispatching workers.'],
  ['o', `edges = {"START": ["policy", "order", "fraud"], "policy": ["decide"], "order": ["decide"], "fraud": ["decide"]}
incoming = {}
for a, outs in edges.items():
    for b in outs:
        incoming[b] = incoming.get(b, 0) + 1
print(incoming["decide"], len(edges["START"]))`, ['3 3', '1 3', '3 1', '4 3'], 0, 'The join node waits for all three incoming branches.'],
  ['o', `patterns = {"chain": "fixed", "routing": "classifier", "parallel": "fixed", "map-reduce": "data", "evaluator": "grader", "orchestrator": "planner"}
print(sorted(k for k, v in patterns.items() if v == "fixed"))`, ["['chain', 'parallel']", "['parallel']", "['chain', 'parallel', 'routing']", "['chain']"], 0, 'Some patterns have fully fixed paths; others let a model decide one thing.'],
  ['t', 'Workflow or agent: how do you choose?', 'If you can draw the steps in advance, build a workflow: you decide the path and models work inside fixed steps, which is cheaper, faster and more predictable.\nIf the order of steps really depends on what each step finds, or you keep adding branches for cases the model could handle, a small tool-calling agent may be simpler. Many systems mix both.'],
  ['t', 'Describe the prompt-chain-with-gates pattern.', 'Break a task into sequential steps (outline, write, polish), each with a focused prompt. Between steps, a gate (plain code or a cheap model check) validates the intermediate output, such as "the outline has 3–6 sections".\nThe gate is a conditional edge: pass continues, fail routes to END or a fix-up node, so bad output does not flow downstream.'],
  ['t', 'How does the routing pattern work in LangGraph?', 'A router node classifies the request with structured output on a small model, writing a label (and confidence) to state. A conditional edge maps the label to a specialist node or subgraph with its own prompt and tools.\nUnknown or low-confidence labels go to a general fallback branch rather than a random specialist.'],
  ['t', 'Explain parallel fan-out and join.', 'Add edges from one node to several; LangGraph runs them in the same super-step in parallel. A join node with edges from all of them runs after every branch finishes.\nThe wait is the slowest branch instead of the sum (1.2 s instead of 2.7 s in the refund example), at the same cost. Branches writing the same key need a reducer.'],
  ['t', 'What is Send and when do you use it?', 'Send(node, input) lets a conditional edge return a list of node invocations whose number is known only at runtime, such as one per document or sub-question. LangGraph runs them in parallel, each with its own input, and a reducer on the results key collects outputs.\nIt implements map-reduce and orchestrator–worker patterns.'],
  ['t', 'What limits does map-reduce at scale hit, and how do you handle them?', 'Concurrency: hundreds of simultaneous model calls trigger 429 rate limits, so cap max_concurrency in the run config. Context: hundreds of summaries are too long for one combine call, so reduce in stages, combining groups and then group summaries.\nAlso add retries with backoff and track cost, since every item is a model call.'],
  ['t', 'Describe the evaluator–optimizer loop.', 'A generator produces a draft, a grader node scores it against explicit criteria and writes feedback; the router loops back to the generator with the feedback if the score is below threshold, otherwise finishes.\nKeep an attempts counter in state and cap iterations in the router. It suits tasks with a checkable standard, like translation, SQL or reports.'],
  ['t', 'How does orchestrator–worker differ from map-reduce?', 'In map-reduce your code decides the items to fan out over. In orchestrator–worker a planner model decides the subtasks (for example the sections a report needs), Send dispatches one worker per subtask and a synthesiser merges results.\nThe model chooses what to do while the graph fixes how. Use structured output for the plan and cap its length.'],
  ['t', 'Why make most of a graph explicit edges rather than model decisions?', 'Explicit edges are deterministic, cheaper and easy to test; each model-driven decision adds cost, latency and a source of variance.\nPut model routing only where a real decision needs judgement (classify, grade, plan) and keep the rest fixed. Predictable graphs are debuggable graphs.'],
  ['t', 'How would you present workflow patterns in an interview?', 'Name the pattern (prompt chain with gates, routing, parallel fan-out, map-reduce with Send, evaluator–optimizer, orchestrator–worker), say why its path is fixed, and point out where the model still decides: the classifier, the grader or the planner.\nMention the limits you would add: iteration caps, concurrency caps, staged reduction and fallback branches.'],
  ['c', 'Parallel fan-out timing', 'Write `schedule(branches, max_concurrency)` where `branches` is a list of `(name, seconds)`. Branches start in list order; at most `max_concurrency` run at once, and a waiting branch starts as soon as any running one finishes. Return the total wall-clock time rounded to 2 decimals (0 for no branches).', `def schedule(branches, max_concurrency):
    return sum(s for _, s in branches)`, `b = [("policy", 0.9), ("order", 1.2), ("fraud", 0.6)]
assert schedule(b, 3) == 1.2
assert schedule(b, 1) == 2.7
assert schedule(b, 2) == 1.5
assert schedule([], 4) == 0
assert schedule([("a", 1.0)] * 400, 20) == 20.0`, `import heapq

def schedule(branches, max_concurrency):
    running = []
    for _, secs in branches:
        start = 0.0
        if len(running) >= max_concurrency:
            start = heapq.heappop(running)
        heapq.heappush(running, start + secs)
    return round(max(running), 2) if running else 0`],
  ['c', 'Map-reduce with staged reduction', 'Write `map_reduce(docs, summarise, combine, group)` where `summarise(doc)` returns a string and `combine(list_of_strings)` returns one string. Summarise every doc, then repeatedly combine consecutive groups of at most `group` items until one remains. Return `(final, stages)` where `stages` counts combine rounds. If there are no docs return `("", 0)`; a single doc still gets one combine round.', `def map_reduce(docs, summarise, combine, group):
    return combine([summarise(d) for d in docs]), 1`, `summ = lambda d: d[0]
comb = lambda xs: "(" + "".join(xs) + ")"
final, stages = map_reduce(["apple", "banana", "cherry", "date", "egg"], summ, comb, 2)
assert final == "(((ab)(cd))((e)))"
assert stages == 3
assert map_reduce(["x"], summ, comb, 5) == ("(x)", 1)
assert map_reduce([], summ, comb, 5) == ("", 0)
f, s = map_reduce(["d"] * 400, summ, lambda xs: "s", 20)
assert (f, s) == ("s", 2)`, `def map_reduce(docs, summarise, combine, group):
    if not docs:
        return "", 0
    items = [summarise(d) for d in docs]
    stages = 0
    while True:
        items = [combine(items[i:i + group]) for i in range(0, len(items), group)]
        stages += 1
        if len(items) == 1:
            return items[0], stages`],
  ['c', 'Evaluator–optimizer loop', 'Write `optimise(task, generate, grade, threshold=0.8, max_attempts=3)`. Call `generate(task, feedback)` (feedback starts as `None`), then `grade(draft)` which returns `(score, feedback)`. Stop when the score reaches the threshold or after `max_attempts` drafts. Return `{"draft", "score", "attempts", "passed"}` for the best-scoring draft seen (earliest on ties), where `attempts` is the number of drafts generated and `passed` says whether the best score met the threshold.', `def optimise(task, generate, grade, threshold=0.8, max_attempts=3):
    d = generate(task, None)
    s, _ = grade(d)
    return {"draft": d, "score": s, "attempts": 1, "passed": s >= threshold}`, `scores = iter([0.5, 0.85, 0.99])
seen = []
def gen(task, fb):
    seen.append(fb)
    return "draft" + str(len(seen))
def grade(d):
    s = next(scores)
    return s, "improve " + d
assert optimise("t", gen, grade) == {"draft": "draft2", "score": 0.85, "attempts": 2, "passed": True}
assert seen == [None, "improve draft1"]
scores = iter([0.6, 0.4, 0.5])
seen = []
assert optimise("t", gen, grade) == {"draft": "draft1", "score": 0.6, "attempts": 3, "passed": False}`, `def optimise(task, generate, grade, threshold=0.8, max_attempts=3):
    feedback, best, attempts = None, None, 0
    while attempts < max_attempts:
        draft = generate(task, feedback)
        attempts += 1
        score, feedback = grade(draft)
        if best is None or score > best[1]:
            best = (draft, score)
        if score >= threshold:
            break
    return {"draft": best[0], "score": best[1], "attempts": attempts, "passed": best[1] >= threshold}`],
],
'lg-prebuilt': [
  ['m', 'What does `create_agent(model, tools)` build?', ['A plain LCEL chain', 'The model ⇄ tools loop as a compiled LangGraph graph', 'A REST server', 'A vector store'], 1, 'Ready to invoke or stream.'],
  ['m', 'Where does `create_agent` come from in 1.x?', ['langgraph.prebuilt', '`langchain.agents`', 'langchain-classic', 'langsmith'], 1, 'create_react_agent in langgraph.prebuilt is the older version.'],
  ['m', 'Which model argument forms does create_agent accept?', ['Only a class', 'A string like "anthropic:claude-sonnet-5-5" or a chat model object', 'Only an API key', 'Only a local path'], 1, 'Strings are resolved like init_chat_model.'],
  ['m', 'Which option sets the agent’s instructions?', ['prompt_template=', '`system_prompt=`', 'instructions=', 'preamble='], 1, 'Formerly prompt= on create_react_agent.'],
  ['m', 'What gives a create_agent agent memory per thread?', ['store=', '`checkpointer=`', 'response_format=', 'context_schema='], 1, 'The checkpointer saves state per thread_id.'],
  ['m', 'What does `store=` add?', ['Per-thread memory', 'Long-term memory across threads', 'Tool validation', 'Tracing'], 1, 'The store holds memories beyond one conversation.'],
  ['m', 'How do you get a typed final answer from create_agent?', ['Parse the last message', '`response_format=Schema`, read from `result["structured_response"]`', 'Add a dummy tool', 'Use a regex'], 1, 'The agent returns a validated object.'],
  ['m', 'How should tools get the user id in a create_agent agent?', ['From the model’s arguments', 'From runtime context passed with `context=` at invoke time', 'From the system prompt', 'From a global'], 1, 'Identity must not come from the model.'],
  ['m', 'Where does middleware hook into the agent loop?', ['Only at startup', 'Before and after each model call, around the model call, and around each tool call', 'Only on errors', 'Only in the UI'], 1, 'Fixed hook points around the loop.'],
  ['m', 'You need approval before refunds in a create_agent agent. Simplest option?', ['Rewrite as a custom graph', 'Built-in human-approval middleware for the refund tool', 'Ask in the system prompt', 'Remove the tool'], 1, 'Middleware pauses for approval before chosen tools.'],
  ['m', 'Which is a built-in middleware capability?', ['Training the model', 'Summarising long histories', 'Building vector indexes', 'Deploying the app'], 1, 'Also approval and call limits.'],
  ['m', 'What does `ToolNode` do?', ['Calls the model', 'Runs tool calls (in parallel) and returns ToolMessages', 'Routes to END', 'Stores memory'], 1, 'From langgraph.prebuilt, reusable in custom graphs.'],
  ['m', 'By default, what does ToolNode do when a tool raises?', ['Crashes the graph', 'Returns the error to the model as a message', 'Retries forever', 'Silently drops the call'], 1, 'The model can react to the error.'],
  ['m', 'A support agent with 4 tools, memory, typed answer and refund approval: create_agent + middleware vs custom StateGraph?', ['Prebuilt fails the evals', 'About 15 vs 70 lines, same eval score; prebuilt is less code, custom makes every edge explicit', 'Custom is always shorter', 'They behave differently'], 1, 'Choose by how much the flow will need to bend later.'],
  ['m', 'Every answer MUST search the policy base first. Best design?', ['A stronger system prompt', 'A custom graph with a mandatory retrieval step before the agent', 'More middleware hooks', 'A bigger model'], 1, 'Rules that must always happen belong in the graph.'],
  ['m', 'In the prebuilt agent, how often did the model skip the policy search?', ['Never', 'On about 6% of questions', 'Always', 'Only on greetings'], 1, 'Searching was the model’s choice.'],
  ['m', 'Which requirement pushes you to a custom StateGraph?', ['A system prompt', 'A mandatory step, an approval gate wired to specific tools, several agents or state beyond messages', 'Using one tool', 'Streaming tokens'], 1, 'The prebuilt agent is a default, not a ceiling.'],
  ['m', 'Migrating from `create_react_agent`, what does `prompt=` become?', ['`instructions=`', '`system_prompt=`', '`template=`', 'It is removed'], 1, 'Most changes are renames.'],
  ['m', 'What replaces `pre_model_hook` and `post_model_hook`?', ['Callbacks', 'Middleware', 'Reducers', 'Command'], 1, 'Hooks became middleware in create_agent.'],
  ['m', 'The steps are fixed and a single tool is always needed. Best approach?', ['create_agent', 'A workflow graph or LCEL that calls the tool in code', 'A multi-agent system', 'A custom agent with reflection'], 1, 'No agent needed when nothing must be decided.'],
  ['o', `def create_agent(model, tools, system_prompt=None, checkpointer=None, response_format=None):
    return {"nodes": ["model", "tools"] if tools else ["model"], "memory": checkpointer is not None, "typed": response_format is not None}
print(create_agent("anthropic:claude-sonnet-5-5", ["get_order"], checkpointer="mem"))`, ["{'nodes': ['model', 'tools'], 'memory': True, 'typed': False}", "{'nodes': ['model'], 'memory': True, 'typed': False}", "{'nodes': ['model', 'tools'], 'memory': False, 'typed': False}", "{'nodes': ['model', 'tools'], 'memory': True, 'typed': True}"], 0, 'Options switch on memory and typed answers without graph code.'],
  ['o', `threads = {}
def invoke(msg, thread_id):
    threads.setdefault(thread_id, []).append(msg)
    return len(threads[thread_id])
invoke("hi", "t1"); invoke("refund?", "t1"); invoke("hello", "t2")
print(invoke("and Pune?", "t1"), len(threads))`, ['3 2', '4 2', '1 3', '3 3'], 0, 'A checkpointer keeps history per thread.'],
  ['o', `def get_orders(context):
    return "orders for " + str(context["user_id"])
def invoke(question, context):
    return get_orders(context)
print(invoke("my orders, user_id=99", {"user_id": 7}))`, ['orders for 7', 'orders for 99', 'orders for None', 'orders for user_id=99'], 0, 'Tools read identity from runtime context, not the message.'],
  ['o', `log = []
def middleware(name):
    def before(state):
        log.append("before:" + name)
    def after(state):
        log.append("after:" + name)
    return before, after
b, a = middleware("summarise")
b({}); log.append("model"); a({})
print(log)`, ["['before:summarise', 'model', 'after:summarise']", "['model', 'before:summarise', 'after:summarise']", "['before:summarise', 'after:summarise', 'model']", "['model']"], 0, 'Middleware wraps each model call.'],
  ['o', `NEEDS_APPROVAL = {"refund"}
def tool_middleware(call, approved):
    if call["name"] in NEEDS_APPROVAL and not approved:
        return "paused for approval"
    return "ran " + call["name"]
print(tool_middleware({"name": "get_order"}, False), "|", tool_middleware({"name": "refund"}, False), "|", tool_middleware({"name": "refund"}, True))`, ['ran get_order | paused for approval | ran refund', 'paused for approval | paused for approval | ran refund', 'ran get_order | ran refund | ran refund', 'ran get_order | paused for approval | paused for approval'], 0, 'Approval middleware pauses only the chosen tools.'],
  ['o', `def call_limit(max_calls):
    count = {"n": 0}
    def check():
        count["n"] += 1
        return count["n"] <= max_calls
    return check
ok = call_limit(3)
print([ok() for _ in range(5)])`, ['[True, True, True, False, False]', '[True, True, True, True, True]', '[False, False, False, True, True]', '[True, True, False, False, False]'], 0, 'A call-limit middleware stops runaway loops.'],
  ['o', `from concurrent.futures import ThreadPoolExecutor
def tool_node(calls, tools):
    with ThreadPoolExecutor() as ex:
        results = list(ex.map(lambda c: tools[c["name"]](**c["args"]), calls))
    return [{"tool_call_id": c["id"], "content": str(r)} for c, r in zip(calls, results)]
tools = {"sq": lambda x: x * x}
print(tool_node([{"name": "sq", "args": {"x": 3}, "id": "a"}, {"name": "sq", "args": {"x": 4}, "id": "b"}], tools))`, ["[{'tool_call_id': 'a', 'content': '9'}, {'tool_call_id': 'b', 'content': '16'}]", "[{'tool_call_id': 'b', 'content': '16'}, {'tool_call_id': 'a', 'content': '9'}]", "[{'tool_call_id': 'a', 'content': 9}, {'tool_call_id': 'b', 'content': 16}]", "['9', '16']"], 0, 'ToolNode runs calls in parallel and keeps them matched by id.'],
  ['o', `def safe_tool(fn, **args):
    try:
        return fn(**args)
    except Exception as e:
        return "Error: " + type(e).__name__ + ": " + str(e)
print(safe_tool(lambda order_id: {"A1": "shipped"}[order_id], order_id="Z9"))`, ["Error: KeyError: 'Z9'", 'Error: Z9', 'KeyError', 'None'], 0, 'Errors go back to the model as messages instead of crashing.'],
  ['o', `prebuilt, custom = 15, 70
passed, tasks = 41, 45
print(round(custom / prebuilt, 1), str(round(passed / tasks * 100)) + "%")`, ['4.7 91%', '4.6 91%', '4.7 41%', '0.2 91%'], 0, 'Same eval score, very different amount of code.'],
  ['o', `import random
random.seed(1)
skipped = sum(1 for _ in range(1000) if random.random() < 0.06)
print(40 <= skipped <= 80)`, ['True', 'False', '60', '0.06'], 0, 'If the model chooses, it will sometimes skip a mandatory step.'],
  ['o', `def run(question, retrieve, agent):
    docs = retrieve(question)
    return agent(question, docs)
calls = []
print(run("refund?", lambda q: calls.append("retrieve") or ["policy-1"], lambda q, d: "answer using " + d[0]), calls)`, ["answer using policy-1 ['retrieve']", "answer using policy-1 []", "None ['retrieve']", "answer using policy-1 ['retrieve', 'retrieve']"], 0, 'A mandatory step in code always runs.'],
  ['o', `renames = {"prompt": "system_prompt", "pre_model_hook": "middleware", "post_model_hook": "middleware"}
old_kwargs = {"prompt": "Be brief.", "tools": ["t"]}
new_kwargs = {renames.get(k, k): v for k, v in old_kwargs.items()}
print(new_kwargs)`, ["{'system_prompt': 'Be brief.', 'tools': ['t']}", "{'prompt': 'Be brief.', 'tools': ['t']}", "{'system_prompt': 'Be brief.'}", "{'middleware': 'Be brief.', 'tools': ['t']}"], 0, 'Migrating from create_react_agent is mostly renames.'],
  ['t', 'What does create_agent give you out of the box?', 'A compiled LangGraph graph implementing the model ⇄ tools loop, accepting a model string or object and a list of tools. Options cover most chat agents: system_prompt, checkpointer for per-thread memory, store for long-term memory, response_format for a typed final answer in structured_response, and context_schema for runtime context such as the user id.\nIt can be invoked or streamed like any LangGraph graph.'],
  ['t', 'What is agent middleware and what is it used for?', 'Middleware wraps the agent loop at fixed points: before and after each model call, around the model call, and around each tool call. Built-in middleware covers summarising long histories, pausing for human approval before chosen tools and limiting model or tool calls.\nCustom middleware can trim messages, switch to a cheaper model for short threads or redact data before it reaches the model, without rewriting the graph.'],
  ['t', 'How do ToolNode and tools_condition help in custom graphs?', 'ToolNode(tools) runs all tool calls in the last AI message, in parallel, returns ToolMessages matched by id, and by default turns tool errors into messages for the model. tools_condition routes to the tools node when there are tool calls and to END otherwise.\nReusing them lets you write a custom graph around the standard loop, adding guardrails, mandatory retrieval or approval nodes.'],
  ['t', 'Compare a prebuilt agent with a hand-written graph for the same task.', 'In the lesson a support agent with four tools, thread memory, a typed answer and refund approval was about 15 lines with create_agent plus middleware and about 70 as a custom StateGraph, and both passed 41 of 45 eval tasks.\nThe prebuilt version is less code to maintain; the custom one makes the refund gate and every edge explicit and is easier to bend. Choose by how much the flow will need to change.'],
  ['t', 'Why should a mandatory rule be a graph step rather than a prompt instruction?', 'In a prebuilt agent, calling a tool is the model’s choice. Even with strong prompts it sometimes skips it: on 6% of questions in the lesson it answered from memory without searching the policy base.\nPutting retrieval as a fixed node before the agent guarantees it runs every time. Prompts and middleware influence behaviour; graph structure enforces it.'],
  ['t', 'When should you move from create_agent to a custom graph?', 'When you need guaranteed structure: a mandatory step, an approval gate wired to specific tools, a reflection loop, several agents, or state beyond messages, and middleware is becoming complex.\nA common path is to prototype with create_agent, measure with evals, then rewrite only the part that needs control, reusing ToolNode inside the custom graph.'],
  ['t', 'How do you migrate from create_react_agent?', 'create_react_agent from langgraph.prebuilt still works in LangGraph 1.x but is deprecated in favour of create_agent from langchain.agents. Most changes are renames: prompt= becomes system_prompt=, and pre_model_hook / post_model_hook become middleware.\nBoth build the same tool-calling loop on LangGraph, so behaviour carries over; re-run your evals after migrating.'],
  ['t', 'How should identity and permissions reach tools in a prebuilt agent?', 'Declare a context_schema and pass identity at invoke time with context=; tools read the user id or tenant from the runtime context. The model never sees or sets those values, so a prompt-injected model cannot act on another user’s data.\nCombine that with approval middleware for risky tools and permission checks inside each tool.'],
  ['t', 'When should you not use an agent at all?', 'When the steps are fixed: a workflow graph or plain LCEL is cheaper, faster and more predictable. When a single tool is always needed, call it in code first rather than hoping the model calls it.\nUse an agent only when the model must choose which tools to call and in what order.'],
  ['t', 'How would you answer "prebuilt or custom?" in an interview?', 'Start from requirements: if a standard tool loop with memory, a typed answer and some approvals is enough, use create_agent with middleware. If there are mandatory steps, approval gates on specific tools, multiple agents or custom state, write a StateGraph and reuse ToolNode.\nSay you would start simple, measure with evals, and add control only where evals or policy require it.'],
  ['c', 'A minimal create_agent loop', 'Write `run_agent(model, tools, question, max_steps=5)`. Messages start as `[{"role": "user", "content": question}]`. Each step call `model(messages)` which returns `{"role": "ai", "content": str, "tool_calls": [...]}`; append it. If it has no tool calls, return `{"answer": content, "messages": messages}`. Otherwise run each call `{"name", "args", "id"}` and append `{"role": "tool", "tool_call_id": id, "content": str(result)}` (or `"Error: " + str(e)` if it raises). If `max_steps` model calls pass without a final answer, raise `RuntimeError("step limit")`.', `def run_agent(model, tools, question, max_steps=5):
    return {"answer": "", "messages": []}`, `def model(msgs):
    if msgs[-1]["role"] == "user":
        return {"role": "ai", "content": "", "tool_calls": [{"name": "weather", "args": {"city": "Pune"}, "id": "c1"}]}
    return {"role": "ai", "content": "Pune is " + msgs[-1]["content"], "tool_calls": []}
out = run_agent(model, {"weather": lambda city: "31C"}, "Weather in Pune?")
assert out["answer"] == "Pune is 31C"
assert [m["role"] for m in out["messages"]] == ["user", "ai", "tool", "ai"]
loop = lambda msgs: {"role": "ai", "content": "", "tool_calls": [{"name": "weather", "args": {"city": "x"}, "id": "c"}]}
try:
    run_agent(loop, {"weather": lambda city: "1C"}, "q", max_steps=3)
    assert False
except RuntimeError as e:
    assert str(e) == "step limit"
bad = run_agent(model, {"weather": lambda city: 1 / 0}, "q")
assert bad["answer"] == "Pune is Error: division by zero"`, `def run_agent(model, tools, question, max_steps=5):
    messages = [{"role": "user", "content": question}]
    for _ in range(max_steps):
        reply = model(messages)
        messages.append(reply)
        if not reply.get("tool_calls"):
            return {"answer": reply["content"], "messages": messages}
        for call in reply["tool_calls"]:
            try:
                content = str(tools[call["name"]](**call["args"]))
            except Exception as e:
                content = "Error: " + str(e)
            messages.append({"role": "tool", "tool_call_id": call["id"], "content": content})
    raise RuntimeError("step limit")`],
  ['c', 'Approval middleware', 'Write `with_approval(tools, needs_approval, approve)` returning a new dict of tools. Tools whose name is in `needs_approval` are wrapped: before running, call `approve(name, kwargs)`; if it returns `False`, return the string `"Denied: <name> needs approval"` without running the tool. Other tools are returned unchanged.', `def with_approval(tools, needs_approval, approve):
    return tools`, `ran = []
tools = {"get_order": lambda order_id: "shipped", "refund": lambda order_id, amount: ran.append(order_id) or "refunded"}
asked = []
def approve(name, kwargs):
    asked.append((name, kwargs))
    return kwargs["amount"] <= 50
t = with_approval(tools, {"refund"}, approve)
assert t["get_order"] is tools["get_order"]
assert t["refund"](order_id="A1", amount=20) == "refunded"
assert t["refund"](order_id="A2", amount=500) == "Denied: refund needs approval"
assert ran == ["A1"]
assert asked == [("refund", {"order_id": "A1", "amount": 20}), ("refund", {"order_id": "A2", "amount": 500})]`, `def with_approval(tools, needs_approval, approve):
    out = {}
    for name, fn in tools.items():
        if name in needs_approval:
            def wrapped(_name=name, _fn=fn, **kwargs):
                if not approve(_name, kwargs):
                    return "Denied: " + _name + " needs approval"
                return _fn(**kwargs)
            out[name] = wrapped
        else:
            out[name] = fn
    return out`],
  ['c', 'Mandatory retrieval before the agent', 'Write `make_pipeline(retrieve, agent, k=3)` returning `answer(question)`. It always calls `retrieve(question)` first, keeps the first `k` docs, and calls `agent(question, docs)`. If retrieval returns nothing, return `"No policy found for this question."` without calling the agent. The function must also record how many times retrieval ran in `answer.retrievals` (an int attribute starting at 0).', `def make_pipeline(retrieve, agent, k=3):
    def answer(question):
        return agent(question, [])
    return answer`, `def retrieve(q):
    return ["p1", "p2", "p3", "p4"] if "refund" in q else []
agent_calls = []
def agent(q, docs):
    agent_calls.append(docs)
    return "answer from " + ",".join(docs)
a = make_pipeline(retrieve, agent)
assert a.retrievals == 0
assert a("refund window?") == "answer from p1,p2,p3"
assert a("weather?") == "No policy found for this question."
assert a.retrievals == 2
assert agent_calls == [["p1", "p2", "p3"]]`, `def make_pipeline(retrieve, agent, k=3):
    def answer(question):
        answer.retrievals += 1
        docs = retrieve(question)[:k]
        if not docs:
            return "No policy found for this question."
        return agent(question, docs)
    answer.retrievals = 0
    return answer`],
],
};
