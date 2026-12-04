// Module 17 (Lang 5) · LangGraph Multi-agent
// Note: 'lg-multi-agent' here overrides the shorter original in m07.js (files load in order m07 → m17).
export default {
'lg-multi-agent': {
  min: 11,
  learn: ['Decide whether you need more than one agent', 'Build a supervisor that routes with Command', 'Use subagents as tools to isolate context', 'Compare supervisor and swarm, and scope state', 'Measure the cost and failure modes of multi-agent systems'],
  met: ['Agents', 'Handoffs', 'Traceable', 'Tokens'],
  nodes: {
    user: { k: 'user', x: 80, y: 250, l: 'User' },
    sup: { x: 320, y: 250, l: 'supervisor', i: 'route', sub: 'picks next agent', w: 180 },
    res: { x: 640, y: 100, l: 'research_agent', i: 'search', sub: 'subgraph', w: 200 },
    math: { x: 640, y: 250, l: 'analyst_agent', i: 'chart', sub: 'subgraph', w: 200 },
    wr: { x: 640, y: 400, l: 'writer_agent', i: 'doc', sub: 'subgraph', w: 200 },
    st: { k: 'text', x: 890, y: 250, w: 200, l: 'SHARED STATE', t: 'messages\nfindings\nnext' },
    tools: { k: 'chips', x: 320, y: 460, w: 400, l: '25 TOOLS IN ONE AGENT', c: ['web_search', 'fetch_page', 'run_python', 'read_csv', 'plot', 'sql', 'draft', 'cite', '+17 more'] },
  },
  steps: [
    { tag: 'SETUP', n: 'Agents as nodes', h: 'Each agent is a node (or a subgraph)',
      p: ['In LangGraph, an "agent" is just a node, or a whole compiled graph used as a node (a **subgraph**). A research agent can have its own internal model ⇄ tools loop.', 'The parent graph wires agents together. But the first question is always: do you need more than one?'],
      c: ['key', 'Subgraphs let you build and test each agent alone, then compose them.'],
      show: ['user', 'sup', 'res', 'math', 'wr'], f: [['user', 'sup', 'good']], m: ['3 + 1', '0', 'yes', '—'] },
    { tag: 'PROBLEM', n: 'One big agent', h: 'Why split: one agent with 25 tools struggles',
      p: ['A single "do everything" agent for research reports ends up with 25 tools and a 4,000-token system prompt covering searching, data analysis and writing style. It picks the wrong tool more often as the list grows, and its context fills with search results while it is trying to write prose.', 'Splitting by **skill** gives each agent a short prompt, a handful of tools and a clean context.'],
      c: ['tip', 'Split when tools or instructions conflict, or one context gets too noisy. Not because "multi-agent" sounds advanced.'],
      hide: ['res', 'math', 'wr'], add: ['tools'], o: { sup: { l: 'one_agent', sub: '25 tools · 4k prompt', s: 'bad' } }, f: [['user', 'sup', 'good'], ['sup', 'tools', 'bad', 'wrong tool 11%']], m: ['1', '0', 'yes', 'high'] },
    { tag: 'SOLUTION', n: 'Supervisor', h: 'Supervisor routes with structured output',
      p: ['The supervisor node asks the model: "Who should act next: research, analyst, writer or FINISH?" using structured output, and returns `Command(goto=choice)`.', 'Each agent reports back to the supervisor when done, so one place sees the whole task.'],
      c: ['tip', 'The `langgraph-supervisor` package provides `create_supervisor` for this pattern.'],
      hide: ['tools'], add: ['res', 'math', 'wr', 'st'], o: { sup: { l: 'supervisor', sub: 'picks next agent', s: '' } }, f: [['user', 'sup', 'good'], ['sup', 'res', 'acc2', 'goto'], ['res', 'sup', 'good', 'report']], d: ['+ Supervisor routes to research'], m: ['3 + 1', '1', 'yes', 'medium'] },
    { tag: 'SOLUTION', n: 'Handoffs', h: 'Handoffs with Command',
      p: ['A node can return `Command(goto="analyst_agent", update={"findings": [...]})`: move control **and** update state in one step.', 'Handoff tools ("transfer_to_analyst") let an agent’s model trigger this itself; from inside a subgraph, `graph=Command.PARENT` routes in the parent graph.'],
      c: ['key', '`Command` = routing + state update together. It’s the building block for both supervisor and swarm.'],
      o: { st: { t: 'messages\nfindings: 3 sources\nnext: analyst' } }, f: [['sup', 'res', 'acc2'], ['res', 'sup', 'good', 'findings'], ['sup', 'math', 'acc2', 'goto'], ['math', 'sup', 'good'], ['sup', 'wr', 'acc2', 'goto']], m: ['3 + 1', '3', 'yes', 'medium'] },
    { tag: 'CONCEPT', n: 'Agents as tools', h: 'Subagents as tools: the simplest supervisor',
      p: ['A lighter pattern: wrap each subagent in a tool (`research(query) -> findings`) and give those tools to one main agent. The main agent decides when to call them, like any tool. Each subagent runs in its **own fresh context** and returns only its final result.', 'This is the multi-agent approach the LangChain v1 docs lead with, because it isolates context naturally and needs no custom routing.'],
      c: ['tip', 'Agents-as-tools is the default; reach for explicit graphs when you need fixed ordering, parallel branches or human checkpoints between agents.'],
      o: { sup: { l: 'main_agent', sub: 'subagents as tools' }, st: { t: 'main sees: query → findings\nnot: 14 search results' } }, f: [['user', 'sup', 'good'], ['sup', 'res', 'acc2', 'tool call'], ['res', 'sup', 'good', 'summary only'], ['sup', 'wr', 'acc2', 'tool call']], m: ['3 + 1', 'tool calls', 'yes', 'lower'] },
    { tag: 'CONCEPT', n: 'Swarm', h: 'Swarm: agents hand off directly',
      p: ['In a **swarm**, agents transfer control to each other without a central supervisor; the system remembers which agent is active for the next user message.', 'More natural for conversations (sales → support), harder to reason about globally. The next two lessons cover subgraphs and swarms in depth.'],
      c: ['tip', '`langgraph-swarm` provides `create_swarm` and handoff tools.'],
      hide: ['sup'], o: { st: { t: 'active_agent: analyst_agent' } }, f: [['user', 'res', 'good'], ['res', 'math', 'acc2', 'handoff'], ['math', 'wr', 'acc2', 'handoff']], m: ['3', '2', 'harder', 'lower'] },
    { tag: 'TRADE-OFF', n: 'State scope', h: 'Share what’s needed, hide the rest',
      p: ['If every agent sees every message, contexts bloat and agents get confused by others’ tool chatter. Subgraphs can have **private state** and expose only outputs.', 'Pass curated summaries in handoffs, not entire transcripts.'],
      c: ['warn', 'Multi-agent token usage climbs fast. Scope state per agent and measure tokens per task.'],
      add: ['sup'], f: [['user', 'sup', 'good'], ['sup', 'res', 'acc2'], ['sup', 'math', 'acc2'], ['sup', 'wr', 'acc2']], o: { sup: { l: 'supervisor', sub: 'picks next agent' }, st: { t: 'shared: task, findings, draft\nprivate: each agent’s tool messages' } }, m: ['3 + 1', '3', 'yes', '+lower'] },
    { tag: 'CASE', n: 'Measured', h: 'One agent vs a supervisor team, measured',
      p: ['A team compared a single 25-tool agent with a supervisor plus three subagents on 60 research-report tasks, graded by two reviewers against a rubric (1–10).', 'The team scored better and picked the wrong tool far less often, but used **60% more tokens** and took longer. After scoping state (summaries in handoffs, private tool messages), token use dropped back to +25% with the same quality.'],
      c: ['key', 'Multi-agent buys quality with tokens and latency. Measure all three before and after.'],
      table: [['Measure (60 tasks)', 'Single agent', 'Supervisor + 3', '+ scoped state'], ['Rubric score (1–10)', '6.8', '8.1', '8.0'], ['Wrong-tool rate', '11%', '3%', '3%'], ['Tokens per task', '38k', '61k', '47k'], ['Latency per task', '45 s', '70 s', '62 s']],
      o: { st: { s: 'good', t: 'score 6.8 → 8.0 · tokens +25% · latency +38%' } }, f: [['user', 'sup', 'good'], ['sup', 'res', 'acc2'], ['res', 'sup', 'good'], ['sup', 'math', 'acc2'], ['sup', 'wr', 'acc2']], m: ['3 + 1', '3', 'yes', '+47k'] },
    { tag: 'PROBLEM', n: 'Failure modes', h: 'How multi-agent systems fail',
      p: ['**Telephone game**: each summary between agents drops a detail, and the writer cites a number the researcher never found. **Delegation loops**: the supervisor keeps sending work back and forth; set a `recursion_limit` and a max-handoffs counter. **Cascading errors**: one agent’s bad output is trusted by the next. **Cost blow-ups**: parallel agents each re-reading the same long context.', 'Trace every run (LangSmith shows each agent as a nested run) and evaluate the final output *and* the routing decisions.'],
      c: ['warn', 'Pass source ids, not just paraphrased facts, so downstream agents and reviewers can check claims.'],
      o: { sup: { s: 'bad', sub: 'loop: research ⇄ analyst ×9' }, st: { s: 'bad', t: 'recursion limit hit after 25 steps' } }, f: [['sup', 'res', 'bad'], ['res', 'sup', 'bad'], ['sup', 'math', 'bad'], ['math', 'sup', 'bad']], m: ['3 + 1', '!18', 'yes', '!120k'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When one agent (or no agent) is better',
      p: ['If the steps are always the same (search, then analyse, then write), build a **workflow**: a fixed graph with model calls in nodes, no routing decisions at all. If one agent with 5–8 well-described tools does the job, keep one agent. Multi-agent adds tokens, latency and failure modes; it should earn them.', 'Interview angle: "Start with one agent; split by skill when tools or context conflict; prefer agents-as-tools for context isolation; supervisor for decomposition, swarm for conversations; scope state; trace and evaluate routing."'],
      c: ['tip', 'The simplest architecture that passes your evals wins.'],
      hide: ['math', 'wr'], o: { sup: { s: '', l: 'one_agent', sub: '6 tools · workflow' }, st: { s: '', t: 'fixed steps → workflow, not agents' } }, f: [['user', 'sup', 'good'], ['sup', 'res', 'good', 'fixed order']], m: ['1', '0', 'yes', 'low'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: multi-agent in LangGraph',
      table: [['Tool', 'Use'], ['Subgraph', 'An agent as a node'], ['Command(goto, update)', 'Route + update state'], ['Agents as tools', 'Default; isolates context'], ['create_supervisor', 'Central routing and decomposition'], ['create_swarm', 'Peer handoffs in conversations'], ['Private state, limits', 'Keep contexts small, stop loops']],
      c: ['key', 'Build each agent as a tested subgraph, compose with the simplest routing that works, and measure tokens and quality.'],
      add: ['math', 'wr'], o: { sup: { l: 'supervisor', sub: 'picks next agent' }, st: { s: 'good', t: 'shared: task, findings, draft\nprivate: tool messages' } }, f: [['user', 'sup', 'good'], ['sup', 'res', 'acc2'], ['res', 'sup', 'good'], ['sup', 'math', 'acc2'], ['sup', 'wr', 'acc2']], m: ['3 + 1', '+3', '+yes', '+47k'] },
  ],
  code: { title: 'LANGCHAIN v1 · subagents as tools', src: `from langchain.agents import create_agent
from langchain.tools import tool

research = create_agent("anthropic:claude-sonnet-5-5", tools=[web_search, fetch_page],
                        system_prompt="Find sources. Return findings with URLs.")
analyst = create_agent("anthropic:claude-sonnet-5-5", tools=[run_python],
                       system_prompt="Analyse the data. Return numbers with caveats.")

@tool
def do_research(question: str) -> str:
    """Research a question on the web. Returns findings with source URLs."""
    out = research.invoke({"messages": [{"role": "user", "content": question}]})
    return out["messages"][-1].content          # only the result crosses over

@tool
def do_analysis(task: str) -> str:
    """Run a quantitative analysis. Input must include the data or its source."""
    out = analyst.invoke({"messages": [{"role": "user", "content": task}]})
    return out["messages"][-1].content

writer = create_agent("anthropic:claude-sonnet-5-5", tools=[do_research, do_analysis],
                      system_prompt="Plan the report, delegate research and analysis, "
                                    "then write it with citations.")
writer.invoke({"messages": [{"role": "user", "content": "EV adoption in India 2024-2026"}]},
              {"recursion_limit": 40})` },
  quiz: [
    ['What does `Command(goto=..., update=...)` do?', ['Calls an API', 'Routes to a node and updates state together', 'Ends the graph'], 1, 'It combines control flow and state change.'],
    ['Why give subagents private state or run them as tools?', ['Security only', 'Keep each agent’s context small and focused', 'Required by LangGraph'], 1, 'Less noise, fewer tokens, fewer confused decisions.'],
    ['The steps are always search → analyse → write. Best design?', ['A swarm', 'A fixed workflow graph', 'A supervisor with 10 agents'], 1, 'No routing decisions are needed, so do not pay for them.'],
  ],
},

'lg-subgraphs': {
  min: 11,
  learn: ['Use a compiled graph as a node', 'Share state keys between parent and child, or map between schemas', 'Keep child state private with input and output schemas', 'Stream, persist and interrupt inside subgraphs', 'Test subgraphs on their own'],
  met: ['Graphs', 'Shared keys', 'Testable units', 'Complexity'],
  nodes: {
    p1: { x: 140, y: 150, l: 'intake', i: 'play', w: 150 },
    sub: { x: 480, y: 150, l: 'research subgraph', i: 'layers', sub: 'own nodes + state', w: 240 },
    p2: { x: 840, y: 150, l: 'write', i: 'doc', w: 150 },
    s1: { x: 400, y: 320, l: 'search', i: 'search', sub: 'inside child', w: 140 },
    s2: { x: 580, y: 320, l: 'grade', i: 'check', sub: 'inside child', w: 140 },
    test: { x: 140, y: 360, l: 'Unit tests', i: 'bug', sub: 'child alone', w: 170 },
    ck: { k: 'db', x: 850, y: 350, l: 'Checkpointer', i: 'db', sub: 'parent’s', w: 170, h: 70 },
    ev: { k: 'text', x: 480, y: 470, w: 420, l: 'MAPPING', t: '—' },
  },
  steps: [
    { tag: 'SETUP', n: 'Big graphs', h: 'One giant graph gets unmanageable',
      p: ['30 nodes in one graph: hard to read, test and reuse, and three teams editing the same file step on each other.', '**Subgraphs** let you build a graph once and use it as a node in another.'],
      c: ['key', 'A compiled graph is a Runnable, so it can be a node.'],
      show: ['p1', 'p2'], f: [['p1', 'p2', 'dim', '30 nodes in between']], m: ['1', '—', '!1', '!high'] },
    { tag: 'PROBLEM', n: 'Copy-paste', h: 'The obvious reuse: copy the nodes',
      p: ['Three products need the same "research a topic" logic. The quick route is to copy the search and grade nodes into each graph. Within a month the copies diverge: one gets a better grader, another a bug fix, and nobody knows which is current.', 'You want one owned, versioned, tested research component that every graph plugs in.'],
      c: ['warn', 'Copied graph logic drifts exactly like copied code.'],
      add: ['s1', 's2'], o: { s1: { s: 'bad', sub: 'copy 1 of 3' }, s2: { s: 'bad', sub: 'copy 2 of 3' } }, f: [['p1', 's1', 'bad'], ['s1', 's2', 'bad'], ['s2', 'p2', 'bad']], m: ['3 copies', '—', '!0', '!high'] },
    { tag: 'SOLUTION', n: 'Shared keys', h: 'Add a subgraph as a node',
      p: ['If parent and child share state keys (e.g. `messages`, `findings`), add the compiled child directly: `builder.add_node("research", research_graph)`.', 'Shared keys flow in and out automatically; the child’s internal steps run as part of the parent run.'],
      c: ['tip', 'Build and test the research subgraph alone, then plug it in.'],
      add: ['sub'], o: { s1: { s: '', sub: 'inside child' }, s2: { s: '', sub: 'inside child' } }, f: [['p1', 'sub', 'good', 'state'], ['sub', 's1', 'dim'], ['s1', 's2', 'acc2'], ['sub', 'p2', 'good', 'findings']], d: ['+ research subgraph as one node'], m: ['2', '+messages, findings', '+2', 'medium'] },
    { tag: 'SOLUTION', n: 'Different schema', h: 'Different schemas: call it inside a node',
      p: ['If the child uses other keys (`query`, `results`), call it inside a node function: map parent state → child input, invoke, map child output → parent update.', 'The child’s internal keys stay private, and parent and child can evolve separately as long as the mapping holds.'],
      c: ['key', 'Explicit mapping keeps parent and child decoupled and contexts small.'],
      add: ['ev'], o: { ev: { t: 'parent.topic → child.query · child.results → parent.findings' } }, f: [['p1', 'sub', 'acc2', 'map in'], ['s1', 's2', 'acc2'], ['sub', 'p2', 'acc2', 'map out']], m: ['2', 'mapped', '2', 'medium'] },
    { tag: 'CONCEPT', n: 'Input / output', h: 'Private state with input and output schemas',
      p: ['A child graph can declare what it accepts and returns: `StateGraph(InternalState, input_schema=Query, output_schema=Findings)`. Its scratch keys (raw search results, grader notes) never leak into the parent.', 'This is how you give each agent in a multi-agent system its own private working memory.'],
      c: ['tip', 'Treat input and output schemas like a function signature: they are the subgraph’s contract.'],
      o: { sub: { sub: 'in: Query · out: Findings' }, ev: { s: 'good', l: 'CONTRACT', t: 'in: {query}  →  out: {findings}   (private: raw_results, grades)' } }, f: [['p1', 'sub', 'good', 'Query'], ['s1', 's2', 'dim', 'private'], ['sub', 'p2', 'good', 'Findings']], m: ['2', 'contract', '2', 'lower'] },
    { tag: 'SOLUTION', n: 'Observe', h: 'Stream and inspect inside subgraphs',
      p: ['`graph.stream(..., subgraphs=True)` yields events tagged with the subgraph path, e.g. `("research:4f2a",)`. `graph.get_state(cfg, subgraphs=True)` shows child state, including interrupts inside the child.', 'LangSmith shows subgraphs as nested runs.'],
      c: ['tip', 'Use the namespace to show nested progress in the UI: "Research › grading 6 results".'],
      o: { ev: { s: 'acc2', l: 'STREAM', t: '(("research:4f2a",), {"grade": {"kept": 4}})' } }, f: [['p1', 'sub', 'good'], ['sub', 's1', 'acc2'], ['s1', 's2', 'acc2'], ['s2', 'ev', 'acc2', 'namespaced']], m: ['2', 'contract', '2', 'lower'] },
    { tag: 'SOLUTION', n: 'Persistence', h: 'Checkpoints and interrupts in subgraphs',
      p: ['Compile only the parent with a checkpointer; it propagates to subgraphs added as nodes. An `interrupt()` inside the child pauses the whole run, and you resume from the parent with `Command(resume=...)`.', 'Careful when the child is invoked inside a node function: on resume, that parent node re-runs from the top, so put no side effects before the child call. If a child must keep its own memory across separate calls, compile it with `checkpointer=True`.'],
      c: ['warn', 'Give a subgraph its own separate checkpointer only if you really want separate history; usually the parent’s is right.'],
      add: ['ck'], o: { s2: { s: 'hot', sub: 'interrupt(): review' } }, f: [['sub', 'ck', 'dim', 'saved with parent'], ['s1', 's2', 'acc2'], ['ck', 'p1', 'acc2', 'resume from parent']], m: ['2', 'contract', '2', 'lower'] },
    { tag: 'SOLUTION', n: 'Test alone', h: 'Test each subgraph on its own',
      p: ['Because a subgraph is a compiled graph with a contract, you can unit-test it without the parent: feed a `Query`, use a fake or recorded model, and assert on the `Findings` (count, required fields, sources present).', 'Run its eval set separately too. When the parent misbehaves, you know whether the component or the wiring is at fault.'],
      c: ['key', 'Subgraphs are the unit of reuse, ownership and testing in big LangGraph systems.'],
      add: ['test'], o: { test: { s: 'good' }, s2: { s: '', sub: 'inside child' } }, f: [['test', 's1', 'good', 'fake model'], ['s1', 's2', 'acc2'], ['test', 'sub', 'good', 'contract tests']], m: ['2', 'contract', '+tested', 'lower'] },
    { tag: 'CASE', n: 'Refactor', h: 'Refactoring a 34-node graph, with numbers',
      p: ['A customer-operations graph had grown to 34 nodes in one file owned by three teams. It was split into a 6-node parent plus three subgraphs (research, billing actions, reply drafting), each with an input/output schema and its own tests.', 'Deploy conflicts disappeared, each team shipped on its own schedule, and the research subgraph was reused by two other products.'],
      c: ['tip', 'Split along ownership and contracts, not just size.'],
      table: [['Measure', 'Before', 'After'], ['Nodes in largest graph', '34', '9 (research)'], ['Parent graph nodes', '34', '6'], ['Test run for a change in research', '11 min (whole graph)', '90 s (subgraph)'], ['Merge conflicts per month', '~14', '~2'], ['Products reusing research', '1', '3']],
      o: { test: { sub: '90 s per subgraph' }, ev: { s: 'good', l: 'RESULT', t: '34-node monolith → 6-node parent + 3 owned subgraphs' } }, f: [['p1', 'sub', 'good'], ['sub', 'p2', 'good'], ['test', 'sub', 'good'], ['sub', 'ck', 'dim']], m: ['4', 'contracts', '3 suites', '+low'] },
    { tag: 'TRADE-OFF', n: 'When not to', h: 'When subgraphs are overhead',
      p: ['A 6-node graph owned by one person does not need subgraphs: the mapping functions, schemas and nested traces add indirection for no gain. Deep nesting (subgraphs inside subgraphs inside subgraphs) makes debugging and streaming namespaces hard to follow.', 'Interview angle: "Subgraphs for reuse, ownership and private agent state; shared keys or explicit mapping; parent checkpointer propagates; stream with subgraphs=True; test each one alone."'],
      c: ['tip', 'One level of subgraphs covers most systems. Add a second only when a component is genuinely reused.'],
      hide: ['s1', 's2', 'test', 'ck'], o: { sub: { s: 'dim', sub: 'unnecessary for 6 nodes' }, ev: { s: '', l: 'SMALL GRAPH', t: '6 nodes, one owner → keep one flat graph.' } }, f: [['p1', 'p2', 'good', 'flat']], m: ['1', '—', '1', 'low'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: subgraphs',
      table: [['Case', 'How'], ['Shared keys', 'add_node(name, compiled_subgraph)'], ['Different keys', 'Invoke inside a node, map in/out'], ['Private state', 'input_schema / output_schema'], ['Observe', 'stream(subgraphs=True), get_state(subgraphs=True)'], ['Persist / interrupt', 'Parent checkpointer; resume from parent'], ['Test', 'Contract tests per subgraph']],
      c: ['key', 'Subgraphs turn a tangle of nodes into owned, tested components with contracts.'],
      add: ['s1', 's2', 'test', 'ck'], o: { sub: { s: 'good', sub: 'in: Query · out: Findings' }, ev: { s: 'good', l: 'CONTRACT', t: 'in: {query}  →  out: {findings}   (private: raw_results, grades)' } }, f: [['p1', 'sub', 'good'], ['s1', 's2', 'acc2'], ['sub', 'p2', 'good'], ['test', 'sub', 'good'], ['sub', 'ck', 'dim']], m: ['2', '+contract', '+tested', '+low'] },
  ],
  code: { title: 'LANGGRAPH (v1.x)', src: `from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class Query(TypedDict):      topic: str
class Findings(TypedDict):   findings: list[str]
class Internal(TypedDict):   topic: str; raw: list[str]; findings: list[str]

child = StateGraph(Internal, input_schema=Query, output_schema=Findings)
child.add_node("search", search); child.add_node("grade", grade)
child.add_edge(START, "search"); child.add_edge("search", "grade"); child.add_edge("grade", END)
research = child.compile()                       # no checkpointer: inherits parent's

def test_research_contract():                    # test the subgraph alone
    out = research.invoke({"topic": "EV adoption"})
    assert set(out) == {"findings"} and all("http" in f for f in out["findings"])

class Parent(TypedDict):     topic: str; findings: list[str]; report: str

parent = StateGraph(Parent)
parent.add_node("intake", intake)
parent.add_node("research", research)            # shared keys: topic in, findings out
parent.add_node("write", write)
parent.add_edge(START, "intake"); parent.add_edge("intake", "research")
parent.add_edge("research", "write"); parent.add_edge("write", END)
app = parent.compile(checkpointer=saver)

for ns, update in app.stream({"topic": "EV adoption"}, cfg,
                             stream_mode="updates", subgraphs=True):
    print(ns, update)                            # ('research:4f2a',) {'grade': {...}}` },
  quiz: [
    ['Can a compiled graph be a node?', ['No', 'Yes, it’s a Runnable', 'Only in LangGraph Platform'], 1, 'Graphs compose.'],
    ['Child uses different keys. You should…', ['Rename everything', 'Invoke it in a node and map state in/out', 'Merge both schemas'], 1, 'Explicit mapping keeps them decoupled.'],
    ['Where should the checkpointer usually go?', ['On every subgraph separately', 'On the parent; it propagates to subgraphs', 'Nowhere'], 1, 'One checkpointer on the parent covers the whole run, including interrupts inside children.'],
  ],
},

'lg-swarm': {
  min: 11,
  learn: ['Create handoff tools between agents', 'Track the active agent across turns', 'Pass useful context in handoffs', 'Prevent ping-pong with scopes, reasons and caps', 'Compare swarm and supervisor with numbers'],
  met: ['Agents', 'Handoffs / task', 'Central router', 'Predictability'],
  nodes: {
    user: { k: 'user', x: 90, y: 230, l: 'Customer' },
    sales: { x: 380, y: 110, l: 'sales_agent', i: 'chat', w: 170 },
    support: { x: 380, y: 350, l: 'support_agent', i: 'tool', w: 180 },
    billing: { x: 720, y: 230, l: 'billing_agent', i: 'dollar', w: 180 },
    active: { k: 'text', x: 870, y: 440, w: 230, l: 'STATE', t: 'active_agent: sales_agent' },
    sup: { x: 720, y: 90, l: 'supervisor', i: 'route', sub: 'extra call per turn', w: 180 },
    human: { x: 620, y: 440, l: 'Human agent', i: 'user', sub: 'escalation', w: 170 },
  },
  steps: [
    { tag: 'SETUP', n: 'Peers', h: 'Agents that hand off directly',
      p: ['A customer chats with sales, then has a billing question, then a technical issue. In a **swarm**, each agent can transfer the conversation to another, with no central supervisor.', 'Like being transferred between departments, but smoothly, and the right department keeps the conversation afterwards.'],
      c: ['key', 'Swarm = peer-to-peer handoffs + memory of who is currently active.'],
      show: ['user', 'sales', 'support', 'billing', 'active'], f: [['user', 'sales', 'good']], m: ['3', '0', 'no', 'medium'] },
    { tag: 'PROBLEM', n: 'Why not a supervisor?', h: 'Why not route every turn through a supervisor?',
      p: ['A supervisor works, but in a conversation it sits in front of every message: each turn costs an extra model call to decide "who answers this?", adding roughly half a second to a second of latency and more tokens, even when the billing agent is obviously still in charge.', 'In conversations the right agent usually stays the same for several turns. A swarm keeps it there until someone hands off.'],
      c: ['tip', 'Supervisors shine when a task must be decomposed and assembled; swarms when a conversation moves between domains.'],
      add: ['sup'], o: { sup: { s: 'bad' } }, f: [['user', 'sup', 'bad', 'every turn'], ['sup', 'billing', 'acc2'], ['sup', 'sales', 'dim']], m: ['3 + 1', '0', '!yes', 'high'] },
    { tag: 'SOLUTION', n: 'Handoff tools', h: 'Handoff tools',
      p: ['Give each agent tools like `transfer_to_billing`. Calling one returns `Command(goto="billing_agent", graph=Command.PARENT, update=...)`: control moves to the billing agent in the parent graph.', '`langgraph-swarm` provides `create_handoff_tool` and `create_swarm` to build this.'],
      c: ['tip', 'The handoff tool’s description tells the agent *when* to transfer. Make it specific.'],
      hide: ['sup'], o: { active: { t: 'active_agent: billing_agent' } }, f: [['user', 'sales', 'good'], ['sales', 'billing', 'acc2', 'transfer_to_billing']], m: ['3', '1', 'no', 'medium'] },
    { tag: 'SOLUTION', n: 'Active agent', h: 'Remember who’s talking',
      p: ['The swarm stores `active_agent` in state (with a checkpointer). The next user message goes straight to the billing agent, with no re-routing from scratch.', 'Conversations feel continuous, and there is no router call on each turn.'],
      c: ['key', 'Without a checkpointer, every turn restarts at the default agent.'],
      f: [['user', 'billing', 'good', 'next turn']], m: ['3', '1', 'no', 'medium'] },
    { tag: 'SOLUTION', n: 'Context', h: 'Hand off context, not just control',
      p: ['By default agents in a swarm share the message history, so the billing agent sees the sales chat. That helps continuity but adds noise. Have the handoff tool take a short **task description** ("customer charged twice for order 4411, wants refund") that the next agent reads first.', 'Also hand off structured facts already collected (order id, plan) so the customer is not asked twice.'],
      c: ['tip', 'The worst handoff experience is repeating yourself. Pass what you already know.'],
      o: { active: { t: 'active: billing · task: "charged twice, order 4411, wants refund"' } }, f: [['sales', 'billing', 'acc2', 'task + order_id'], ['user', 'billing', 'good']], m: ['3', '1', 'no', 'medium'] },
    { tag: 'PROBLEM', n: 'Ping-pong', h: 'Agents bouncing the user around',
      p: ['Billing thinks the problem is technical; support thinks it’s billing. The conversation ping-pongs between them while the customer waits.', 'Peers have no global view, so nothing notices the loop.'],
      c: ['warn', 'Ping-pong is the signature failure of swarms. Plan for it from the first version.'],
      o: { active: { s: 'bad', t: 'billing → support → billing → support…' } }, f: [['billing', 'support', 'bad'], ['support', 'billing', 'bad']], m: ['3', '!6', 'no', '!low'] },
    { tag: 'SOLUTION', n: 'Stop ping-pong', h: 'Scopes, reasons, caps and an exit',
      p: ['Write crisp, non-overlapping scopes per agent, with examples of what is *not* theirs. Require a **reason** argument on every handoff, so the receiving agent can push back with context. Count handoffs in state and, after a cap (say 3 per user turn), stop handing off and **escalate to a human**.', 'Log every handoff with its reason; the loops you find become eval cases.'],
      c: ['key', 'A swarm needs an exit: a cap plus a human escalation path.'],
      add: ['human'], o: { active: { s: 'good', t: 'handoffs this turn: 3/3 → escalate' }, human: { s: 'good' } }, f: [['billing', 'support', 'acc2', 'reason required'], ['support', 'human', 'good', 'cap reached']], m: ['3 + human', '≤3', 'no', '+better'] },
    { tag: 'CASE', n: 'Measured', h: 'A telecom support swarm, measured',
      p: ['Three agents (plans and sales, billing, technical support) handle **10,000 conversations a week**. Compared with an earlier supervisor design, the swarm cut median response time per turn and token use, because there is no router call on each message.', 'Ping-pong (3+ handoffs in one turn) started at 4% of conversations. After rewriting scopes with counter-examples, adding handoff reasons and a cap of 3 with human escalation, it fell to 0.6%.'],
      c: ['tip', 'Track handoffs per conversation and ping-pong rate on a dashboard, like error rates.'],
      table: [['Measure', 'Supervisor', 'Swarm v1', 'Swarm v2'], ['Median latency per turn', '2.9 s', '2.1 s', '2.1 s'], ['Tokens per conversation', '14k', '10k', '10k'], ['Handoffs per conversation', '—', '1.3', '1.1'], ['Ping-pong (3+ in a turn)', '—', '4%', '0.6%'], ['Escalated to humans', '9%', '9%', '8%']],
      o: { active: { s: 'good', t: 'ping-pong 4% → 0.6% · 2.1 s per turn' } }, f: [['user', 'sales', 'good'], ['sales', 'billing', 'acc2', '1.1 avg'], ['billing', 'support', 'acc2'], ['support', 'human', 'good', '8%']], m: ['3 + human', '1.1', 'no', '+good'] },
    { tag: 'TRADE-OFF', n: 'Observability', h: 'Trade-off: no one sees the whole picture',
      p: ['With no central router, "why did this conversation end up in support?" can only be answered from traces. Tag each handoff in tracing with from, to and reason, and evaluate **routing** separately from answers: a labelled set of messages with the agent that *should* handle them.', 'Changing one agent’s prompt can change how often others receive work, so re-run the routing eval on every change.'],
      c: ['warn', 'Swarm bugs are often emergent: each agent is fine alone; the system is not.'],
      o: { active: { s: 'acc2', t: 'routing eval: 300 labelled messages → 94% to the right agent' } }, f: [['user', 'sales', 'good'], ['sales', 'billing', 'acc2'], ['billing', 'active', 'acc2', 'trace handoffs']], m: ['3 + human', '1.1', 'no', 'measured'] },
    { tag: 'CONCEPT', n: 'When not to', h: 'When a swarm is the wrong choice',
      p: ['If the work is a task to decompose and assemble (a report, a migration plan), a supervisor or a workflow is clearer: someone must own the whole result. If there are only one or two domains, one agent with a few tools is simpler than any multi-agent design.', 'Interview angle: "Swarm for conversations across clear domains: handoff tools with reasons, active agent in a checkpointed state, context passed in handoffs, caps with human escalation, routing evals."'],
      c: ['tip', 'Use a swarm for conversational domains with clear scopes; use a supervisor when a task must be decomposed and assembled.'],
      hide: ['support', 'human'], o: { active: { s: '', t: 'Two domains only → one agent with 6 tools' }, billing: { s: 'dim' } }, f: [['user', 'sales', 'good', 'one agent']], m: ['1', '0', '—', 'high'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: swarm vs supervisor',
      table: [['', 'Supervisor', 'Swarm'], ['Routing', 'Central, every step', 'Peer handoffs'], ['Global view', 'Yes', 'No (use traces)'], ['Per-turn cost', 'Extra router call', 'None until handoff'], ['Best for', 'Task decomposition', 'Customer conversations'], ['Main risk', 'Bottleneck, latency', 'Ping-pong'], ['Must have', 'Clear plan + limits', 'Scopes, reasons, cap, human exit']],
      c: ['key', 'Pick the routing that matches the work: decomposition → supervisor; conversation → swarm.'],
      add: ['support', 'human'], o: { billing: { s: '' }, active: { s: 'good', t: 'active_agent: billing_agent · handoffs 1/3' } }, f: [['user', 'billing', 'good'], ['sales', 'billing', 'acc2'], ['billing', 'support', 'acc2'], ['support', 'human', 'good']], m: ['3 + human', '+1.1', 'no', '+good'] },
  ],
  code: { title: 'LANGGRAPH SWARM', src: `from langchain.agents import create_agent
from langgraph_swarm import create_handoff_tool, create_swarm
from langgraph.checkpoint.postgres import PostgresSaver

to_billing = create_handoff_tool(agent_name="billing_agent",
    description="Payments, invoices, refunds, double charges. NOT plan changes.")
to_support = create_handoff_tool(agent_name="support_agent",
    description="Connectivity, devices, outages. NOT billing.")
to_sales = create_handoff_tool(agent_name="sales_agent",
    description="Plans, upgrades, new connections.")

sales = create_agent("anthropic:claude-haiku-5-5", [catalog_search, to_billing, to_support],
                     system_prompt="You handle plans and upgrades only.", name="sales_agent")
billing = create_agent("anthropic:claude-haiku-5-5", [get_invoice, refund, to_sales, to_support],
                       system_prompt="You handle billing only.", name="billing_agent")
support = create_agent("anthropic:claude-haiku-5-5", [line_status, escalate_to_human, to_billing],
                       system_prompt="You handle technical issues only. After 3 handoffs "
                                     "in one turn, use escalate_to_human.", name="support_agent")

with PostgresSaver.from_conn_string(DB) as saver:
    app = create_swarm([sales, billing, support],
                       default_active_agent="sales_agent").compile(checkpointer=saver)
    app.invoke({"messages": [{"role": "user", "content": "I was charged twice"}]},
               {"configurable": {"thread_id": "cust-88:chat-3"}})` },
  quiz: [
    ['Why does a swarm need a checkpointer?', ['For embeddings', 'To remember the active agent across turns', 'For speed'], 1, 'The active agent is part of persisted state.'],
    ['Main swarm risk?', ['Central bottleneck', 'Ping-pong handoffs', 'No tools'], 1, 'Peers can bounce users around.'],
    ['Best protection against endless handoffs?', ['A longer system prompt', 'Scopes, a reason on each handoff, a cap and human escalation', 'More agents'], 1, 'Give the system an exit.'],
  ],
},
};
