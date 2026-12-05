// Test Yourself · Module 17 (Lang 5) · LangGraph Multi-agent
export default {
'lg-multi-agent': [
  ['m', 'In LangGraph, what is an “agent” structurally?', ['A special server process', 'A node, or a compiled graph used as a node (a subgraph)', 'A separate LangChain package', 'A prompt template'], 1, 'Agents are nodes; a subgraph can have its own model ⇄ tools loop inside.'],
  ['m', 'What is the first question to ask before building a multi-agent system?', ['Which vector DB to use', 'Do we need more than one agent at all?', 'How many agents can we afford?', 'Supervisor or swarm?'], 1, 'Multi-agent adds tokens, latency and failure modes; it must earn them.'],
  ['m', 'Which symptom is a good reason to split one agent into several?', ['The system prompt is 200 tokens', 'Tools and instructions conflict, and one context gets noisy (e.g. 25 tools, search results while writing)', 'You want it to sound advanced', 'The model is slow'], 1, 'Split by skill when tool choice and context quality degrade.'],
  ['m', 'How does a supervisor typically choose the next agent?', ['Randomly', 'A model call with structured output naming the next agent or FINISH, then `Command(goto=choice)`', 'Round robin', 'By keyword match only'], 1, 'Structured output keeps the routing decision parseable and constrained.'],
  ['m', 'What does `Command(goto="analyst", update={...})` do?', ['Only updates state', 'Routes to a node and updates state in one step', 'Calls an external API', 'Ends the graph'], 1, 'Command combines control flow and a state change.'],
  ['m', 'From inside a subgraph, how does a handoff route to a node in the parent graph?', ['`Command(goto=..., graph=Command.PARENT)`', '`interrupt()`', 'Raising an exception', 'It cannot'], 0, 'graph=Command.PARENT tells LangGraph to route in the parent.'],
  ['m', 'Which package provides `create_supervisor`?', ['langgraph-swarm', 'langgraph-supervisor', 'langchain-core', 'langsmith'], 1, 'langgraph-supervisor packages the supervisor pattern.'],
  ['m', 'What is the “subagents as tools” pattern?', ['Agents share one context', 'Each subagent is wrapped as a tool; it runs in a fresh context and returns only its final result to the main agent', 'Tools call agents randomly', 'A swarm without handoffs'], 1, 'Context isolation comes for free; no custom routing needed.'],
  ['m', 'Why do the LangChain v1 docs lead with agents-as-tools?', ['It is the only supported pattern', 'It isolates context naturally and needs no custom routing', 'It is cheapest in every case', 'It removes the need for evals'], 1, 'Reach for explicit graphs when you need fixed ordering, parallelism or human checkpoints.'],
  ['m', 'What distinguishes a swarm from a supervisor?', ['Swarms have more agents', 'Agents hand off directly to each other with no central router, and the active agent is remembered', 'Swarms cannot use tools', 'Supervisors cannot use subgraphs'], 1, 'Peer-to-peer handoffs suit conversations.'],
  ['m', 'Why give subagents private state or pass summaries instead of full transcripts?', ['Security only', 'Keep each agent’s context small and focused; fewer tokens and less confusion', 'LangGraph requires it', 'To disable tracing'], 1, 'Other agents’ tool chatter bloats and confuses contexts.'],
  ['m', 'In the case study, what did the supervisor team cost compared with one 25-tool agent before scoping?', ['10% fewer tokens', 'About 60% more tokens and more latency, for better quality', 'The same tokens', 'Half the latency'], 1, 'After scoping state it fell to about +25% with the same quality.'],
  ['m', 'What is the “telephone game” failure?', ['Agents call each other by phone', 'Each summary between agents drops or distorts a detail, so a later agent states something the source never said', 'A delegation loop', 'Rate limiting'], 1, 'Pass source ids, not just paraphrases, so claims can be checked.'],
  ['m', 'Which two guards stop a supervisor delegation loop?', ['Temperature 0 and a bigger model', 'A `recursion_limit` and a max-handoffs counter', 'More agents', 'Streaming'], 1, 'Bound the number of steps and handoffs explicitly.'],
  ['m', 'What is a cascading error in a multi-agent system?', ['A network timeout', 'One agent’s bad output is trusted by the next and amplified', 'Two agents running in parallel', 'A failed checkpoint'], 1, 'Validate or cite at boundaries between agents.'],
  ['m', 'Why can parallel agents blow up cost?', ['Parallel calls are priced higher', 'Each may re-read the same long context', 'They disable caching by design', 'They must use bigger models'], 1, 'N agents × a long shared context multiplies input tokens.'],
  ['m', 'What should you evaluate in a multi-agent system besides the final output?', ['Font size', 'The routing decisions', 'Only latency', 'Nothing'], 1, 'Wrong routing can hide behind an acceptable final answer.'],
  ['m', 'The steps are always search → analyse → write. Best design?', ['A swarm', 'A fixed workflow graph with model calls in nodes', 'A supervisor with ten agents', 'One agent with 25 tools'], 1, 'No routing decisions are needed, so don’t pay for them.'],
  ['m', 'When is one agent enough?', ['Never in production', 'When 5–8 well-described tools and one context do the job', 'Only for chat', 'When there is no checkpointer'], 1, 'The simplest architecture that passes your evals wins.'],
  ['m', 'How does LangSmith help debug multi-agent runs?', ['It retrains agents', 'It shows each agent as a nested run in the trace', 'It removes loops automatically', 'It merges agents'], 1, 'Nested runs reveal who did what and what each saw.'],
  ['o', `def supervisor(state):
    if not state["findings"]:
        return {"goto": "research"}
    if "analysis" not in state:
        return {"goto": "analyst"}
    return {"goto": "FINISH"}
s = {"findings": []}
path = []
while True:
    cmd = supervisor(s)
    path.append(cmd["goto"])
    if cmd["goto"] == "FINISH":
        break
    if cmd["goto"] == "research":
        s["findings"] = ["f1"]
    else:
        s["analysis"] = "ok"
print(path)`, ["['research', 'analyst', 'FINISH']", "['research', 'FINISH']", "['analyst', 'research', 'FINISH']", "['research', 'research', 'analyst']"], 0, 'The supervisor sees the whole task and routes until it decides to finish.'],
  ['o', `def handoff(state):
    return {"goto": "analyst", "update": {"findings": state["findings"] + ["rev up 12%"]}}
state = {"findings": ["users 3k"]}
cmd = handoff(state)
state.update(cmd["update"])
print(cmd["goto"], state["findings"])`, ["analyst ['users 3k', 'rev up 12%']", "analyst ['rev up 12%']", "research ['users 3k']", "analyst ['users 3k']"], 0, 'A Command-style handoff moves control and updates state together.'],
  ['o', `def research(query):
    ctx = ["system: researcher", "user: " + query]
    ctx += ["tool: result"] * 5
    return "summary of " + query, len(ctx)
main_ctx = ["system: lead", "user: report on EVs"]
result, sub_len = research("EV sales")
main_ctx.append("tool: " + result)
print(len(main_ctx), sub_len)`, ['3 7', '8 7', '3 2', '9 9'], 0, 'As a tool, the subagent works in its own context of 7 messages and the main agent receives only one result message.'],
  ['o', `route = ["research", "analyst", "research", "analyst", "research", "analyst"]
limit = 4
steps = 0
for node in route:
    steps += 1
    if steps > limit:
        print("GraphRecursionError after", limit)
        break
else:
    print("done")`, ['done', 'GraphRecursionError after 4', 'GraphRecursionError after 6', 'GraphRecursionError after 5'], 1, 'A step limit turns an endless delegation loop into a clear error.'],
  ['o', `single = 50_000
team = single * 1.6
scoped = single * 1.25
print(int(team), int(scoped), int(team - scoped))`, ['80000 62500 17500', '80000 62500 30000', '60000 62500 2500', '50000 62500 12500'], 0, 'Scoping state cut the team’s overhead from +60% to +25%.'],
  ['o', `found = {"s1": "revenue 4.2M", "s2": "growth 12%"}
claims = [("growth 12%", "s2"), ("growth 15%", "s2"), ("churn 3%", None)]
bad = [c for c, src in claims if src is None or found.get(src) != c]
print(bad)`, ["['growth 15%', 'churn 3%']", "['churn 3%']", "['growth 15%']", '[]'], 0, 'Checking claims against source ids catches the telephone game: a distorted number and an unsourced fact.'],
  ['o', `tools = {"search_web": "research", "read_pdf": "research", "run_sql": "analyst", "plot": "analyst", "style_check": "writer"}
by_agent = {}
for t, a in tools.items():
    by_agent.setdefault(a, []).append(t)
print({a: len(ts) for a, ts in by_agent.items()})`, ["{'research': 2, 'analyst': 2, 'writer': 1}", "{'research': 5}", "{'writer': 1, 'analyst': 2, 'research': 2}", "{'research': 2, 'analyst': 2}"], 0, 'Splitting by skill gives each agent a short tool list.'],
  ['o', `messages = [("research", "tool", "raw page 1"), ("research", "ai", "summary: X"), ("writer", "ai", "draft")]
shared = [m for a, kind, m in messages if kind != "tool"]
print(shared)`, ["['summary: X', 'draft']", "['raw page 1', 'summary: X', 'draft']", "['raw page 1']", "['draft']"], 0, 'Keeping tool messages private shares only conclusions between agents.'],
  ['o', `def search(x): return x + ["searched"]
def analyse(x): return x + ["analysed"]
def write(x): return x + ["written"]
state = []
for step in (search, analyse, write):
    state = step(state)
print(state, "routing calls:", 0)`, ["['searched', 'analysed', 'written'] routing calls: 0", "['written'] routing calls: 0", "['searched', 'analysed', 'written'] routing calls: 3", "[] routing calls: 0"], 0, 'A fixed workflow needs no model calls to decide who goes next.'],
  ['o', `context_tokens = 30_000
agents = 4
print(context_tokens * agents, context_tokens + agents * 2_000)`, ['120000 38000', '30000 38000', '120000 120000', '34000 38000'], 0, 'Four agents re-reading a 30k context costs 120k input tokens; passing 2k summaries costs far less.'],
  ['o', `ALLOWED = {"research", "analyst", "writer", "FINISH"}
def parse(choice):
    choice = choice.strip()
    if choice not in ALLOWED:
        raise ValueError("bad route: " + choice)
    return choice
print(parse(" writer "))
print(parse("editor"))`, ['writer\nValueError: bad route: editor', 'writer\neditor', ' writer \nValueError: bad route: editor', 'ValueError: bad route: editor'], 0, 'Constrain the supervisor’s output to known agents and reject anything else.'],
  ['o', `single = [6, 7, 5, 6]
team = [8, 7, 8, 9]
avg = lambda xs: sum(xs) / len(xs)
print(avg(single), avg(team))`, ['6.0 8.0', '6 8', '24 32', '6.0 7.5'], 0, 'Compare rubric scores, and always alongside tokens and latency.'],
  ['t', 'When does splitting a single agent into multiple agents make sense, and when is it a mistake?', 'Split when one agent’s job has genuinely different skills whose tools or instructions conflict, when the tool list grows so long that tool choice degrades (say 20+), or when one context fills with material from one sub-task (search results) that hurts another (writing).\nIt is a mistake when steps are always the same (use a fixed workflow), when one agent with 5–8 good tools passes the evals, or when the motivation is that multi-agent sounds advanced. Every extra agent adds tokens, latency and new failure modes like loops and lost details.'],
  ['t', 'Compare the supervisor pattern, agents-as-tools and a swarm.', 'Supervisor: a central node decides with structured output which agent acts next and agents report back; good for decomposing a task and assembling one result, with one place that sees everything. Agents-as-tools: a main agent calls subagents like tools; each runs in a fresh context and returns only its result, giving context isolation with no custom routing; the default in LangChain v1.\nSwarm: agents hand off directly and the active agent is remembered across turns; good for conversations that move between domains, harder to reason about globally.'],
  ['t', 'Explain `Command(goto=..., update=...)` and why it underpins both supervisors and swarms.', 'A node (or a handoff tool) returns a Command that names the next node and the state update to apply, so control flow and data move in one atomic step. With graph=Command.PARENT a node inside a subgraph can route in the parent graph.\nA supervisor returns Command(goto=chosen_agent); a swarm’s transfer_to_x tool returns Command(goto=x, graph=PARENT, update={active_agent: x, ...}). Both patterns are just different policies for who emits the Command.'],
  ['t', 'How would you control token cost in a multi-agent system?', 'Scope state: give subagents private state or run them as tools so they don’t see each other’s tool chatter, and pass curated summaries with source ids in handoffs rather than whole transcripts. Avoid parallel agents each re-reading the same long context; share retrieved material by reference.\nMeasure tokens per task alongside quality and latency, set recursion limits and max-handoff counters to stop loops, and use smaller models for simple roles such as routing.'],
  ['t', 'What are the main failure modes of multi-agent systems and how do you detect them?', 'Telephone game (details distorted across summaries), delegation loops (work bounced between agents), cascading errors (one agent trusts another’s bad output) and cost blow-ups (agents re-reading large contexts).\nDetect them with tracing that shows each agent as a nested run, routing evals with labelled expected agents, claim checks against source ids, and dashboards of tokens and steps per task. Guard with recursion_limit, handoff caps and validation at agent boundaries.'],
  ['t', 'Why pass source ids rather than paraphrased facts between agents?', 'Every summary loses or distorts a little; after two or three hops a writer can confidently state a number the researcher never found. With source ids attached to each finding, the downstream agent can quote the original, and reviewers or automated checks can verify each claim against its source.\nIt also makes failures traceable: an unsupported claim with no id, or with an id whose text differs, is easy to flag.'],
  ['t', 'Describe how you would evaluate a supervisor-based research system.', 'Evaluate the final report with a rubric (accuracy, coverage, citations) using human graders or a calibrated LLM judge on a fixed task set. Separately evaluate routing: for each step, was the right agent chosen, and did the supervisor finish at the right time?\nTrack tokens, latency and steps per task, and compare against a single-agent baseline on the same tasks. A team that scores higher but costs 60% more must justify that trade-off.'],
  ['t', 'What did the one-agent vs supervisor-team case show, and what is the general lesson?', 'On 60 research tasks the supervisor team scored better and picked the wrong tool much less often than a 25-tool single agent, but used about 60% more tokens and more time. Scoping state (summaries in handoffs, private tool messages) brought the overhead down to about 25% with the same quality.\nThe lesson: multi-agent buys quality with tokens and latency, so measure all three before and after, and optimise context sharing before concluding a design is too expensive.'],
  ['t', 'When would you choose explicit graph routing over agents-as-tools?', 'Agents-as-tools leaves ordering to the main model. Choose an explicit graph when the order is fixed or regulated (always verify before writing), when branches should run in parallel, when a human must approve between agents, or when you need deterministic retries and checkpoints at each hand-over.\nExplicit edges also make behaviour easier to test and reason about, at the cost of more wiring.'],
  ['t', 'An interviewer asks: “Design a multi-agent system for research reports.” Outline your answer.', 'Start by questioning the need: maybe a fixed workflow (search → analyse → write) suffices. If tasks vary, use a supervisor (or a lead agent with subagents as tools) with research, analyst and writer roles, each a tested subgraph with a short prompt and a few tools.\nScope state with private tool messages and summaries carrying source ids, cap steps with recursion_limit and max handoffs, trace every run, and evaluate both the report and the routing against a single-agent baseline on cost, latency and quality.'],
  ['c', 'A bounded supervisor loop', 'Write `run_supervisor(decide, agents, state, max_steps)`. Repeatedly call `decide(state)` to get an agent name; if it is `"FINISH"`, return `(state, path)` where `path` lists the agents run in order. Otherwise call `agents[name](state)`, which returns a dict to merge into `state`, and append the name to `path`. If more than `max_steps` agents would run, raise `RuntimeError`. Unknown names raise `KeyError` naturally.', `def run_supervisor(decide, agents, state, max_steps):
    path = []
    while True:
        name = decide(state)
        if name == "FINISH":
            return state, path
        state = agents[name](state)
        path.append(name)`, `agents = {"research": lambda s: {"findings": ["f1"]}, "writer": lambda s: {"draft": "report on " + s["findings"][0]}}
def decide(s):
    if "findings" not in s: return "research"
    if "draft" not in s: return "writer"
    return "FINISH"
st, path = run_supervisor(decide, agents, {"topic": "ev"}, 5)
assert path == ["research", "writer"] and st == {"topic": "ev", "findings": ["f1"], "draft": "report on f1"}
loop = lambda s: "research"
try:
    run_supervisor(loop, agents, {}, 3); raise AssertionError("no RuntimeError")
except RuntimeError:
    pass`, `def run_supervisor(decide, agents, state, max_steps):
    path = []
    while True:
        name = decide(state)
        if name == "FINISH":
            return state, path
        if len(path) >= max_steps:
            raise RuntimeError("too many steps")
        state = {**state, **agents[name](state)}
        path.append(name)`],
  ['c', 'Subagent as a tool', 'Write `make_agent_tool(agent)`. `agent(messages)` takes a list of message strings and returns the full list it ended with. Return a function `tool(task)` that gives the agent a **fresh** context `["task: " + task]` on every call and returns only the agent’s last message.', `def make_agent_tool(agent):
    ctx = []
    def tool(task):
        ctx.append("task: " + task)
        return agent(ctx)
    return tool`, `seen = []
def agent(msgs):
    seen.append(len(msgs))
    return msgs + ["tool: page"] * 3 + ["final: " + msgs[0][6:].upper()]
t = make_agent_tool(agent)
assert t("ev sales") == "final: EV SALES"
assert t("battery cost") == "final: BATTERY COST"
assert seen == [1, 1]`, `def make_agent_tool(agent):
    def tool(task):
        return agent(["task: " + task])[-1]
    return tool`],
  ['c', 'Check claims against sources', 'Write `unsupported(claims, sources)` where `claims` is a list of `(text, source_id)` and `sources` maps id → source text. A claim is supported only if its source id exists and its text appears in that source’s text (case-insensitive). Return the unsupported claim texts in order.', `def unsupported(claims, sources):
    return [t for t, s in claims if s is None]`, `src = {"s1": "Revenue was 4.2M in 2025.", "s2": "Growth hit 12% year on year."}
claims = [("revenue was 4.2m", "s1"), ("Growth hit 15%", "s2"), ("churn 3%", None), ("Growth hit 12%", "s9"), ("growth hit 12%", "s2")]
assert unsupported(claims, src) == ["Growth hit 15%", "churn 3%", "Growth hit 12%"]
assert unsupported([], src) == []`, `def unsupported(claims, sources):
    out = []
    for text, sid in claims:
        body = sources.get(sid)
        if body is None or text.lower() not in body.lower():
            out.append(text)
    return out`],
],
'lg-subgraphs': [
  ['m', 'Why can a compiled graph be added as a node in another graph?', ['It can’t', 'A compiled graph is a Runnable', 'Only on LangGraph Platform', 'Only if it has no tools'], 1, 'Graphs compose like any runnable.'],
  ['m', 'What problem do subgraphs solve in a 30-node, three-team graph?', ['Model accuracy', 'Readability, testing, reuse and team ownership', 'Token cost', 'Streaming'], 1, 'They split a tangle into owned components with contracts.'],
  ['m', 'Three products copied the same research nodes. What happens within a month?', ['Nothing', 'The copies drift: different fixes and graders, nobody knows which is current', 'They merge automatically', 'They get faster'], 1, 'Copied graph logic drifts exactly like copied code.'],
  ['m', 'Parent and child share keys like `messages` and `findings`. How do you add the child?', ['Invoke it via HTTP', '`builder.add_node("research", research_graph)` directly', 'Rename keys first', 'Merge their source files'], 1, 'Shared keys flow in and out automatically.'],
  ['m', 'The child uses different keys (`query`, `results`). How do you integrate it?', ['Rename everything in the parent', 'Invoke it inside a node function, mapping parent state in and the child’s output back', 'Merge both schemas into one', 'It is impossible'], 1, 'Explicit mapping keeps them decoupled.'],
  ['m', 'What do `input_schema` and `output_schema` on a child StateGraph give you?', ['Faster execution', 'A contract: what it accepts and returns, keeping scratch keys private', 'Automatic retries', 'Streaming'], 1, 'Treat them like a function signature.'],
  ['m', 'Which keys of a child with an output schema reach the parent?', ['All of them', 'Only the keys in the output schema', 'None', 'Only messages'], 1, 'Raw search results and grader notes stay private.'],
  ['m', 'How do you see events from inside subgraphs while streaming?', ['It is impossible', 'Pass `subgraphs=True`; events carry a namespace like ("research:4f2a",)', 'Use values mode', 'Add print statements'], 1, 'Namespaces identify the source subgraph.'],
  ['m', 'How do you inspect a child’s state, including interrupts inside it?', ['Query the database directly', '`graph.get_state(cfg, subgraphs=True)`', 'Recompile the child', 'You can’t'], 1, 'get_state with subgraphs=True includes child state.'],
  ['m', 'Where should the checkpointer usually go?', ['On every subgraph separately', 'On the parent; it propagates to subgraphs added as nodes', 'Nowhere', 'Only on the deepest child'], 1, 'One checkpointer covers the whole run.'],
  ['m', 'An `interrupt()` fires inside a child subgraph. How do you continue?', ['Resume the child directly', 'Resume from the parent with `Command(resume=...)`', 'Restart the parent', 'It cannot pause'], 1, 'The whole run pauses and resumes from the parent.'],
  ['m', 'A child is invoked inside a parent node function and interrupts. What happens to that parent node on resume?', ['It continues mid-function', 'It re-runs from the top, so side effects before the child call repeat', 'It is skipped', 'It raises'], 1, 'Same re-run rule as any interrupted node.'],
  ['m', 'When would you compile a child with `checkpointer=True`?', ['Always', 'When the child must keep its own memory across separate calls', 'Never', 'For streaming'], 1, 'Usually the parent’s checkpointer is right.'],
  ['m', 'How do you unit-test a research subgraph?', ['Only through the full app', 'Invoke it alone with a fake or recorded model and assert on its output contract', 'Manually in Studio only', 'You can’t'], 1, 'Its schema is the test boundary.'],
  ['m', 'How does LangSmith show subgraphs?', ['As separate projects', 'As nested runs', 'Not at all', 'As tags'], 1, 'Nesting mirrors the graph structure.'],
  ['m', 'In the 34-node refactor, how was the graph split?', ['By file size', 'Along ownership and contracts: a 6-node parent plus research, billing and reply subgraphs', 'Into 34 subgraphs', 'Randomly'], 1, 'Split along owners and contracts, not just size.'],
  ['m', 'What benefit followed the 34-node refactor?', ['Higher model accuracy', 'Deploy conflicts disappeared and the research subgraph was reused by two products', 'Lower token prices', 'Fewer users'], 1, 'Teams shipped independently.'],
  ['m', 'When are subgraphs overhead?', ['Always', 'A small graph owned by one person: mappings, schemas and nested traces add indirection for no gain', 'In production', 'With Postgres'], 1, 'Use them for reuse and ownership.'],
  ['m', 'What is the problem with subgraphs nested three or more levels deep?', ['They don’t compile', 'Debugging and streaming namespaces become hard to follow', 'They are slower to run', 'They cannot stream'], 1, 'One level covers most systems.'],
  ['m', 'How do subgraphs help multi-agent systems?', ['They remove the need for routing', 'Each agent gets private working memory and can be built and tested alone', 'They share all messages', 'They replace tools'], 1, 'Private state keeps contexts small.'],
  ['o', `def child(inp):
    return {"results": [inp["query"].upper()], "scratch": "grader notes"}
def research_node(parent):
    out = child({"query": parent["topic"]})
    return {"findings": out["results"]}
parent = {"topic": "ev sales", "messages": []}
parent.update(research_node(parent))
print(sorted(parent), parent["findings"])`, ["['findings', 'messages', 'topic'] ['EV SALES']", "['findings', 'messages', 'scratch', 'topic'] ['EV SALES']", "['messages', 'topic'] ['ev sales']", "['findings'] ['EV SALES']"], 0, 'The mapping node returns only findings; the child’s scratch key never reaches the parent.'],
  ['o', `OUTPUT = ("findings",)
internal = {"query": "q", "raw": ["p1", "p2"], "findings": ["f1"]}
print({k: internal[k] for k in OUTPUT})`, ["{'findings': ['f1']}", "{'query': 'q', 'raw': ['p1', 'p2'], 'findings': ['f1']}", "['f1']", '{}'], 0, 'An output schema exposes only its declared keys.'],
  ['o', `parent = {"messages": ["hi"], "plan": "x"}
child_keys = {"messages", "findings"}
child_in = {k: v for k, v in parent.items() if k in child_keys}
child_out = {"messages": child_in["messages"] + ["found 3"], "findings": ["a", "b", "c"]}
parent.update({k: v for k, v in child_out.items() if k in parent})
print(parent)`, ["{'messages': ['hi', 'found 3'], 'plan': 'x'}", "{'messages': ['hi', 'found 3'], 'plan': 'x', 'findings': ['a', 'b', 'c']}", "{'messages': ['hi'], 'plan': 'x'}", "{'messages': ['found 3'], 'plan': 'x'}"], 0, 'Only keys the parent’s schema has flow back; a child key the parent lacks is dropped.'],
  ['o', `ns = ("support:9c1", "research:4f2a")
print(" > ".join(n.split(":")[0].title() for n in ns))`, ['Support > Research', 'support:9c1 > research:4f2a', 'Research > Support', 'Support'], 0, 'A namespace path becomes a breadcrumb for nested progress in the UI.'],
  ['o', `log = []
def parent_node(resume):
    log.append("audit row")
    if resume is None:
        return "child paused"
    return "child done: " + resume
parent_node(None); parent_node("ok")
print(log.count("audit row"))`, ['1', '2', '0', '3'], 1, 'The parent node re-runs from the top on resume, so the side effect before the child call repeats.'],
  ['o', `grader_v1 = lambda s: s >= 0.5
copies = {"app_a": grader_v1, "app_b": grader_v1}
copies["app_a"] = lambda s: s >= 0.7
print([name for name, g in copies.items() if g(0.6)])`, ["['app_b']", "['app_a', 'app_b']", "['app_a']", '[]'], 0, 'Once copies diverge, the same input gets different answers in different products.'],
  ['o', `def research(query):
    return {"findings": [{"text": "x", "source": "s1"}, {"text": "y", "source": None}]}
out = research({"q": "ev"})
missing = [f["text"] for f in out["findings"] if not f["source"]]
print(len(out["findings"]), missing)`, ["2 ['y']", "2 []", "1 ['y']", "2 ['x']"], 0, 'A contract test on the subgraph’s output catches findings without sources.'],
  ['o', `parent_ckpts = []
def run(child_has_own_saver):
    child_ckpts = []
    for step in ["search", "grade"]:
        (child_ckpts if child_has_own_saver else parent_ckpts).append(step)
    return len(child_ckpts)
print(run(False), len(parent_ckpts), run(True), len(parent_ckpts))`, ['0 2 2 2', '2 2 2 4', '0 2 2 4', '0 0 2 2'], 0, 'Without its own saver the child’s steps are recorded in the parent’s history; with one, it keeps a separate history.'],
  ['o', `state = {"next": ["research"], "tasks": [{"name": "research", "state": {"next": ["approve_source"], "interrupt": "ok to cite?"}}]}
child = state["tasks"][0]["state"]
print(state["next"][0], child["next"][0], child["interrupt"])`, ['research approve_source ok to cite?', 'research research ok to cite?', 'approve_source research None', 'research approve_source None'], 0, 'Inspecting with subgraphs=True reveals the interrupt waiting inside the child.'],
  ['o', `parent_nodes, subgraphs = 6, {"research": 10, "billing": 9, "reply": 9}
print(parent_nodes + sum(subgraphs.values()), max(subgraphs, key=subgraphs.get))`, ['34 research', '28 research', '34 billing', '6 reply'], 0, 'A 6-node parent plus three subgraphs still covers all 34 nodes, now owned separately.'],
  ['o', `def to_child(parent):
    return {"query": parent["topic"]}
print(to_child({"topic": "ev"}))
print(to_child({"subject": "ev"}))`, ["{'query': 'ev'}\nKeyError: 'topic'", "{'query': 'ev'}\n{'query': None}", "KeyError: 'topic'", "{'query': 'ev'}\n{'query': 'ev'}"], 0, 'If the parent’s keys change, the mapping (the contract) fails loudly.'],
  ['o', `class FakeLLM:
    def __init__(self, replies): self.replies = list(replies)
    def invoke(self, prompt): return self.replies.pop(0)
llm = FakeLLM(["relevant", "irrelevant", "relevant"])
docs = ["d1", "d2", "d3"]
kept = [d for d in docs if llm.invoke("grade " + d) == "relevant"]
print(kept)`, ["['d1', 'd3']", "['d1', 'd2', 'd3']", "['d2']", "['d1']"], 0, 'A scripted fake model makes a subgraph’s unit test deterministic.'],
  ['t', 'Compare adding a subgraph directly as a node with invoking it inside a node function.', 'Adding directly (add_node("research", research_graph)) works when parent and child share state keys: shared keys flow in and out and the child’s steps run as part of the parent run. It is the least code.\nInvoking inside a node function is for different schemas: you map parent state to the child’s input, invoke, and map the output back. It decouples the two so each can evolve, keeps child keys private, and lets you add logic around the call; the cost is mapping code and the re-run rule on resume.'],
  ['t', 'What are input and output schemas for a subgraph, and why treat them as a contract?', 'StateGraph(InternalState, input_schema=Query, output_schema=Findings) declares what the subgraph accepts and returns, while its internal state can hold scratch keys such as raw results or grader notes that never leak to the parent.\nLike a function signature, the contract lets owners change internals freely, lets callers depend on a stable interface, and gives you the boundary for unit tests and evals. Breaking changes to the schema should be versioned like an API.'],
  ['t', 'How do checkpointing and interrupts work with subgraphs?', 'Compile the parent with a checkpointer; it propagates to subgraphs added as nodes, so the whole run, including child steps, is persisted. An interrupt() inside the child pauses the entire run and you resume from the parent with Command(resume=...).\nIf the child is invoked inside a parent node function, that parent node re-runs from the top on resume, so avoid side effects before the call. Compile a child with checkpointer=True only if it truly needs separate memory across calls.'],
  ['t', 'How would you test and evaluate a reusable research subgraph?', 'Unit-test it alone: feed a Query, use a scripted fake or recorded model responses, and assert on the Findings contract (count, required fields, every finding has a source). Add tests for edge cases such as no results or a failing search tool.\nKeep a separate eval set for the subgraph’s quality (relevance, citation accuracy) and run it on every change. When the parent misbehaves you can then tell whether the component or the wiring is at fault.'],
  ['t', 'Describe how to refactor a 34-node graph owned by three teams.', 'Find boundaries along ownership and data contracts, not just size: here research, billing actions and reply drafting. Extract each into a subgraph with input and output schemas and its own tests, and keep a small parent graph (about 6 nodes) that wires them together.\nMigrate incrementally behind the same external behaviour, verify with the existing eval set, and give each team its own release schedule. Reuse appears naturally: the research subgraph was adopted by two more products.'],
  ['t', 'When would you not use subgraphs?', 'A small graph (say 6 nodes) owned by one person gains nothing: the mapping functions, schemas and nested traces add indirection. Deep nesting, subgraphs inside subgraphs inside subgraphs, makes debugging and streaming namespaces hard to follow.\nUse one level for reuse, ownership or private agent state, and add a second only when a component is genuinely reused elsewhere.'],
  ['t', 'How do subgraphs support streaming nested progress to a UI?', 'Stream with subgraphs=True and every event carries a namespace tuple naming the subgraph path, like ("research:4f2a",). The handler turns that into breadcrumbs such as “Research › grading 6 results” and can choose per namespace what to show.\nFor example, keep status events from sub-agents but drop their tokens so only the final answer streams as text. get_state(cfg, subgraphs=True) gives the matching state view, including interrupts inside children.'],
  ['t', 'How do subgraphs give agents private working memory in a multi-agent system?', 'Each agent is a subgraph whose internal state (its own messages, tool results, notes) lives only inside it; its output schema exposes just the conclusions, such as findings with sources. The parent and other agents never see the raw tool chatter.\nThis keeps every agent’s context small and focused, cuts tokens, and reduces confusion from other agents’ intermediate steps, while the contract keeps hand-offs explicit.'],
  ['t', 'Why is copying nodes between graphs worse than sharing a subgraph?', 'Copies diverge: one gets a better grader, another a bug fix, and soon nobody knows which is correct, so the same input gives different answers across products. Fixes must be repeated everywhere and tests duplicated.\nA shared, versioned subgraph has one owner, one test suite and one eval set; improvements reach every product that uses it, and changes go through its contract.'],
  ['t', 'What does “a compiled graph is a Runnable” imply in practice?', 'It means a graph supports the same interface as any LangChain runnable: invoke, stream, batch and their async versions, with config and callbacks. So it can be a node in another graph, be called from a tool, or be served behind an API without adapters.\nIt also means tracing and streaming work uniformly across nesting levels, which is what makes subgraph composition practical.'],
  ['c', 'Map into a subgraph', 'Write `make_research_node(child)`. `child(inp)` takes `{"query": str}` and returns `{"results": list, ...private keys}`. Return a node function `node(parent)` that calls the child with the parent’s `"topic"` as query and returns only `{"findings": results}`, never leaking other child keys and never mutating `parent`.', `def make_research_node(child):
    def node(parent):
        parent["query"] = parent["topic"]
        return child(parent)
    return node`, `def child(inp):
    assert set(inp) == {"query"}
    return {"results": ["r:" + inp["query"]], "scratch": "notes"}
node = make_research_node(child)
p = {"topic": "ev", "messages": []}
assert node(p) == {"findings": ["r:ev"]}
assert p == {"topic": "ev", "messages": []}`, `def make_research_node(child):
    def node(parent):
        out = child({"query": parent["topic"]})
        return {"findings": out["results"]}
    return node`],
  ['c', 'Enforce a subgraph contract', 'Write `call_with_contract(fn, state, input_keys, output_keys)`: build the input from only `input_keys` of `state` (raise `ValueError` if any is missing), call `fn(inp)`, and return a dict of only `output_keys` from the result (raise `ValueError` if any is missing).', `def call_with_contract(fn, state, input_keys, output_keys):
    return fn(state)`, `def fn(inp):
    assert set(inp) == {"query"}
    return {"findings": [inp["query"]], "raw": [1, 2]}
assert call_with_contract(fn, {"query": "ev", "secret": 1}, ["query"], ["findings"]) == {"findings": ["ev"]}
for args in (({"q": 1}, ["query"], ["findings"]), ({"query": "x"}, ["query"], ["findings", "sources"])):
    try:
        call_with_contract(fn, *args); raise AssertionError("no ValueError")
    except ValueError:
        pass`, `def call_with_contract(fn, state, input_keys, output_keys):
    missing = [k for k in input_keys if k not in state]
    if missing:
        raise ValueError("missing input: " + ", ".join(missing))
    out = fn({k: state[k] for k in input_keys})
    missing = [k for k in output_keys if k not in out]
    if missing:
        raise ValueError("missing output: " + ", ".join(missing))
    return {k: out[k] for k in output_keys}`],
  ['c', 'Nested progress breadcrumbs', 'Events are `(namespace, status)` where namespace is a tuple like `("research:4f2a", "grader:01")`. Write `breadcrumbs(events)` returning one line per event: `"Main"` followed by each namespace part’s name (text before `:`, title-cased), joined by `" > "`, then `": "` and the status.', `def breadcrumbs(events):
    return [status for ns, status in events]`, `ev = [((), "planning"), (("research:4f2a",), "searching web"), (("research:4f2a", "grader:01"), "grading 6 results")]
assert breadcrumbs(ev) == ["Main: planning", "Main > Research: searching web", "Main > Research > Grader: grading 6 results"]
assert breadcrumbs([]) == []`, `def breadcrumbs(events):
    out = []
    for ns, status in events:
        parts = ["Main"] + [n.split(":")[0].title() for n in ns]
        out.append(" > ".join(parts) + ": " + status)
    return out`],
],
'lg-swarm': [
  ['m', 'What defines a swarm?', ['A central router for every message', 'Peer-to-peer handoffs plus memory of which agent is active', 'Many agents in parallel on one task', 'Agents without tools'], 1, 'Agents transfer control directly and the active one keeps the conversation.'],
  ['m', 'Why can a supervisor be wasteful for a conversation?', ['It cannot use tools', 'It adds a routing model call to every message, even when the same agent obviously stays in charge', 'It loses history', 'It needs subgraphs'], 1, 'Roughly half a second to a second and extra tokens per turn.'],
  ['m', 'When does a swarm fit better than a supervisor?', ['Decomposing a report', 'A conversation that moves between clear domains (sales → billing → support)', 'A fixed pipeline', 'A single-domain chatbot'], 1, 'Supervisors suit decomposition; swarms suit conversations.'],
  ['m', 'What does a handoff tool like `transfer_to_billing` return?', ['A string', '`Command(goto="billing_agent", graph=Command.PARENT, update=...)`', 'An interrupt', 'Nothing'], 1, 'It moves control to the other agent in the parent graph.'],
  ['m', 'Which package provides `create_swarm` and `create_handoff_tool`?', ['langgraph-supervisor', 'langgraph-swarm', 'langsmith', 'langmem'], 1, 'langgraph-swarm packages the pattern.'],
  ['m', 'What tells an agent when to call a handoff tool?', ['The graph edges', 'The tool’s description, which should be specific', 'Random choice', 'The checkpointer'], 1, 'Vague descriptions cause wrong or missing transfers.'],
  ['m', 'Where does the swarm remember who is talking?', ['In the browser', 'An `active_agent` field in checkpointed state', 'In the system prompt', 'In LangSmith'], 1, 'The next message goes straight to that agent.'],
  ['m', 'What happens in a swarm without a checkpointer?', ['Nothing changes', 'Every turn restarts at the default agent', 'Handoffs fail to compile', 'Agents share no tools'], 1, 'Active agent is part of persisted state.'],
  ['m', 'By default, what history does the receiving agent see?', ['None', 'The shared message history, including the previous agent’s chat', 'Only the handoff reason', 'Only tool results'], 1, 'Helps continuity, adds noise.'],
  ['m', 'What should a good handoff carry besides control?', ['The entire database', 'A short task description and structured facts already collected (order id, plan)', 'The previous agent’s system prompt', 'Nothing'], 1, 'The worst handoff makes the customer repeat themselves.'],
  ['m', 'What is the signature failure of swarms?', ['High latency', 'Ping-pong: agents bouncing the user back and forth', 'Lost tools', 'Too few tokens'], 1, 'Peers have no global view, so nothing notices the loop.'],
  ['m', 'Why require a `reason` argument on every handoff?', ['For billing', 'The receiver gets context and can push back; logs explain routing', 'LangGraph requires it', 'It speeds up the model'], 1, 'Reasons make handoffs debuggable and contestable.'],
  ['m', 'What is the exit when handoffs exceed a cap (say 3 per turn)?', ['Retry forever', 'Stop handing off and escalate to a human', 'Pick a random agent', 'End the conversation silently'], 1, 'A swarm needs an exit.'],
  ['m', 'How do you write agent scopes to reduce ping-pong?', ['Make them overlap', 'Crisp, non-overlapping scopes with examples of what is not theirs', 'One long shared scope', 'No scopes'], 1, 'Counter-examples settle borderline cases.'],
  ['m', 'In the telecom case, how far did ping-pong fall after the fixes?', ['From 4% to 3%', 'From 4% to 0.6%', 'From 10% to 4%', 'It did not change'], 1, 'Scopes, reasons, a cap and human escalation.'],
  ['m', 'Why did the swarm beat the earlier supervisor on response time and tokens?', ['Bigger model', 'No router call on each message', 'Fewer agents', 'Caching'], 1, 'The active agent answers directly.'],
  ['m', 'How should you evaluate routing in a swarm?', ['Only by final answers', 'A labelled set of messages with the agent that should handle them, run on every change', 'By counting tools', 'By latency only'], 1, 'Routing quality is separate from answer quality.'],
  ['m', 'Why re-run the routing eval when only one agent’s prompt changed?', ['It’s free', 'One prompt can change how often others receive work: swarm bugs are emergent', 'Prompts affect embeddings', 'It is required by LangSmith'], 1, 'Each agent can be fine alone while the system is not.'],
  ['m', 'What should each handoff be tagged with in tracing?', ['The model name only', 'From, to and reason', 'User email', 'Nothing'], 1, 'With no central router, traces are the only global view.'],
  ['m', 'When is a swarm the wrong choice?', ['For conversations across domains', 'A task to decompose and assemble, or only one or two domains', 'For telecom support', 'When agents have tools'], 1, 'Use a supervisor/workflow, or a single agent.'],
  ['o', `state = {"active_agent": "sales"}
def turn(msg):
    if "bill" in msg:
        state["active_agent"] = "billing"
    return state["active_agent"]
print([turn(m) for m in ["plans?", "my bill is wrong", "and the refund?"]])`, ["['sales', 'billing', 'billing']", "['sales', 'billing', 'sales']", "['billing', 'billing', 'billing']", "['sales', 'sales', 'billing']"], 0, 'Once billing takes over it keeps the conversation: no re-routing on the next message.'],
  ['o', `def turn(msg, state=None):
    state = state or {"active_agent": "sales"}
    if "bill" in msg:
        state["active_agent"] = "billing"
    return state["active_agent"]
print(turn("my bill"), turn("and the refund?"))`, ['billing billing', 'billing sales', 'sales sales', 'sales billing'], 1, 'Without persisted state, every turn starts at the default agent again.'],
  ['o', `def transfer_to_billing(reason, facts):
    return {"goto": "billing_agent", "graph": "PARENT", "update": {"active_agent": "billing_agent", "handoff": reason, **facts}}
cmd = transfer_to_billing("charged twice", {"order_id": "4411"})
print(cmd["goto"], cmd["update"]["order_id"], cmd["update"]["handoff"])`, ['billing_agent 4411 charged twice', 'PARENT 4411 charged twice', 'billing_agent None charged twice', 'billing_agent 4411 None'], 0, 'The handoff moves control and carries the reason and known facts.'],
  ['o', `hops = ["billing", "support", "billing", "support", "billing"]
cap = 3
count = 0
for h in hops:
    count += 1
    if count > cap:
        print("escalate to human after", cap)
        break
    print("handoff to", h)`, ['handoff to billing\nhandoff to support\nhandoff to billing\nescalate to human after 3', 'handoff to billing\nhandoff to support\nhandoff to billing\nhandoff to support\nhandoff to billing', 'escalate to human after 3', 'handoff to billing\nhandoff to support\nescalate to human after 3'], 0, 'A cap turns ping-pong into a human escalation.'],
  ['o', `convs = 10_000
before, after = 0.04, 0.006
print(round(convs * before), round(convs * after))`, ['400 60', '40 6', '400 6', '4000 600'], 0, 'From 400 ping-pong conversations a week to about 60.'],
  ['o', `turns = 6
router_ms = 700
print("supervisor extra:", turns * router_ms, "ms; swarm extra:", 0, "ms")`, ['supervisor extra: 4200 ms; swarm extra: 0 ms', 'supervisor extra: 700 ms; swarm extra: 0 ms', 'supervisor extra: 4200 ms; swarm extra: 700 ms', 'supervisor extra: 6 ms; swarm extra: 0 ms'], 0, 'A router call on every turn adds up across a conversation.'],
  ['o', `labels = [("refund for order 4411", "billing"), ("router keeps rebooting", "support"), ("upgrade my plan", "sales"), ("charged twice", "billing")]
predict = {"refund for order 4411": "billing", "router keeps rebooting": "support", "upgrade my plan": "billing", "charged twice": "billing"}
correct = sum(predict[m] == a for m, a in labels)
print(f"{correct}/{len(labels)}")`, ['3/4', '4/4', '2/4', '1/4'], 0, 'A routing eval scores who handled each message, independent of answer quality.'],
  ['o', `log = [("sales", "billing"), ("billing", "support"), ("support", "billing"), ("billing", "support")]
pairs = {}
for a, b in log:
    key = tuple(sorted((a, b)))
    pairs[key] = pairs.get(key, 0) + 1
print(max(pairs.items(), key=lambda kv: kv[1]))`, ["(('billing', 'support'), 3)", "(('billing', 'sales'), 1)", "(('support', 'billing'), 2)", "(('billing', 'support'), 2)"], 0, 'Counting handoffs per pair in either direction exposes the ping-pong pair.'],
  ['o', `facts = {"order_id": "4411"}
needed = ["order_id", "email"]
print([f for f in needed if f not in facts])`, ["['email']", "['order_id']", '[]', "['order_id', 'email']"], 0, 'The billing agent only needs to ask for what the handoff didn’t carry.'],
  ['o', `convs = {"c1": 0, "c2": 1, "c3": 4, "c4": 2, "c5": 3}
pingpong = [c for c, n in convs.items() if n >= 3]
print(pingpong, f"{len(pingpong) / len(convs):.0%}")`, ["['c3', 'c5'] 40%", "['c3'] 20%", "['c3', 'c5'] 0.4", "['c3', 'c4', 'c5'] 60%"], 0, 'Ping-pong rate belongs on a dashboard like an error rate.'],
  ['o', `scopes = {"billing": {"refund", "invoice", "charge"}, "support": {"router", "outage", "refund"}}
print(scopes["billing"] & scopes["support"])`, ["{'refund'}", 'set()', "{'refund', 'router'}", "{'invoice'}"], 0, 'Overlapping scopes are where ping-pong starts; settle “refund” with counter-examples.'],
  ['o', `def handoff(to, reason=""):
    if not reason.strip():
        raise ValueError("handoff needs a reason")
    return to
print(handoff("billing", "charged twice"))
print(handoff("support"))`, ['billing\nValueError: handoff needs a reason', 'billing\nsupport', 'ValueError: handoff needs a reason', 'billing\nNone'], 0, 'Requiring a reason makes every transfer explainable.'],
  ['t', 'Compare a swarm and a supervisor for a customer-support assistant spanning sales, billing and technical support.', 'A supervisor puts a routing model call in front of every message and returns control to itself after each agent; it sees everything but adds latency and tokens on each turn. A swarm lets agents hand off directly and remembers the active agent, so consecutive messages in one domain go straight to that agent.\nFor conversations that stay in one domain for several turns, a swarm is usually faster and cheaper; the price is no central view, so you need handoff reasons, caps, tracing and routing evals.'],
  ['t', 'How do handoff tools work in LangGraph swarms?', 'Each agent gets tools like transfer_to_billing whose description says when to use it. When the model calls one, the tool returns Command(goto="billing_agent", graph=Command.PARENT, update=...), moving control to that agent in the parent graph and updating state, including active_agent.\nlanggraph-swarm’s create_handoff_tool and create_swarm build this; you can extend the tool with arguments for a reason and a task description.'],
  ['t', 'Why does a swarm need a checkpointer?', 'The active agent is state: after billing takes over, the next user message must go straight to billing. With a checkpointer that field (and the shared history) is persisted per thread, so the conversation continues with the right agent across turns, restarts and replicas.\nWithout one, every turn starts at the default agent, which re-routes from scratch and feels like being transferred back to reception.'],
  ['t', 'What should be passed in a handoff, and why not just rely on shared history?', 'Shared history gives continuity but is noisy: the billing agent must dig through a sales conversation to find the problem. Have the handoff carry a short task description (“customer charged twice for order 4411, wants refund”) and structured facts already collected (order id, plan, account), which the next agent reads first.\nThis avoids asking the customer to repeat themselves and keeps the receiving agent focused.'],
  ['t', 'Explain ping-pong in swarms and how you would prevent it.', 'Ping-pong is agents bouncing a user between them because each thinks the problem belongs to the other; with no central view nothing notices. Prevent it with crisp, non-overlapping scopes that include counter-examples, a required reason argument on every handoff so the receiver can push back with context, a counter of handoffs per user turn, and a cap (say 3) after which the system escalates to a human.\nLog every handoff with from, to and reason; observed loops become routing eval cases.'],
  ['t', 'How do you evaluate and monitor routing in a swarm?', 'Build a labelled routing set: user messages (in context) with the agent that should handle them, and score which agent ends up responding. Run it on every prompt or tool change, because one agent’s prompt affects how much work others receive.\nIn production, tag handoffs in traces with from, to and reason, and chart handoffs per conversation, ping-pong rate and escalations, treating them like error rates.'],
  ['t', 'Walk through the telecom swarm case and its lessons.', 'Three agents (plans and sales, billing, technical support) handle 10,000 conversations a week. Replacing a supervisor with a swarm cut per-turn response time and tokens because no router call runs on each message. Ping-pong started at 4% of conversations.\nRewriting scopes with counter-examples, requiring handoff reasons and capping handoffs at three with human escalation cut it to 0.6%. Lessons: plan for ping-pong from day one and monitor handoff metrics continuously.'],
  ['t', 'Why are swarm bugs often “emergent”?', 'Each agent can behave correctly against its own prompt and tests, yet the system misroutes because scopes overlap or one agent’s new wording makes it hand off more often. The behaviour comes from interactions, not from any single component.\nSo test the system: routing evals across all agents, end-to-end conversation tests with multiple domain shifts, and traces tagged per handoff to reconstruct why a conversation ended where it did.'],
  ['t', 'When is a swarm the wrong choice, and what would you use instead?', 'For tasks that must be decomposed and assembled into one result (a report, a migration plan), someone must own the whole: use a supervisor or a fixed workflow. With only one or two domains, a single agent with a few tools is simpler than any multi-agent design.\nUse a swarm when a conversation moves between several clear domains and the right agent tends to stay in charge for several turns.'],
  ['t', 'Design the handoff tool for a billing → support transfer. What arguments and checks would it have?', 'Arguments: reason (required, non-empty), a short task description for the receiver, and structured facts (order id, account id, device) already collected. Description: precise conditions for transfer and examples of what billing should keep.\nChecks: increment a handoff counter in state and refuse (escalate to a human) past the cap; reject transfers to the agent that just handed off without a new reason; update active_agent; record from, to and reason for tracing.'],
  ['c', 'A tiny swarm', 'Write class `Swarm(agents, default, cap=3)`. `agents` maps name → function `(msg) -> ("reply", text)` or `("handoff", to, reason)`. `turn(thread, msg)` starts at the thread’s active agent (default for a new thread), follows handoffs, updating the thread’s active agent each time, and returns the reply text. If more than `cap` handoffs happen within one turn, return `"escalated to human"` and set the thread’s active agent to `"human"`. Keep active agents per thread in a dict `self.active` (thread → agent name).', `class Swarm:
    def __init__(self, agents, default, cap=3):
        self.agents, self.default, self.cap = agents, default, cap

    def turn(self, thread, msg):
        r = self.agents[self.default](msg)
        return r[1]`, `def sales(m):
    return ("handoff", "billing", "billing issue") if "bill" in m else ("reply", "sales: " + m)
def billing(m):
    if "router" in m: return ("handoff", "support", "technical")
    return ("reply", "billing: " + m)
def support(m):
    return ("handoff", "billing", "looks like billing") if "loop" in m else ("reply", "support: " + m)
s = Swarm({"sales": sales, "billing": billing, "support": support}, "sales")
assert s.turn("t1", "plans?") == "sales: plans?"
assert s.turn("t1", "my bill") == "billing: my bill"
assert s.turn("t1", "refund?") == "billing: refund?"
assert s.turn("t2", "hello") == "sales: hello"
assert s.turn("t1", "router broke") == "support: router broke"
assert s.turn("t1", "router loop") == "escalated to human"
assert s.active["t1"] == "human" and s.active["t2"] == "sales"`, `class Swarm:
    def __init__(self, agents, default, cap=3):
        self.agents, self.default, self.cap = agents, default, cap
        self.active = {}

    def turn(self, thread, msg):
        name = self.active.get(thread, self.default)
        self.active[thread] = name
        hops = 0
        while True:
            r = self.agents[name](msg)
            if r[0] == "reply":
                return r[1]
            hops += 1
            if hops > self.cap:
                self.active[thread] = "human"
                return "escalated to human"
            name = r[1]
            self.active[thread] = name`],
  ['c', 'Ping-pong rate', 'Write `pingpong(conversations, threshold=3)` where `conversations` maps id → list of `(from, to)` handoffs. Return `(ids, rate)`: the sorted ids with at least `threshold` handoffs, and their share of all conversations rounded to 3 decimals (0.0 for no conversations).', `def pingpong(conversations, threshold=3):
    ids = [c for c, h in conversations.items() if len(h) > threshold]
    return ids, len(ids)`, `conv = {"c2": [("a", "b")], "c1": [], "c3": [("a", "b"), ("b", "a"), ("a", "b")], "c4": [("a", "b")] * 5, "c5": [("a", "c"), ("c", "b")]}
assert pingpong(conv) == (["c3", "c4"], 0.4)
assert pingpong(conv, 5) == (["c4"], 0.2)
assert pingpong({}) == ([], 0.0)`, `def pingpong(conversations, threshold=3):
    ids = sorted(c for c, h in conversations.items() if len(h) >= threshold)
    rate = round(len(ids) / len(conversations), 3) if conversations else 0.0
    return ids, rate`],
  ['c', 'Routing eval', 'Write `routing_report(labelled, route)` where `labelled` is a list of `(message, expected_agent)` and `route(message)` returns an agent name. Return `(accuracy, errors)`: accuracy rounded to 2 decimals (0.0 if empty) and `errors` a dict mapping `(expected, got)` → count for misroutes only.', `def routing_report(labelled, route):
    ok = sum(route(m) == a for m, a in labelled)
    return ok, {}`, `rules = {"refund": "billing", "router": "support", "plan": "sales"}
def route(m):
    for k, v in rules.items():
        if k in m: return v
    return "sales"
data = [("refund 4411", "billing"), ("router down", "support"), ("charged twice", "billing"), ("upgrade plan", "sales"), ("invoice copy", "billing")]
assert routing_report(data, route) == (0.6, {("billing", "sales"): 2})
assert routing_report([], route) == (0.0, {})`, `def routing_report(labelled, route):
    errors, ok = {}, 0
    for m, expected in labelled:
        got = route(m)
        if got == expected:
            ok += 1
        else:
            errors[(expected, got)] = errors.get((expected, got), 0) + 1
    acc = round(ok / len(labelled), 2) if labelled else 0.0
    return acc, errors`],
],
};
