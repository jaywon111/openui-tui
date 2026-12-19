import { type ReactNode } from "react";
import { type ActionEvent, type ElementNode, type Library, type ParseResult } from "@openuidev/lang-core";
import { type RendererView } from "@openuidev/lang-core/runtime";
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
type UnknownRecord = Record<string, unknown>;
export interface FocusEntry {
    key: string;
    path: string;
    node: ElementNode;
}
export declare function collectFocusables(root: ElementNode | null): FocusEntry[];
interface RenderContext {
    view: RendererView;
    parseResult: ParseResult | null;
    interactive: boolean;
    focusedKey: string | null;
    localValues: UnknownRecord;
    getTarget: (node: ElementNode, prop: string) => string | null;
    getValue: (node: ElementNode, path: string, prop: string, fallback: unknown) => unknown;
    setValue: (node: ElementNode, path: string, prop: string, value: unknown) => void;
    activateButton: (node: ElementNode, path: string) => void;
    onTabChange?: (label: string) => void;
}
/**
 * Recursively map an evaluated ElementNode to Ink components.
 * Unknown component types render a safe fallback panel.
 */
export declare function renderNode(node: ElementNode, path: string, ctx: RenderContext): ReactNode;
export declare function isInteractiveTTY(): boolean;
export declare function OpenUITuiRenderer(props: OpenUITuiRendererProps): import("react").JSX.Element;
/**
 * Render an OpenUI Lang program to a static ANSI string without mounting any
 * keyboard handlers or touching stdin raw mode. Safe for non-TTY environments.
 */
export declare function renderOpenUIStatic(response: string, options?: StaticRenderOptions): string;
export default OpenUITuiRenderer;
