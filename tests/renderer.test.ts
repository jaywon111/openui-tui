import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createRendererRuntime } from "@openuidev/lang-core/runtime";
import { openuiLibrary, LIBRARY_COMPONENT_NAMES } from "../dist/library.js";
import {
  OpenUITuiRenderer,
  renderOpenUIStatic,
  collectFocusables,
  isInteractiveTTY,
} from "../dist/renderer.js";
import {
  buildSystemPrompt,
  OPENUI_TUI_SYSTEM_PROMPT,
} from "../dist/prompt.js";

const ALL_COMPONENTS_PROGRAM = `
$activeTab = "Overview"
$name = "Ada"
$team = "Platform"
$notify = true

root = Stack([header, metrics, cards, tabs, formCard, buttons, footer], "vertical", "md")
header = CardHeader("Telemetry", "All core components")
metrics = Stack([m1, m2], "horizontal", "md")
m1 = MetricCard("Requests", "48.2k", "+6.4%")
m2 = MetricCard("Latency", "184 ms", "-12 ms")
cards = Stack([table, list, progress, divider], "vertical", "sm")
table = Table(["Service", "Latency"], [["API", "42 ms"], ["Auth", "68 ms"]], "Services")
list = List(["alpha", "beta"], true, "Items")
progress = ProgressBar(72, 100, "CPU")
divider = Divider("Section")
code = CodeBlock("echo hi", "bash")
badge = Badge("Nominal", "success")
text = TextContent("Muted note", true)
tabs = Tabs([tabA, tabB], $activeTab)
tabA = Tab("Overview", [code, badge, text])
tabB = Tab("Details", [TextContent("Details pane")])
formCard = Card([nameInput, teamSelect, notifyCheck], "Form", true)
nameInput = Input("Name", "Ada", $name)
teamSelect = Select("Team", ["Platform", "Design"], $team)
notifyCheck = Checkbox("Notify", $notify, "Weekly digest")
buttons = Stack([b1, b2], "horizontal", "sm")
b1 = Button("Send", @ToAssistant("send"), "primary")
b2 = Button("Open", @OpenUrl("https://openui.dev"), "ghost")
footer = Divider("End")
`.trim();

function renderRuntime(source: string, isStreaming: boolean) {
  const runtime = createRendererRuntime({ library: openuiLibrary });
  const result = runtime.render(source, isStreaming);
  runtime.mount();
  runtime.commit();
  return { runtime, ...result };
}

describe("openui-tui library", () => {
  it("exports all required core components", () => {
    const required = [
      "Stack",
      "Card",
      "Divider",
      "Tabs",
      "Tab",
      "CardHeader",
      "TextContent",
      "Badge",
      "MetricCard",
      "Table",
      "List",
      "CodeBlock",
      "ProgressBar",
      "Button",
      "Input",
      "Select",
      "Checkbox",
    ];
    for (const name of required) {
      assert.ok(LIBRARY_COMPONENT_NAMES.includes(name), `missing component ${name}`);
    }
    assert.ok(openuiLibrary);
  });
});

describe("prompt helper", () => {
  it("builds a system prompt naming library components and actions", () => {
    const prompt = buildSystemPrompt({ context: "You are a dashboard assistant." });
    assert.ok(prompt.includes("You are a dashboard assistant."));
    assert.ok(prompt.includes("MetricCard"));
    assert.ok(prompt.includes("ProgressBar"));
    assert.ok(prompt.includes("@ToAssistant"));
    assert.ok(prompt.includes("@Set"));
    assert.ok(prompt.includes("@OpenUrl"));
    assert.equal(typeof OPENUI_TUI_SYSTEM_PROMPT, "string");
    assert.ok(OPENUI_TUI_SYSTEM_PROMPT.length > 100);
  });
});

describe("parser + runtime evaluation", () => {
  it("parses and evaluates all core components", () => {
    const { runtime, tree, view } = renderRuntime(ALL_COMPONENTS_PROGRAM, false);
    assert.equal(tree.root?.typeName, "Stack");
    assert.equal(tree.root?.props?.children?.length, 7);
    const focusables = collectFocusables(tree.root);
    const types = new Set(focusables.map((entry) => entry.node.typeName));
    assert.ok(types.has("Tabs"));
    assert.ok(types.has("Input"));
    assert.ok(types.has("Select"));
    assert.ok(types.has("Checkbox"));
    assert.ok(types.has("Button"));
    assert.equal(view.isStreaming, false);
    runtime.unmount();
  });

  it("does not throw on any partial streaming prefix", () => {
    const source = `${ALL_COMPONENTS_PROGRAM}\n`;
    for (let end = 0; end <= source.length; end += 3) {
      const prefix = source.slice(0, end);
      assert.doesNotThrow(() => {
        const { runtime } = renderRuntime(prefix, true);
        runtime.unmount();
      }, `prefix of length ${end} threw`);
    }
  });

  it("handles reactive $variable state updates", () => {
    const { runtime, view } = renderRuntime(ALL_COMPONENTS_PROGRAM, false);
    let notifications = 0;
    const unsubscribe = view.store.subscribe(() => {
      notifications += 1;
    });
    assert.equal(view.store.get("$name"), "Ada");
    view.store.set("$name", "Grace");
    assert.equal(view.store.get("$name"), "Grace");
    assert.ok(notifications >= 1, "store subscription should fire on set");
    const next = runtime.render(ALL_COMPONENTS_PROGRAM, false);
    assert.equal(next.view.store.get("$name"), "Grace");
    unsubscribe();
    runtime.unmount();
  });

  it("renders updated bound values after store mutation", () => {
    const { runtime, view } = renderRuntime(ALL_COMPONENTS_PROGRAM, false);
    view.store.set("$activeTab", "Details");
    const next = runtime.render(ALL_COMPONENTS_PROGRAM, false);
    assert.equal(next.view.store.get("$activeTab"), "Details");
    assert.ok(next.tree.root);
    runtime.unmount();
  });
});

describe("static + fallback rendering", () => {
  it("renders full dashboard output containing component content", () => {
    const output = renderOpenUIStatic(ALL_COMPONENTS_PROGRAM);
    assert.ok(output.includes("Telemetry"));
    assert.ok(output.includes("Requests"));
    assert.ok(output.includes("48.2k"));
    assert.ok(output.includes("Service"));
    assert.ok(output.includes("CPU"));
    assert.ok(output.includes("Nominal"));
    assert.ok(output.includes("Overview"));
  });

  it("falls back gracefully for unknown component types", () => {
    const program = [
      "root = Stack([known, mystery])",
      'known = TextContent("Known content")',
      'mystery = MysteryWidget("payload")',
    ].join("\n");
    let output = "";
    assert.doesNotThrow(() => {
      output = renderOpenUIStatic(program);
    });
    assert.ok(output.includes("Known content"));
    assert.ok(output.includes("Unknown component"));
    assert.ok(output.includes("MysteryWidget"));
  });

  it("never throws on malformed input", () => {
    for (const source of ["", "   ", "root = Stack([", ":::not valid:::", "$x = ", "root = Stack([a, b])"]) {
      assert.doesNotThrow(() => renderOpenUIStatic(source));
    }
  });

  it("exposes a non-interactive renderer component and TTY guard", () => {
    assert.equal(typeof OpenUITuiRenderer, "function");
    assert.equal(isInteractiveTTY(), Boolean(process.stdin && process.stdin.isTTY));
  });

  it("renders the bundled example files", async () => {
    const { readFileSync } = await import("node:fs");
    for (const file of ["examples/dashboard.oui", "examples/form.oui"]) {
      const source = readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
      const output = renderOpenUIStatic(source);
      assert.ok(output.length > 100, `${file} should render substantial output`);
    }
  });
});
