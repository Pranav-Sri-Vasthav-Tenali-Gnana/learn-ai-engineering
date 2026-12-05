// Test Yourself bank · m07
export default {
'lc-architecture': [
  ['m', 'Which package defines the Runnable interface, messages, prompts and tools that everything else builds on?', ['langchain', 'langchain-core', 'langchain-community', 'langgraph'], 1, 'langchain-core holds the small, stable base abstractions.'],
  ['m', 'What do Runnables share?', ['A single provider', 'The same invoke, stream and batch methods, so they can be piped, streamed, batched and traced alike', 'A database connection', 'A GPU'], 1, 'One interface for every component is the core design idea.'],
  ['m', 'Where does the ChatAnthropic class come from?', ['langchain-core', 'langchain-anthropic, an integration package', 'langchain-classic', 'LangSmith'], 1, 'Each provider ships its own integration package.'],
  ['m', 'What is `langchain-community` for?', ['Official core abstractions', 'The long tail of integrations without their own package', 'Agent middleware', 'Tracing'], 1, 'Community holds many smaller connectors.'],
  ['m', 'Why install only the integration packages you use?', ['They are paid', 'Lean dependencies and painless upgrades', 'Others conflict with core', 'It is required by the license'], 1, 'Fewer packages mean fewer breaking changes to track.'],
  ['m', 'Since 1.0, what does the `langchain` package mainly provide?', ['Every legacy chain', '`create_agent`, middleware, `init_chat_model` and standard content blocks', 'Only text splitters', 'The tracing UI'], 1, 'The 1.x package is deliberately small and agent-focused.'],
  ['m', 'What is `create_agent` built on?', ['LCEL only', 'LangGraph', 'LangSmith', 'langchain-classic'], 1, 'It is itself a LangGraph graph.'],
  ['m', 'What does agent middleware let you do?', ['Change the model weights', 'Customise the agent loop: summarise history, ask a human, redact PII', 'Host the agent', 'Store embeddings'], 1, 'Middleware hooks into the loop with reusable behaviours.'],
  ['m', 'An old tutorial’s `from langchain.chains import RetrievalQA` fails on 1.x. Most likely fix?', ['The feature was deleted; rewrite everything', 'Install langchain-classic and change the import', 'Downgrade Python', 'Install LangSmith'], 1, 'Legacy chains moved to langchain-classic for compatibility.'],
  ['m', 'Where do text splitters live?', ['langchain-core', 'langchain-text-splitters', 'langgraph', 'langchain-classic only'], 1, 'Splitters have their own package.'],
  ['m', 'Where does LCEL (the `|` pipe) live?', ['langchain-classic', 'langchain-core, so it never moved', 'langgraph', 'langsmith'], 1, 'LCEL is part of the core Runnable interface.'],
  ['m', 'Which package should you use for a looping, stateful agent with custom control flow?', ['langchain-core', 'LangGraph', 'langchain-text-splitters', 'LangSmith'], 1, 'LangGraph models apps as graphs with typed state, loops and persistence.'],
  ['m', 'Which one-liner contrasts chains and LangGraph?', ['Chains are faster graphs', 'Chains are pipelines; LangGraph is a state machine', 'They are identical', 'LangGraph is only for RAG'], 1, 'Agents and long-running workflows need the state machine.'],
  ['m', 'What does LangMem add?', ['A vector database', 'Long-term memory extraction, update and search on top of LangGraph’s store', 'Tracing dashboards', 'A UI framework'], 1, 'It implements semantic, episodic and procedural memory.'],
  ['m', 'What is LangSmith for?', ['Training models', 'Tracing, datasets, evaluations, prompt management and monitoring', 'Splitting text', 'Running vector search'], 1, 'It is the observability and evaluation layer.'],
  ['m', 'Does LangSmith only work with LangChain code?', ['Yes', 'No; it works automatically with LangChain/LangGraph and with any code via its SDK', 'Only with OpenAI', 'Only with LangGraph'], 1, 'The SDK can trace arbitrary functions.'],
  ['m', 'What was formerly called LangGraph Platform?', ['LangMem', 'The deployment infrastructure (API server, persistence, queues, Studio), now part of LangSmith', 'langchain-core', 'LCEL'], 1, 'It runs LangGraph apps as services.'],
  ['m', 'Is the managed deployment option required to run a LangGraph app?', ['Yes', 'No; you can serve a compiled graph behind FastAPI with a Postgres checkpointer', 'Only for streaming', 'Only for multi-agent'], 1, 'Self-hosting is a valid starting point.'],
  ['m', 'A single model call with a fixed prompt. What is usually simplest?', ['The full LangChain stack', 'The provider’s SDK', 'LangGraph', 'A multi-agent system'], 1, 'The family pays off for swapping providers, composition, agents and tracing.'],
  ['m', 'How do you protect a codebase from LangChain API churn?', ['Never upgrade', 'Pin versions and keep business logic in plain functions', 'Use only community packages', 'Vendor the whole library'], 1, 'Thin framework layers survive upgrades.'],
  ['o', `stack = {"agent": "langchain (create_agent)", "model": "langchain-anthropic", "store": "langchain-chroma", "traces": "LangSmith"}
print(len(stack), stack["store"])`, ['4 langchain-chroma', '4 LangSmith', '3 langchain-chroma', '4 store'], 0, 'Each package does one job in the request.'],
  ['o', `legacy = {"RetrievalQA", "LLMChain", "EnsembleRetriever"}
used = ["ChatPromptTemplate", "LLMChain", "create_agent", "RetrievalQA"]
print([u for u in used if u in legacy])`, ["['LLMChain', 'RetrievalQA']", "['RetrievalQA', 'LLMChain']", '[]', "['ChatPromptTemplate', 'create_agent']"], 0, 'Imports of legacy chains need langchain-classic in 1.x.'],
  ['o', `def init_chat_model(spec):
    provider, _, model = spec.partition(":")
    return {"provider": provider, "model": model}
print(init_chat_model("anthropic:claude-sonnet-5-5"))`, ["{'provider': 'anthropic', 'model': 'claude-sonnet-5-5'}", "{'provider': 'anthropic:claude-sonnet-5-5', 'model': ''}", "('anthropic', ':', 'claude-sonnet-5-5')", "{'model': 'claude-sonnet-5-5'}"], 0, 'A "provider:model" string lets config pick the provider.'],
  ['o', `class Runnable:
    def __init__(self, fn):
        self.fn = fn
    def invoke(self, x):
        return self.fn(x)
    def batch(self, xs):
        return [self.invoke(x) for x in xs]
up = Runnable(str.upper)
print(up.invoke("a"), up.batch(["b", "c"]))`, ["A ['B', 'C']", "a ['b', 'c']", "A ['BC']", "['A'] ['B', 'C']"], 0, 'One interface gives every component invoke and batch.'],
  ['o', `runs = ["model", "tool", "retrieval", "model", "format"]
from collections import Counter
print(len(runs), Counter(runs)["model"])`, ['5 2', '4 2', '5 1', '1 5'], 0, 'One trace with five runs: two model calls among them.'],
  ['o', `deps = {"langchain": ["langchain-core", "langgraph"], "langgraph": ["langchain-core"], "langchain-anthropic": ["langchain-core"]}
print(all("langchain-core" in d for d in deps.values()))`, ['True', 'False', '3', "['langchain-core']"], 0, 'Everything depends on langchain-core.'],
  ['o', `versions = ["0.1", "0.2", "0.3", "1.0"]
print(len(versions) - 1, versions[-1])`, ['3 1.0', '4 1.0', '3 0.3', '4 0.1'], 0, 'Three noticeable API transitions before 1.0.'],
  ['o', `need = {"swap providers": False, "agents with persistence": True, "tracing": True}
layers = [k for k, v in need.items() if v]
print(layers)`, ["['agents with persistence', 'tracing']", "['swap providers']", '[]', "['swap providers', 'agents with persistence', 'tracing']"], 0, 'Pick layers by need, not "all of LangChain".'],
  ['o', `tokens, seconds = 3100, 2.4
print(round(tokens / seconds))`, ['1292', '1291', '7440', '1300'], 0, 'About 1,292 tokens per second across the whole trace.'],
  ['o', `def route(need):
    return {"pipeline": "LCEL (core)", "agent": "create_agent", "custom loop": "LangGraph", "memory": "LangMem", "observe": "LangSmith"}.get(need, "provider SDK")
print(route("custom loop"), "|", route("one call"))`, ['LangGraph | provider SDK', 'create_agent | LCEL (core)', 'LangGraph | None', 'LangSmith | provider SDK'], 0, 'Map each need to the right layer.'],
  ['o', `imports = {"langchain_core.prompts": "core", "langchain_classic.chains": "classic", "langchain_text_splitters": "splitters"}
print(sorted(set(imports.values())))`, ["['classic', 'core', 'splitters']", "['core', 'classic', 'splitters']", "['splitters', 'core', 'classic']", '3'], 0, 'Three different packages behind three imports.'],
  ['o', `pinned = "langchain-core==1.0.3"
name, _, ver = pinned.partition("==")
major = int(ver.split(".")[0])
print(name, major)`, ['langchain-core 1', 'langchain-core 1.0.3', 'langchain 1', '1 langchain-core'], 0, 'Pinning exact versions protects against churn.'],
  ['t', 'Explain the layers of the LangChain ecosystem and what each is for.', 'langchain-core defines the shared abstractions (models, messages, prompts, tools, retrievers, parsers and the Runnable interface). Integration packages (langchain-openai, langchain-anthropic, langchain-chroma, community) connect providers. The 1.x langchain package offers create_agent, middleware and init_chat_model.\nLangGraph models stateful agents as graphs; LangMem adds long-term memory on LangGraph’s store; LangSmith provides tracing, datasets, evals and deployment. Older chains live in langchain-classic and splitters in langchain-text-splitters.'],
  ['t', 'What changed in LangChain 1.0 and how does it affect old tutorials?', 'The langchain package became small and agent-focused: create_agent built on LangGraph, middleware, init_chat_model and standard content blocks. Legacy pieces such as LLMChain, RetrievalQA, MultiQueryRetriever and hub.pull moved to langchain-classic.\nAn ImportError on an old tutorial usually means installing langchain-classic and changing the import. LCEL stayed in langchain-core, and splitters are in their own package.'],
  ['t', 'When would you use create_agent versus building a LangGraph graph yourself?', 'create_agent gives a production tool-calling loop with sensible defaults, customisable through middleware (summarisation, human approval, PII redaction). It is the quickest path to a reliable agent.\nDrop to LangGraph when you need custom control flow: specific branches, multiple agents, bespoke state, subgraphs or unusual persistence and interrupt patterns. Since create_agent is itself a graph, the two coexist.'],
  ['t', 'Trace a support request through a LangChain-based stack, naming each package.', 'The request enters a create_agent agent (langchain on LangGraph). The agent calls Claude through langchain-anthropic, which decides to search policies; retrieval goes through a vector store via langchain-chroma. The model reads the results and writes the answer.\nLangSmith records one trace with nested runs for each model call, tool call and retrieval, with tokens and latency, so you can debug and evaluate it.'],
  ['t', 'When is the LangChain family not worth it?', 'For a single model call with a fixed prompt, the provider SDK is shorter and has fewer moving parts. Abstraction adds indirection, and the API has churned across 0.1, 0.2, 0.3 and 1.0.\nIt pays off when you swap providers, compose many steps, need agents with persistence and human review, or want tracing and evals with little extra work. Pin versions and keep business logic in plain functions either way.'],
  ['t', 'What is the role of LangSmith in a production LLM app?', 'LangSmith records traces of every model, tool and retrieval call with inputs, outputs, tokens and latency, which is the fastest way to debug chains and agents. It stores datasets and runs evaluations to compare prompts and models, manages prompts, and monitors production with dashboards and alerts.\nIt works automatically with LangChain and LangGraph and with any code through its SDK. Deployment for LangGraph apps is also offered under the LangSmith umbrella.'],
  ['t', 'How do you keep a LangChain codebase maintainable across version upgrades?', 'Pin exact versions and upgrade deliberately with tests. Keep business logic in plain Python functions and use the framework as a thin composition layer, so a breaking change touches glue code only.\nInstall only the integrations you use, wrap provider-specific details behind your own interfaces, and keep an evaluation suite so behaviour changes after upgrades are caught.'],
  ['t', 'Why is the Runnable interface the key abstraction in LangChain?', 'Every component, prompts, models, parsers, retrievers, chains and even graphs, implements invoke, stream, batch and their async versions. That uniformity means anything can be composed with |, run concurrently with batch, streamed end to end and traced the same way.\nLearn Runnables once and the rest of the ecosystem speaks the same language.'],
  ['t', 'Interview: which parts of the LangChain family would you use for a RAG chatbot with memory and evals?', 'Integrations for the model and vector store; LCEL or create_agent for the retrieval-and-answer flow; LangGraph if the conversation needs custom state, persistence by thread or human review; LangMem only if long-term user memory is genuinely required; and LangSmith for tracing and evaluation datasets.\nI would skip legacy chains and anything not needed, keep domain logic in plain functions and pin versions.'],
  ['t', 'How do deployment options for LangGraph apps compare?', 'Self-hosting: serve the compiled graph behind your own API (e.g. FastAPI) with a Postgres checkpointer for persistence. You control everything but build queues, streaming and scaling yourself.\nThe managed deployment (formerly LangGraph Platform, now under LangSmith) provides an API server, persistence, task queues, streaming, cron and Studio for debugging. Start self-hosted and consider managed when you need long-running stateful agents at scale.'],
  ['c', 'A minimal Runnable', 'Implement `class Runnable` wrapping a function: `invoke(x)` calls it; `batch(xs)` returns a list of results; `__or__(other)` returns a new Runnable that pipes this output into `other` (which may be a Runnable or a plain callable). Chains must work for three or more steps.', `class Runnable:
    def __init__(self, fn):
        self.fn = fn

    def invoke(self, x):
        return self.fn(x)`, `strip = Runnable(str.strip)
chain = strip | str.upper | Runnable(lambda s: s + "!")
assert isinstance(chain, Runnable)
assert chain.invoke("  hi ") == "HI!"
assert chain.batch([" a", "b "]) == ["A!", "B!"]
assert (Runnable(len) | (lambda n: n * 2)).invoke("abc") == 6`, `class Runnable:
    def __init__(self, fn):
        self.fn = fn

    def invoke(self, x):
        return self.fn(x)

    def batch(self, xs):
        return [self.invoke(x) for x in xs]

    def __or__(self, other):
        nxt = other if isinstance(other, Runnable) else Runnable(other)
        return Runnable(lambda x: nxt.invoke(self.invoke(x)))`],
  ['c', 'Provider registry like init_chat_model', 'Write `init_chat_model(spec, registry)` where `spec` is `"provider:model"` and `registry` maps a provider name to a class taking `model` as its only argument. Return an instance. Raise `ValueError("unknown provider: <p>")` for unregistered providers and `ValueError("bad spec")` if there is no colon or the model part is empty.', `def init_chat_model(spec, registry):
    provider, model = spec.split(":")
    return registry[provider](model)`, `class FakeAnthropic:
    def __init__(self, model):
        self.model = model
reg = {"anthropic": FakeAnthropic}
m = init_chat_model("anthropic:claude-sonnet-5-5", reg)
assert isinstance(m, FakeAnthropic) and m.model == "claude-sonnet-5-5"
for bad, msg in [("anthropic", "bad spec"), ("anthropic:", "bad spec"), ("openai:gpt", "unknown provider: openai")]:
    try:
        init_chat_model(bad, reg)
        assert False
    except ValueError as e:
        assert str(e) == msg, (bad, str(e))`, `def init_chat_model(spec, registry):
    provider, sep, model = spec.partition(":")
    if not sep or not model:
        raise ValueError("bad spec")
    if provider not in registry:
        raise ValueError("unknown provider: " + provider)
    return registry[provider](model)`],
  ['c', 'Fix legacy imports', 'Write `migrate(lines)` that rewrites import lines for 1.x: `from langchain.chains ...` → `from langchain_classic.chains ...`; `from langchain.retrievers ...` → `from langchain_classic.retrievers ...`; `from langchain.text_splitter import` → `from langchain_text_splitters import`. Leave all other lines unchanged. Return a new list.', `def migrate(lines):
    return [l.replace("langchain.", "langchain_classic.") for l in lines]`, `src = ["from langchain.chains import RetrievalQA", "from langchain.retrievers import EnsembleRetriever", "from langchain.text_splitter import RecursiveCharacterTextSplitter", "from langchain_core.prompts import ChatPromptTemplate", "from langchain.agents import create_agent"]
assert migrate(src) == ["from langchain_classic.chains import RetrievalQA", "from langchain_classic.retrievers import EnsembleRetriever", "from langchain_text_splitters import RecursiveCharacterTextSplitter", "from langchain_core.prompts import ChatPromptTemplate", "from langchain.agents import create_agent"]`, `def migrate(lines):
    rules = [("from langchain.chains", "from langchain_classic.chains"),
             ("from langchain.retrievers", "from langchain_classic.retrievers"),
             ("from langchain.text_splitter import", "from langchain_text_splitters import")]
    out = []
    for line in lines:
        for old, new in rules:
            if line.startswith(old):
                line = new + line[len(old):]
                break
        out.append(line)
    return out`],
],
'lc-basics': [
  ['m', 'What is LangChain’s core value according to the lesson?', ['Better models', 'One interface for every model and component, plus a pipe to connect them', 'Free API credits', 'A GUI builder'], 1, 'Uniform interfaces remove provider-specific glue.'],
  ['m', 'What do ChatAnthropic, ChatOpenAI and ChatGoogleGenerativeAI have in common?', ['The same pricing', 'They accept a list of messages and return an AIMessage', 'The same context window', 'They run locally'], 1, 'Same interface, different providers.'],
  ['m', 'What does `init_chat_model("anthropic:claude-sonnet-5-5")` enable?', ['Fine-tuning', 'Choosing the provider and model from a config string', 'Local inference', 'Prompt caching'], 1, 'The provider can come from configuration.'],
  ['m', 'Which methods does every chat model get for free as a Runnable?', ['fit and predict', 'invoke, stream, batch and async versions', 'save and load', 'encode and decode'], 1, 'The Runnable interface supplies them.'],
  ['m', 'Which attribute of an AIMessage carries token counts?', ['.content', '.tool_calls', '.usage_metadata', '.id'], 2, 'usage_metadata has input and output tokens: your cost data.'],
  ['m', 'What does `.content_blocks` give you in 1.x?', ['Raw HTTP bytes', 'A provider-independent typed view: text, reasoning, tool calls, images', 'Only the first sentence', 'The prompt template'], 1, 'No more parsing each vendor’s format.'],
  ['m', 'Which message type carries a tool’s result back to the model?', ['SystemMessage', 'HumanMessage', 'AIMessage', 'ToolMessage'], 3, 'ToolMessage holds a tool result linked to the call.'],
  ['m', 'What does `ChatPromptTemplate.from_messages([...])` produce when invoked?', ['A string', 'A list of filled-in messages', 'A model', 'A parser'], 1, 'Templates fill variables and produce messages.'],
  ['m', 'How do you slot chat history into a template?', ['String concatenation', 'MessagesPlaceholder("history")', 'A second template', 'SystemMessage(history)'], 1, 'MessagesPlaceholder inserts a list of messages.'],
  ['m', 'Which gives a validated Pydantic object as output?', ['StrOutputParser', 'JsonOutputParser', 'model.with_structured_output(MyModel)', 'print()'], 2, 'It uses native structured output where available.'],
  ['m', 'What does `prompt | model | parser` create?', ['A list of three objects', 'A new Runnable chain whose steps feed each other', 'A LangGraph graph', 'A string'], 1, 'The chain is itself a Runnable.'],
  ['m', 'What is LCEL?', ['A vector database', 'LangChain Expression Language: composing Runnables with |', 'A logging format', 'An evaluation metric'], 1, 'LCEL expresses pipelines as data flow.'],
  ['m', 'What does `chain.stream(...)` do with a parser at the end?', ['Disables streaming', 'Streams tokens through the parser as they arrive', 'Waits for the full response', 'Returns a list'], 1, 'Streaming flows through compatible steps.'],
  ['m', '200 independent generations take 6 minutes in a loop. Quickest fix?', ['A bigger model', 'chain.batch(inputs, config={"max_concurrency": 10})', 'Streaming', 'LangGraph'], 1, 'Batching runs them concurrently for the same token bill.'],
  ['m', 'What limits how high you should set max_concurrency?', ['Python’s GIL', 'Your provider’s rate limits', 'The prompt length', 'Nothing'], 1, 'Too high trades speed for 429 errors.'],
  ['m', 'What does streaming mainly improve?', ['Real total latency', 'Perceived speed: first words after ~0.4 s instead of waiting ~3 s', 'Token cost', 'Accuracy'], 1, 'Streaming changes perceived speed far more than real speed.'],
  ['m', 'A five-step pipe fails with "expected str, got dict". First debugging move?', ['Rewrite in LangGraph', 'Inspect the graph and invoke steps one at a time, or enable tracing to see intermediate values', 'Increase temperature', 'Remove the parser'], 1, 'Find which step produced the unexpected shape.'],
  ['m', 'What does `LANGSMITH_TRACING=true` give you for LCEL?', ['Faster execution', 'Every step’s input and output recorded', 'Automatic retries', 'Cheaper tokens'], 1, 'Tracing is the fastest way to debug chains.'],
  ['m', 'You need loops and branching on model decisions. What should you use?', ['A longer LCEL chain', 'create_agent or LangGraph', 'StrOutputParser', 'batch'], 1, 'LCEL is for pipelines, not loops.'],
  ['m', 'Which is a sign you are using LCEL for the wrong job?', ['Piping prompt → model → parser', 'Fighting it to build a loop that waits for a human', 'Running a retrieval chain', 'Fan-out and merge'], 1, 'Loops, human waits and long state belong in LangGraph.'],
  ['o', `class R:
    def __init__(self, f):
        self.f = f
    def __or__(self, o):
        return R(lambda x: o.f(self.f(x)))
    def invoke(self, x):
        return self.f(x)
prompt = R(lambda d: "Explain " + d["topic"])
model = R(lambda s: {"content": s.upper()})
parser = R(lambda m: m["content"])
print((prompt | model | parser).invoke({"topic": "lcel"}))`, ['EXPLAIN LCEL', 'Explain lcel', "{'content': 'EXPLAIN LCEL'}", 'explain lcel'], 0, 'Each step’s output feeds the next.'],
  ['o', `template = [("system", "You are terse."), ("user", "Explain {topic}")]
msgs = [(role, text.format(topic="RAG")) for role, text in template]
print(msgs[1])`, ["('user', 'Explain RAG')", "('user', 'Explain {topic}')", "('system', 'You are terse.')", "['user', 'Explain RAG']"], 0, 'A template fills variables and yields messages.'],
  ['o', `history = [("user", "hi"), ("ai", "hello")]
template = [("system", "S"), "HISTORY", ("user", "{q}")]
out = []
for part in template:
    if part == "HISTORY":
        out.extend(history)
    else:
        out.append((part[0], part[1].format(q="next?")))
print(len(out), out[-1])`, ["4 ('user', 'next?')", "3 ('user', 'next?')", "4 ('user', '{q}')", "2 ('system', 'S')"], 0, 'A placeholder expands into the history messages.'],
  ['o', `import json
raw = '{"name": "Mug", "price": 9.5}'
print(type(raw).__name__, type(json.loads(raw)).__name__)`, ['str dict', 'str str', 'dict dict', 'str list'], 0, 'StrOutputParser keeps a string; JsonOutputParser returns a dict.'],
  ['o', `n, secs, conc = 200, 1.8, 10
import math
print(round(n * secs / 60, 1), math.ceil(n / conc) * secs)`, ['6.0 36.0', '6.0 18.0', '360.0 36.0', '6 36'], 0, 'Sequential: 6 minutes; batched at 10: 20 waves × 1.8 s = 36 s.'],
  ['o', `usage = [{"input_tokens": 120, "output_tokens": 40}, {"input_tokens": 300, "output_tokens": 90}]
tot_in = sum(u["input_tokens"] for u in usage)
tot_out = sum(u["output_tokens"] for u in usage)
print(tot_in, tot_out, round(tot_in / 1e6 * 3 + tot_out / 1e6 * 15, 5))`, ['420 130 0.00321', '420 130 0.00195', '130 420 0.00321', '550 0 0.00165'], 0, 'Summing usage_metadata gives cost.'],
  ['o', `def stream(text):
    for word in text.split():
        yield word + " "
chunks = list(stream("hello from the model"))
print(len(chunks), "".join(chunks).strip())`, ['4 hello from the model', '1 hello from the model', '4 hellofromthemodel', '20 hello from the model'], 0, 'Streaming yields chunks that join into the full text.'],
  ['o', `steps = [str.strip, lambda s: {"text": s}, lambda d: d.upper()]
x = "  hi "
try:
    for i, s in enumerate(steps):
        x = s(x)
except AttributeError as e:
    print("step", i, "failed:", type(x).__name__)`, ['step 2 failed: dict', 'step 1 failed: dict', 'step 2 failed: str', "AttributeError: 'dict' object has no attribute 'upper'"], 0, 'Step 2 expected a string but received a dict; isolate steps to find it.'],
  ['o', `blocks = [{"type": "reasoning", "text": "think"}, {"type": "text", "text": "Answer"}, {"type": "tool_call", "name": "search"}]
print([b["type"] for b in blocks if b["type"] != "reasoning"])`, ["['text', 'tool_call']", "['reasoning', 'text', 'tool_call']", "['text']", "['Answer', 'search']"], 0, 'Content blocks give a typed view across providers.'],
  ['o', `from concurrent.futures import ThreadPoolExecutor
def gen(i):
    return "desc" + str(i)
with ThreadPoolExecutor(max_workers=3) as ex:
    out = list(ex.map(gen, range(5)))
print(out[-1], len(out))`, ['desc4 5', 'desc5 5', 'desc4 3', 'desc0 5'], 0, 'map preserves input order even when run concurrently, like batch.'],
  ['o', `class AIMessage:
    def __init__(self, content, tool_calls=None):
        self.content = content
        self.tool_calls = tool_calls or []
m = AIMessage("", [{"name": "get_weather", "args": {"city": "Pune"}}])
print(repr(m.content), m.tool_calls[0]["args"]["city"])`, ["'' Pune", 'None Pune', "'' get_weather", "'get_weather' Pune"], 0, 'A tool-calling AIMessage often has empty content and populated tool_calls.'],
  ['o', `def choose(loops, human_wait, steps):
    if loops or human_wait:
        return "LangGraph"
    return "LCEL" if steps > 1 else "SDK"
print(choose(False, False, 3), choose(True, False, 3), choose(False, False, 1))`, ['LCEL LangGraph SDK', 'LangGraph LangGraph SDK', 'LCEL LCEL LCEL', 'SDK LangGraph LCEL'], 0, 'Pipelines in LCEL, loops in LangGraph, single calls with the SDK.'],
  ['t', 'Explain LCEL and what you get by composing a chain with |.', 'LCEL (LangChain Expression Language) composes Runnables with the | operator: prompt | model | parser, where each step’s output becomes the next step’s input. The result is itself a Runnable.\nSo the chain automatically supports invoke, stream (tokens flow through compatible steps), batch with concurrency, async variants and tracing. You write the pipeline as data flow and run it any way you need.'],
  ['t', 'Describe the message types and what an AIMessage contains.', 'Conversations are lists of SystemMessage (instructions), HumanMessage (user input), AIMessage (model output) and ToolMessage (tool results linked to a call). An AIMessage has .content, .tool_calls for requested tool invocations and .usage_metadata with input and output token counts.\nIn 1.x, .content_blocks gives a provider-independent typed view of text, reasoning, tool calls and images, so code does not parse each vendor’s format.'],
  ['t', 'Compare StrOutputParser, JsonOutputParser and with_structured_output.', 'StrOutputParser returns the plain text. JsonOutputParser parses JSON text into a dict, relying on the model producing valid JSON. with_structured_output(Schema) binds a schema and returns a validated object, using the provider’s native structured-output or tool-calling support where available.\nFor typed results, prefer with_structured_output; use the parsers for simple text or loosely structured output.'],
  ['t', 'How do batch and streaming differ, and when would you use each?', 'batch runs many independent inputs concurrently (bounded by max_concurrency), cutting wall-clock time for bulk jobs like 200 product descriptions from minutes to under a minute for the same token cost. Set concurrency below provider rate limits.\nstream yields tokens as they are generated for a single request, improving perceived latency in chat UIs (first words in ~0.4 s) without changing total generation time.'],
  ['t', 'How do you debug a failing LCEL chain?', 'Print the structure with chain.get_graph().print_ascii(), then invoke steps individually with a sample input to see where the output shape stops matching the next step’s expectations, such as a dict where a string was expected.\nTurn on tracing (LANGSMITH_TRACING=true) to record every intermediate input and output, which is usually the fastest route. Keep steps small and typed so mismatches are obvious.'],
  ['t', 'When is LCEL the wrong tool?', 'LCEL is great for linear pipelines, retrieval chains and fan-out/merge. It becomes awkward for loops, branching on model decisions, waiting for humans, persistence across long runs and multi-agent control flow.\nUse create_agent for standard tool-calling agents and LangGraph for custom control flow; for a single call with one provider, the SDK is often simpler.'],
  ['t', 'Why log usage_metadata from day one?', 'It is the raw data for cost and capacity: input and output tokens per call let you compute spend per feature, user or request, spot prompt bloat and catch regressions when prompts or models change.\nWithout it you discover cost problems from the invoice. Aggregating it alongside latency in tracing makes optimisation decisions concrete.'],
  ['t', 'What do prompt templates give you over f-strings?', 'Templates produce structured message lists (system, user, placeholders for history) rather than one string, fit into chains as Runnables, validate required variables, and can be versioned and stored (for example in LangSmith) and tested independently.\nThey also separate prompt text from code, making it easier to iterate on prompts without touching application logic.'],
  ['t', 'Interview: why use LangChain’s chat model interface instead of calling a provider SDK directly?', 'One interface across providers means switching or A/B testing models is a config change (init_chat_model) rather than a rewrite, and every model gets invoke, stream, batch and async plus tracing for free. Standard messages and content blocks remove per-vendor parsing.\nThe trade-off is abstraction and churn; for a single call with one provider, the SDK can be simpler. I would use the interface when composition, provider flexibility or tracing matter.'],
  ['t', 'How does RunnableParallel fit into a basic chain, and what does it return?', 'RunnableParallel (or a dict literal inside a chain) runs several Runnables on the same input side by side and returns a dict of their outputs keyed by name, for example {"context": retriever, "question": passthrough}.\nIt is the standard way to prepare several inputs for a prompt at once, such as retrieved documents plus the original question, and the branches run concurrently, so latency is roughly the slowest branch.'],
  ['c', 'Fill a chat prompt template', 'Write `format_messages(template, **values)` where `template` is a list of `(role, text)` pairs or the string `"{history}"` placeholder marker. Fill `{name}` variables with `str.format`; replace the placeholder with the list `values["history"]` (a list of `(role, text)` pairs). Raise `KeyError` naming the missing variable if a variable is not supplied.', `def format_messages(template, **values):
    return [(r, t.format(**values)) for r, t in template]`, `t = [("system", "You are {style}."), "{history}", ("user", "Explain {topic}")]
out = format_messages(t, style="terse", topic="RAG", history=[("user", "hi"), ("ai", "hello")])
assert out == [("system", "You are terse."), ("user", "hi"), ("ai", "hello"), ("user", "Explain RAG")]
try:
    format_messages([("user", "{x}")])
    assert False
except KeyError as e:
    assert "x" in str(e)`, `def format_messages(template, **values):
    out = []
    for part in template:
        if part == "{history}":
            out.extend(values["history"])
        else:
            role, text = part
            out.append((role, text.format(**values)))
    return out`],
  ['c', 'Batch with bounded concurrency', 'Write `batch(fn, inputs, max_concurrency)` that runs `fn` over `inputs` concurrently with at most `max_concurrency` workers (use `concurrent.futures`), returns results in input order, and on exception stores the string `"error: <ExceptionType>"` for that input instead of failing the whole batch.', `def batch(fn, inputs, max_concurrency):
    return [fn(x) for x in inputs]`, `import threading, time
active, peak, lock = [0], [0], threading.Lock()
def slow(x):
    with lock:
        active[0] += 1
        peak[0] = max(peak[0], active[0])
    time.sleep(0.05)
    with lock:
        active[0] -= 1
    if x == 3:
        raise ValueError("bad")
    return x * 10
out = batch(slow, list(range(8)), 3)
assert out == [0, 10, 20, "error: ValueError", 40, 50, 60, 70]
assert 1 < peak[0] <= 3`, `from concurrent.futures import ThreadPoolExecutor

def batch(fn, inputs, max_concurrency):
    def safe(x):
        try:
            return fn(x)
        except Exception as e:
            return "error: " + type(e).__name__
    with ThreadPoolExecutor(max_workers=max_concurrency) as ex:
        return list(ex.map(safe, inputs))`],
  ['c', 'Streaming through a parser', 'Write `stream_chain(chunks, parse)` as a generator: `chunks` is an iterable of text pieces from a model. Yield each chunk as soon as it arrives (so a UI can show it), and after the last chunk yield `("final", parse(full_text))`. Example: chunks `["a", "b"]` yield `"a"`, `"b"`, `("final", parse("ab"))`.', `def stream_chain(chunks, parse):
    full = "".join(chunks)
    yield ("final", parse(full))`, `import json
seen = []
def chunks():
    for c in ['{"n"', ': 1', '}']:
        seen.append(c)
        yield c
g = stream_chain(chunks(), json.loads)
assert next(g) == '{"n"' and seen == ['{"n"']
assert list(g) == [': 1', '}', ("final", {"n": 1})]`, `def stream_chain(chunks, parse):
    parts = []
    for c in chunks:
        parts.append(c)
        yield c
    yield ("final", parse("".join(parts)))`],
],
'lc-runnables': [
  ['m', 'Why does a RAG chain need more than a plain `a | b | c` pipe?', ['Pipes are slow', 'The prompt needs both the retrieved context and the original question at once, and a pipe passes only one value', 'Retrievers cannot be piped', 'Prompts only accept strings'], 1, 'Fan-out helpers carry several values forward together.'],
  ['m', 'What does `RunnableParallel(context=retriever, question=RunnablePassthrough())` return?', ['A list of two results', 'A dict `{"context": …, "question": …}` built from both branches', 'Only the retriever output', 'A string'], 1, 'Each named branch becomes a key in the output dict.'],
  ['m', 'How do RunnableParallel branches run?', ['One after another', 'Concurrently, on the same input', 'Only the first that succeeds', 'In random order, discarding failures'], 1, 'They fan out and are collected into one dict.'],
  ['m', 'Branches take 0.2 s and 0.5 s inside RunnableParallel. Roughly how long does the step take?', ['0.2 s', '0.5 s', '0.7 s', '1.0 s'], 1, 'Latency is about the slowest branch, not the sum.'],
  ['m', 'Inside an LCEL pipe, what is a plain dict literal like `{"context": retriever, "question": RunnablePassthrough()}`?', ['A syntax error', 'Shorthand for RunnableParallel', 'A config object', 'A prompt template'], 1, 'LangChain coerces the dict into a RunnableParallel.'],
  ['m', 'What does `RunnablePassthrough()` do?', ['Drops its input', 'Returns its input unchanged', 'Calls the model', 'Logs to LangSmith only'], 1, 'It forwards the input, often alongside other branches.'],
  ['m', 'You want to add a `lang` key to the incoming dict without losing the other keys. Use…', ['RunnableParallel(lang=detect)', 'RunnablePassthrough.assign(lang=detect)', 'RunnableLambda(detect)', 'with_fallbacks'], 1, '.assign() enriches the dict and keeps existing keys.'],
  ['m', 'What happens to a plain Python function placed in a chain?', ['It raises a TypeError', 'It is wrapped as a RunnableLambda automatically', 'It is ignored', 'It runs only in batch mode'], 1, 'Functions are coerced into Runnables.'],
  ['m', 'Retrieval takes 350 ms, a database lookup 220 ms and language detection 40 ms, all independent. Sequential vs parallel wait?', ['610 ms vs 350 ms', '610 ms vs 40 ms', '350 ms vs 610 ms', '610 ms vs 610 ms'], 0, 'Parallel waits for the slowest branch only.'],
  ['m', 'How does the lesson recommend routing billing vs technical questions to different chains?', ['Nested RunnableBranch conditions', 'A function that inspects the input and returns a Runnable, wrapped in RunnableLambda', 'Two separate APIs', 'A bigger prompt'], 1, 'LangChain runs whatever Runnable the function returns, and a function is easy to test.'],
  ['m', 'When the model itself must decide the route, what comes first?', ['A regex', 'Classify with structured output, then route on the label', 'Call every chain and pick the longest answer', 'Ask the user'], 1, 'A typed label makes routing deterministic in code.'],
  ['m', 'What does `model.with_retry(stop_after_attempt=3)` do?', ['Switches provider immediately', 'Retries transient failures with exponential backoff, up to 3 attempts', 'Caches responses', 'Runs 3 models in parallel'], 1, 'Retries handle short blips like 529 or rate limits.'],
  ['m', 'Your primary provider returns 529s for ten minutes. Which helper keeps requests succeeding?', ['with_retry alone', 'primary.with_fallbacks([backup])', 'RunnablePassthrough', 'max_concurrency'], 1, 'Retries cannot outlast a long outage; a fallback switches provider.'],
  ['m', 'Which Runnables can use with_retry and with_fallbacks?', ['Only chat models', 'Any Runnable, including whole chains', 'Only tools', 'Only retrievers'], 1, 'Resilience helpers are part of the shared interface.'],
  ['m', 'What is a common mistake with fallbacks?', ['Using more than one', 'Never testing the fallback path, whose prompt may need per-model tweaks', 'Putting them on chains', 'Combining them with retries'], 1, 'The backup path must be exercised, not just declared.'],
  ['m', 'What does `config={"tags": ["prod"], "metadata": {"user_id": 7}}` give you?', ['Faster calls', 'Tags and metadata in traces, so you can filter by user, feature or prompt version', 'A cheaper model', 'Automatic retries'], 1, 'Config flows into observability.'],
  ['m', 'What does `max_concurrency` in config control?', ['Token limit', 'How many calls run at once in batch or parallel steps', 'Retry count', 'Stream chunk size'], 1, 'It caps concurrent work, useful against rate limits.'],
  ['m', 'What is `configurable_alternatives` useful for?', ['Retrying', 'Choosing a model per call by name, e.g. fast vs premium or A/B tests, without two chains', 'Streaming tokens', 'Parsing JSON'], 1, 'Select with `with_config(configurable={"llm": "fast"})`.'],
  ['m', 'What does `astream_events` provide that plain `stream` does not?', ['Only the final answer', 'Events from every inner step: retriever started, tokens, parser finished', 'A retry policy', 'Cheaper tokens'], 1, 'UIs use inner events to show progress such as "Searching documents…".'],
  ['m', 'Your flow needs a loop, waits for human approval and keeps state across requests. Use…', ['A longer LCEL chain', 'LangGraph', 'RunnableParallel', 'with_fallbacks'], 1, 'LCEL describes acyclic flows without persistent state.'],
  ['o', `import time
def run_parallel(branches):
    return max(branches.values())
def run_sequential(branches):
    return sum(branches.values())
b = {"retrieve": 350, "plan": 220, "lang": 40}
print(run_sequential(b), run_parallel(b))`, ['610 350', '350 610', '610 40', '610 610'], 0, 'Parallel latency is the slowest branch.'],
  ['o', `def parallel(**branches):
    return lambda x: {k: f(x) for k, f in branches.items()}
step = parallel(question=lambda x: x, length=len)
print(step("hi there"))`, ["{'question': 'hi there', 'length': 8}", "{'question': 'hi there', 'length': 2}", "['hi there', 8]", "{'length': 8}"], 0, 'Each named branch fills one key of the output dict.'],
  ['o', `def assign(**fns):
    return lambda d: {**d, **{k: f(d) for k, f in fns.items()}}
step = assign(lang=lambda d: "fr" if "bonjour" in d["q"] else "en")
print(step({"q": "bonjour", "user": 7}))`, ["{'q': 'bonjour', 'user': 7, 'lang': 'fr'}", "{'lang': 'fr'}", "{'q': 'bonjour', 'lang': 'fr'}", "{'q': 'bonjour', 'user': 7, 'lang': 'en'}"], 0, '.assign() keeps every existing key and adds new ones.'],
  ['o', `def assign(**fns):
    return lambda d: {**d, **{k: f(d) for k, f in fns.items()}}
step = assign(q=lambda d: d["q"].upper())
print(step({"q": "hi", "n": 1}))`, ["{'q': 'HI', 'n': 1}", "{'q': 'hi', 'n': 1}", "{'q': 'hi', 'n': 1, 'q2': 'HI'}", "{'q': 'HI'}"], 0, 'Assigning an existing key overwrites it, keeping the rest.'],
  ['o', `billing = lambda q: "billing:" + q
tech = lambda q: "tech:" + q
def route(q):
    return billing if "refund" in q else tech
for q in ["refund please", "app crashes"]:
    print(route(q)(q))`, ['billing:refund please\ntech:app crashes', 'tech:refund please\nbilling:app crashes', 'billing:refund please\nbilling:app crashes', 'refund please\napp crashes'], 0, 'The router returns a chain, which is then run on the input.'],
  ['o', `calls = []
def flaky(x):
    calls.append(x)
    if len(calls) < 3:
        raise RuntimeError("529")
    return "ok"
def with_retry(fn, attempts):
    for i in range(attempts):
        try:
            return fn("q")
        except RuntimeError:
            pass
    return "failed"
print(with_retry(flaky, 3), len(calls))`, ['ok 3', 'failed 3', 'ok 1', 'failed 2'], 0, 'The third attempt succeeds.'],
  ['o', `def down(x):
    raise RuntimeError("529 overloaded")
def backup(x):
    return "backup:" + x
def with_fallbacks(primary, others):
    def run(x):
        for f in [primary] + others:
            try:
                return f(x)
            except RuntimeError:
                continue
        raise RuntimeError("all failed")
    return run
print(with_fallbacks(down, [backup])("hi"))`, ['backup:hi', '529 overloaded', 'all failed', 'hi'], 0, 'The fallback runs when the primary raises.'],
  ['o', `delays = [0.5 * 2 ** i for i in range(4)]
print(delays, sum(delays))`, ['[0.5, 1.0, 2.0, 4.0] 7.5', '[0.5, 1.0, 1.5, 2.0] 5.0', '[1, 2, 4, 8] 15', '[0.5, 1.0, 2.0, 4.0] 8.0'], 0, 'Exponential backoff doubles the wait each attempt.'],
  ['o', `def invoke(chain, x, config=None):
    config = config or {}
    trace = []
    for step in chain:
        trace.append((step.__name__, tuple(config.get("tags", []))))
        x = step(x)
    return x, trace
def clean(s): return s.strip()
def shout(s): return s.upper()
out, trace = invoke([clean, shout], " hi ", {"tags": ["prod"]})
print(out, trace[1])`, ["HI ('shout', ('prod',))", "HI ('clean', ('prod',))", " HI  ('shout', ())", "hi ('shout', ('prod',))"], 0, 'Config propagates to every nested step.'],
  ['o', `models = {"fast": lambda q: "small:" + q, "smart": lambda q: "large:" + q}
def chain(q, config):
    llm = models[config.get("configurable", {}).get("llm", "smart")]
    return llm(q)
print(chain("hi", {}), chain("hi", {"configurable": {"llm": "fast"}}))`, ['large:hi small:hi', 'small:hi large:hi', 'large:hi large:hi', 'small:hi small:hi'], 0, 'Configurable alternatives pick a model per call with a default.'],
  ['o', `import asyncio
async def branch(name, delay, log):
    await asyncio.sleep(delay)
    log.append(name)
    return name
async def main():
    log = []
    r = await asyncio.gather(branch("slow", 0.03, log), branch("fast", 0.01, log))
    print(r, log)
asyncio.run(main())`, ["['slow', 'fast'] ['fast', 'slow']", "['fast', 'slow'] ['fast', 'slow']", "['slow', 'fast'] ['slow', 'fast']", "['fast', 'slow'] ['slow', 'fast']"], 0, 'Results keep branch order; completion order follows latency.'],
  ['o', `def events(steps, x):
    for name, fn in steps:
        yield ("start", name)
        x = fn(x)
        yield ("end", name)
evs = list(events([("retriever", len), ("parser", str)], "abc"))
print(len(evs), evs[1])`, ["4 ('end', 'retriever')", "2 ('end', 'retriever')", "4 ('start', 'parser')", "4 ('start', 'retriever')"], 0, 'Inner steps emit start and end events, which UIs show as progress.'],
  ['t', 'Explain RunnableParallel and when it helps.', 'RunnableParallel sends the same input to several named branches concurrently and returns a dict of their outputs. In a pipe, a dict literal is shorthand for it.\nIt helps whenever a later step needs several independent values, such as retrieved context plus the original question or a user profile. Because the branches overlap, latency is roughly the slowest branch rather than the sum, a free win on independent lookups.'],
  ['t', 'What is the difference between RunnablePassthrough and RunnablePassthrough.assign()?', 'RunnablePassthrough returns its input unchanged; it is typically used as one branch of a parallel step so the original input travels alongside computed values.\n.assign(key=fn) takes a dict, computes new keys from it and returns the original dict merged with them. It is the clean way to enrich a dict step by step without losing earlier keys.'],
  ['t', 'How would you route requests to different chains in LCEL?', 'Write a plain function that inspects the input (or a label produced earlier) and returns the Runnable to use, then wrap it in RunnableLambda; LangChain invokes whatever it returns.\nWhen the decision needs the model, first classify with structured output into a small Literal set, then route on that label. A function is easier to read and unit test than nested RunnableBranch conditions.'],
  ['t', 'Compare with_retry and with_fallbacks.', 'with_retry re-invokes the same Runnable on transient errors with exponential backoff, which handles short blips such as rate limits or a brief 529.\nwith_fallbacks tries a list of alternative Runnables, such as another model or provider, when the primary still fails. Production chains usually combine both: retry a few times, then fall back. Both work on any Runnable, including whole chains.'],
  ['t', 'Why should you test the fallback path?', 'A fallback only runs during an incident, so bugs in it stay hidden until the worst moment. The backup model may need a different prompt, may not support the same tools or structured output, and may format answers differently.\nForce the fallback in tests or staging (for example by making the primary raise) and run your evals against it, so you know quality and parsing hold up.'],
  ['t', 'What does config carry and why does it matter in production?', 'Config holds tags, metadata, run names, callbacks, max_concurrency and configurable fields. It is passed to invoke, batch or stream and propagates to every nested Runnable.\nTags and metadata end up in traces, so you can filter by user, feature, prompt version or environment when debugging or measuring cost; max_concurrency protects against rate limits during batch jobs.'],
  ['t', 'How do configurable_alternatives support A/B tests and pricing tiers?', 'You declare one chain whose model slot has named alternatives, such as "fast" and "smart". Each call selects one through with_config(configurable={"llm": "fast"}) or the config argument, with a default.\nThat avoids building and maintaining two copies of the chain: you can send a percentage of traffic to a new model, or serve cheap and premium tiers, and compare them in traces by tag.'],
  ['t', 'What is astream_events used for?', 'It streams structured events from every inner step of a chain: retriever start and end, model token chunks, parser output and custom events, each with names, tags and run ids.\nUIs use it to show progress ("Searching documents…") and partial tokens while a long chain runs, and you can filter events by name or tag so only the relevant ones reach the client.'],
  ['t', 'When would you use LCEL and when LangGraph?', 'LCEL fits directed acyclic flows: fan out, merge, route, retry and fall back, with no state that lives beyond one request.\nLangGraph fits cycles (agent loops), persistence across turns via checkpoints, waiting for human approval, and complex branching state. Many systems use both: LCEL chains as nodes inside a LangGraph graph.'],
  ['t', 'How do you keep traces readable when chains use many functions?', 'Anonymous lambdas all appear as "RunnableLambda", which makes a trace hard to follow. Use named functions, set run_name on steps (with_config(run_name="detect_language")), and tag calls with feature and prompt version.\nKeep steps small and purposeful so each span in the trace maps to one meaningful operation you can inspect.'],
  ['c', 'RunnableParallel and assign', 'Write `parallel(**branches)` returning a function that takes `x` and returns a dict mapping each branch name to `branch(x)`. Write `assign(**fns)` returning a function that takes a dict `d` and returns a new dict with all keys of `d` plus each `name: fn(d)` (new values override). Do not mutate `d`.', `def parallel(**branches):
    pass

def assign(**fns):
    pass`, `p = parallel(q=lambda x: x, n=len)
assert p("abc") == {"q": "abc", "n": 3}
a = assign(n=lambda d: len(d["q"]))
d = {"q": "hello", "u": 1}
assert a(d) == {"q": "hello", "u": 1, "n": 5}
assert d == {"q": "hello", "u": 1}
assert assign(q=lambda d: d["q"].upper())({"q": "x"}) == {"q": "X"}
assert parallel()(5) == {}`, `def parallel(**branches):
    return lambda x: {k: f(x) for k, f in branches.items()}

def assign(**fns):
    def run(d):
        out = dict(d)
        for k, f in fns.items():
            out[k] = f(d)
        return out
    return run`],
  ['c', 'Retry then fall back', 'Write `resilient(primary, fallbacks, attempts)` returning a function `run(x)`. It calls `primary(x)` up to `attempts` times, returning the first success; on each failure (any Exception) it tries again. If all attempts fail, it tries each fallback once, in order, returning the first success. If everything fails, re-raise the last exception.', `def resilient(primary, fallbacks, attempts):
    def run(x):
        return primary(x)
    return run`, `calls = []
def flaky(x):
    calls.append(x)
    if len(calls) < 2:
        raise RuntimeError("529")
    return "p:" + x
assert resilient(flaky, [], 3)("a") == "p:a"
assert len(calls) == 2
def down(x):
    raise RuntimeError("down")
assert resilient(down, [lambda x: "b:" + x], 2)("q") == "b:q"
def bad(x):
    raise ValueError("last")
try:
    resilient(down, [down, bad], 1)("q")
    assert False
except ValueError as e:
    assert str(e) == "last"`, `def resilient(primary, fallbacks, attempts):
    def run(x):
        last = None
        for _ in range(attempts):
            try:
                return primary(x)
            except Exception as e:
                last = e
        for f in fallbacks:
            try:
                return f(x)
            except Exception as e:
                last = e
        raise last
    return run`],
  ['c', 'A routing function', 'Write `make_router(routes, default)` where `routes` is a list of `(keywords, chain)` pairs. It returns `route(q)` that lowercases `q`, picks the first chain whose keywords include any word appearing as a substring of the lowercased query, and returns `chain(q)` called on the original `q`. If none match, use `default(q)`.', `def make_router(routes, default):
    def route(q):
        return default(q)
    return route`, `billing = lambda q: "billing:" + q
tech = lambda q: "tech:" + q
general = lambda q: "general:" + q
r = make_router([(["refund", "invoice"], billing), (["crash", "error"], tech)], general)
assert r("Need a REFUND") == "billing:Need a REFUND"
assert r("App crash on login") == "tech:App crash on login"
assert r("Hello") == "general:Hello"
assert r("invoice error") == "billing:invoice error"`, `def make_router(routes, default):
    def route(q):
        low = q.lower()
        for keywords, chain in routes:
            if any(k in low for k in keywords):
                return chain(q)
        return default(q)
    return route`],
],
'lc-tools-structured': [
  ['m', 'What does `@tool` build from a typed Python function?', ['A REST endpoint', 'A JSON schema from the type hints, with the docstring as the description', 'A database table', 'A prompt template'], 1, 'Type hints become the argument schema.'],
  ['m', 'What does the model read to decide when to call a tool?', ['The function body', 'The tool’s name, description (docstring) and argument schema', 'The return type only', 'The file name'], 1, 'The docstring is effectively a prompt.'],
  ['m', 'How can you test a `@tool` function without a model?', ['You cannot', 'Invoke it directly, since a tool is a Runnable', 'Only through LangSmith', 'Only inside an agent'], 1, 'tool.invoke({...}) runs it like any Runnable.'],
  ['m', 'What is `args_schema` for?', ['Return value formatting', 'A Pydantic model giving field descriptions, enums, patterns and ranges for the arguments', 'Rate limiting', 'Choosing the provider'], 1, 'A richer schema guides the model and validates calls.'],
  ['m', 'A model calls a tool with `quantity=-3` but the schema says `ge=1`. What happens?', ['Your function receives -3', 'Validation fails before your function runs', 'The value is clamped to 1', 'The call is silently dropped'], 1, 'Schema constraints are enforced before execution.'],
  ['m', 'How do you express "only standard or express shipping" in a schema?', ['A comment', '`Literal["standard", "express"]`', 'A free-text field', 'A docstring note only'], 1, 'Enums turn into constrained choices the model sees.'],
  ['m', 'What does `llm.bind_tools([get_order, search_policy])` return?', ['The tools’ results', 'A model whose replies may contain tool_calls', 'A new agent with memory', 'A JSON schema'], 1, 'Binding exposes the tools; it does not execute them.'],
  ['m', 'What does each entry in `ai_message.tool_calls` contain?', ['Only the tool name', '`name`, `args` and `id`', 'The tool’s output', 'A stack trace'], 1, 'The id links the result back to the call.'],
  ['m', 'A step must always call a tool. What do you set?', ['temperature=0', '`tool_choice` to a specific tool or "any"', 'max_tokens', 'A longer docstring'], 1, 'tool_choice forces tool use.'],
  ['m', 'What do you get from `get_order.invoke(call)` when `call` is a whole tool call?', ['A plain string', 'A ToolMessage linked by tool_call_id', 'An AIMessage', 'A dict of args'], 1, 'Append it to the messages and call the model again.'],
  ['m', 'Which components automate the call → execute → ToolMessage loop?', ['RunnablePassthrough', 'LangGraph’s ToolNode and create_agent', 'with_retry', 'TextSplitter'], 1, 'They run the tool loop for you.'],
  ['m', '`get_order(order_id, user_id)` lets the model fill `user_id`. What is the risk?', ['Slower calls', 'A wrong or prompt-injected model can read another user’s data', 'Higher token usage', 'None'], 1, 'Identity must come from your auth layer.'],
  ['m', 'How do you keep `user_id` out of the model’s control?', ['Mention it in the docstring', 'Mark it as an injected argument (InjectedToolArg or runtime context) so it is hidden from the schema and filled by your code', 'Make it optional', 'Validate it with a regex'], 1, 'The model never sees or sets it.'],
  ['m', 'An order is not found. What does the lesson recommend?', ['Crash the chain', 'Raise ToolException with a helpful message and enable error handling so it becomes the ToolMessage', 'Return an empty string', 'Retry forever'], 1, 'The model reads the error and can ask the user to check the number.'],
  ['m', 'What does `llm.with_structured_output(Ticket)` return when invoked?', ['Raw JSON text', 'A validated Ticket object', 'A list of tool calls', 'A ToolMessage'], 1, 'You get typed data, not text.'],
  ['m', 'How does with_structured_output work under the hood?', ['Regex on the output', 'The provider’s native JSON-schema mode where available, otherwise a forced tool call', 'A second model', 'Fine-tuning'], 1, '`method=` lets you pick the mechanism.'],
  ['m', 'What does `include_raw=True` add?', ['Token counts only', 'The raw message and any parsing error alongside the parsed object', 'The prompt', 'Retry logic'], 1, 'Useful for debugging failed parses without exceptions.'],
  ['m', 'How do you get typed data at the end of a tool-using agent in langchain 1.x?', ['Parse the final text with a second chain', '`create_agent(..., response_format=Ticket)` and read `result["structured_response"]`', 'Force a dummy tool', 'Use a regex'], 1, 'The agent runs the tool loop, then returns the schema.'],
  ['m', 'You need a typed category, not an action. Use…', ['A tool', 'Structured output', 'Plain text', 'A retriever'], 1, 'Tools are for acting; structured output is for data.'],
  ['m', 'Why avoid a 40-field schema?', ['Providers reject it', 'Large schemas invite empty or invented fields', 'It cannot be validated', 'It costs nothing extra'], 1, 'Keep schemas small and focused.'],
  ['o', `import inspect
def get_order(order_id: str, include_items: bool = False) -> dict:
    """Look up an order by its id."""
    return {}
sig = inspect.signature(get_order)
print(list(sig.parameters), get_order.__doc__)`, ["['order_id', 'include_items'] Look up an order by its id.", "['order_id'] Look up an order by its id.", "['order_id', 'include_items'] None", "('order_id', 'include_items') Look up an order by its id."], 0, 'Names and docstring are what a tool schema is built from.'],
  ['o', `import inspect
TYPES = {str: "string", int: "integer", bool: "boolean"}
def to_schema(fn):
    props, required = {}, []
    for name, p in inspect.signature(fn).parameters.items():
        props[name] = {"type": TYPES[p.annotation]}
        if p.default is inspect.Parameter.empty:
            required.append(name)
    return {"name": fn.__name__, "properties": props, "required": required}
def refund(order_id: str, amount: int, notify: bool = True):
    """Refund an order."""
print(to_schema(refund)["required"], to_schema(refund)["properties"]["notify"])`, ["['order_id', 'amount'] {'type': 'boolean'}", "['order_id', 'amount', 'notify'] {'type': 'boolean'}", "['order_id'] {'type': 'bool'}", "[] {'type': 'boolean'}"], 0, 'Parameters with defaults are optional in the schema.'],
  ['o', `def validate(args, schema):
    errors = []
    for k, rule in schema.items():
        v = args.get(k)
        if "min" in rule and v < rule["min"]:
            errors.append(k + " too small")
        if "enum" in rule and v not in rule["enum"]:
            errors.append(k + " invalid")
    return errors
schema = {"quantity": {"min": 1}, "shipping": {"enum": ["standard", "express"]}}
print(validate({"quantity": -3, "shipping": "drone"}, schema))`, ["['quantity too small', 'shipping invalid']", "['shipping invalid']", "['quantity too small']", '[]'], 0, 'Both constraints fail before the function runs.'],
  ['o', `msg = {"content": "", "tool_calls": [
    {"name": "get_order", "args": {"order_id": "A1"}, "id": "call_1"},
    {"name": "search_policy", "args": {"q": "refunds"}, "id": "call_2"}]}
print([c["name"] for c in msg["tool_calls"]], msg["tool_calls"][1]["id"])`, ["['get_order', 'search_policy'] call_2", "['get_order'] call_1", "['search_policy', 'get_order'] call_2", "['get_order', 'search_policy'] call_1"], 0, 'A reply can hold several tool calls, each with an id.'],
  ['o', `def run_call(tools, call):
    out = tools[call["name"]](**call["args"])
    return {"role": "tool", "tool_call_id": call["id"], "content": str(out)}
tools = {"add": lambda a, b: a + b}
print(run_call(tools, {"name": "add", "args": {"a": 2, "b": 3}, "id": "c9"}))`, ["{'role': 'tool', 'tool_call_id': 'c9', 'content': '5'}", "{'role': 'tool', 'tool_call_id': 'c9', 'content': 5}", "{'role': 'assistant', 'content': '5'}", "{'tool_call_id': 'add', 'content': '5'}"], 0, 'The ToolMessage carries the call id and string content.'],
  ['o', `ORDERS = {("A1", 7): "shipped", ("A2", 8): "pending"}
def get_order(order_id, *, user_id):
    return ORDERS.get((order_id, user_id), "not found")
model_args = {"order_id": "A2"}
session_user = 7
print(get_order(**model_args, user_id=session_user))`, ['not found', 'pending', 'shipped', 'TypeError'], 0, 'The injected user id scopes the lookup; A2 belongs to someone else.'],
  ['o', `class ToolException(Exception):
    pass
def get_order(order_id):
    raise ToolException("Order " + order_id + " not found for this account")
def safe(tool, **args):
    try:
        return tool(**args)
    except ToolException as e:
        return "Error: " + str(e)
print(safe(get_order, order_id="4411"))`, ['Error: Order 4411 not found for this account', 'Order 4411 not found for this account', 'ToolException', 'None'], 0, 'Handled tool errors become text the model can read.'],
  ['o', `import json
from dataclasses import dataclass
@dataclass
class Ticket:
    category: str
    priority: int
raw = '{"category": "billing", "priority": 2}'
t = Ticket(**json.loads(raw))
print(t)`, ["Ticket(category='billing', priority=2)", "{'category': 'billing', 'priority': 2}", "Ticket(billing, 2)", "Ticket(category=billing, priority=2)"], 0, 'Structured output turns JSON into a typed object.'],
  ['o', `import json
def parse(raw, include_raw=False):
    try:
        parsed, err = json.loads(raw), None
    except json.JSONDecodeError:
        parsed, err = None, "bad json"
    if include_raw:
        return {"raw": raw, "parsed": parsed, "parsing_error": err}
    return parsed
print(parse('{"a": 1', include_raw=True)["parsing_error"], parse('{"a": 1}'))`, ["bad json {'a': 1}", "None {'a': 1}", "bad json None", "None None"], 0, 'include_raw surfaces parse errors without raising.'],
  ['o', `msgs, per_in, per_out = 10000, 180, 15
price_in, price_out = 1.0, 5.0
cost = msgs * (per_in * price_in + per_out * price_out) / 1_000_000
print(round(cost, 2))`, ['2.55', '1.8', '0.75', '25.5'], 0, '10,000 × (180 + 75) / 1M = $2.55 a day at $1 / $5 per million tokens.'],
  ['o', `labels = ["billing", "tech", "sales", "tech", "billing"]
preds = ["billing", "tech", "tech", "tech", "sales"]
conf = [0.95, 0.9, 0.55, 0.88, 0.62]
agree = sum(a == b for a, b in zip(labels, preds)) / len(labels)
to_human = [i for i, c in enumerate(conf) if c < 0.7]
print(agree, to_human)`, ['0.6 [2, 4]', '0.8 [2, 4]', '0.6 [2]', '3 [2, 4]'], 0, 'Measure agreement on labelled data; send low confidence to people.'],
  ['o', `def choose(consumer):
    return {"code": "structured output", "action": "tool", "person": "plain text"}[consumer]
print(choose("action"), "|", choose("code"))`, ['tool | structured output', 'structured output | tool', 'plain text | tool', 'tool | plain text'], 0, 'Ask who consumes the result.'],
  ['t', 'How does LangChain turn a Python function into a tool, and what matters most for quality?', 'The @tool decorator reads the function name, type hints and docstring and builds a JSON schema: arguments with types, which are required, and a description. For richer tools you supply an args_schema Pydantic model with field descriptions, enums and ranges.\nThe docstring and field descriptions are what the model reads to decide when and how to call the tool, so they matter most: write them like prompts, saying what it does, when to use it and what each argument means.'],
  ['t', 'Why put constraints in the tool schema instead of only checking in the function?', 'The model sees the schema, so enums, patterns and ranges steer it towards valid calls in the first place. Validation then runs before your code, so an invalid call such as quantity=-3 is rejected with a clear error instead of reaching business logic.\nEvery constraint in the schema is a mistake the model cannot make silently. You still check permissions inside the tool, since schemas cannot know who is allowed to do what.'],
  ['t', 'Describe the tool-calling loop in LangChain.', 'bind_tools gives the model the tool schemas. The model replies with an AIMessage whose tool_calls list has name, args and id. Your code (or ToolNode / create_agent) runs each tool, producing a ToolMessage with the matching tool_call_id, and appends it to the conversation.\nThe model is called again with the results and either calls more tools or answers. tool_choice can force a tool on a step that must call one.'],
  ['t', 'Which tool arguments must not come from the model, and how do you handle them?', 'Anything that decides whose data is touched: user id, tenant, account, permissions. A wrong or prompt-injected model could pass another user’s id.\nMark such parameters as injected (InjectedToolArg, or read them from runtime context in a 1.x agent). They are removed from the schema the model sees and filled from your authenticated session, so the model can only choose safe arguments such as an order id.'],
  ['t', 'How should tools report errors?', 'Raise a ToolException (or return an error string) with a message that says what went wrong and what would work, and configure the tool’s error handling so the message becomes the ToolMessage instead of crashing the chain.\nThe model reads it as a prompt, for example asking the user to check an order number or retrying with different arguments. Avoid leaking stack traces or internal details.'],
  ['t', 'Explain with_structured_output and its options.', 'llm.with_structured_output(Schema) returns a Runnable that outputs a validated Pydantic object (or dict). It uses the provider’s native JSON-schema mode where available, or a forced tool call otherwise; method= chooses explicitly.\ninclude_raw=True returns the raw message, the parsed object and any parsing error, so you can log failures and fall back instead of raising.'],
  ['t', 'Tools vs structured output: how do you decide?', 'Ask who consumes the result. Tools are for when the model must decide to act or fetch something: it asks your code to do work. Structured output is for when your code needs fields, such as a category, extracted entities or a decision.\nPlain text is for answers people read. Do not fake extraction with a dummy tool, and do not force a schema onto free-form prose.'],
  ['t', 'How would you build a message router with structured output?', 'Use a small, fast model with with_structured_output on a schema such as a Literal["billing", "tech", "sales"] category plus a confidence. Route each message to the matching chain or agent, and send low-confidence cases to a human queue.\nMeasure it on a few hundred hand-labelled messages to know its agreement rate, and track cost: at a couple of hundred tokens per call it is cheap even at tens of thousands of messages a day.'],
  ['t', 'How do you get typed output from an agent that also uses tools?', 'In langchain 1.x, pass response_format=Schema to create_agent. The agent runs its tool loop as usual and then produces result["structured_response"] as a validated object.\nIt uses native structured output when the provider supports it, or an extra respond tool otherwise. This replaces parsing the agent’s final text with a separate chain.'],
  ['t', 'What makes a good structured-output schema?', 'Keep it small and focused on what code will consume; large schemas invite empty or invented fields. Use enums (Literal) for categories, clear field descriptions, and optional fields only where absence is meaningful.\nAdd a confidence or "unknown" option so the model is not forced to guess, and validate on labelled examples before trusting it in production.'],
  ['c', 'Build a tool schema from a function', 'Write `tool_schema(fn)` returning `{"name": fn.__name__, "description": first line of the docstring (stripped, "" if none), "parameters": {name: type_name}, "required": [names without defaults]}`. Map annotations `str`→"string", `int`→"integer", `float`→"number", `bool`→"boolean". Skip any parameter whose name is listed in `fn.injected` (a set attribute, may be missing).', `import inspect

def tool_schema(fn):
    pass`, `def get_order(order_id: str, user_id: int, verbose: bool = False):
    """Look up an order.

    More details here."""
get_order.injected = {"user_id"}
s = tool_schema(get_order)
assert s["name"] == "get_order"
assert s["description"] == "Look up an order."
assert s["parameters"] == {"order_id": "string", "verbose": "boolean"}
assert s["required"] == ["order_id"]
def price(amount: float, qty: int):
    pass
assert tool_schema(price) == {"name": "price", "description": "", "parameters": {"amount": "number", "qty": "integer"}, "required": ["amount", "qty"]}`, `import inspect

TYPES = {str: "string", int: "integer", float: "number", bool: "boolean"}

def tool_schema(fn):
    injected = getattr(fn, "injected", set())
    doc = (fn.__doc__ or "").strip()
    desc = doc.splitlines()[0].strip() if doc else ""
    params, required = {}, []
    for name, p in inspect.signature(fn).parameters.items():
        if name in injected:
            continue
        params[name] = TYPES[p.annotation]
        if p.default is inspect.Parameter.empty:
            required.append(name)
    return {"name": fn.__name__, "description": desc, "parameters": params, "required": required}`],
  ['c', 'Execute tool calls safely', 'Write `execute(tool_calls, tools, context)`. For each call `{"name", "args", "id"}`, return a list of messages `{"role": "tool", "tool_call_id": id, "content": str}`. Call `tools[name](**args, **context)` so injected values come from `context`. If the tool name is unknown, content is `"Error: unknown tool <name>"`. If the tool raises any Exception, content is `"Error: " + str(exception)`. Otherwise content is `str(result)`.', `def execute(tool_calls, tools, context):
    return []`, `ORDERS = {("A1", 7): "shipped"}
def get_order(order_id, user_id):
    if (order_id, user_id) not in ORDERS:
        raise LookupError("Order " + order_id + " not found for this account")
    return ORDERS[(order_id, user_id)]
calls = [{"name": "get_order", "args": {"order_id": "A1"}, "id": "c1"},
         {"name": "get_order", "args": {"order_id": "B2"}, "id": "c2"},
         {"name": "delete_all", "args": {}, "id": "c3"}]
out = execute(calls, {"get_order": get_order}, {"user_id": 7})
assert out[0] == {"role": "tool", "tool_call_id": "c1", "content": "shipped"}
assert out[1]["content"] == "Error: Order B2 not found for this account"
assert out[2] == {"role": "tool", "tool_call_id": "c3", "content": "Error: unknown tool delete_all"}`, `def execute(tool_calls, tools, context):
    out = []
    for call in tool_calls:
        name = call["name"]
        if name not in tools:
            content = "Error: unknown tool " + name
        else:
            try:
                content = str(tools[name](**call["args"], **context))
            except Exception as e:
                content = "Error: " + str(e)
        out.append({"role": "tool", "tool_call_id": call["id"], "content": content})
    return out`],
  ['c', 'Structured output with validation', 'Write `structured(raw, fields)` where `raw` is a JSON string and `fields` maps a field name to either a Python type or a list of allowed values. Return `{"parsed": dict_or_None, "error": str_or_None}`. Errors: invalid JSON → `"bad json"`; missing field → `"missing <name>"`; wrong type → `"<name> must be <typename>"`; value not in list → `"<name> not allowed"`. Check fields in the order given and report only the first error; unknown extra keys are dropped from `parsed`.', `import json

def structured(raw, fields):
    return {"parsed": json.loads(raw), "error": None}`, `F = {"category": ["billing", "tech", "sales"], "confidence": float}
assert structured('{"category": "tech", "confidence": 0.9, "x": 1}', F) == {"parsed": {"category": "tech", "confidence": 0.9}, "error": None}
assert structured('{"category": "tech"', F) == {"parsed": None, "error": "bad json"}
assert structured('{"confidence": 0.9}', F) == {"parsed": None, "error": "missing category"}
assert structured('{"category": "legal", "confidence": 0.9}', F) == {"parsed": None, "error": "category not allowed"}
assert structured('{"category": "tech", "confidence": "high"}', F) == {"parsed": None, "error": "confidence must be float"}`, `import json

def structured(raw, fields):
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return {"parsed": None, "error": "bad json"}
    out = {}
    for name, rule in fields.items():
        if name not in data:
            return {"parsed": None, "error": "missing " + name}
        v = data[name]
        if isinstance(rule, list):
            if v not in rule:
                return {"parsed": None, "error": name + " not allowed"}
        elif not isinstance(v, rule):
            return {"parsed": None, "error": name + " must be " + rule.__name__}
        out[name] = v
    return {"parsed": out, "error": None}`],
],
};
