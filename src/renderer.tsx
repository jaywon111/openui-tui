import {
  Component,
  useEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Box, Text, renderToString, useInput } from "ink";
import {
  isReactiveAssign,
  type ActionEvent,
  type ElementNode,
  type Library,
  type ParseResult,
} from "@openuidev/lang-core";
import {
  createRendererRuntime,
  type RendererRuntime,
  type RendererTree,
  type RendererView,
} from "@openuidev/lang-core/runtime";
import { openuiLibrary } from "./library.js";

// ---------------------------------------------------------------------------
// Public props
// ---------------------------------------------------------------------------

export interface OpenUITuiRendererProps {
  /** OpenUI Lang source. May be partial while `isStreaming` is true. */
  response: string;
  /** True while the source is still streaming in. */
  isStreaming?: boolean;
  /** Component library. Defaults to the built-in openui-tui library. */
  library?: Library<any, any>;
  /**
   * Enable keyboard interaction. Only takes effect when stdin is a TTY — in
   * pipes, redirected stdin, and tests `useInput` is never activated.
   */
  interactive?: boolean;
  /** Called for every action emitted by buttons (@ToAssistant, @OpenUrl, @Set, …). */
  onAction?: (event: ActionEvent) => void;
  /** Called whenever a bound $variable changes. */
  onStateUpdate?: (state: Record<string, unknown>) => void;
  /** Called when an @OpenUrl action fires. */
  onOpenUrl?: (url: string) => void;
  /** Called with parser/runtime/query errors (empty array clears). */
  onError?: (errors: unknown[]) => void;
}

export interface StaticRenderOptions {
  library?: Library<any, any>;
  onAction?: (event: ActionEvent) => void;
  onStateUpdate?: (state: Record<string, unknown>) => void;
  onOpenUrl?: (url: string) => void;
  onError?: (errors: unknown[]) => void;
}

// ---------------------------------------------------------------------------
// Small defensive value helpers — malformed/partial nodes must never throw.
// ---------------------------------------------------------------------------

const FOCUSABLE_TYPES = new Set(["Button", "Input", "Select", "Checkbox", "Tabs"]);
const GAP_SIZE: Record<string, number> = { none: 0, sm: 1, md: 1, lg: 2 };

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isElement(value: unknown): value is ElementNode {
  return (
    isRecord(value) &&
    value.type === "element" &&
    typeof value.typeName === "string"
  );
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function asElementArray(value: unknown): ElementNode[] {
  return asArray(value).filter(isElement);
}

function asString(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function asBoolean(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

function unwrapStoredValue(value: unknown): unknown {
  if (
    isRecord(value) &&
    "value" in value &&
    !Array.isArray(value) &&
    "componentType" in value
  ) {
    return value.value;
  }
  return value;
}

function normalizeOptions(
  value: unknown,
): Array<{ label: string; value: string }> {
  return asArray(value)
    .map((item) => {
      if (typeof item === "string") return { label: item, value: item };
      if (isRecord(item)) {
        const label = asString(item.label, asString(item.value));
        const val = asString(item.value, label);
        return { label, value: val };
      }
      const text = asString(item, String(item ?? ""));
      return { label: text, value: text };
    })
    .filter((option) => option.label !== "" || option.value !== "");
}

function padCell(value: string, width: number): string {
  const length = [...value].length;
  return length >= width ? value : value + " ".repeat(width - length);
}

function truncate(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

function formatFallbackProps(props: unknown): string {
  if (!isRecord(props)) return "";
  try {
    const entries = Object.entries(props).filter(
      ([key, value]) => key !== "action" && value !== undefined,
    );
    if (entries.length === 0) return "";
    return truncate(JSON.stringify(Object.fromEntries(entries)), 180);
  } catch {
    return "";
  }
}

// ---------------------------------------------------------------------------
// Paths & focus collection
// ---------------------------------------------------------------------------

function childPath(parent: string, prop: string, index: number): string {
  return `${parent}.${prop}[${index}]`;
}

function elementKey(node: ElementNode, path: string): string {
  return `${path}:${node.componentId ?? node.statementId ?? node.typeName}`;
}

export interface FocusEntry {
  key: string;
  path: string;
  node: ElementNode;
}

export function collectFocusables(root: ElementNode | null): FocusEntry[] {
  const entries: FocusEntry[] = [];
  const visit = (node: ElementNode, path: string): void => {
    const key = elementKey(node, path);
    if (FOCUSABLE_TYPES.has(node.typeName)) {
      entries.push({ key, path, node });
    }
    if (
      node.typeName === "Stack" ||
      node.typeName === "Card" ||
      node.typeName === "Tab"
    ) {
      asElementArray(node.props?.children).forEach((child, index) => {
        visit(child, childPath(path, "children", index));
      });
    } else if (node.typeName === "Tabs") {
      asElementArray(node.props?.tabs).forEach((tab, index) => {
        visit(tab, childPath(path, "tabs", index));
      });
    }
  };
  if (root) visit(root, "root");
  return entries;
}

// ---------------------------------------------------------------------------
// Rendering context
// ---------------------------------------------------------------------------

interface RenderContext {
  view: RendererView;
  parseResult: ParseResult | null;
  interactive: boolean;
  focusedKey: string | null;
  localValues: UnknownRecord;
  getTarget: (node: ElementNode, prop: string) => string | null;
  getValue: (
    node: ElementNode,
    path: string,
    prop: string,
    fallback: unknown,
  ) => unknown;
  setValue: (
    node: ElementNode,
    path: string,
    prop: string,
    value: unknown,
  ) => void;
  activateButton: (node: ElementNode, path: string) => void;
  onTabChange?: (label: string) => void;
}

function getReactiveTarget(node: ElementNode, prop: string): string | null {
  const raw = node.props?.[prop];
  return isReactiveAssign(raw) ? raw.target : null;
}

function readNodeValue(
  view: RendererView,
  parseResult: ParseResult | null,
  localValues: UnknownRecord,
  node: ElementNode,
  path: string,
  prop: string,
  fallback: unknown,
): unknown {
  const target = getReactiveTarget(node, prop);
  if (target) {
    const stored = unwrapStoredValue(view.store.get(target));
    if (stored !== undefined && stored !== null) return stored;
    const declared = parseResult?.stateDeclarations?.[target];
    if (declared !== undefined && declared !== null) return declared;
    return fallback;
  }
  const localKey = `${elementKey(node, path)}:${prop}`;
  if (Object.prototype.hasOwnProperty.call(localValues, localKey)) {
    return localValues[localKey];
  }
  const raw = node.props?.[prop];
  if (raw !== undefined && raw !== null && !isReactiveAssign(raw)) return raw;
  return fallback;
}

function activeTabIndex(
  tabs: ElementNode[],
  activeValue: unknown,
): number {
  if (tabs.length === 0) return -1;
  const wanted = asString(activeValue, "");
  const index = tabs.findIndex(
    (tab) => asString(tab.props?.label, "") === wanted,
  );
  return index >= 0 ? index : 0;
}

// ---------------------------------------------------------------------------
// Error boundary — keeps the terminal alive if a component truly explodes.
// ---------------------------------------------------------------------------

class TuiErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: unknown): { error: Error } {
    return {
      error: error instanceof Error ? error : new Error(String(error)),
    };
  }

  render(): ReactNode {
    if (this.state.error) {
      return (
        <Box flexDirection="column">
          <Text color="red">⚠ Render error: {this.state.error.message}</Text>
        </Box>
      );
    }
    return this.props.children;
  }
}

// ---------------------------------------------------------------------------
// Visual primitives — editorial TUI design system
// ---------------------------------------------------------------------------

/**
 * Cohesive palette. ANSI named colors are used (instead of 24-bit hex) so the
 * output stays legible on every terminal theme, including light backgrounds.
 */
const THEME = {
  accent: "cyan",
  accentBright: "cyanBright",
  muted: "gray",
  ink: "white",
  success: "green",
  warning: "yellow",
  danger: "red",
  info: "blue",
} as const;

/** Left rail used to anchor titles and focused rows. */
const RAIL = "▎";
const FOCUS_RAIL = "▶";

/** Two-column focus gutter: ▸ when focused, a quiet space otherwise. */
function FocusGutter({ focused }: { focused: boolean }) {
  return (
    <Text color={focused ? THEME.accentBright : THEME.muted}>
      {focused ? FOCUS_RAIL : " "}{" "}
    </Text>
  );
}

function UnknownComponent({ node, path }: { node: ElementNode; path: string }) {
  const summary = formatFallbackProps(node.props);
  return (
    <Box
      key={path}
      borderStyle="round"
      borderColor={THEME.warning}
      paddingX={1}
      flexDirection="column"
    >
      <Text color={THEME.warning} bold>
        ⚠ Unknown component: {node.typeName}
      </Text>
      {summary ? <Text dimColor>{summary}</Text> : null}
    </Box>
  );
}

interface UnknownComponentNotice {
  component: string;
  message: string;
}

function extractUnknownComponents(
  parseResult: ParseResult | null,
): UnknownComponentNotice[] {
  const errors = asArray((parseResult as UnknownRecord | null)?.meta && isRecord(parseResult?.meta) ? parseResult.meta.errors : []);
  const notices: UnknownComponentNotice[] = [];
  for (const error of errors) {
    if (!isRecord(error)) continue;
    if (asString(error.code, "") !== "unknown-component") continue;
    const component = asString(error.component, "Component");
    notices.push({
      component,
      message: asString(error.message, `Unknown component "${component}"`),
    });
  }
  return notices;
}

function UnknownFallbackPanel({ notice }: { notice: UnknownComponentNotice }) {
  return (
    <Box
      borderStyle="round"
      borderColor={THEME.warning}
      paddingX={1}
      flexDirection="column"
    >
      <Text color={THEME.warning} bold>
        ⚠ Unknown component: {notice.component}
      </Text>
      <Text dimColor>Rendered as a safe fallback — the rest of the tree is unaffected.</Text>
    </Box>
  );
}

function renderStack(node: ElementNode, path: string, ctx: RenderContext): ReactNode {
  const direction = asString(node.props?.direction, "vertical") === "horizontal"
    ? "row"
    : "column";
  const gap = GAP_SIZE[asString(node.props?.gap, "md")] ?? 1;
  const children = asElementArray(node.props?.children);
  return (
    <Box key={path} flexDirection={direction} gap={gap}>
      {children.map((child, index) =>
        renderNode(child, childPath(path, "children", index), ctx),
      )}
    </Box>
  );
}

function renderCard(node: ElementNode, path: string, ctx: RenderContext): ReactNode {
  const title = asString(node.props?.title, "");
  const bordered = asBoolean(node.props?.bordered, true);
  const children = asElementArray(node.props?.children);
  return (
    <Box
      key={path}
      flexDirection="column"
      borderStyle={bordered ? "round" : undefined}
      borderColor={bordered ? THEME.muted : undefined}
      paddingX={1}
      paddingY={bordered ? 0 : undefined}
      flexGrow={1}
    >
      {title ? (
        <Box marginBottom={1}>
          <Text bold color={THEME.accentBright}>
            {RAIL} {title}
          </Text>
        </Box>
      ) : null}
      <Box flexDirection="column" gap={bordered ? 1 : 1}>
        {children.map((child, index) =>
          renderNode(child, childPath(path, "children", index), ctx),
        )}
      </Box>
    </Box>
  );
}

function renderDivider(node: ElementNode, path: string): ReactNode {
  const label = asString(node.props?.label, "").trim();
  const line = label
    ? `── ${label} ${"─".repeat(Math.max(4, 52 - label.length))}`
    : "─".repeat(58);
  return (
    <Box key={path}>
      <Text dimColor>{line}</Text>
    </Box>
  );
}

function renderCardHeader(node: ElementNode, path: string): ReactNode {
  const title = asString(node.props?.title, "");
  const subtitle = asString(node.props?.subtitle, "");
  return (
    <Box key={path} flexDirection="column">
      <Text bold color={THEME.accentBright}>
        {title}
      </Text>
      {subtitle ? <Text dimColor>{subtitle}</Text> : null}
    </Box>
  );
}

function renderTextContent(node: ElementNode, path: string): ReactNode {
  const text = asString(node.props?.text, "");
  const muted = asBoolean(node.props?.muted, false);
  return (
    <Box key={path}>
      <Text dimColor={muted}>{text}</Text>
    </Box>
  );
}

const BADGE_COLORS: Record<string, string> = {
  neutral: THEME.muted,
  info: THEME.info,
  success: THEME.success,
  warning: THEME.warning,
  danger: THEME.danger,
};

function renderBadge(node: ElementNode, path: string): ReactNode {
  const label = asString(node.props?.label, "Badge");
  const tone = asString(node.props?.tone, "neutral");
  const color = BADGE_COLORS[tone] ?? THEME.muted;
  const glyph = tone === "success" ? "●" : tone === "danger" ? "●" : tone === "warning" ? "●" : "○";
  return (
    <Box key={path}>
      <Text color={color} bold>
        {glyph} {label}
      </Text>
    </Box>
  );
}

function renderMetricCard(node: ElementNode, path: string): ReactNode {
  const label = asString(node.props?.label, "Metric");
  const value = asString(node.props?.value, "—");
  const delta = asString(node.props?.delta, "");
  const negative =
    delta.startsWith("-") || delta.includes("▼") || delta.includes("↓");
  const deltaGlyph = delta ? (negative ? "▼" : "▲") : "";
  return (
    <Box
      key={path}
      borderStyle="round"
      borderColor={THEME.muted}
      paddingX={1}
      flexDirection="column"
      flexGrow={1}
    >
      <Text dimColor>{label}</Text>
      <Text bold color={THEME.accentBright}>
        {value}
      </Text>
      {delta ? (
        <Text color={negative ? THEME.danger : THEME.success}>
          {deltaGlyph} {delta}
        </Text>
      ) : null}
    </Box>
  );
}

function renderTable(node: ElementNode, path: string): ReactNode {
  const title = asString(node.props?.title, "");
  const columns = asArray(node.props?.columns).map((column) =>
    asString(column, ""),
  );
  const rows = asArray(node.props?.rows).map((row) =>
    asArray(row).map((cell) =>
      cell === null || cell === undefined
        ? "—"
        : typeof cell === "boolean"
          ? cell
            ? "yes"
            : "no"
          : asString(cell, "—"),
    ),
  );
  const widthCount = Math.max(
    columns.length,
    ...rows.map((row) => row.length),
    0,
  );
  if (widthCount === 0) {
    return (
      <Box key={path} flexDirection="column">
        {title ? <Text bold>{title}</Text> : null}
        <Text dimColor>(empty table)</Text>
      </Box>
    );
  }
  const widths = Array.from({ length: widthCount }, (_, columnIndex) => {
    const headerLength = [...(columns[columnIndex] ?? "")].length;
    const cellLength = rows.reduce(
      (max, row) => Math.max(max, [...(row[columnIndex] ?? "")].length),
      0,
    );
    return Math.max(headerLength, cellLength, 1);
  });
  // Right-align columns whose cells look predominantly numeric.
  const numericColumn = widths.map((_, columnIndex) => {
    const cells = rows
      .map((row) => row[columnIndex] ?? "")
      .filter((cell) => cell !== "—" && cell !== "");
    if (cells.length === 0) return false;
    return cells.every((cell) => /^[-+]?[\d.,]+%?(\s?(ms|s|k|kb|mb|gb|b))?$/i.test(cell.trim()));
  });
  const formatRow = (cells: string[]): string =>
    widths
      .map((width, index) => {
        const cell = cells[index] ?? "";
        return numericColumn[index] ? cell.padStart(width) : padCell(cell, width);
      })
      .join("  ");
  const headerLine = formatRow(columns);
  const separator = widths
    .map((width) => "─".repeat(width))
    .join("──");
  return (
    <Box key={path} flexDirection="column">
      {title ? (
        <Box marginBottom={1}>
          <Text bold color={THEME.accentBright}>
            {title}
          </Text>
        </Box>
      ) : null}
      <Text bold color={THEME.accent}>
        {headerLine}
      </Text>
      <Text dimColor>{separator}</Text>
      {rows.map((row, rowIndex) => (
        <Text key={rowIndex}>{formatRow(row)}</Text>
      ))}
    </Box>
  );
}

function renderList(node: ElementNode, path: string): ReactNode {
  const title = asString(node.props?.title, "");
  const ordered = asBoolean(node.props?.ordered, false);
  const items = asArray(node.props?.items).map((item) => asString(item, ""));
  return (
    <Box key={path} flexDirection="column">
      {title ? (
        <Box marginBottom={1}>
          <Text bold color={THEME.accentBright}>
            {title}
          </Text>
        </Box>
      ) : null}
      {items.map((item, index) => (
        <Text key={index}>
          <Text color={THEME.accent}>{ordered ? `${index + 1}.` : "•"}</Text> {item}
        </Text>
      ))}
    </Box>
  );
}

function renderCodeBlock(node: ElementNode, path: string): ReactNode {
  const code = asString(node.props?.code, "");
  const language = asString(node.props?.language, "");
  return (
    <Box
      key={path}
      borderStyle="single"
      borderColor={THEME.muted}
      paddingX={1}
      flexDirection="column"
    >
      {language ? <Text color={THEME.accent} dimColor>{`⟨${language}⟩`}</Text> : null}
      <Text>{code}</Text>
    </Box>
  );
}

function renderProgressBar(node: ElementNode, path: string): ReactNode {
  const rawValue = asNumber(node.props?.value, 0);
  const max = Math.max(asNumber(node.props?.max, 100), 0.0001);
  const clamped = Math.min(Math.max(rawValue, 0), max);
  const ratio = clamped / max;
  const width = 24;
  const filled = Math.round(ratio * width);
  const label = asString(node.props?.label, "");
  const color =
    ratio >= 0.85 ? THEME.danger : ratio >= 0.65 ? THEME.warning : THEME.success;
  const percent = `${Math.round(ratio * 100)}%`;
  return (
    <Box key={path}>
      <Text>
        {label ? <Text bold>{padCell(label, 12)} </Text> : null}
        <Text color={color}>{"━".repeat(filled)}</Text>
        <Text dimColor>{"╌".repeat(Math.max(0, width - filled))}</Text>
        <Text> {percent}</Text>
      </Text>
    </Box>
  );
}

function renderButton(node: ElementNode, path: string, ctx: RenderContext): ReactNode {
  const label = asString(node.props?.label, "Button");
  const variant = asString(node.props?.variant, "secondary");
  const focused = ctx.interactive && ctx.focusedKey === elementKey(node, path);
  const hasAction = node.props?.action !== undefined;
  const baseColor =
    variant === "primary"
      ? THEME.accent
      : variant === "ghost"
        ? THEME.muted
        : THEME.ink;
  return (
    <Box key={path}>
      <Text>
        <FocusGutter focused={focused} />
        {focused ? (
          <Text bold color={THEME.accentBright} inverse>
            {` ${label} `}
          </Text>
        ) : (
          <Text bold color={baseColor} underline={variant === "ghost"}>
            {` ${label} `}
          </Text>
        )}
        {focused ? (
          <Text dimColor> Enter{hasAction ? "" : " → assistant"}</Text>
        ) : null}
      </Text>
    </Box>
  );
}

function renderInput(node: ElementNode, path: string, ctx: RenderContext): ReactNode {
  const label = asString(node.props?.label, "Input");
  const placeholder = asString(node.props?.placeholder, "");
  const focused = ctx.interactive && ctx.focusedKey === elementKey(node, path);
  const rawValue = ctx.getValue(node, path, "value", "");
  const value =
    rawValue === null || rawValue === undefined ? "" : asString(rawValue, "");
  return (
    <Box key={path}>
      <Text>
        <FocusGutter focused={focused} />
        <Text bold color={focused ? THEME.accentBright : undefined}>
          {label}:{" "}
        </Text>
        {focused ? (
          <>
            <Text inverse>{value || " "}</Text>
            <Text color={THEME.accentBright}>▏</Text>
            {!value && placeholder ? (
              <Text dimColor> {placeholder}</Text>
            ) : null}
          </>
        ) : value ? (
          <Text color={THEME.accent}>{value}</Text>
        ) : (
          <Text dimColor>{placeholder || "—"}</Text>
        )}
      </Text>
    </Box>
  );
}

function renderSelect(node: ElementNode, path: string, ctx: RenderContext): ReactNode {
  const label = asString(node.props?.label, "Select");
  const options = normalizeOptions(node.props?.options);
  const focused = ctx.interactive && ctx.focusedKey === elementKey(node, path);
  const fallback = options[0]?.value ?? "";
  const currentValue = asString(
    ctx.getValue(node, path, "value", fallback),
    fallback,
  );
  const current =
    options.find((option) => option.value === currentValue) ??
    options.find((option) => option.label === currentValue) ?? {
      label: currentValue || "—",
      value: currentValue,
    };
  const hint = options.length > 1 ? ` (${options.length} options)` : "";
  return (
    <Box key={path}>
      <Text>
        <FocusGutter focused={focused} />
        <Text bold color={focused ? THEME.accentBright : undefined}>
          {label}:{" "}
        </Text>
        <Text
          color={focused ? THEME.accentBright : THEME.accent}
          inverse={focused}
        >
          {focused ? `‹ ${current.label} ›` : current.label}
        </Text>
        <Text dimColor>{hint}</Text>
      </Text>
    </Box>
  );
}

function renderCheckbox(node: ElementNode, path: string, ctx: RenderContext): ReactNode {
  const label = asString(node.props?.label, "Checkbox");
  const description = asString(node.props?.description, "");
  const focused = ctx.interactive && ctx.focusedKey === elementKey(node, path);
  const checked = asBoolean(ctx.getValue(node, path, "checked", false), false);
  return (
    <Box key={path}>
      <Text>
        <FocusGutter focused={focused} />
        <Text color={checked ? THEME.success : THEME.muted} bold={checked}>
          {checked ? "[x]" : "[ ]"}
        </Text>
        <Text bold={focused} color={focused ? THEME.accentBright : undefined}>
          {" "}
          {label}
        </Text>
        {description ? <Text dimColor> — {description}</Text> : null}
      </Text>
    </Box>
  );
}

function renderTabs(node: ElementNode, path: string, ctx: RenderContext): ReactNode {
  const tabs = asElementArray(node.props?.tabs);
  const focused = ctx.interactive && ctx.focusedKey === elementKey(node, path);
  if (tabs.length === 0) {
    return (
      <Box key={path}>
        <Text dimColor>(no tabs)</Text>
      </Box>
    );
  }
  const firstLabel = asString(tabs[0].props?.label, "Tab");
  const activeValue = ctx.getValue(node, path, "active", firstLabel);
  const activeIndex = activeTabIndex(tabs, activeValue);
  const activeTab = tabs[activeIndex];
  const tabBar: ReactNode[] = [];
  tabs.forEach((tab, index) => {
    const label = asString(tab.props?.label, `Tab ${index + 1}`);
    const isActive = index === activeIndex;
    tabBar.push(
      <Text
        key={`${elementKey(tab, childPath(path, "tabs", index))}-label`}
        bold={isActive}
        color={isActive ? THEME.accentBright : THEME.muted}
        underline={isActive}
      >
        {` ${label} `}
      </Text>,
    );
    if (index < tabs.length - 1) {
      tabBar.push(<Text key={`sep-${index}`} dimColor>{"│"}</Text>);
    }
  });
  const children = asElementArray(activeTab?.props?.children);
  const tabPath = childPath(path, "tabs", activeIndex);
  return (
    <Box key={path} flexDirection="column">
      <Text>
        <FocusGutter focused={focused} />
        {tabBar}
        {focused && tabs.length > 1 ? (
          <Text dimColor>  ←/→ Enter</Text>
        ) : null}
      </Text>
      <Box flexDirection="column" gap={1} marginTop={1} marginLeft={2}>
        {children.map((child, index) =>
          renderNode(child, childPath(tabPath, "children", index), ctx),
        )}
      </Box>
    </Box>
  );
}

function renderTab(node: ElementNode, path: string, ctx: RenderContext): ReactNode {
  const children = asElementArray(node.props?.children);
  return (
    <Box key={path} flexDirection="column" gap={1}>
      {children.map((child, index) =>
        renderNode(child, childPath(path, "children", index), ctx),
      )}
    </Box>
  );
}

/**
 * Recursively map an evaluated ElementNode to Ink components.
 * Unknown component types render a safe fallback panel.
 */
export function renderNode(
  node: ElementNode,
  path: string,
  ctx: RenderContext,
): ReactNode {
  if (!isElement(node)) return null;
  try {
    switch (node.typeName) {
      case "Stack":
        return renderStack(node, path, ctx);
      case "Card":
        return renderCard(node, path, ctx);
      case "Divider":
        return renderDivider(node, path);
      case "Tabs":
        return renderTabs(node, path, ctx);
      case "Tab":
        return renderTab(node, path, ctx);
      case "CardHeader":
        return renderCardHeader(node, path);
      case "TextContent":
        return renderTextContent(node, path);
      case "Badge":
        return renderBadge(node, path);
      case "MetricCard":
        return renderMetricCard(node, path);
      case "Table":
        return renderTable(node, path);
      case "List":
        return renderList(node, path);
      case "CodeBlock":
        return renderCodeBlock(node, path);
      case "ProgressBar":
        return renderProgressBar(node, path);
      case "Button":
        return renderButton(node, path, ctx);
      case "Input":
        return renderInput(node, path, ctx);
      case "Select":
        return renderSelect(node, path, ctx);
      case "Checkbox":
        return renderCheckbox(node, path, ctx);
      default:
        return <UnknownComponent key={path} node={node} path={path} />;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return (
      <Box key={path} flexDirection="column">
        <Text color="red">
          ⚠ {node.typeName} failed to render: {message}
        </Text>
      </Box>
    );
  }
}

// ---------------------------------------------------------------------------
// Shared surface (pure — used by both live Ink and static renderToString)
// ---------------------------------------------------------------------------

interface SurfaceProps {
  view: RendererView;
  tree: RendererTree;
  parseResult: ParseResult | null;
  interactive: boolean;
  focusedKey: string | null;
  localValues: UnknownRecord;
  getValue: RenderContext["getValue"];
  setValue: RenderContext["setValue"];
  activateButton: RenderContext["activateButton"];
  status?: string;
  focusInfo?: { index: number; total: number; label: string } | null;
  streaming?: boolean;
}

function StreamingIndicator({ hasTree }: { hasTree: boolean }) {
  const frames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setFrame((current) => (current + 1) % frames.length);
    }, 110);
    return () => clearInterval(timer);
  }, []);
  return (
    <Box>
      <Text color={THEME.accent}>{frames[frame]}</Text>
      <Text color={THEME.accentBright}> streaming</Text>
      <Text dimColor>
        {hasTree
          ? " · partial tokens render as they arrive"
          : " · waiting for first component"}
      </Text>
      <Text inverse> </Text>
    </Box>
  );
}

function Surface(props: SurfaceProps) {
  const { view, tree, parseResult, interactive, focusedKey, localValues } = props;
  const streaming = Boolean(props.streaming || (interactive && view.isStreaming));
  const unknownNotices = extractUnknownComponents(parseResult);
  const ctx: RenderContext = {
    view,
    parseResult,
    interactive,
    focusedKey,
    localValues,
    getTarget: getReactiveTarget,
    getValue: props.getValue,
    setValue: props.setValue,
    activateButton: props.activateButton,
  };
  const root = tree.root;
  return (
    <Box flexDirection="column">
      {root ? (
        <TuiErrorBoundary>{renderNode(root, "root", ctx)}</TuiErrorBoundary>
      ) : streaming ? (
        <Box
          borderStyle="round"
          borderColor={THEME.muted}
          paddingX={1}
          flexDirection="column"
        >
          <Text dimColor>▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌</Text>
          <Text dimColor>▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌</Text>
          <Text dimColor>▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌▌</Text>
        </Box>
      ) : (
        <Text color={THEME.warning}>No renderable component tree yet.</Text>
      )}
      {unknownNotices.length > 0 ? (
        <Box
          flexDirection="column"
          gap={1}
          marginTop={root ? 1 : 0}
        >
          {unknownNotices.map((notice, index) => (
            <UnknownFallbackPanel
              key={`${notice.component}-${index}`}
              notice={notice}
            />
          ))}
        </Box>
      ) : null}
      {streaming ? (
        <Box marginTop={1}>
          <StreamingIndicator hasTree={Boolean(root)} />
        </Box>
      ) : null}
      {interactive ? (
        <Box flexDirection="column" marginTop={1}>
          <Text dimColor>
            {props.focusInfo && props.focusInfo.total > 0
              ? `Focus ${props.focusInfo.index + 1}/${props.focusInfo.total}: ${props.focusInfo.label} · `
              : ""}
            Tab/↑/↓ focus · ←/→ change · Enter activate · type to edit · Ctrl+C exit
          </Text>
          {props.status ? (
            <Text color={THEME.accentBright}>{props.status}</Text>
          ) : null}
        </Box>
      ) : null}
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Keyboard layer — only mounted when stdin is a real TTY.
// ---------------------------------------------------------------------------

interface KeyboardLayerProps {
  isInteractive: boolean;
  focusables: FocusEntry[];
  focusIndex: number;
  setFocusIndex: (updater: number | ((current: number) => number)) => void;
  getValue: RenderContext["getValue"];
  setValue: RenderContext["setValue"];
  activateButton: RenderContext["activateButton"];
  onStatus?: (message: string) => void;
}

function KeyboardLayer(props: KeyboardLayerProps) {
  const isActive =
    props.isInteractive && Boolean(process.stdin && process.stdin.isTTY);

  const moveFocus = (delta: number) => {
    const total = props.focusables.length;
    if (total === 0) return;
    props.setFocusIndex((current) => {
      const base = Math.min(current, total - 1);
      return (base + delta + total) % total;
    });
  };

  const cycleSelect = (
    entry: FocusEntry,
    step: number,
  ) => {
    const options = normalizeOptions(entry.node.props?.options);
    if (options.length === 0) return;
    const current = asString(
      props.getValue(entry.node, entry.path, "value", options[0].value),
      options[0].value,
    );
    let index = options.findIndex((option) => option.value === current);
    if (index < 0) index = options.findIndex((option) => option.label === current);
    if (index < 0) index = 0;
    const next = options[(index + step + options.length) % options.length];
    props.setValue(entry.node, entry.path, "value", next.value);
    props.onStatus?.(`${asString(entry.node.props?.label, "Select")}: ${next.label}`);
  };

  const cycleTabs = (entry: FocusEntry, step: number) => {
    const tabs = asElementArray(entry.node.props?.tabs);
    if (tabs.length === 0) return;
    const labels = tabs.map((tab, index) =>
      asString(tab.props?.label, `Tab ${index + 1}`),
    );
    const current = asString(
      props.getValue(entry.node, entry.path, "active", labels[0]),
      labels[0],
    );
    let index = labels.indexOf(current);
    if (index < 0) index = 0;
    const nextLabel = labels[(index + step + labels.length) % labels.length];
    props.setValue(entry.node, entry.path, "active", nextLabel);
    props.onStatus?.(`Tab: ${nextLabel}`);
  };

  useInput(
    (input, key) => {
      const total = props.focusables.length;
      if (total === 0) return;
      const index = Math.min(props.focusIndex, total - 1);
      const entry = props.focusables[index];
      if (!entry) return;
      const type = entry.node.typeName;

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

      if (type === "Input") {
        const current = asString(
          props.getValue(entry.node, entry.path, "value", ""),
          "",
        );
        if (key.backspace || key.delete) {
          props.setValue(entry.node, entry.path, "value", current.slice(0, -1));
          return;
        }
        if (key.return) {
          moveFocus(1);
          return;
        }
        if (key.escape || key.ctrl || key.meta) return;
        if (input) {
          const clean = input.replace(/[\r\n\t]/g, "");
          if (clean) {
            props.setValue(entry.node, entry.path, "value", current + clean);
          }
        }
        return;
      }

      if (type === "Checkbox") {
        if (key.return || input === " " || key.leftArrow || key.rightArrow) {
          const checked = asBoolean(
            props.getValue(entry.node, entry.path, "checked", false),
            false,
          );
          props.setValue(entry.node, entry.path, "checked", !checked);
          props.onStatus?.(
            `${asString(entry.node.props?.label, "Checkbox")}: ${checked ? "off" : "on"}`,
          );
        }
        return;
      }

      if (type === "Select") {
        if (key.return || key.rightArrow || input === " ") {
          cycleSelect(entry, 1);
        } else if (key.leftArrow) {
          cycleSelect(entry, -1);
        }
        return;
      }

      if (type === "Tabs") {
        if (key.return || key.rightArrow || input === " ") {
          cycleTabs(entry, 1);
        } else if (key.leftArrow) {
          cycleTabs(entry, -1);
        }
        return;
      }

      if (type === "Button") {
        if (key.return || input === " ") {
          props.activateButton(entry.node, entry.path);
        }
      }
    },
    { isActive },
  );

  return null;
}

// ---------------------------------------------------------------------------
// Live runtime hook
// ---------------------------------------------------------------------------

function useOpenUIRuntime(
  response: string,
  isStreaming: boolean,
  library: Library<any, any>,
  callbacksRef: { current: () => Record<string, unknown> },
): {
  runtime: RendererRuntime;
  view: RendererView;
  tree: RendererTree;
} {
  const runtimeRef = useRef<RendererRuntime | null>(null);
  if (!runtimeRef.current) {
    runtimeRef.current = createRendererRuntime({
      library,
      callbacks: () => callbacksRef.current() as never,
    });
  }
  const runtime = runtimeRef.current;
  const { view, tree } = runtime.render(response, isStreaming);
  const [, forceRender] = useReducer((count: number) => count + 1, 0);

  useEffect(() => {
    const unsubscribe = runtime.subscribe(forceRender);
    runtime.mount();
    runtime.commit();
    return () => {
      unsubscribe();
      runtime.unmount();
    };
  }, [runtime]);

  useEffect(() => {
    runtime.mount();
    runtime.commit();
  });

  return { runtime, view, tree };
}

// ---------------------------------------------------------------------------
// Interactive OpenUITuiRenderer
// ---------------------------------------------------------------------------

export function isInteractiveTTY(): boolean {
  return Boolean(process.stdin && process.stdin.isTTY);
}

export function OpenUITuiRenderer(props: OpenUITuiRendererProps) {
  const { response, isStreaming = false, library = openuiLibrary } = props;
  const isInteractive = props.interactive !== false && isInteractiveTTY();

  const propsRef = useRef(props);
  propsRef.current = props;

  const [status, setStatus] = useState("");
  const statusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashStatus = (message: string): void => {
    setStatus(message);
    if (statusTimer.current) clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => {
      setStatus("");
    }, 3500);
  };
  useEffect(
    () => () => {
      if (statusTimer.current) clearTimeout(statusTimer.current);
    },
    [],
  );

  const [focusIndex, setFocusIndex] = useState(0);
  const [localValues, setLocalValues] = useState<UnknownRecord>({});

  const actionHandlerRef = useRef<(event: ActionEvent) => void>(() => {});
  actionHandlerRef.current = (event: ActionEvent) => {
    const current = propsRef.current;
    if (event.type === "open_url") {
      const url = asString(event.params?.url, event.humanFriendlyMessage);
      current.onOpenUrl?.(url);
      flashStatus(`↗ Open: ${url}`);
    } else if (event.type === "continue_conversation") {
      flashStatus(`→ Assistant: ${event.humanFriendlyMessage}`);
    } else {
      flashStatus(`⚡ ${event.type} ${truncate(JSON.stringify(event.params), 80)}`);
    }
    current.onAction?.(event);
  };

  const callbacksRef = useRef<() => Record<string, unknown>>(() => ({}));
  callbacksRef.current = () => ({
    onAction: (event: ActionEvent) => actionHandlerRef.current(event),
    onStateUpdate: (state: Record<string, unknown>) => {
      propsRef.current.onStateUpdate?.(state);
    },
    onError: (errors: unknown[]) => {
      propsRef.current.onError?.(errors);
    },
  });

  const { runtime, view, tree } = useOpenUIRuntime(
    response,
    isStreaming,
    library,
    callbacksRef,
  );
  const parseResult = runtime.getParseResult();
  const focusables = collectFocusables(tree.root);
  const activeIndex =
    focusables.length === 0
      ? 0
      : Math.min(Math.max(focusIndex, 0), focusables.length - 1);
  const focusedKey = isInteractive
    ? focusables[activeIndex]?.key ?? null
    : null;

  const getValue: RenderContext["getValue"] = (
    node,
    path,
    prop,
    fallback,
  ) =>
    readNodeValue(
      view,
      parseResult,
      localValues,
      node,
      path,
      prop,
      fallback,
    );

  const setValue: RenderContext["setValue"] = (node, path, prop, value) => {
    const target = getReactiveTarget(node, prop);
    if (target) {
      view.store.set(target, value);
    } else {
      const localKey = `${elementKey(node, path)}:${prop}`;
      setLocalValues((previous) => ({ ...previous, [localKey]: value }));
    }
  };

  const activateButton: RenderContext["activateButton"] = (node) => {
    const label = asString(node.props?.label, "Button");
    const action = node.props?.action;
    const actionArg =
      action && typeof action === "object"
        ? (action as Parameters<RendererView["triggerAction"]>[2])
        : undefined;
    try {
      const pending = view.triggerAction(label, undefined, actionArg);
      pending.catch((error: unknown) => {
        flashStatus(
          `Action failed: ${error instanceof Error ? error.message : String(error)}`,
        );
      });
    } catch (error) {
      flashStatus(
        `Action failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  };

  const focusInfo =
    isInteractive && focusables.length > 0
      ? {
          index: activeIndex,
          total: focusables.length,
          label: focusables[activeIndex]?.node.typeName ?? "",
        }
      : null;

  return (
    <>
      {isInteractive ? (
        <KeyboardLayer
          isInteractive={isInteractive}
          focusables={focusables}
          focusIndex={activeIndex}
          setFocusIndex={setFocusIndex}
          getValue={getValue}
          setValue={setValue}
          activateButton={activateButton}
          onStatus={flashStatus}
        />
      ) : null}
      <Surface
        view={view}
        tree={tree}
        parseResult={parseResult}
        interactive={isInteractive}
        focusedKey={focusedKey}
        localValues={localValues}
        getValue={getValue}
        setValue={setValue}
        activateButton={activateButton}
        status={status}
        focusInfo={focusInfo}
        streaming={isStreaming}
      />
    </>
  );
}

// ---------------------------------------------------------------------------
// Non-interactive static render path (safe for --file, pipes, and tests)
// ---------------------------------------------------------------------------

/**
 * Render an OpenUI Lang program to a static ANSI string without mounting any
 * keyboard handlers or touching stdin raw mode. Safe for non-TTY environments.
 */
export function renderOpenUIStatic(
  response: string,
  options: StaticRenderOptions = {},
): string {
  const library = options.library ?? openuiLibrary;
  const runtime = createRendererRuntime({
    library,
    callbacks: () => ({
      onAction: options.onAction,
      onStateUpdate: options.onStateUpdate,
      onError: (errors: unknown[]) => options.onError?.(errors),
    }),
  });
  try {
    runtime.render(response, false);
    runtime.mount();
    runtime.commit();
    const { view, tree } = runtime.render(response, false);
    const parseResult = runtime.getParseResult();
    const noopSetValue: RenderContext["setValue"] = () => {};
    const noopActivate: RenderContext["activateButton"] = () => {};
    const getValue: RenderContext["getValue"] = (
      node,
      path,
      prop,
      fallback,
    ) =>
      readNodeValue(view, parseResult, {}, node, path, prop, fallback);
    return renderToString(
      <Surface
        view={view}
        tree={tree}
        parseResult={parseResult}
        interactive={false}
        focusedKey={null}
        localValues={{}}
        getValue={getValue}
        setValue={noopSetValue}
        activateButton={noopActivate}
        streaming={false}
      />,
    );
  } finally {
    runtime.unmount();
  }
}

export default OpenUITuiRenderer;
