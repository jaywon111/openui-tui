#!/usr/bin/env node
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { readFileSync } from "node:fs";
import { useEffect, useRef, useState } from "react";
import { Box, Text, render, renderToString, useInput } from "ink";
import { OpenUITuiRenderer, renderOpenUIStatic, } from "./renderer.js";
import { buildSystemPrompt } from "./prompt.js";
const VERSION = "1.0.0";
const HELP = `
openui-tui ${VERSION} — streaming Terminal/CLI renderer for OpenUI Lang

USAGE
  openui-tui --demo                 Stream the built-in dashboard demo
  openui-tui --file <path>          Render an .oui / .txt OpenUI Lang file
  cat file.oui | openui-tui         Render piped OpenUI Lang progressively
  echo "a deploy dashboard" | openui-tui
                                    Stream an LLM response for a piped prompt
  openui-tui --prompt "<text>"      Stream OpenUI Lang from an OpenAI-compatible LLM

OPTIONS
  --demo                 Stream the built-in demo: live from the configured LLM
                         when an API key is set, otherwise the local program
  --offline              Force --demo to stream the deterministic local program
  --file <path>          Render a file (add --stream to animate as a live TUI)
  --stream               Stream the file in real time (live TUI when stdout is a TTY)
  --interactive          Enable keyboard navigation for a rendered file (TTY only)
  --prompt <text>        Ask an LLM to generate OpenUI Lang and stream it live
                         (use --prompt - to read the prompt text from stdin)
  --system <text>        Extra system instructions for LLM requests
  --speed <ms>           Per-token delay for local --demo / --stream (default 14)
  --print-prompt         Print the system prompt and exit
  --help, -h             Show this help
  --version, -v          Show version

ENVIRONMENT (for --prompt, piped prompts, and live --demo)
  OPENUI_API_KEY         API key (preferred; falls back to OPENAI_API_KEY)
  OPENAI_API_KEY         API key fallback
  OPENAI_BASE_URL        Default https://api.openai.com/v1 (OpenAI-compatible)
  OPENAI_MODEL           Default gpt-4o-mini
  On an interactive TTY with no key set, live mode opens a BYOK setup prompt
  (Base URL, API Key, Model, or "Set later / run --offline"). Non-TTY runs exit 1.

STDIN
  Piped input that looks like OpenUI Lang (assignment lines such as $x = ... or
  root = Stack([...])) is rendered locally and progressively.
  Any other piped text is treated as a natural-language prompt and streamed from
  the configured LLM over HTTP/SSE.

KEYBOARD (interactive TTY)
  Tab / ↑ / ↓            Move focus between buttons, inputs, selects, checkboxes, tabs
  ← / →                  Change select / tab value (and select options)
  Enter / Space          Activate buttons, toggle checkboxes, edit inputs
  Ctrl+C                 Exit

EXAMPLES
  npx openui-tui --demo
  npx openui-tui --demo --offline
  npx openui-tui --file examples/dashboard.oui
  openui-tui --file examples/form.oui --interactive
  cat examples/dashboard.oui | openui-tui
  echo "a release dashboard for payments" | openui-tui
  OPENUI_API_KEY=sk-... openui-tui --prompt "Show me a deploy dashboard"
`.trim();
function parseArgs(argv) {
    const opts = {
        demo: false,
        offline: false,
        file: null,
        stream: false,
        interactive: false,
        prompt: null,
        system: null,
        speed: 14,
        printPrompt: false,
        help: false,
        version: false,
        unknown: [],
    };
    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === "--demo")
            opts.demo = true;
        else if (arg === "--offline")
            opts.offline = true;
        else if (arg === "--file" || arg === "-f") {
            opts.file = argv[++i] ?? "";
            if (!opts.file)
                throw new Error("--file requires a path");
        }
        else if (arg.startsWith("--file="))
            opts.file = arg.slice("--file=".length);
        else if (arg === "--stream")
            opts.stream = true;
        else if (arg === "--interactive" || arg === "-i")
            opts.interactive = true;
        else if (arg === "--prompt" || arg === "-p") {
            opts.prompt = argv[++i] ?? "";
            if (!opts.prompt)
                throw new Error("--prompt requires text (or - to read it from stdin)");
        }
        else if (arg.startsWith("--prompt="))
            opts.prompt = arg.slice("--prompt=".length);
        else if (arg === "--system")
            opts.system = argv[++i] ?? "";
        else if (arg.startsWith("--system="))
            opts.system = arg.slice("--system=".length);
        else if (arg === "--speed") {
            const value = Number(argv[++i]);
            if (!Number.isFinite(value) || value < 0)
                throw new Error("--speed requires a non-negative number");
            opts.speed = value;
        }
        else if (arg.startsWith("--speed=")) {
            const value = Number(arg.slice("--speed=".length));
            if (!Number.isFinite(value) || value < 0)
                throw new Error("--speed requires a non-negative number");
            opts.speed = value;
        }
        else if (arg === "--print-prompt")
            opts.printPrompt = true;
        else if (arg === "--help" || arg === "-h")
            opts.help = true;
        else if (arg === "--version" || arg === "-v")
            opts.version = true;
        else
            opts.unknown.push(arg);
    }
    return opts;
}
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
const DEMO_PROGRAM = `
$activeTab = "Overview"

root = Stack([header, metrics, tabs, actions, footer], "vertical", "md")
header = CardHeader("Orbit Control Plane", "Production telemetry · us-east-1 · live stream")
metrics = Stack([m1, m2, m3, m4], "horizontal", "md")
m1 = MetricCard("Requests / min", "48.2k", "+6.4%")
m2 = MetricCard("p95 latency", "184 ms", "-12 ms")
m3 = MetricCard("Error rate", "0.18%", "-0.04%")
m4 = MetricCard("Saturation", "61%", "+2.1%")
tabs = Tabs([overviewTab, servicesTab, alertsTab], $activeTab)
overviewTab = Tab("Overview", [healthCard, capacityCard, notesCard])
healthCard = Card([healthTable], "Service health", true)
healthTable = Table(["Service", "Region", "Latency", "Uptime"], [["API Gateway", "us-east-1", "42 ms", "99.98%"], ["Auth Service", "us-east-1", "68 ms", "99.95%"], ["Event Stream", "us-west-2", "91 ms", "99.90%"], ["Search Index", "eu-west-1", "124 ms", "99.82%"]], nil)
capacityCard = Card([p1, p2, p3], "Resource saturation", true)
p1 = ProgressBar(72, 100, "CPU")
p2 = ProgressBar(58, 100, "Memory")
p3 = ProgressBar(86, 100, "Disk I/O")
notesCard = Card([badge1, summaryList], "Operator notes", true)
badge1 = Badge("All regions nominal", "success")
summaryList = List(["Autoscaler added 4 nodes at 10:42 UTC", "TLS certificate rotation scheduled for 02:00 UTC", "Error budget burn rate is below threshold"], false, nil)
servicesTab = Tab("Services", [serviceList])
serviceList = List(["API Gateway · v2.14.3 · 12 replicas", "Auth Service · v1.9.0 · 6 replicas", "Event Stream · v3.2.1 · 8 replicas"], true, "Running deployments")
alertsTab = Tab("Alerts", [alertsTable])
alertsTable = Table(["Severity", "Alert", "Owner", "Status"], [["High", "Disk I/O saturation", "Platform", "Investigating"], ["Medium", "Search p95 drift", "Search", "Watching"], ["Low", "Certificate expiry", "SRE", "Scheduled"]], nil)
actions = Stack([bRefresh, bAlerts, bDocs], "horizontal", "sm")
bRefresh = Button("Refresh metrics", @ToAssistant("Refresh the system metrics for the last 1h"), "primary")
bAlerts = Button("Show alerts", @Set($activeTab, "Alerts"), "secondary")
bDocs = Button("Runbook", @OpenUrl("https://openui.dev"), "ghost")
footer = Divider("Orbit Control Plane · openui-tui demo")
`.trimStart();
const DEMO_PROMPT = [
    'Create a terminal dashboard in OpenUI Lang for an "Orbit Control Plane" production telemetry overview.',
    "Include a CardHeader, four MetricCards (Requests / min, p95 latency, Error rate, Saturation),",
    "a Tabs component with Overview / Services / Alerts tabs, a Table of service health, three ProgressBars,",
    "a Badge, a List of operator notes, and Buttons using @ToAssistant, @Set, and @OpenUrl.",
    "Keep labels concise for a terminal and end with a Divider.",
].join(" ");
function LiveStream({ start, interactive, label }) {
    const [text, setText] = useState("");
    const [streaming, setStreaming] = useState(true);
    const [error, setError] = useState(null);
    const [lastAction, setLastAction] = useState(null);
    const started = useRef(false);
    useEffect(() => {
        if (started.current)
            return;
        started.current = true;
        let cancelled = false;
        (async () => {
            try {
                await start((chunk) => {
                    if (!cancelled)
                        setText((previous) => previous + chunk);
                });
            }
            catch (err) {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : String(err));
                }
            }
            finally {
                if (!cancelled)
                    setStreaming(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [start]);
    const handleAction = (event) => {
        if (event.type === "continue_conversation") {
            setLastAction(`@ToAssistant → ${event.humanFriendlyMessage}`);
        }
        else if (event.type === "open_url") {
            setLastAction(`@OpenUrl → ${String(event.params?.url ?? event.humanFriendlyMessage)}`);
        }
        else {
            setLastAction(`${event.type} → ${JSON.stringify(event.params ?? {})}`);
        }
    };
    return (_jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { dimColor: true, children: `\n${label}` }), _jsx(Box, { marginTop: 1, flexDirection: "column", children: _jsx(OpenUITuiRenderer, { response: text, isStreaming: streaming, interactive: interactive, onAction: handleAction }) }), error ? (_jsx(Box, { marginTop: 1, children: _jsxs(Text, { color: "red", children: ["\u2716 ", error] }) })) : null, lastAction ? (_jsx(Box, { marginTop: 1, children: _jsxs(Text, { color: "green", children: ["Action: ", lastAction] }) })) : null, interactive ? (_jsx(Box, { marginTop: 1, children: _jsx(Text, { dimColor: true, children: "Ctrl+C to exit" }) })) : null] }));
}
/**
 * Deterministic local stream: splits `source` into stable token chunks (no
 * randomness) so repeated runs produce identical chunk boundaries.
 */
function makeLocalStream(source, speed) {
    const chunks = source.match(/\S+\s*/g) ?? [source];
    return async (emit) => {
        for (const chunk of chunks) {
            emit(chunk);
            if (speed > 0)
                await sleep(speed);
        }
    };
}
// ---------------------------------------------------------------------------
// LLM configuration + HTTP/SSE streaming
// ---------------------------------------------------------------------------
const DEFAULT_BASE_URL = "https://api.openai.com/v1";
const DEFAULT_MODEL = "gpt-4o-mini";
/** Environment-provided defaults for the BYOK prompt (Base URL / Model). */
function envLlmDefaults() {
    return {
        baseUrl: process.env.OPENAI_BASE_URL?.trim() || DEFAULT_BASE_URL,
        model: process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL,
    };
}
function hasApiKey() {
    return Boolean(process.env.OPENUI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim());
}
function makeLlmConfig(apiKey, baseUrl, model) {
    const rawBase = (baseUrl.trim() || DEFAULT_BASE_URL).replace(/\/+$/, "");
    const endpoint = rawBase.endsWith("/chat/completions")
        ? rawBase
        : `${rawBase}/chat/completions`;
    return {
        apiKey: apiKey.trim(),
        baseUrl: rawBase,
        endpoint,
        model: model.trim() || DEFAULT_MODEL,
    };
}
function resolveLlmConfig(hint) {
    const apiKey = process.env.OPENUI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) {
        throw new Error("Missing API key: set OPENUI_API_KEY or OPENAI_API_KEY" +
            (hint ? ` ${hint}` : "") +
            `. Optional: OPENAI_BASE_URL (default ${DEFAULT_BASE_URL}) and OPENAI_MODEL (default ${DEFAULT_MODEL}). ` +
            "For a keyless local demo, run `openui-tui --demo --offline`.");
    }
    const rawBase = (process.env.OPENAI_BASE_URL?.trim() || DEFAULT_BASE_URL).replace(/\/+$/, "");
    const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL;
    return makeLlmConfig(apiKey, rawBase, model);
}
// ---------------------------------------------------------------------------
// First-run BYOK setup prompt (interactive TTY only)
// ---------------------------------------------------------------------------
const BYOK_ACTION_INDEX = 3;
const BYOK_FOCUS_COUNT = 4;
/**
 * Static plain-text version of the BYOK setup screen for non-TTY output.
 * Uses Ink's static renderer (never touches raw mode) so headless runs see
 * the same Base URL / API key / Model instructions as interactive users.
 * NOTE: kept for `--help` / documentation use only; non-TTY missing-key runs
 * print the compact CLI error instead of this box.
 */
function byokSetupText(hint) {
    try {
        return renderToString(_jsx(ByokSetup, { hint: hint, staticMode: true, onDone: () => undefined })).trimEnd();
    }
    catch {
        return "";
    }
}
function maskSecret(value) {
    return "•".repeat(Math.min(value.length, 48));
}
function sanitizeTypedInput(input) {
    return input.replace(/[\r\n\t]/g, "").replace(/[\x00-\x1f\x7f]/g, "");
}
function ByokField({ focused, label, value, placeholder, masked }) {
    const shown = masked ? maskSecret(value) : value;
    return (_jsxs(Box, { children: [_jsx(Text, { color: focused ? "cyanBright" : "gray", children: focused ? "▶ " : "  " }), _jsx(Box, { width: 10, children: _jsx(Text, { bold: true, color: focused ? "cyanBright" : "gray", children: label }) }), _jsx(Text, { color: focused ? "cyanBright" : "gray", children: "[" }), shown ? (_jsx(Text, { color: focused ? "white" : "gray", children: shown })) : (_jsx(Text, { color: "gray", dimColor: true, children: placeholder })), focused ? _jsx(Text, { color: "cyanBright", children: "\u258F" }) : null, _jsx(Text, { color: focused ? "cyanBright" : "gray", children: "]" })] }));
}
function ByokSetup({ hint, staticMode, onDone }) {
    const defaults = envLlmDefaults();
    const [baseUrl, setBaseUrl] = useState(defaults.baseUrl);
    const [apiKey, setApiKey] = useState("");
    const [model, setModel] = useState(defaults.model);
    const [focus, setFocus] = useState(1);
    const [error, setError] = useState(null);
    const doneRef = useRef(false);
    const active = Boolean(!staticMode &&
        process.stdin &&
        process.stdin.isTTY &&
        process.stdout &&
        process.stdout.isTTY);
    const finish = (config) => {
        if (doneRef.current)
            return;
        doneRef.current = true;
        onDone(config);
    };
    const submit = () => {
        const key = apiKey.trim();
        if (!key) {
            setError("API key is required. Paste or type your key, or choose “Set later / run --offline”.");
            setFocus(1);
            return;
        }
        const rawBase = (baseUrl.trim() || DEFAULT_BASE_URL).replace(/\/+$/, "");
        if (!/^https?:\/\//i.test(rawBase)) {
            setError("Base URL must start with http:// or https://");
            setFocus(0);
            return;
        }
        finish(makeLlmConfig(key, rawBase, model));
    };
    const moveFocus = (delta) => {
        setError(null);
        setFocus((current) => (current + delta + BYOK_FOCUS_COUNT) % BYOK_FOCUS_COUNT);
    };
    useInput((input, key) => {
        if (doneRef.current)
            return;
        if (key.escape) {
            finish(null);
            return;
        }
        if (key.tab) {
            moveFocus(key.shift ? -1 : 1);
            return;
        }
        if (key.downArrow) {
            moveFocus(1);
            return;
        }
        if (key.upArrow) {
            moveFocus(-1);
            return;
        }
        if (focus === BYOK_ACTION_INDEX) {
            if (key.return || input === " ")
                finish(null);
            return;
        }
        const current = focus === 0 ? baseUrl : focus === 1 ? apiKey : model;
        const setCurrent = (next) => {
            if (focus === 0)
                setBaseUrl(next);
            else if (focus === 1)
                setApiKey(next);
            else
                setModel(next);
        };
        if (key.backspace || key.delete) {
            setError(null);
            setCurrent(current.slice(0, -1));
            return;
        }
        if (key.return) {
            if (focus === 0) {
                setError(null);
                setFocus(1);
            }
            else if (focus === 1) {
                setError(null);
                setFocus(2);
            }
            else {
                submit();
            }
            return;
        }
        if (key.ctrl || key.meta)
            return;
        const clean = sanitizeTypedInput(input);
        if (clean) {
            setError(null);
            setCurrent(current + clean);
        }
    }, { isActive: active });
    return (_jsxs(Box, { flexDirection: "column", marginTop: 1, children: [_jsxs(Box, { borderStyle: "round", borderColor: "cyan", paddingX: 2, paddingY: 1, flexDirection: "column", children: [_jsxs(Box, { children: [_jsx(Text, { bold: true, color: "cyanBright", children: "\u25C6 BYOK Setup" }), _jsx(Text, { color: "gray", children: " \u2014 live mode needs your own OpenAI-compatible key" })] }), _jsxs(Box, { marginTop: 1, flexDirection: "column", children: [_jsx(Text, { color: "gray", children: "Enter your details below for this session, or export them in your shell and re-run:" }), _jsx(Text, { color: "cyan", children: "  export OPENUI_API_KEY=\"sk-...\"" }), _jsx(Text, { color: "gray", children: "  OPENAI_API_KEY is also accepted · optional: OPENAI_BASE_URL, OPENAI_MODEL" }), _jsx(Text, { color: "gray", dimColor: true, children: "Keys stay in memory for this run only and are never written to disk." })] }), _jsxs(Box, { marginTop: 1, flexDirection: "column", children: [_jsx(ByokField, { focused: focus === 0, label: "Base URL", value: baseUrl, placeholder: DEFAULT_BASE_URL }), _jsx(ByokField, { focused: focus === 1, label: "API Key", value: apiKey, placeholder: "sk-\u2026", masked: true }), _jsx(ByokField, { focused: focus === 2, label: "Model", value: model, placeholder: DEFAULT_MODEL }), _jsxs(Box, { marginTop: 1, children: [_jsx(Text, { color: focus === BYOK_ACTION_INDEX ? "cyanBright" : "gray", children: focus === BYOK_ACTION_INDEX ? "▶ " : "  " }), _jsx(Text, { bold: focus === BYOK_ACTION_INDEX, color: focus === BYOK_ACTION_INDEX ? "cyanBright" : "gray", children: "Set later / run --offline" }), _jsx(Text, { color: "gray", dimColor: true, children: "  (exit without saving)" })] })] }), hint ? (_jsx(Box, { marginTop: 1, children: _jsx(Text, { color: "gray", dimColor: true, children: hint }) })) : null, error ? (_jsx(Box, { marginTop: 1, children: _jsxs(Text, { color: "red", children: ["\u2716 ", error] }) })) : null] }), _jsx(Box, { marginTop: 1, paddingX: 1, children: _jsx(Text, { color: "gray", children: "Tab / \u2191 / \u2193 move \u00B7 Enter next / continue \u00B7 Esc set later \u00B7 Ctrl+C exit" }) })] }));
}
function promptForByokConfig(hint) {
    // Defensive: non-TTY runs can never open the interactive BYOK prompt.
    if (!process.stdin?.isTTY || !process.stdout?.isTTY) {
        return Promise.resolve(null);
    }
    return new Promise((resolve) => {
        let settled = false;
        let app = null;
        const finish = (result) => {
            if (settled)
                return;
            settled = true;
            resolve(result);
            app?.unmount();
        };
        app = render(_jsx(ByokSetup, { hint: hint, onDone: finish }), {
            exitOnCtrlC: true,
        });
        app
            .waitUntilExit()
            .then(() => {
            if (!settled) {
                settled = true;
                resolve(null);
            }
        })
            .catch(() => {
            if (!settled) {
                settled = true;
                resolve(null);
            }
        });
    });
}
function formatStreamError(errorField) {
    if (typeof errorField === "string")
        return errorField;
    if (errorField && typeof errorField === "object") {
        const message = errorField.message;
        if (typeof message === "string")
            return message;
    }
    try {
        return JSON.stringify(errorField);
    }
    catch {
        return String(errorField);
    }
}
function networkCause(error) {
    if (error instanceof Error) {
        const cause = error.cause;
        if (cause instanceof Error && cause.message) {
            return `${error.message} (${cause.message})`;
        }
        return error.message;
    }
    return String(error);
}
async function streamOpenAICompatible(prompt, system, emit, config) {
    let response;
    try {
        response = await fetch(config.endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "text/event-stream",
                Authorization: `Bearer ${config.apiKey}`,
            },
            body: JSON.stringify({
                model: config.model,
                stream: true,
                temperature: 0.2,
                messages: [
                    { role: "system", content: system },
                    { role: "user", content: prompt },
                ],
            }),
        });
    }
    catch (error) {
        throw new Error(`Cannot reach LLM endpoint ${config.endpoint} (model "${config.model}"): ${networkCause(error)}`);
    }
    if (!response.ok || !response.body) {
        const body = await response.text().catch(() => "");
        const detail = body.trim().slice(0, 400);
        const status = `${response.status} ${response.statusText || "error"}`.trim();
        throw new Error(`LLM request failed (${status}) at ${config.endpoint}` +
            (detail ? `: ${detail}` : ""));
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let dataLines = [];
    let rawFallback = "";
    let sawSseData = false;
    let emittedAny = false;
    const handlePayload = (payload) => {
        const trimmed = payload.trim();
        if (!trimmed)
            return false;
        if (trimmed === "[DONE]")
            return true;
        let parsed;
        try {
            parsed = JSON.parse(trimmed);
        }
        catch {
            // Ignore malformed / partial keep-alive fragments.
            return false;
        }
        const chunk = parsed;
        if (chunk.error !== undefined && chunk.error !== null) {
            throw new Error(`LLM stream error (model "${config.model}"): ${formatStreamError(chunk.error)}`);
        }
        const choice = chunk.choices?.[0];
        const content = choice?.delta?.content ??
            choice?.message?.content ??
            choice?.text ??
            chunk.content ??
            null;
        if (typeof content === "string" && content.length > 0) {
            emittedAny = true;
            emit(content);
        }
        return false;
    };
    const dispatchEvent = () => {
        if (dataLines.length === 0)
            return false;
        const payload = dataLines.join("\n");
        dataLines = [];
        if (payload.trim())
            sawSseData = true;
        return handlePayload(payload);
    };
    /** Flush an already-complete single-line JSON event before starting a new one. */
    const tryDispatchPending = () => {
        if (dataLines.length === 0)
            return false;
        const candidate = dataLines.join("\n").trim();
        if (candidate === "[DONE]")
            return dispatchEvent();
        try {
            JSON.parse(candidate);
        }
        catch {
            return false;
        }
        return dispatchEvent();
    };
    const processLine = (rawLine) => {
        const line = rawLine.endsWith("\r") ? rawLine.slice(0, -1) : rawLine;
        if (line === "")
            return dispatchEvent();
        if (line.startsWith(":"))
            return false; // SSE comment / keep-alive
        if (line.startsWith("data:")) {
            if (dataLines.length > 0 && tryDispatchPending())
                return true;
            const value = line.slice(5);
            dataLines.push(value.startsWith(" ") ? value.slice(1) : value);
            return false;
        }
        if (line.startsWith("event:") ||
            line.startsWith("id:") ||
            line.startsWith("retry:")) {
            return false;
        }
        if (!sawSseData)
            rawFallback += `${line}\n`;
        return false;
    };
    let doneEarly = false;
    for (;;) {
        let read;
        try {
            read = await reader.read();
        }
        catch (error) {
            throw new Error(`LLM stream interrupted (model "${config.model}" at ${config.endpoint}): ${networkCause(error)}`);
        }
        if (read.done) {
            buffer += decoder.decode();
        }
        else if (read.value) {
            buffer += decoder.decode(read.value, { stream: true });
        }
        let newlineIndex;
        while ((newlineIndex = buffer.indexOf("\n")) >= 0) {
            const rawLine = buffer.slice(0, newlineIndex);
            buffer = buffer.slice(newlineIndex + 1);
            if (processLine(rawLine)) {
                doneEarly = true;
                break;
            }
        }
        if (doneEarly)
            break;
        if (read.done) {
            if (buffer.length > 0) {
                if (processLine(buffer))
                    doneEarly = true;
                buffer = "";
            }
            if (!doneEarly)
                doneEarly = dispatchEvent();
            break;
        }
    }
    if (doneEarly) {
        await reader.cancel().catch(() => undefined);
    }
    // Fallback for servers that return a plain (non-SSE) JSON completion.
    if (!sawSseData && !emittedAny && rawFallback.trim()) {
        handlePayload(rawFallback);
    }
    if (!emittedAny) {
        throw new Error(`LLM stream ended without any content (model "${config.model}" at ${config.endpoint}). ` +
            "Check OPENAI_MODEL and OPENAI_BASE_URL.");
    }
}
// ---------------------------------------------------------------------------
// Static / live output helpers
// ---------------------------------------------------------------------------
/** Dim status line; prefixed with a newline in non-TTY runs. */
function writeStatusLine(text) {
    const prefix = process.stdout.isTTY ? "" : "\n";
    process.stdout.write(`${prefix}\x1b[2m${text}\x1b[0m\n\n`);
}
function writeStatic(source, label) {
    if (label)
        writeStatusLine(label);
    const output = renderOpenUIStatic(source);
    process.stdout.write(output.endsWith("\n") ? output : `${output}\n`);
}
function launchLive(props) {
    const app = render(_jsx(LiveStream, { ...props }), { exitOnCtrlC: true });
    app.waitUntilExit().catch(() => {
        // Ctrl+C / stream teardown.
    });
}
function writeCliError(error) {
    process.stderr.write(`openui-tui: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
}
async function runLlmPrompt(options) {
    let config;
    if (!hasApiKey() && options.interactiveTTY) {
        // First-run BYOK setup: open the prompt directly (no leading error line).
        const entered = await promptForByokConfig(options.missingKeyHint);
        if (!entered) {
            // Esc / "Set later": one clear line, no error output, exit 0.
            writeStatusLine("openui-tui: live mode skipped — run `openui-tui --demo --offline` for the local demo, or set OPENUI_API_KEY and re-run.");
            // Ink's stdin listener can keep the event loop alive after unmount in a
            // TTY; exit explicitly so Esc / "Set later" returns to the shell.
            process.exit(0);
        }
        config = entered;
    }
    else {
        try {
            config = resolveLlmConfig(options.missingKeyHint);
        }
        catch (error) {
            writeCliError(error);
            return;
        }
    }
    const system = buildSystemPrompt({ instructions: options.system ?? undefined });
    const start = (emit) => streamOpenAICompatible(options.prompt, system, emit, config);
    const label = `${options.labelPrefix} · ${config.model} · live stream`;
    if (options.stdoutIsTTY) {
        launchLive({
            start,
            interactive: options.interactive,
            label,
        });
        return;
    }
    let text = "";
    try {
        await start((chunk) => {
            text += chunk;
        });
    }
    catch (error) {
        writeCliError(error);
        return;
    }
    if (text.trim() === "") {
        writeCliError(new Error(`LLM returned an empty response (model "${config.model}" at ${config.endpoint}).`));
        return;
    }
    writeStatic(text, label);
}
// ---------------------------------------------------------------------------
// Stdin handling
// ---------------------------------------------------------------------------
function stdinIterator() {
    process.stdin.setEncoding("utf8");
    return process.stdin[Symbol.asyncIterator]();
}
async function drainStdin(iterator, initial, finished) {
    let text = initial;
    if (finished)
        return text;
    for (;;) {
        const next = await iterator.next();
        if (next.done)
            break;
        text += typeof next.value === "string" ? next.value : String(next.value);
    }
    return text;
}
const ASSIGNMENT_LINE_RE = /^(?:\$[A-Za-z_][A-Za-z0-9_]*|[A-Za-z_][A-Za-z0-9_]*)\s*=\s*\S/;
const BARE_COMPONENT_RE = /^(?:Stack|Card|Divider|Tabs|Tab|CardHeader|TextContent|Badge|MetricCard|Table|List|CodeBlock|ProgressBar|Button|Input|Select|Checkbox)\s*\(/;
function classifyStdinSeed(text, inputEnded) {
    if (text.length === 0)
        return inputEnded ? "empty" : "unknown";
    // Wait for the first full line (or EOF) before deciding, so chunked pipes
    // never misclassify a partial assignment like "$act" as prose.
    if (!inputEnded && !/\r?\n/.test(text) && text.length < 8192) {
        return "unknown";
    }
    const lines = text.split(/\r?\n/);
    for (const raw of lines) {
        const line = raw.trim();
        if (!line)
            continue;
        if (ASSIGNMENT_LINE_RE.test(line) || BARE_COMPONENT_RE.test(line) || line.startsWith("$")) {
            return "openui";
        }
        return "prompt";
    }
    return inputEnded ? "empty" : "unknown";
}
async function readStdinSeed() {
    const iterator = stdinIterator();
    let initial = "";
    let finished = false;
    for (;;) {
        const verdict = classifyStdinSeed(initial, finished);
        if (verdict !== "unknown") {
            return { iterator, initial, finished, kind: verdict };
        }
        const next = await iterator.next();
        if (next.done) {
            finished = true;
        }
        else {
            initial += typeof next.value === "string" ? next.value : String(next.value);
        }
    }
}
// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
    let opts;
    try {
        opts = parseArgs(process.argv.slice(2));
    }
    catch (error) {
        writeCliError(error);
        return;
    }
    if (opts.help) {
        process.stdout.write(`${HELP}\n`);
        return;
    }
    if (opts.version) {
        process.stdout.write(`${VERSION}\n`);
        return;
    }
    if (opts.printPrompt) {
        const system = buildSystemPrompt({ instructions: opts.system ?? undefined });
        process.stdout.write(`${system}\n`);
        return;
    }
    if (opts.unknown.length > 0) {
        process.stderr.write(`openui-tui: unknown argument(s): ${opts.unknown.join(", ")}\n\n${HELP}\n`);
        process.exitCode = 1;
        return;
    }
    const stdinIsTTY = Boolean(process.stdin && process.stdin.isTTY);
    const stdoutIsTTY = Boolean(process.stdout && process.stdout.isTTY);
    const interactiveTTY = stdinIsTTY && stdoutIsTTY;
    // -------------------------------------------------------------------------
    // Mode 1: --demo
    // -------------------------------------------------------------------------
    if (opts.demo) {
        const useLocal = opts.offline || !hasApiKey();
        if (useLocal) {
            const reason = opts.offline ? "offline" : "no API key";
            const label = `openui-tui --demo · local OpenUI Lang stream (${reason})`;
            if (stdoutIsTTY) {
                launchLive({
                    start: makeLocalStream(DEMO_PROGRAM, opts.speed),
                    interactive: interactiveTTY,
                    label,
                });
            }
            else {
                writeStatic(DEMO_PROGRAM, label);
            }
        }
        else {
            await runLlmPrompt({
                prompt: DEMO_PROMPT,
                system: opts.system,
                labelPrefix: "openui-tui --demo",
                interactive: interactiveTTY,
                stdoutIsTTY,
                interactiveTTY,
            });
        }
        return;
    }
    // -------------------------------------------------------------------------
    // Mode 2: --file <path>
    // -------------------------------------------------------------------------
    if (opts.file !== null) {
        let source;
        try {
            source = readFileSync(opts.file, "utf8");
        }
        catch (error) {
            process.stderr.write(`openui-tui: cannot read file "${opts.file}": ${error instanceof Error ? error.message : String(error)}\n`);
            process.exitCode = 1;
            return;
        }
        if (stdoutIsTTY && (opts.stream || opts.interactive)) {
            launchLive({
                start: opts.stream
                    ? makeLocalStream(source, opts.speed)
                    : async (emit) => {
                        emit(source);
                    },
                interactive: interactiveTTY,
                label: `openui-tui · ${opts.file}`,
            });
        }
        else {
            writeStatic(source);
        }
        return;
    }
    // -------------------------------------------------------------------------
    // Mode 3: --prompt "<text>"
    // -------------------------------------------------------------------------
    if (opts.prompt !== null) {
        let promptText = opts.prompt;
        if (promptText === "-") {
            if (stdinIsTTY) {
                writeCliError(new Error("--prompt - requires piped prompt text on stdin"));
                return;
            }
            promptText = (await drainStdin(stdinIterator(), "", false)).trim();
            if (!promptText) {
                writeCliError(new Error("--prompt - received empty stdin"));
                return;
            }
        }
        await runLlmPrompt({
            prompt: promptText,
            system: opts.system,
            labelPrefix: "openui-tui --prompt",
            interactive: interactiveTTY,
            stdoutIsTTY,
            interactiveTTY,
        });
        return;
    }
    // -------------------------------------------------------------------------
    // Mode 4: piped stdin
    // -------------------------------------------------------------------------
    if (!stdinIsTTY) {
        const seed = await readStdinSeed();
        if (seed.kind === "empty") {
            process.stderr.write(`${HELP}\n`);
            process.exitCode = 1;
            return;
        }
        if (seed.kind === "openui") {
            if (stdoutIsTTY) {
                const start = async (emit) => {
                    if (seed.initial)
                        emit(seed.initial);
                    if (seed.finished)
                        return;
                    for (;;) {
                        const next = await seed.iterator.next();
                        if (next.done)
                            break;
                        emit(typeof next.value === "string" ? next.value : String(next.value));
                    }
                };
                launchLive({
                    start,
                    interactive: false,
                    label: "openui-tui · stdin",
                });
            }
            else {
                const source = await drainStdin(seed.iterator, seed.initial, seed.finished);
                if (source.trim() === "") {
                    process.stderr.write(`${HELP}\n`);
                    process.exitCode = 1;
                    return;
                }
                writeStatic(source);
            }
            return;
        }
        // Piped natural-language text → stream from the configured LLM.
        const promptText = (await drainStdin(seed.iterator, seed.initial, seed.finished)).trim();
        if (!promptText) {
            writeCliError(new Error("stdin prompt was empty"));
            return;
        }
        await runLlmPrompt({
            prompt: promptText,
            system: opts.system,
            labelPrefix: "openui-tui · stdin prompt",
            interactive: false,
            stdoutIsTTY,
            interactiveTTY: false,
            missingKeyHint: "to stream a piped prompt through an LLM (non-OpenUI-Lang stdin is treated as a prompt; pipe an .oui program or use --file to render locally)",
        });
        return;
    }
    process.stdout.write(`${HELP}\n`);
}
main().catch((error) => {
    process.stderr.write(`openui-tui: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
    process.exitCode = 1;
});
//# sourceMappingURL=cli.js.map