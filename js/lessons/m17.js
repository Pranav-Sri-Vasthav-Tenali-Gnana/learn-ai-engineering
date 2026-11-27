// Module 17 (Lang 5) · LangGraph Multi-agent
export default {
'lg-subgraphs': {
  min: 8,
  learn: ['Use a compiled graph as a node', 'Share state keys between parent and child', 'Transform state for subgraphs with different schemas', 'Stream and inspect subgraph steps', 'Test subgraphs on their own'],
  met: ['Graphs', 'Shared keys', 'Testable units', 'Complexity'],
  nodes: {
    p1: { x: 140, y: 250, l: 'intake', i: 'play', w: 140 },
    sub: { x: 480, y: 250, l: 'research subgraph', i: 'layers', sub: 'own nodes + state', w: 240, h: 150 },
    s1: { x: 420, y: 230, l: 'search', i: 'search', w: 100, h: 44 },
    s2: { x: 545, y: 280, l: 'grade', i: 'check', w: 100, h: 44 },
    p2: { x: 840, y: 250, l: 'write', i: 'doc', w: 140 },
  },
  steps: [
    { tag: 'SETUP', n: 'Big graphs', h: 'One giant graph gets unmanageable',
      p: ['30 nodes in one graph: hard to read, test and reuse. Teams step on each other.', '**Subgraphs** let you build a graph once and use it as a node in another.'],
      c: ['key', 'A compiled graph is a Runnable, so it can be a node.'],
      show: ['p1', 'p2'], m: ['1', '—', '!1', '!high'] },
    { tag: 'SOLUTION', n: 'Shared keys', h: 'Add a subgraph as a node',
      p: ['If parent and child share state keys (e.g. `messages`, `findings`), add it directly: `builder.add_node("research", research_graph)`.', 'Shared keys flow in and out automatically.'],
      c: ['tip', 'Build and test the research subgraph alone, then plug it in.'],
      add: ['sub', 's1', 's2'], f: [['p1', 'sub', 'good', 'state'], ['s1', 's2', 'acc2'], ['sub', 'p2', 'good', 'findings']], d: ['+ research subgraph as one node'], m: ['2', '+messages, findings', '+2', 'medium'] },
    { tag: 'SOLUTION', n: 'Different schema', h: 'Different schemas: wrap in a function',
      p: ['If the child uses other keys, call it inside a node function: map parent state → child input, invoke, map child output → parent update.', 'The child’s internal keys stay private.'],
      c: ['key', 'Explicit mapping keeps parent and child decoupled and contexts small.'] },
    { tag: 'SOLUTION', n: 'Observe', h: 'Stream and inspect inside subgraphs',
      p: ['`graph.stream(..., subgraphs=True)` yields events tagged with the subgraph path. `get_state(cfg, subgraphs=True)` shows child state, including interrupts inside the child.', 'LangSmith shows subgraphs as nested runs.'],
      c: ['tip', 'Interrupts inside subgraphs work too; resume from the parent with Command(resume=...).'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: subgraphs',
      table: [['Case', 'How'], ['Shared keys', 'add_node(name, compiled_subgraph)'], ['Different keys', 'Invoke inside a node, map in/out'], ['Observe', 'stream(subgraphs=True)'], ['Multi-agent', 'Each agent = a subgraph']],
      c: ['tip', 'Subgraphs are the unit of reuse and ownership in big LangGraph systems.'] },
  ],
  code: { title: 'LANGGRAPH', src: `research = research_builder.compile()        # child: messages, findings (+ private keys)

def call_research(state: ParentState):      # different schema → map explicitly
    out = research.invoke({"query": state["topic"]})
    return {"findings": out["findings"]}

parent = StateGraph(ParentState)
parent.add_node("intake", intake)
parent.add_node("research", call_research)
parent.add_node("write", write)
for ev in parent.compile().stream({"topic": "EV adoption"}, subgraphs=True):
    print(ev)` },
  quiz: [
    ['Can a compiled graph be a node?', ['No', 'Yes, it’s a Runnable', 'Only in LangGraph Platform'], 1, 'Graphs compose.'],
    ['Child uses different keys. You should…', ['Rename everything', 'Invoke it in a node and map state in/out', 'Merge both schemas'], 1, 'Explicit mapping keeps them decoupled.'],
  ],
},

'lg-swarm': {
  min: 8,
  learn: ['Create handoff tools between agents', 'Track the active agent across turns', 'Pass context in handoffs', 'Compare swarm and supervisor', 'Prevent ping-pong handoffs'],
  met: ['Agents', 'Handoffs / task', 'Central router', 'Predictability'],
  nodes: {
    user: { k: 'user', x: 90, y: 230, l: 'Customer' },
    sales: { x: 380, y: 110, l: 'sales_agent', i: 'chat', w: 170 },
    support: { x: 380, y: 350, l: 'support_agent', i: 'tool', w: 180 },
    billing: { x: 720, y: 230, l: 'billing_agent', i: 'dollar', w: 180 },
    active: { k: 'text', x: 860, y: 420, w: 230, l: 'STATE', t: 'active_agent: sales_agent' },
  },
  steps: [
    { tag: 'SETUP', n: 'Peers', h: 'Agents that hand off directly',
      p: ['A customer chats with sales, then has a billing question, then a technical issue. In a **swarm**, each agent can transfer the conversation to another, with no central supervisor.', 'Like being transferred between departments, but smoothly.'],
      c: ['key', 'Swarm = peer-to-peer handoffs + memory of who is currently active.'],
      show: ['user', 'sales', 'support', 'billing', 'active'], f: [['user', 'sales', 'good']], m: ['3', '0', 'no', 'medium'] },
    { tag: 'SOLUTION', n: 'Handoff tools', h: 'Handoff tools',
      p: ['Give each agent tools like `transfer_to_billing`. Calling one returns `Command(goto="billing_agent", graph=Command.PARENT, update=...)`.', '`langgraph-swarm` provides `create_handoff_tool` and `create_swarm`.'],
      c: ['tip', 'The handoff tool’s description tells the agent *when* to transfer. Make it specific.'],
      o: { active: { t: 'active_agent: billing_agent' } }, f: [['user', 'sales', 'good'], ['sales', 'billing', 'acc2', 'transfer_to_billing']], m: ['3', '1', 'no', 'medium'] },
    { tag: 'SOLUTION', n: 'Active agent', h: 'Remember who’s talking',
      p: ['The swarm stores `active_agent` in state (with a checkpointer). The next user message goes straight to the billing agent, with no re-routing from scratch.', 'Conversations feel continuous.'],
      c: ['key', 'Without a checkpointer, every turn restarts at the default agent.'],
      f: [['user', 'billing', 'good', 'next turn']] },
    { tag: 'PROBLEM', n: 'Ping-pong', h: 'Agents bouncing the user around',
      p: ['Billing thinks it’s technical; support thinks it’s billing. The conversation ping-pongs between them.', 'Peers have no global view.'],
      c: ['warn', 'Write crisp scopes per agent, include a reason in the handoff, and cap handoffs per turn.'],
      o: { active: { s: 'bad', t: 'billing → support → billing → support…' } }, f: [['billing', 'support', 'bad'], ['support', 'billing', 'bad']], m: ['3', '!6', 'no', '!low'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: swarm vs supervisor',
      table: [['', 'Supervisor', 'Swarm'], ['Routing', 'Central', 'Peer handoffs'], ['Global view', 'Yes', 'No'], ['Feels like', 'Manager delegating', 'Department transfers'], ['Best for', 'Task decomposition', 'Customer conversations'], ['Risk', 'Bottleneck', 'Ping-pong']],
      c: ['tip', 'Use a swarm for conversational domains with clear scopes; use a supervisor when a task must be decomposed and assembled.'],
      o: { active: { s: '', t: 'active_agent: billing_agent' } } },
  ],
  code: { title: 'LANGGRAPH SWARM', src: `from langgraph_swarm import create_handoff_tool, create_swarm
from langgraph.prebuilt import create_react_agent
from langgraph.checkpoint.memory import InMemorySaver

sales = create_react_agent(llm, [catalog_search,
          create_handoff_tool(agent_name="billing_agent", description="Payments, invoices, refunds")],
          name="sales_agent", prompt="You handle product questions only.")
billing = create_react_agent(llm, [get_invoice,
          create_handoff_tool(agent_name="sales_agent", description="Product questions")],
          name="billing_agent", prompt="You handle billing only.")
app = create_swarm([sales, billing], default_active_agent="sales_agent").compile(checkpointer=InMemorySaver())` },
  quiz: [
    ['Why does a swarm need a checkpointer?', ['For embeddings', 'To remember the active agent across turns', 'For speed'], 1, 'Active agent is part of persisted state.'],
    ['Main swarm risk?', ['Central bottleneck', 'Ping-pong handoffs', 'No tools'], 1, 'Peers can bounce users around.'],
  ],
},
};
