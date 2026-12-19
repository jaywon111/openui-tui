import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Component, useEffect, useReducer, useRef, useState, } from "react";
import { Box, Text, renderToString, useInput } from "ink";
import { isReactiveAssign, } from "@openuidev/lang-core";
import { createRendererRuntime, } from "@openuidev/lang-core/runtime";
import { openuiLibrary } from "./library.js";
// ---------------------------------------------------------------------------
// Small defensive value helpers — malformed/partial nodes must never throw.
// ---------------------------------------------------------------------------
const FOCUSABLE_TYPES = new Set(["Button", "Input", "Select", "Checkbox", "Tabs"]);
const GAP_SIZE = { none: 0, sm: 1, md: 1, lg: 2 };
function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isElement(value) {
    return (isRecord(value) &&
        value.type === "element" &&
        typeof value.typeName === "string");
}
function asArray(value) {
    return Array.isArray(value) ? value : [];
}
function asElementArray(value) {
    return asArray(value).filter(isElement);
}
function asString(value, fallback = "") {
    if (typeof value === "string")
        return value;
    if (typeof value === "number" || typeof value === "boolean") {
        return String(value);
    }
    return fallback;
}
function asNumber(value, fallback = 0) {
    if (typeof value === "number" && Number.isFinite(value))
        return value;
    if (typeof value === "string" && value.trim() !== "") {
        const parsed = Number(value);
        if (Number.isFinite(parsed))
            return parsed;
    }
    return fallback;
}
function asBoolean(value, fallback = false) {
    if (typeof value === "boolean")
        return value;
    if (value === "true")
        return true;
    if (value === "false")
        return false;
    return fallback;
}
function unwrapStoredValue(value) {
    if (isRecord(value) &&
        "value" in value &&
        !Array.isArray(value) &&
        "componentType" in value) {
        return value.value;
    }
    return value;
}
function normalizeOptions(value) {
    return asArray(value)
        .map((item) => {
        if (typeof item === "string")
            return { label: item, value: item };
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
function padCell(value, width) {
    const length = [...value].length;
    return length >= width ? value : value + " ".repeat(width - length);
}
function truncate(value, max) {
    return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}
function formatFallbackProps(props) {
    if (!isRecord(props))
        return "";
    try {
        const entries = Object.entries(props).filter(([key, value]) => key !== "action" && value !== undefined);
        if (entries.length === 0)
            return "";
        return truncate(JSON.stringify(Object.fromEntries(entries)), 180);
    }
    catch {
        return "";
    }
}
// ---------------------------------------------------------------------------
// Paths & focus collection
// ---------------------------------------------------------------------------
function childPath(parent, prop, index) {
    return `${parent}.${prop}[${index}]`;
}
function elementKey(node, path) {
    return `${path}:${node.componentId ?? node.statementId ?? node.typeName}`;
}
export function collectFocusables(root) {
    const entries = [];
    const visit = (node, path) => {
        const key = elementKey(node, path);
        if (FOCUSABLE_TYPES.has(node.typeName)) {
            entries.push({ key, path, node });
        }
        if (node.typeName === "Stack" ||
            node.typeName === "Card" ||
            node.typeName === "Tab") {
            asElementArray(node.props?.children).forEach((child, index) => {
                visit(child, childPath(path, "children", index));
            });
        }
        else if (node.typeName === "Tabs") {
            asElementArray(node.props?.tabs).forEach((tab, index) => {
                visit(tab, childPath(path, "tabs", index));
            });
        }
    };
    if (root)
        visit(root, "root");
    return entries;
}
function getReactiveTarget(node, prop) {
    const raw = node.props?.[prop];
    return isReactiveAssign(raw) ? raw.target : null;
}
function readNodeValue(view, parseResult, localValues, node, path, prop, fallback) {
    const target = getReactiveTarget(node, prop);
    if (target) {
        const stored = unwrapStoredValue(view.store.get(target));
        if (stored !== undefined && stored !== null)
            return stored;
        const declared = parseResult?.stateDeclarations?.[target];
        if (declared !== undefined && declared !== null)
            return declared;
        return fallback;
    }
    const localKey = `${elementKey(node, path)}:${prop}`;
    if (Object.prototype.hasOwnProperty.call(localValues, localKey)) {
        return localValues[localKey];
    }
    const raw = node.props?.[prop];
    if (raw !== undefined && raw !== null && !isReactiveAssign(raw))
        return raw;
    return fallback;
}
function activeTabIndex(tabs, activeValue) {
    if (tabs.length === 0)
        return -1;
    const wanted = asString(activeValue, "");
    const index = tabs.findIndex((tab) => asString(tab.props?.label, "") === wanted);
    return index >= 0 ? index : 0;
}
// ---------------------------------------------------------------------------
// Error boundary — keeps the terminal alive if a component truly explodes.
// ---------------------------------------------------------------------------
class TuiErrorBoundary extends Component {
    state = { error: null };
    static getDerivedStateFromError(error) {
        return {
            error: error instanceof Error ? error : new Error(String(error)),
        };
    }
    render() {
        if (this.state.error) {
            return (_jsx(Box, { flexDirection: "column", children: _jsxs(Text, { color: "red", children: ["\u26A0 Render error: ", this.state.error.message] }) }));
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
};
/** Left rail used to anchor titles and focused rows. */
const RAIL = "▎";
const FOCUS_RAIL = "▶";
/** Two-column focus gutter: ▸ when focused, a quiet space otherwise. */
function FocusGutter({ focused }) {
    return (_jsxs(Text, { color: focused ? THEME.accentBright : THEME.muted, children: [focused ? FOCUS_RAIL : " ", " "] }));
}
function UnknownComponent({ node, path }) {
    const summary = formatFallbackProps(node.props);
    return (_jsxs(Box, { borderStyle: "round", borderColor: THEME.warning, paddingX: 1, flexDirection: "column", children: [_jsxs(Text, { color: THEME.warning, bold: true, children: ["\u26A0 Unknown component: ", node.typeName] }), summary ? _jsx(Text, { dimColor: true, children: summary }) : null] }, path));
}
function extractUnknownComponents(parseResult) {
    const errors = asArray(parseResult?.meta && isRecord(parseResult?.meta) ? parseResult.meta.errors : []);
    const notices = [];
    for (const error of errors) {
        if (!isRecord(error))
            continue;
        if (asString(error.code, "") !== "unknown-component")
            continue;
        const component = asString(error.component, "Component");
        notices.push({
            component,
            message: asString(error.message, `Unknown component "${component}"`),
        });
    }
    return notices;
}
function UnknownFallbackPanel({ notice }) {
    return (_jsxs(Box, { borderStyle: "round", borderColor: THEME.warning, paddingX: 1, flexDirection: "column", children: [_jsxs(Text, { color: THEME.warning, bold: true, children: ["\u26A0 Unknown component: ", notice.component] }), _jsx(Text, { dimColor: true, children: "Rendered as a safe fallback \u2014 the rest of the tree is unaffected." })] }));
}
function renderStack(node, path, ctx) {
    const direction = asString(node.props?.direction, "vertical") === "horizontal"
        ? "row"
        : "column";
    const gap = GAP_SIZE[asString(node.props?.gap, "md")] ?? 1;
    const children = asElementArray(node.props?.children);
    return (_jsx(Box, { flexDirection: direction, gap: gap, children: children.map((child, index) => renderNode(child, childPath(path, "children", index), ctx)) }, path));
}
function renderCard(node, path, ctx) {
    const title = asString(node.props?.title, "");
    const bordered = asBoolean(node.props?.bordered, true);
    const children = asElementArray(node.props?.children);
    return (_jsxs(Box, { flexDirection: "column", borderStyle: bordered ? "round" : undefined, borderColor: bordered ? THEME.muted : undefined, paddingX: 1, paddingY: bordered ? 0 : undefined, flexGrow: 1, children: [title ? (_jsx(Box, { marginBottom: 1, children: _jsxs(Text, { bold: true, color: THEME.accentBright, children: [RAIL, " ", title] }) })) : null, _jsx(Box, { flexDirection: "column", gap: bordered ? 1 : 1, children: children.map((child, index) => renderNode(child, childPath(path, "children", index), ctx)) })] }, path));
}
function renderDivider(node, path) {
    const label = asString(node.props?.label, "").trim();
    const line = label
        ? `── ${label} ${"─".repeat(Math.max(4, 52 - label.length))}`
        : "─".repeat(58);
    return (_jsx(Box, { children: _jsx(Text, { dimColor: true, children: line }) }, path));
}
function renderCardHeader(node, path) {
    const title = asString(node.props?.title, "");
    const subtitle = asString(node.props?.subtitle, "");
    return (_jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { bold: true, color: THEME.accentBright, children: title }), subtitle ? _jsx(Text, { dimColor: true, children: subtitle }) : null] }, path));
}
function renderTextContent(node, path) {
    const text = asString(node.props?.text, "");
    const muted = asBoolean(node.props?.muted, false);
    return (_jsx(Box, { children: _jsx(Text, { dimColor: muted, children: text }) }, path));
}
const BADGE_COLORS = {
    neutral: THEME.muted,
    info: THEME.info,
    success: THEME.success,
    warning: THEME.warning,
    danger: THEME.danger,
};
function renderBadge(node, path) {
    const label = asString(node.props?.label, "Badge");
    const tone = asString(node.props?.tone, "neutral");
    const color = BADGE_COLORS[tone] ?? THEME.muted;
    const glyph = tone === "success" ? "●" : tone === "danger" ? "●" : tone === "warning" ? "●" : "○";
    return (_jsx(Box, { children: _jsxs(Text, { color: color, bold: true, children: [glyph, " ", label] }) }, path));
}
function renderMetricCard(node, path) {
    const label = asString(node.props?.label, "Metric");
    const value = asString(node.props?.value, "—");
    const delta = asString(node.props?.delta, "");
    const negative = delta.startsWith("-") || delta.includes("▼") || delta.includes("↓");
    const deltaGlyph = delta ? (negative ? "▼" : "▲") : "";
    return (_jsxs(Box, { borderStyle: "round", borderColor: THEME.muted, paddingX: 1, flexDirection: "column", flexGrow: 1, children: [_jsx(Text, { dimColor: true, children: label }), _jsx(Text, { bold: true, color: THEME.accentBright, children: value }), delta ? (_jsxs(Text, { color: negative ? THEME.danger : THEME.success, children: [deltaGlyph, " ", delta] })) : null] }, path));
}
function renderTable(node, path) {
    const title = asString(node.props?.title, "");
    const columns = asArray(node.props?.columns).map((column) => asString(column, ""));
    const rows = asArray(node.props?.rows).map((row) => asArray(row).map((cell) => cell === null || cell === undefined
        ? "—"
        : typeof cell === "boolean"
            ? cell
                ? "yes"
                : "no"
            : asString(cell, "—")));
    const widthCount = Math.max(columns.length, ...rows.map((row) => row.length), 0);
    if (widthCount === 0) {
        return (_jsxs(Box, { flexDirection: "column", children: [title ? _jsx(Text, { bold: true, children: title }) : null, _jsx(Text, { dimColor: true, children: "(empty table)" })] }, path));
    }
    const widths = Array.from({ length: widthCount }, (_, columnIndex) => {
        const headerLength = [...(columns[columnIndex] ?? "")].length;
        const cellLength = rows.reduce((max, row) => Math.max(max, [...(row[columnIndex] ?? "")].length), 0);
        return Math.max(headerLength, cellLength, 1);
    });
    // Right-align columns whose cells look predominantly numeric.
    const numericColumn = widths.map((_, columnIndex) => {
        const cells = rows
            .map((row) => row[columnIndex] ?? "")
            .filter((cell) => cell !== "—" && cell !== "");
        if (cells.length === 0)
            return false;
        return cells.every((cell) => /^[-+]?[\d.,]+%?(\s?(ms|s|k|kb|mb|gb|b))?$/i.test(cell.trim()));
    });
    const formatRow = (cells) => widths
        .map((width, index) => {
        const cell = cells[index] ?? "";
        return numericColumn[index] ? cell.padStart(width) : padCell(cell, width);
    })
        .join("  ");
    const headerLine = formatRow(columns);
    const separator = widths
        .map((width) => "─".repeat(width))
        .join("──");
    return (_jsxs(Box, { flexDirection: "column", children: [title ? (_jsx(Box, { marginBottom: 1, children: _jsx(Text, { bold: true, color: THEME.accentBright, children: title }) })) : null, _jsx(Text, { bold: true, color: THEME.accent, children: headerLine }), _jsx(Text, { dimColor: true, children: separator }), rows.map((row, rowIndex) => (_jsx(Text, { children: formatRow(row) }, rowIndex)))] }, path));
}
function renderList(node, path) {
    const title = asString(node.props?.title, "");
    const ordered = asBoolean(node.props?.ordered, false);
    const items = asArray(node.props?.items).map((item) => asString(item, ""));
    return (_jsxs(Box, { flexDirection: "column", children: [title ? (_jsx(Box, { marginBottom: 1, children: _jsx(Text, { bold: true, color: THEME.accentBright, children: title }) })) : null, items.map((item, index) => (_jsxs(Text, { children: [_jsx(Text, { color: THEME.accent, children: ordered ? `${index + 1}.` : "•" }), " ", item] }, index)))] }, path));
}
function renderCodeBlock(node, path) {
    const code = asString(node.props?.code, "");
    const language = asString(node.props?.language, "");
    return (_jsxs(Box, { borderStyle: "single", borderColor: THEME.muted, paddingX: 1, flexDirection: "column", children: [language ? _jsx(Text, { color: THEME.accent, dimColor: true, children: `⟨${language}⟩` }) : null, _jsx(Text, { children: code })] }, path));
}
function renderProgressBar(node, path) {
    const rawValue = asNumber(node.props?.value, 0);
    const max = Math.max(asNumber(node.props?.max, 100), 0.0001);
    const clamped = Math.min(Math.max(rawValue, 0), max);
    const ratio = clamped / max;
    const width = 24;
    const filled = Math.round(ratio * width);
    const label = asString(node.props?.label, "");
    const color = ratio >= 0.85 ? THEME.danger : ratio >= 0.65 ? THEME.warning : THEME.success;
    const percent = `${Math.round(ratio * 100)}%`;
    return (_jsx(Box, { children: _jsxs(Text, { children: [label ? _jsxs(Text, { bold: true, children: [padCell(label, 12), " "] }) : null, _jsx(Text, { color: color, children: "━".repeat(filled) }), _jsx(Text, { dimColor: true, children: "╌".repeat(Math.max(0, width - filled)) }), _jsxs(Text, { children: [" ", percent] })] }) }, path));
}
function renderButton(node, path, ctx) {
    const label = asString(node.props?.label, "Button");
    const variant = asString(node.props?.variant, "secondary");
    const focused = ctx.interactive && ctx.focusedKey === elementKey(node, path);
    const hasAction = node.props?.action !== undefined;
    const baseColor = variant === "primary"
        ? THEME.accent
        : variant === "ghost"
            ? THEME.muted
            : THEME.ink;
    return (_jsx(Box, { children: _jsxs(Text, { children: [_jsx(FocusGutter, { focused: focused }), focused ? (_jsx(Text, { bold: true, color: THEME.accentBright, inverse: true, children: ` ${label} ` })) : (_jsx(Text, { bold: true, color: baseColor, underline: variant === "ghost", children: ` ${label} ` })), focused ? (_jsxs(Text, { dimColor: true, children: [" Enter", hasAction ? "" : " → assistant"] })) : null] }) }, path));
}
function renderInput(node, path, ctx) {
    const label = asString(node.props?.label, "Input");
    const placeholder = asString(node.props?.placeholder, "");
    const focused = ctx.interactive && ctx.focusedKey === elementKey(node, path);
    const rawValue = ctx.getValue(node, path, "value", "");
    const value = rawValue === null || rawValue === undefined ? "" : asString(rawValue, "");
    return (_jsx(Box, { children: _jsxs(Text, { children: [_jsx(FocusGutter, { focused: focused }), _jsxs(Text, { bold: true, color: focused ? THEME.accentBright : undefined, children: [label, ":", " "] }), focused ? (_jsxs(_Fragment, { children: [_jsx(Text, { inverse: true, children: value || " " }), _jsx(Text, { color: THEME.accentBright, children: "\u258F" }), !value && placeholder ? (_jsxs(Text, { dimColor: true, children: [" ", placeholder] })) : null] })) : value ? (_jsx(Text, { color: THEME.accent, children: value })) : (_jsx(Text, { dimColor: true, children: placeholder || "—" }))] }) }, path));
}
function renderSelect(node, path, ctx) {
    const label = asString(node.props?.label, "Select");
    const options = normalizeOptions(node.props?.options);
    const focused = ctx.interactive && ctx.focusedKey === elementKey(node, path);
    const fallback = options[0]?.value ?? "";
    const currentValue = asString(ctx.getValue(node, path, "value", fallback), fallback);
    const current = options.find((option) => option.value === currentValue) ??
        options.find((option) => option.label === currentValue) ?? {
        label: currentValue || "—",
        value: currentValue,
    };
    const hint = options.length > 1 ? ` (${options.length} options)` : "";
    return (_jsx(Box, { children: _jsxs(Text, { children: [_jsx(FocusGutter, { focused: focused }), _jsxs(Text, { bold: true, color: focused ? THEME.accentBright : undefined, children: [label, ":", " "] }), _jsx(Text, { color: focused ? THEME.accentBright : THEME.accent, inverse: focused, children: focused ? `‹ ${current.label} ›` : current.label }), _jsx(Text, { dimColor: true, children: hint })] }) }, path));
}
function renderCheckbox(node, path, ctx) {
    const label = asString(node.props?.label, "Checkbox");
    const description = asString(node.props?.description, "");
    const focused = ctx.interactive && ctx.focusedKey === elementKey(node, path);
    const checked = asBoolean(ctx.getValue(node, path, "checked", false), false);
    return (_jsx(Box, { children: _jsxs(Text, { children: [_jsx(FocusGutter, { focused: focused }), _jsx(Text, { color: checked ? THEME.success : THEME.muted, bold: checked, children: checked ? "[x]" : "[ ]" }), _jsxs(Text, { bold: focused, color: focused ? THEME.accentBright : undefined, children: [" ", label] }), description ? _jsxs(Text, { dimColor: true, children: [" \u2014 ", description] }) : null] }) }, path));
}
function renderTabs(node, path, ctx) {
    const tabs = asElementArray(node.props?.tabs);
    const focused = ctx.interactive && ctx.focusedKey === elementKey(node, path);
    if (tabs.length === 0) {
        return (_jsx(Box, { children: _jsx(Text, { dimColor: true, children: "(no tabs)" }) }, path));
    }
    const firstLabel = asString(tabs[0].props?.label, "Tab");
    const activeValue = ctx.getValue(node, path, "active", firstLabel);
    const activeIndex = activeTabIndex(tabs, activeValue);
    const activeTab = tabs[activeIndex];
    const tabBar = [];
    tabs.forEach((tab, index) => {
        const label = asString(tab.props?.label, `Tab ${index + 1}`);
        const isActive = index === activeIndex;
        tabBar.push(_jsx(Text, { bold: isActive, color: isActive ? THEME.accentBright : THEME.muted, underline: isActive, children: ` ${label} ` }, `${elementKey(tab, childPath(path, "tabs", index))}-label`));
        if (index < tabs.length - 1) {
            tabBar.push(_jsx(Text, { dimColor: true, children: "│" }, `sep-${index}`));
        }
    });
    const children = asElementArray(activeTab?.props?.children);
    const tabPath = childPath(path, "tabs", activeIndex);
    return (_jsxs(Box, { flexDirection: "column", children: [_jsxs(Text, { children: [_jsx(FocusGutter, { focused: focused }), tabBar, focused && tabs.length > 1 ? (_jsx(Text, { dimColor: true, children: "  \u2190/\u2192 Enter" })) : null] }), _jsx(Box, { flexDirection: "column", gap: 1, marginTop: 1, marginLeft: 2, children: children.map((child, index) => renderNode(child, childPath(tabPath, "children", index), ctx)) })] }, path));
}
function renderTab(node, path, ctx) {
    const children = asElementArray(node.props?.children);
    return (_jsx(Box, { flexDirection: "column", gap: 1, children: children.map((child, index) => renderNode(child, childPath(path, "children", index), ctx)) }, path));
}
/**
 * Recursively map an evaluated ElementNode to Ink components.
 * Unknown component types render a safe fallback panel.
 */
export function renderNode(node, path, ctx) {
    if (!isElement(node))
        return null;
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
                return _jsx(UnknownComponent, { node: node, path: path }, path);
        }
    }
    catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return (_jsx(Box, { flexDirection: "column", children: _jsxs(Text, { color: "red", children: ["\u26A0 ", node.typeName, " failed to render: ", message] }) }, path));
    }
}
function StreamingIndicator({ hasTree }) {
    const frames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
    const [frame, setFrame] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => {
            setFrame((current) => (current + 1) % frames.length);
        }, 110);
        return () => clearInterval(timer);
    }, []);
    return (_jsxs(Box, { children: [_jsx(Text, { color: THEME.accent, children: frames[frame] }), _jsx(Text, { color: THEME.accentBright, children: " streaming" }), _jsx(Text, { dimColor: true, children: hasTree
                    ? " · partial tokens render as they arrive"
                    : " · waiting for first component" }), _jsx(Text, { inverse: true, children: " " })] }));
}
function Surface(props) {
    const { view, tree, parseResult, interactive, focusedKey, localValues } = props;
    const streaming = Boolean(props.streaming || (interactive && view.isStreaming));
    const unknownNotices = extractUnknownComponents(parseResult);
    const ctx = {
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
    return (_jsxs(Box, { flexDirection: "column", children: [root ? (_jsx(TuiErrorBoundary, { children: renderNode(root, "root", ctx) })) : streaming ? (_jsxs(Box, { borderStyle: "round", borderColor: THEME.muted, paddingX: 1, flexDirection: "column", children: [_jsx(Text, { dimColor: true, children: "\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C" }), _jsx(Text, { dimColor: true, children: "\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C" }), _jsx(Text, { dimColor: true, children: "\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C\u258C" })] })) : (_jsx(Text, { color: THEME.warning, children: "No renderable component tree yet." })), unknownNotices.length > 0 ? (_jsx(Box, { flexDirection: "column", gap: 1, marginTop: root ? 1 : 0, children: unknownNotices.map((notice, index) => (_jsx(UnknownFallbackPanel, { notice: notice }, `${notice.component}-${index}`))) })) : null, streaming ? (_jsx(Box, { marginTop: 1, children: _jsx(StreamingIndicator, { hasTree: Boolean(root) }) })) : null, interactive ? (_jsxs(Box, { flexDirection: "column", marginTop: 1, children: [_jsxs(Text, { dimColor: true, children: [props.focusInfo && props.focusInfo.total > 0
                                ? `Focus ${props.focusInfo.index + 1}/${props.focusInfo.total}: ${props.focusInfo.label} · `
                                : "", "Tab/\u2191/\u2193 focus \u00B7 \u2190/\u2192 change \u00B7 Enter activate \u00B7 type to edit \u00B7 Ctrl+C exit"] }), props.status ? (_jsx(Text, { color: THEME.accentBright, children: props.status })) : null] })) : null] }));
}
function KeyboardLayer(props) {
    const isActive = props.isInteractive && Boolean(process.stdin && process.stdin.isTTY);
    const moveFocus = (delta) => {
        const total = props.focusables.length;
        if (total === 0)
            return;
        props.setFocusIndex((current) => {
            const base = Math.min(current, total - 1);
            return (base + delta + total) % total;
        });
    };
    const cycleSelect = (entry, step) => {
        const options = normalizeOptions(entry.node.props?.options);
        if (options.length === 0)
            return;
        const current = asString(props.getValue(entry.node, entry.path, "value", options[0].value), options[0].value);
        let index = options.findIndex((option) => option.value === current);
        if (index < 0)
            index = options.findIndex((option) => option.label === current);
        if (index < 0)
            index = 0;
        const next = options[(index + step + options.length) % options.length];
        props.setValue(entry.node, entry.path, "value", next.value);
        props.onStatus?.(`${asString(entry.node.props?.label, "Select")}: ${next.label}`);
    };
    const cycleTabs = (entry, step) => {
        const tabs = asElementArray(entry.node.props?.tabs);
        if (tabs.length === 0)
            return;
        const labels = tabs.map((tab, index) => asString(tab.props?.label, `Tab ${index + 1}`));
        const current = asString(props.getValue(entry.node, entry.path, "active", labels[0]), labels[0]);
        let index = labels.indexOf(current);
        if (index < 0)
            index = 0;
        const nextLabel = labels[(index + step + labels.length) % labels.length];
        props.setValue(entry.node, entry.path, "active", nextLabel);
        props.onStatus?.(`Tab: ${nextLabel}`);
    };
    useInput((input, key) => {
        const total = props.focusables.length;
        if (total === 0)
            return;
        const index = Math.min(props.focusIndex, total - 1);
        const entry = props.focusables[index];
        if (!entry)
            return;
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
            const current = asString(props.getValue(entry.node, entry.path, "value", ""), "");
            if (key.backspace || key.delete) {
                props.setValue(entry.node, entry.path, "value", current.slice(0, -1));
                return;
            }
            if (key.return) {
                moveFocus(1);
                return;
            }
            if (key.escape || key.ctrl || key.meta)
                return;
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
                const checked = asBoolean(props.getValue(entry.node, entry.path, "checked", false), false);
                props.setValue(entry.node, entry.path, "checked", !checked);
                props.onStatus?.(`${asString(entry.node.props?.label, "Checkbox")}: ${checked ? "off" : "on"}`);
            }
            return;
        }
        if (type === "Select") {
            if (key.return || key.rightArrow || input === " ") {
                cycleSelect(entry, 1);
            }
            else if (key.leftArrow) {
                cycleSelect(entry, -1);
            }
            return;
        }
        if (type === "Tabs") {
            if (key.return || key.rightArrow || input === " ") {
                cycleTabs(entry, 1);
            }
            else if (key.leftArrow) {
                cycleTabs(entry, -1);
            }
            return;
        }
        if (type === "Button") {
            if (key.return || input === " ") {
                props.activateButton(entry.node, entry.path);
            }
        }
    }, { isActive });
    return null;
}
// ---------------------------------------------------------------------------
// Live runtime hook
// ---------------------------------------------------------------------------
function useOpenUIRuntime(response, isStreaming, library, callbacksRef) {
    const runtimeRef = useRef(null);
    if (!runtimeRef.current) {
        runtimeRef.current = createRendererRuntime({
            library,
            callbacks: () => callbacksRef.current(),
        });
    }
    const runtime = runtimeRef.current;
    const { view, tree } = runtime.render(response, isStreaming);
    const [, forceRender] = useReducer((count) => count + 1, 0);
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
export function isInteractiveTTY() {
    return Boolean(process.stdin && process.stdin.isTTY);
}
export function OpenUITuiRenderer(props) {
    const { response, isStreaming = false, library = openuiLibrary } = props;
    const isInteractive = props.interactive !== false && isInteractiveTTY();
    const propsRef = useRef(props);
    propsRef.current = props;
    const [status, setStatus] = useState("");
    const statusTimer = useRef(null);
    const flashStatus = (message) => {
        setStatus(message);
        if (statusTimer.current)
            clearTimeout(statusTimer.current);
        statusTimer.current = setTimeout(() => {
            setStatus("");
        }, 3500);
    };
    useEffect(() => () => {
        if (statusTimer.current)
            clearTimeout(statusTimer.current);
    }, []);
    const [focusIndex, setFocusIndex] = useState(0);
    const [localValues, setLocalValues] = useState({});
    const actionHandlerRef = useRef(() => { });
    actionHandlerRef.current = (event) => {
        const current = propsRef.current;
        if (event.type === "open_url") {
            const url = asString(event.params?.url, event.humanFriendlyMessage);
            current.onOpenUrl?.(url);
            flashStatus(`↗ Open: ${url}`);
        }
        else if (event.type === "continue_conversation") {
            flashStatus(`→ Assistant: ${event.humanFriendlyMessage}`);
        }
        else {
            flashStatus(`⚡ ${event.type} ${truncate(JSON.stringify(event.params), 80)}`);
        }
        current.onAction?.(event);
    };
    const callbacksRef = useRef(() => ({}));
    callbacksRef.current = () => ({
        onAction: (event) => actionHandlerRef.current(event),
        onStateUpdate: (state) => {
            propsRef.current.onStateUpdate?.(state);
        },
        onError: (errors) => {
            propsRef.current.onError?.(errors);
        },
    });
    const { runtime, view, tree } = useOpenUIRuntime(response, isStreaming, library, callbacksRef);
    const parseResult = runtime.getParseResult();
    const focusables = collectFocusables(tree.root);
    const activeIndex = focusables.length === 0
        ? 0
        : Math.min(Math.max(focusIndex, 0), focusables.length - 1);
    const focusedKey = isInteractive
        ? focusables[activeIndex]?.key ?? null
        : null;
    const getValue = (node, path, prop, fallback) => readNodeValue(view, parseResult, localValues, node, path, prop, fallback);
    const setValue = (node, path, prop, value) => {
        const target = getReactiveTarget(node, prop);
        if (target) {
            view.store.set(target, value);
        }
        else {
            const localKey = `${elementKey(node, path)}:${prop}`;
            setLocalValues((previous) => ({ ...previous, [localKey]: value }));
        }
    };
    const activateButton = (node) => {
        const label = asString(node.props?.label, "Button");
        const action = node.props?.action;
        const actionArg = action && typeof action === "object"
            ? action
            : undefined;
        try {
            const pending = view.triggerAction(label, undefined, actionArg);
            pending.catch((error) => {
                flashStatus(`Action failed: ${error instanceof Error ? error.message : String(error)}`);
            });
        }
        catch (error) {
            flashStatus(`Action failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    };
    const focusInfo = isInteractive && focusables.length > 0
        ? {
            index: activeIndex,
            total: focusables.length,
            label: focusables[activeIndex]?.node.typeName ?? "",
        }
        : null;
    return (_jsxs(_Fragment, { children: [isInteractive ? (_jsx(KeyboardLayer, { isInteractive: isInteractive, focusables: focusables, focusIndex: activeIndex, setFocusIndex: setFocusIndex, getValue: getValue, setValue: setValue, activateButton: activateButton, onStatus: flashStatus })) : null, _jsx(Surface, { view: view, tree: tree, parseResult: parseResult, interactive: isInteractive, focusedKey: focusedKey, localValues: localValues, getValue: getValue, setValue: setValue, activateButton: activateButton, status: status, focusInfo: focusInfo, streaming: isStreaming })] }));
}
// ---------------------------------------------------------------------------
// Non-interactive static render path (safe for --file, pipes, and tests)
// ---------------------------------------------------------------------------
/**
 * Render an OpenUI Lang program to a static ANSI string without mounting any
 * keyboard handlers or touching stdin raw mode. Safe for non-TTY environments.
 */
export function renderOpenUIStatic(response, options = {}) {
    const library = options.library ?? openuiLibrary;
    const runtime = createRendererRuntime({
        library,
        callbacks: () => ({
            onAction: options.onAction,
            onStateUpdate: options.onStateUpdate,
            onError: (errors) => options.onError?.(errors),
        }),
    });
    try {
        runtime.render(response, false);
        runtime.mount();
        runtime.commit();
        const { view, tree } = runtime.render(response, false);
        const parseResult = runtime.getParseResult();
        const noopSetValue = () => { };
        const noopActivate = () => { };
        const getValue = (node, path, prop, fallback) => readNodeValue(view, parseResult, {}, node, path, prop, fallback);
        return renderToString(_jsx(Surface, { view: view, tree: tree, parseResult: parseResult, interactive: false, focusedKey: null, localValues: {}, getValue: getValue, setValue: noopSetValue, activateButton: noopActivate, streaming: false }));
    }
    finally {
        runtime.unmount();
    }
}
export default OpenUITuiRenderer;
//# sourceMappingURL=renderer.js.map