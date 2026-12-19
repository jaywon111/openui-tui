import { z } from "zod";
import { action, createLibrary, defineComponent, } from "@openuidev/lang-core";
import { reactive } from "@openuidev/lang-core/runtime";
/**
 * Primitive value accepted in Table cells.
 */
export const tableCellSchema = z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
]);
/**
 * Select option: either a plain string or a `{ label, value }` pair.
 */
export const selectOptionSchema = z.union([
    z.string(),
    z.object({
        label: z.string(),
        value: z.string(),
    }),
]);
const gapSchema = z.enum(["none", "sm", "md", "lg"]);
const directionSchema = z.enum(["vertical", "horizontal"]);
// ---------------------------------------------------------------------------
// Content & interactive primitives (defined first so containers can reference
// them in explicit unions — explicit unions keep the generated prompt
// signatures crisp, unlike z.lazy which degrades to `any[]`).
// ---------------------------------------------------------------------------
export const Divider = defineComponent({
    name: "Divider",
    description: "Horizontal rule with an optional label",
    props: z.object({
        label: z.string().optional(),
    }),
    component: "Divider",
});
export const CardHeader = defineComponent({
    name: "CardHeader",
    description: "Section heading with an optional subtitle",
    props: z.object({
        title: z.string(),
        subtitle: z.string().optional(),
    }),
    component: "CardHeader",
});
export const TextContent = defineComponent({
    name: "TextContent",
    description: "Paragraph of text; set muted for secondary copy",
    props: z.object({
        text: z.string(),
        muted: z.boolean().optional(),
    }),
    component: "TextContent",
});
export const Badge = defineComponent({
    name: "Badge",
    description: "Compact status pill",
    props: z.object({
        label: z.string(),
        tone: z
            .enum(["neutral", "info", "success", "warning", "danger"])
            .optional(),
    }),
    component: "Badge",
});
export const MetricCard = defineComponent({
    name: "MetricCard",
    description: "KPI tile with label, value and optional delta",
    props: z.object({
        label: z.string(),
        value: z.union([z.string(), z.number()]),
        delta: z.string().optional(),
    }),
    component: "MetricCard",
});
export const Table = defineComponent({
    name: "Table",
    description: "Tabular data with column headers and row cells",
    props: z.object({
        columns: z.array(z.string()),
        rows: z.array(z.array(tableCellSchema)),
        title: z.string().optional(),
    }),
    component: "Table",
});
export const List = defineComponent({
    name: "List",
    description: "Ordered or unordered bullet list",
    props: z.object({
        items: z.array(z.string()),
        ordered: z.boolean().optional(),
        title: z.string().optional(),
    }),
    component: "List",
});
export const CodeBlock = defineComponent({
    name: "CodeBlock",
    description: "Monospace code panel with an optional language label",
    props: z.object({
        code: z.string(),
        language: z.string().optional(),
    }),
    component: "CodeBlock",
});
export const ProgressBar = defineComponent({
    name: "ProgressBar",
    description: "Horizontal progress meter with label and optional max",
    props: z.object({
        value: z.number(),
        max: z.number().optional(),
        label: z.string().optional(),
    }),
    component: "ProgressBar",
});
export const Button = defineComponent({
    name: "Button",
    description: "Action button; action accepts @ToAssistant, @OpenUrl, @Set, @Reset or Action([...])",
    props: z.object({
        label: z.string(),
        action: action().optional(),
        variant: z.enum(["primary", "secondary", "ghost"]).optional(),
    }),
    component: "Button",
});
export const Input = defineComponent({
    name: "Input",
    description: "Single-line text field; pass a $variable as value for two-way binding",
    props: z.object({
        label: z.string(),
        placeholder: z.string().optional(),
        value: reactive(z.string().optional()),
    }),
    component: "Input",
});
export const Select = defineComponent({
    name: "Select",
    description: "Option picker; pass a $variable as value for two-way binding",
    props: z.object({
        label: z.string(),
        options: z.array(selectOptionSchema),
        value: reactive(z.string().optional()),
    }),
    component: "Select",
});
export const Checkbox = defineComponent({
    name: "Checkbox",
    description: "Boolean toggle; pass a $variable as checked for two-way binding",
    props: z.object({
        label: z.string(),
        checked: reactive(z.boolean().optional()),
        description: z.string().optional(),
    }),
    component: "Checkbox",
});
// ---------------------------------------------------------------------------
// Containers
// ---------------------------------------------------------------------------
export const Tab = defineComponent({
    name: "Tab",
    description: "A single tab pane with a label and child components",
    props: z.object({
        label: z.string(),
        children: z.array(z.union([
            CardHeader.ref,
            TextContent.ref,
            Badge.ref,
            MetricCard.ref,
            Table.ref,
            List.ref,
            CodeBlock.ref,
            ProgressBar.ref,
            Divider.ref,
            Button.ref,
            Input.ref,
            Select.ref,
            Checkbox.ref,
        ])),
    }),
    component: "Tab",
});
export const Tabs = defineComponent({
    name: "Tabs",
    description: "Tabbed container; active is an optional $variable holding the active tab label",
    props: z.object({
        tabs: z.array(Tab.ref),
        active: reactive(z.string().optional()),
    }),
    component: "Tabs",
});
export const Card = defineComponent({
    name: "Card",
    description: "Bordered panel with an optional title",
    props: z.object({
        children: z.array(z.union([
            CardHeader.ref,
            TextContent.ref,
            Badge.ref,
            MetricCard.ref,
            Table.ref,
            List.ref,
            CodeBlock.ref,
            ProgressBar.ref,
            Divider.ref,
            Button.ref,
            Input.ref,
            Select.ref,
            Checkbox.ref,
            Tabs.ref,
        ])),
        title: z.string().optional(),
        bordered: z.boolean().optional(),
    }),
    component: "Card",
});
export const Stack = defineComponent({
    name: "Stack",
    description: "Root layout container; direction is vertical (default) or horizontal, gap controls spacing",
    props: z.object({
        children: z.array(z.union([
            CardHeader.ref,
            Card.ref,
            Tabs.ref,
            TextContent.ref,
            Badge.ref,
            MetricCard.ref,
            Table.ref,
            List.ref,
            CodeBlock.ref,
            ProgressBar.ref,
            Divider.ref,
            Button.ref,
            Input.ref,
            Select.ref,
            Checkbox.ref,
        ])),
        direction: directionSchema.optional(),
        gap: gapSchema.optional(),
    }),
    component: "Stack",
});
export const TUI_COMPONENTS = {
    Stack,
    Card,
    Divider,
    Tabs,
    Tab,
    CardHeader,
    TextContent,
    Badge,
    MetricCard,
    Table,
    List,
    CodeBlock,
    ProgressBar,
    Button,
    Input,
    Select,
    Checkbox,
};
/**
 * The `openui-tui` component library. Pass this to `createParser`,
 * `createLibrary(...).extend(...)`, the renderer, and the prompt helper.
 */
export const openuiLibrary = createLibrary({
    id: "openui-tui",
    root: "Stack",
    components: [
        Stack,
        Card,
        Divider,
        Tabs,
        Tab,
        CardHeader,
        TextContent,
        Badge,
        MetricCard,
        Table,
        List,
        CodeBlock,
        ProgressBar,
        Button,
        Input,
        Select,
        Checkbox,
    ],
    componentGroups: [
        {
            name: "Layout",
            components: ["Stack", "Card", "Divider", "Tabs", "Tab"],
            notes: [
                "Stack is the root component: Stack(children, direction?, gap?) with direction \"vertical\" | \"horizontal\" and gap \"none\" | \"sm\" | \"md\" | \"lg\".",
            ],
        },
        {
            name: "Content",
            components: [
                "CardHeader",
                "TextContent",
                "Badge",
                "MetricCard",
                "Table",
                "List",
                "CodeBlock",
                "ProgressBar",
            ],
        },
        {
            name: "Interactive",
            components: ["Button", "Input", "Select", "Checkbox"],
            notes: [
                "Bind inputs to state with $variables: Input(\"Name\", \"placeholder\", $name), Select(\"Role\", [\"eng\", \"design\"], $role), Checkbox(\"Notify\", $notify).",
            ],
        },
    ],
});
export const LIBRARY_COMPONENT_NAMES = Object.keys(TUI_COMPONENTS);
export default openuiLibrary;
//# sourceMappingURL=library.js.map