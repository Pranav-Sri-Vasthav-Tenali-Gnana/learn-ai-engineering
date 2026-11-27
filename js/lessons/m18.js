// Module 18 (Lang 6) · LangMem
export default {
'langmem-patterns': {
  min: 8,
  learn: ['Compare hot-path and background memory writes', 'Debounce background extraction', 'Inject memories automatically at turn start', 'Structure memories with schemas', 'Measure memory quality'],
  met: ['Reply latency', 'Memory freshness', 'Extra calls / turn', 'Precision'],
  nodes: {
    user: { k: 'user', x: 90, y: 200, l: 'User' },
    agent: { x: 360, y: 200, l: 'Agent', i: 'brain', w: 150 },
    hot: { x: 360, y: 60, l: 'Hot path', i: 'bolt', sub: 'memory tool in-loop', w: 180 },
    bg: { x: 680, y: 330, l: 'Background manager', i: 'gear', sub: 'after N s idle', w: 220 },
    store: { k: 'db', x: 680, y: 110, l: 'Store', i: 'db', sub: '(memories, user)', w: 190, h: 70 },
    note: { k: 'text', x: 360, y: 420, w: 340, l: 'SCHEMA', t: 'class UserProfile(BaseModel):\n    name: str | None\n    diet: str | None\n    languages: list[str]' },
  },
  steps: [
    { tag: 'SETUP', n: 'When to write', h: 'When should memories be written?',
      p: ['**Hot path**: the agent calls a memory tool during the conversation. Memories are instantly available, but every write adds a model call and latency.', '**Background**: a separate process reviews the conversation afterwards and updates memories.'],
      c: ['key', 'Hot path favours freshness; background favours speed and quality.'],
      show: ['user', 'agent', 'hot', 'store'], f: [['user', 'agent', 'good'], ['agent', 'hot', 'acc2', 'manage_memory'], ['hot', 'store', 'good']], m: ['!+0.8 s', '+instant', '!+1', 'medium'] },
    { tag: 'SOLUTION', n: 'Background', h: 'Background extraction with debounce',
      p: ['`ReflectionExecutor` (or a queue/cron) runs the memory manager a few seconds or minutes after the last message, so it sees the whole exchange and doesn’t run on every turn.', 'Replies stay fast.'],
      c: ['tip', 'Debouncing avoids extracting half-finished thoughts and saves tokens.'],
      add: ['bg'], hide: ['hot'], f: [['user', 'agent', 'good'], ['agent', 'bg', 'dim', 'conversation'], ['bg', 'store', 'good', 'add / update / delete']], d: ['- Memory calls removed from replies'], m: ['+0 s', 'minutes', '+0', 'higher'] },
    { tag: 'SOLUTION', n: 'Inject', h: 'Inject relevant memories each turn',
      p: ['At the start of each turn, search the store with the user’s message and put the top memories into the system prompt (e.g. via `pre_model_hook` or a retrieval node).', 'The agent "just knows" without calling tools.'],
      c: ['tip', 'Cap injected memories (e.g. top 5) to protect the context window.'],
      f: [['user', 'agent', 'good'], ['store', 'agent', 'good', 'top-5 memories'], ['agent', 'bg', 'dim'], ['bg', 'store', 'good']] },
    { tag: 'SOLUTION', n: 'Schemas', h: 'Structured memories with schemas',
      p: ['Instead of free-text notes, give the manager Pydantic schemas: a single `UserProfile` document that gets updated, or a collection of `Episode` records.', 'Profiles are easy to show users and to edit.'],
      c: ['key', 'Profile = one document patched over time. Collection = many items searched by relevance.'],
      add: ['note'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: memory patterns',
      table: [['Pattern', 'Latency', 'Freshness'], ['Hot path tools', 'Higher', 'Instant'], ['Background (debounced)', 'None', 'Delayed'], ['Auto-inject at turn start', 'Small', 'As stored'], ['Profile schema', '—', 'One evolving doc'], ['Collection schema', '—', 'Many searchable items']],
      c: ['tip', 'Common production setup: background extraction + auto-inject + a profile schema users can view.'] },
  ],
  code: { title: 'LANGMEM', src: `from langmem import create_memory_store_manager, ReflectionExecutor
from pydantic import BaseModel

class UserProfile(BaseModel):
    name: str | None = None
    diet: str | None = None
    languages: list[str] = []

manager = create_memory_store_manager("anthropic:claude-sonnet-5-5",
                                      schemas=[UserProfile], namespace=("memories", "{user_id}"))
executor = ReflectionExecutor(manager)
# after each exchange: process later, cancelling if the user keeps typing
executor.submit({"messages": messages}, after_seconds=60, config=cfg)` },
  quiz: [
    ['Main downside of hot-path memory writes?', ['Stale memories', 'Added latency per turn', 'No search'], 1, 'Each write is an extra call in the loop.'],
    ['Why debounce background extraction?', ['To lose data', 'See the whole exchange and save calls', 'Required by LangGraph'], 1, 'Better context, fewer runs.'],
  ],
},

'langmem-procedural': {
  min: 7,
  learn: ['Define procedural memory', 'Collect feedback on agent runs', 'Optimise prompts from trajectories', 'Review and version prompt updates', 'Avoid overfitting to one user'],
  met: ['Prompt version', 'Thumbs-up rate', 'Review', 'Scope'],
  nodes: {
    runs: { k: 'chips', x: 200, y: 110, w: 320, l: 'TRAJECTORIES + FEEDBACK', c: ['run 1: 👎 "too long"', 'run 2: 👎 "no sources"', 'run 3: 👍', 'run 4: 👎 "too long"'] },
    opt: { x: 560, y: 110, l: 'Prompt optimizer', i: 'sparkle', w: 200 },
    p: { k: 'text', x: 560, y: 330, w: 460, l: 'PROPOSED PROMPT v8', t: '+ Keep answers under 6 lines.\n+ Always cite at least one source.' },
    rev: { x: 900, y: 110, l: 'Human review', i: 'user', w: 160 },
  },
  steps: [
    { tag: 'SETUP', n: 'How, not what', h: 'Procedural memory: how to behave',
      p: ['Semantic memory stores facts; **procedural** memory stores *how to act*: style, rules, strategies. In practice, that lives in the system prompt.', 'If users keep saying "too long", the instructions should change.'],
      c: ['key', 'Procedural memory = instructions that improve from experience.'],
      show: ['runs'], m: ['v7', '58%', '—', 'all users'] },
    { tag: 'SOLUTION', n: 'Optimizer', h: 'Optimise the prompt from feedback',
      p: ['`create_prompt_optimizer(model)` takes conversations plus feedback and the current prompt, and proposes an improved prompt. Strategies range from a single rewrite to multi-step reflection.', 'It explains what it changed and why.'],
      c: ['tip', 'Feed balanced examples: good runs teach what to keep, bad runs teach what to fix.'],
      add: ['opt', 'p'], f: [['runs', 'opt', 'good', 'feedback'], ['opt', 'p', 'good', 'proposal']], d: ['+ 2 rules proposed'], m: ['v8 (draft)', '58%', '—', 'all users'] },
    { tag: 'SOLUTION', n: 'Review & test', h: 'Review, evaluate, then ship',
      p: ['Treat the proposal like any prompt change: human review, run the eval set, canary to a slice of traffic, publish as a new version.', 'Automatic optimisation without gates can drift.'],
      c: ['warn', 'Never auto-apply prompt changes to everyone without evals. One loud user shouldn’t rewrite behaviour for all.'],
      add: ['rev'], f: [['runs', 'opt', 'good'], ['opt', 'p', 'good'], ['p', 'rev', 'acc2', 'approve?']], m: ['v8', '+71%', '+approved', 'all users'] },
    { tag: 'SOLUTION', n: 'Scope', h: 'Per-user vs global instructions',
      p: ['Some lessons are personal ("Priya wants Hindi examples"): store them per user and inject them. Others are global ("always cite sources"): update the shared prompt.', 'Keep the two apart.'],
      c: ['tip', 'Per-user procedural memory lives in the store under the user’s namespace.'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: procedural memory',
      table: [['Step', 'Tool'], ['Collect feedback', 'Thumbs, comments, LangSmith'], ['Propose prompt', 'create_prompt_optimizer'], ['Gate', 'Review + evals + canary'], ['Scope', 'Per-user (store) vs global (prompt)']],
      c: ['tip', 'Let agents suggest better instructions, and keep a human and an eval set in the loop.'] },
  ],
  code: { title: 'LANGMEM', src: `from langmem import create_prompt_optimizer

optimizer = create_prompt_optimizer("anthropic:claude-sonnet-5-5", kind="metaprompt")
trajectories = [(run.messages, {"score": run.feedback_score, "comment": run.comment}) for run in recent_runs]
new_prompt = optimizer.invoke({"trajectories": trajectories, "prompt": current_prompt})
# -> review, run evals, then publish as triage@v8` },
  quiz: [
    ['Procedural memory stores…', ['Facts about users', 'How the agent should behave', 'Vectors'], 1, 'It’s about instructions and strategies.'],
    ['Before shipping an optimised prompt…', ['Ship immediately', 'Review and run evals', 'Delete the old one'], 1, 'Gate it like any prompt change.'],
  ],
},
};
