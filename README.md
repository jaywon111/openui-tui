# openui-tui

A streaming terminal renderer for [OpenUI Lang](https://openui.dev), built on [`@openuidev/lang-core`](https://www.npmjs.com/package/@openuidev/lang-core) and [Ink](https://github.com/vadimdemedes/ink).

`openui-tui` parses and evaluates OpenUI Lang with the official language runtime, then maps the resulting element tree to crisp, accessible ANSI components. Partial programs render progressively while tokens arrive, interactive controls support keyboard focus and `$variable` reactivity, and non-TTY environments (CI, pipes, tests) fall back to clean static output without ever touching raw mode.

![openui-tui Ops Dashboard demo](docs/demo.png)

> _Screenshot placeholder — run `npx openui-tui --demo --offline` to see the live dashboard._

## Highlights

- **Official OpenUI Lang core** — `createLibrary` / `defineComponent` / Zod schemas for the component library, `createParser` / `createRendererRuntime` / `createStore` for parsing, evaluation, and reactive state.
- **True progressive streaming** — incomplete trailing tokens never throw; a subtle spinner/cursor marks in-flight output.
- **Interactive TTY** — `Tab` / arrows move a focus ring across buttons, inputs, selects, checkboxes, and tabs; `Enter` / `Space` activates controls; `@Set`, `@Reset`, `@ToAssistant`, and `@OpenUrl` actions are wired to the runtime.
- **Resilient rendering** — unknown or unregistered components render as labeled fallback panels rather than crashing the terminal.
- **Zero-key local mode** — render files, pipes, and a built-in demo entirely offline.

## Operating Modes

### 1. Local / offline rendering (no API key)

| Command | Behavior |
| --- | --- |
| `openui-tui --file examples/dashboard.oui` | Parse and render a `.oui` / `.txt` file statically (non-TTY friendly). Add `--interactive` in a TTY for keyboard control, or `--stream` to animate. |
| `cat examples/form.oui \| openui-tui` | Detect OpenUI Lang on stdin and render it progressively as chunks arrive (live TUI on a TTY, static capture otherwise). |
| `openui-tui --demo --offline` | Stream the built-in Orbit Control Plane dashboard from a deterministic local program. |

Piped stdin that starts with OpenUI Lang (assignment lines such as `$x = ...` or `root = Stack([...])`) is always rendered locally. No network access is used in these paths.

### 2. Live BYOK prompt-to-UI streaming

Send a natural-language prompt to any OpenAI-compatible `/chat/completions` endpoint and stream the generated OpenUI Lang directly into the renderer over HTTP/SSE:

```bash
export OPENUI_API_KEY="sk-..."            # or OPENAI_API_KEY
openui-tui --prompt "Show me a deploy dashboard for the payments service"
echo "a release dashboard with latency metrics and a table" | openui-tui
openui-tui --demo                         # live when a key is set, local otherwise
```

- **Streaming transport**: `POST {OPENAI_BASE_URL}/chat/completions` with `stream: true`, parsed incrementally from SSE `data:` events (multi-line events, comments, and `[DONE]` handled; plain JSON responses are accepted as a fallback).
- **Piped natural-language stdin**: any piped input that is not OpenUI Lang is treated as a prompt and streamed from the LLM. Use `--prompt -` to read the prompt text explicitly from stdin.
- **`--demo`**: uses the local deterministic program only when `--offline` is passed or no API key is configured; with a key it asks the model for a fresh dashboard.
- **Non-TTY output**: status lines are prefixed with a newline and rendered output is emitted as static ANSI so logs and CI stay clean.

**Environment variables**

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `OPENUI_API_KEY` | One of these | — | Preferred API key for live inference. |
| `OPENAI_API_KEY` | One of these | — | Fallback API key. |
| `OPENAI_BASE_URL` | No | `https://api.openai.com/v1` | Base URL for an OpenAI-compatible API. |
| `OPENAI_MODEL` | No | `gpt-4o-mini` | Model name sent in the request. |

Live inference is **pure BYOK** — the CLI ships no shared or trial key, and sends only the key you provide. Upstream failures are reported generically with the HTTP status and response body (or stream/network detail), then exit with code `1`. Missing-key errors explain exactly which variables to set and point to `--demo --offline`.

### BYOK Setup (Set Now or Later)

When you request live mode (`--prompt`, a piped natural-language prompt, or keyed `--demo`) on an interactive TTY with no key configured, `openui-tui` shows a first-run **BYOK Setup** panel instead of failing:

- **Base URL** — prefilled with `https://api.openai.com/v1` (any OpenAI-compatible endpoint works).
- **API Key** — masked as you type; stored in memory for this run only, never written to disk.
- **Model** — prefilled with `gpt-4o-mini`.
- **Set later / run --offline** — skip the prompt and exit cleanly with a reminder to run `openui-tui --demo --offline`.

Use `Tab` / `↑` / `↓` to move between fields, `Enter` to advance or submit, `Esc` to choose “Set later”, and `Ctrl+C` to exit. Prefer persistent configuration? Export the variables in your shell (`OPENUI_API_KEY`, optional `OPENAI_BASE_URL`, `OPENAI_MODEL`) and the prompt is skipped.

Non-interactive runs (pipes, CI, redirected stdin/stdout) never show the prompt: a missing key exits immediately with code `1` and the setup instructions.

## Quickstart

```bash
npm install
npm run build

# Offline examples
node dist/cli.js --file examples/dashboard.oui
node dist/cli.js --file examples/form.oui --interactive   # in a TTY
node dist/cli.js --demo --offline

# Piped OpenUI Lang
cat examples/dashboard.oui | node dist/cli.js

# Live streaming (BYOK)
OPENUI_API_KEY=sk-... node dist/cli.js --prompt "A terminal dashboard for API health"

# Print the system prompt used for LLM generation
node dist/cli.js --print-prompt
```

After a global install (`npm install -g openui-tui`), the binary is `openui-tui`.

### CLI reference

```
openui-tui --demo                 Stream the built-in demo (LLM when keyed, else local)
openui-tui --file <path>          Render an .oui / .txt OpenUI Lang file
cat file.oui | openui-tui         Render piped OpenUI Lang progressively
echo "a deploy dashboard" | openui-tui
                                  Stream an LLM response for a natural-language prompt
openui-tui --prompt "<text>"      Stream OpenUI Lang from an OpenAI-compatible LLM
```

| Flag | Description |
| --- | --- |
| `--demo` | Built-in dashboard demo. |
| `--offline` | Force `--demo` to use the deterministic local program. |
| `--file <path>`, `-f <path>` | Render a file. |
| `--stream` | Animate file output token-by-token (TTY). |
| `--interactive`, `-i` | Enable keyboard navigation (TTY). |
| `--prompt <text>`, `-p <text>` | Prompt an LLM; use `-` to read the prompt from stdin. |
| `--system <text>` | Extra system instructions for the LLM request. |
| `--speed <ms>` | Per-token delay for local streaming (default `14`). |
| `--print-prompt` | Print the generated system prompt and exit. |
| `--help`, `-h` / `--version`, `-v` | Help / version. |

**Keyboard (interactive TTY):** `Tab` / `↑` / `↓` move focus · `←` / `→` change select or tab values · `Enter` / `Space` activate buttons, toggle checkboxes, edit inputs · `Ctrl+C` exit.

## Build & Test

```bash
npm run build    # TypeScript -> dist/ (makes dist/cli.js executable)
npm test         # node:test suite (11/11 passing)
```

Tests cover library exports, prompt generation, full parse/evaluation of every core component via `@openuidev/lang-core`, partial streaming prefixes, `$variable` reactivity through the store/runtime, unknown-component fallbacks, and non-TTY/static rendering.

## Repository Layout

```
src/
  library.ts    OpenUI Lang component library (createLibrary + defineComponent + Zod)
  renderer.tsx  Ink renderer: runtime wiring, tree mapping, focus, fallbacks, static path
  prompt.ts     System prompt builder using generateSystemPrompt
  cli.tsx       CLI binary: --demo, --file, stdin pipe, --prompt, HTTP/SSE client
  index.ts      Public package exports
tests/
  renderer.test.ts   node:test suite (11 tests)
examples/
  dashboard.oui      Multi-tab telemetry dashboard (metrics, table, progress bars, actions)
  form.oui           Reactive workspace-access form ($variables, inputs, select, checkbox)
dist/                Compiled ESM output (including dist/cli.js bin)
```

## License

MIT
