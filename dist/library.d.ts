import { z } from "zod";
import { type Library } from "@openuidev/lang-core";
/**
 * Primitive value accepted in Table cells.
 */
export declare const tableCellSchema: z.ZodUnion<readonly [z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodNull]>;
/**
 * Select option: either a plain string or a `{ label, value }` pair.
 */
export declare const selectOptionSchema: z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
    label: z.ZodString;
    value: z.ZodString;
}, z.core.$strip>]>;
export declare const Divider: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    label: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, string>;
export declare const CardHeader: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    title: z.ZodString;
    subtitle: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, string>;
export declare const TextContent: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    text: z.ZodString;
    muted: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>, string>;
export declare const Badge: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    label: z.ZodString;
    tone: z.ZodOptional<z.ZodEnum<{
        danger: "danger";
        info: "info";
        neutral: "neutral";
        success: "success";
        warning: "warning";
    }>>;
}, z.core.$strip>, string>;
export declare const MetricCard: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    label: z.ZodString;
    value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
    delta: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, string>;
export declare const Table: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    columns: z.ZodArray<z.ZodString>;
    rows: z.ZodArray<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodNull]>>>;
    title: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, string>;
export declare const List: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    items: z.ZodArray<z.ZodString>;
    ordered: z.ZodOptional<z.ZodBoolean>;
    title: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, string>;
export declare const CodeBlock: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    code: z.ZodString;
    language: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, string>;
export declare const ProgressBar: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    value: z.ZodNumber;
    max: z.ZodOptional<z.ZodNumber>;
    label: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, string>;
export declare const Button: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    label: z.ZodString;
    action: z.ZodOptional<z.ZodUnion<readonly [z.ZodObject<{
        type: z.ZodLiteral<"open_url">;
        url: z.ZodString;
    }, z.core.$strip>, z.ZodObject<{
        type: z.ZodLiteral<"continue_conversation">;
        context: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>, z.ZodObject<{
        type: z.ZodString;
        params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    }, z.core.$strip>]>>;
    variant: z.ZodOptional<z.ZodEnum<{
        ghost: "ghost";
        primary: "primary";
        secondary: "secondary";
    }>>;
}, z.core.$strip>, string>;
export declare const Input: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    label: z.ZodString;
    placeholder: z.ZodOptional<z.ZodString>;
    value: z.ZodType<import("@openuidev/lang-core").StateField<string | undefined>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").StateField<string | undefined>, unknown>>;
}, z.core.$strip>, string>;
export declare const Select: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    label: z.ZodString;
    options: z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
        label: z.ZodString;
        value: z.ZodString;
    }, z.core.$strip>]>>;
    value: z.ZodType<import("@openuidev/lang-core").StateField<string | undefined>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").StateField<string | undefined>, unknown>>;
}, z.core.$strip>, string>;
export declare const Checkbox: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    label: z.ZodString;
    checked: z.ZodType<import("@openuidev/lang-core").StateField<boolean | undefined>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").StateField<boolean | undefined>, unknown>>;
    description: z.ZodOptional<z.ZodString>;
}, z.core.$strip>, string>;
export declare const Tab: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    label: z.ZodString;
    children: z.ZodArray<z.ZodUnion<readonly [z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        title: string;
        subtitle?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        title: string;
        subtitle?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        text: string;
        muted?: boolean | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        text: string;
        muted?: boolean | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        value: string | number;
        delta?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        value: string | number;
        delta?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        columns: string[];
        rows: (string | number | boolean | null)[][];
        title?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        columns: string[];
        rows: (string | number | boolean | null)[][];
        title?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        items: string[];
        ordered?: boolean | undefined;
        title?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        items: string[];
        ordered?: boolean | undefined;
        title?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        code: string;
        language?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        code: string;
        language?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        value: number;
        max?: number | undefined;
        label?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        value: number;
        max?: number | undefined;
        label?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        action?: {
            type: "open_url";
            url: string;
        } | {
            type: "continue_conversation";
            context?: string | undefined;
        } | {
            type: string;
            params?: Record<string, any> | undefined;
        } | undefined;
        variant?: "ghost" | "primary" | "secondary" | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        action?: {
            type: "open_url";
            url: string;
        } | {
            type: "continue_conversation";
            context?: string | undefined;
        } | {
            type: string;
            params?: Record<string, any> | undefined;
        } | undefined;
        variant?: "ghost" | "primary" | "secondary" | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        placeholder?: string | undefined;
        value: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        placeholder?: string | undefined;
        value: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        options: (string | {
            label: string;
            value: string;
        })[];
        value: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        options: (string | {
            label: string;
            value: string;
        })[];
        value: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
        description?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
        description?: string | undefined;
    }>, unknown>>]>>;
}, z.core.$strip>, string>;
export declare const Tabs: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    tabs: z.ZodArray<z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        children: (import("@openuidev/lang-core").SubComponentOf<{
            label?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            title: string;
            subtitle?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            text: string;
            muted?: boolean | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            value: string | number;
            delta?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            columns: string[];
            rows: (string | number | boolean | null)[][];
            title?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            items: string[];
            ordered?: boolean | undefined;
            title?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            code: string;
            language?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            value: number;
            max?: number | undefined;
            label?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            action?: {
                type: "open_url";
                url: string;
            } | {
                type: "continue_conversation";
                context?: string | undefined;
            } | {
                type: string;
                params?: Record<string, any> | undefined;
            } | undefined;
            variant?: "ghost" | "primary" | "secondary" | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            placeholder?: string | undefined;
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            options: (string | {
                label: string;
                value: string;
            })[];
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
            description?: string | undefined;
        }>)[];
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        children: (import("@openuidev/lang-core").SubComponentOf<{
            label?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            title: string;
            subtitle?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            text: string;
            muted?: boolean | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            value: string | number;
            delta?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            columns: string[];
            rows: (string | number | boolean | null)[][];
            title?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            items: string[];
            ordered?: boolean | undefined;
            title?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            code: string;
            language?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            value: number;
            max?: number | undefined;
            label?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            action?: {
                type: "open_url";
                url: string;
            } | {
                type: "continue_conversation";
                context?: string | undefined;
            } | {
                type: string;
                params?: Record<string, any> | undefined;
            } | undefined;
            variant?: "ghost" | "primary" | "secondary" | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            placeholder?: string | undefined;
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            options: (string | {
                label: string;
                value: string;
            })[];
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
            description?: string | undefined;
        }>)[];
    }>, unknown>>>;
    active: z.ZodType<import("@openuidev/lang-core").StateField<string | undefined>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").StateField<string | undefined>, unknown>>;
}, z.core.$strip>, string>;
export declare const Card: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    children: z.ZodArray<z.ZodUnion<readonly [z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        title: string;
        subtitle?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        title: string;
        subtitle?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        text: string;
        muted?: boolean | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        text: string;
        muted?: boolean | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        value: string | number;
        delta?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        value: string | number;
        delta?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        columns: string[];
        rows: (string | number | boolean | null)[][];
        title?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        columns: string[];
        rows: (string | number | boolean | null)[][];
        title?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        items: string[];
        ordered?: boolean | undefined;
        title?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        items: string[];
        ordered?: boolean | undefined;
        title?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        code: string;
        language?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        code: string;
        language?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        value: number;
        max?: number | undefined;
        label?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        value: number;
        max?: number | undefined;
        label?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        action?: {
            type: "open_url";
            url: string;
        } | {
            type: "continue_conversation";
            context?: string | undefined;
        } | {
            type: string;
            params?: Record<string, any> | undefined;
        } | undefined;
        variant?: "ghost" | "primary" | "secondary" | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        action?: {
            type: "open_url";
            url: string;
        } | {
            type: "continue_conversation";
            context?: string | undefined;
        } | {
            type: string;
            params?: Record<string, any> | undefined;
        } | undefined;
        variant?: "ghost" | "primary" | "secondary" | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        placeholder?: string | undefined;
        value: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        placeholder?: string | undefined;
        value: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        options: (string | {
            label: string;
            value: string;
        })[];
        value: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        options: (string | {
            label: string;
            value: string;
        })[];
        value: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
        description?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
        description?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        tabs: import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            children: (import("@openuidev/lang-core").SubComponentOf<{
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                title: string;
                subtitle?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                text: string;
                muted?: boolean | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                value: string | number;
                delta?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                columns: string[];
                rows: (string | number | boolean | null)[][];
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                items: string[];
                ordered?: boolean | undefined;
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                code: string;
                language?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                value: number;
                max?: number | undefined;
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                action?: {
                    type: "open_url";
                    url: string;
                } | {
                    type: "continue_conversation";
                    context?: string | undefined;
                } | {
                    type: string;
                    params?: Record<string, any> | undefined;
                } | undefined;
                variant?: "ghost" | "primary" | "secondary" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                placeholder?: string | undefined;
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                options: (string | {
                    label: string;
                    value: string;
                })[];
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                description?: string | undefined;
            }>)[];
        }>[];
        active: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        tabs: import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            children: (import("@openuidev/lang-core").SubComponentOf<{
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                title: string;
                subtitle?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                text: string;
                muted?: boolean | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                value: string | number;
                delta?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                columns: string[];
                rows: (string | number | boolean | null)[][];
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                items: string[];
                ordered?: boolean | undefined;
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                code: string;
                language?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                value: number;
                max?: number | undefined;
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                action?: {
                    type: "open_url";
                    url: string;
                } | {
                    type: "continue_conversation";
                    context?: string | undefined;
                } | {
                    type: string;
                    params?: Record<string, any> | undefined;
                } | undefined;
                variant?: "ghost" | "primary" | "secondary" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                placeholder?: string | undefined;
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                options: (string | {
                    label: string;
                    value: string;
                })[];
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                description?: string | undefined;
            }>)[];
        }>[];
        active: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown>>]>>;
    title: z.ZodOptional<z.ZodString>;
    bordered: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>, string>;
export declare const Stack: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
    children: z.ZodArray<z.ZodUnion<readonly [z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        title: string;
        subtitle?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        title: string;
        subtitle?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        children: (import("@openuidev/lang-core").SubComponentOf<{
            label?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            title: string;
            subtitle?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            text: string;
            muted?: boolean | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            value: string | number;
            delta?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            columns: string[];
            rows: (string | number | boolean | null)[][];
            title?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            items: string[];
            ordered?: boolean | undefined;
            title?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            code: string;
            language?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            value: number;
            max?: number | undefined;
            label?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            action?: {
                type: "open_url";
                url: string;
            } | {
                type: "continue_conversation";
                context?: string | undefined;
            } | {
                type: string;
                params?: Record<string, any> | undefined;
            } | undefined;
            variant?: "ghost" | "primary" | "secondary" | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            placeholder?: string | undefined;
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            options: (string | {
                label: string;
                value: string;
            })[];
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
            description?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            tabs: import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                children: (import("@openuidev/lang-core").SubComponentOf<{
                    label?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    title: string;
                    subtitle?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    text: string;
                    muted?: boolean | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    value: string | number;
                    delta?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    columns: string[];
                    rows: (string | number | boolean | null)[][];
                    title?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    items: string[];
                    ordered?: boolean | undefined;
                    title?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    code: string;
                    language?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    value: number;
                    max?: number | undefined;
                    label?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    action?: {
                        type: "open_url";
                        url: string;
                    } | {
                        type: "continue_conversation";
                        context?: string | undefined;
                    } | {
                        type: string;
                        params?: Record<string, any> | undefined;
                    } | undefined;
                    variant?: "ghost" | "primary" | "secondary" | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    placeholder?: string | undefined;
                    value: import("@openuidev/lang-core").StateField<string | undefined>;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    options: (string | {
                        label: string;
                        value: string;
                    })[];
                    value: import("@openuidev/lang-core").StateField<string | undefined>;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                    description?: string | undefined;
                }>)[];
            }>[];
            active: import("@openuidev/lang-core").StateField<string | undefined>;
        }>)[];
        title?: string | undefined;
        bordered?: boolean | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        children: (import("@openuidev/lang-core").SubComponentOf<{
            label?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            title: string;
            subtitle?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            text: string;
            muted?: boolean | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            value: string | number;
            delta?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            columns: string[];
            rows: (string | number | boolean | null)[][];
            title?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            items: string[];
            ordered?: boolean | undefined;
            title?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            code: string;
            language?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            value: number;
            max?: number | undefined;
            label?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            action?: {
                type: "open_url";
                url: string;
            } | {
                type: "continue_conversation";
                context?: string | undefined;
            } | {
                type: string;
                params?: Record<string, any> | undefined;
            } | undefined;
            variant?: "ghost" | "primary" | "secondary" | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            placeholder?: string | undefined;
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            options: (string | {
                label: string;
                value: string;
            })[];
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
            description?: string | undefined;
        }> | import("@openuidev/lang-core").SubComponentOf<{
            tabs: import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                children: (import("@openuidev/lang-core").SubComponentOf<{
                    label?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    title: string;
                    subtitle?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    text: string;
                    muted?: boolean | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    value: string | number;
                    delta?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    columns: string[];
                    rows: (string | number | boolean | null)[][];
                    title?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    items: string[];
                    ordered?: boolean | undefined;
                    title?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    code: string;
                    language?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    value: number;
                    max?: number | undefined;
                    label?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    action?: {
                        type: "open_url";
                        url: string;
                    } | {
                        type: "continue_conversation";
                        context?: string | undefined;
                    } | {
                        type: string;
                        params?: Record<string, any> | undefined;
                    } | undefined;
                    variant?: "ghost" | "primary" | "secondary" | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    placeholder?: string | undefined;
                    value: import("@openuidev/lang-core").StateField<string | undefined>;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    options: (string | {
                        label: string;
                        value: string;
                    })[];
                    value: import("@openuidev/lang-core").StateField<string | undefined>;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                    description?: string | undefined;
                }>)[];
            }>[];
            active: import("@openuidev/lang-core").StateField<string | undefined>;
        }>)[];
        title?: string | undefined;
        bordered?: boolean | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        tabs: import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            children: (import("@openuidev/lang-core").SubComponentOf<{
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                title: string;
                subtitle?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                text: string;
                muted?: boolean | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                value: string | number;
                delta?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                columns: string[];
                rows: (string | number | boolean | null)[][];
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                items: string[];
                ordered?: boolean | undefined;
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                code: string;
                language?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                value: number;
                max?: number | undefined;
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                action?: {
                    type: "open_url";
                    url: string;
                } | {
                    type: "continue_conversation";
                    context?: string | undefined;
                } | {
                    type: string;
                    params?: Record<string, any> | undefined;
                } | undefined;
                variant?: "ghost" | "primary" | "secondary" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                placeholder?: string | undefined;
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                options: (string | {
                    label: string;
                    value: string;
                })[];
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                description?: string | undefined;
            }>)[];
        }>[];
        active: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        tabs: import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            children: (import("@openuidev/lang-core").SubComponentOf<{
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                title: string;
                subtitle?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                text: string;
                muted?: boolean | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                value: string | number;
                delta?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                columns: string[];
                rows: (string | number | boolean | null)[][];
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                items: string[];
                ordered?: boolean | undefined;
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                code: string;
                language?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                value: number;
                max?: number | undefined;
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                action?: {
                    type: "open_url";
                    url: string;
                } | {
                    type: "continue_conversation";
                    context?: string | undefined;
                } | {
                    type: string;
                    params?: Record<string, any> | undefined;
                } | undefined;
                variant?: "ghost" | "primary" | "secondary" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                placeholder?: string | undefined;
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                options: (string | {
                    label: string;
                    value: string;
                })[];
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                description?: string | undefined;
            }>)[];
        }>[];
        active: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        text: string;
        muted?: boolean | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        text: string;
        muted?: boolean | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        value: string | number;
        delta?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        value: string | number;
        delta?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        columns: string[];
        rows: (string | number | boolean | null)[][];
        title?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        columns: string[];
        rows: (string | number | boolean | null)[][];
        title?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        items: string[];
        ordered?: boolean | undefined;
        title?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        items: string[];
        ordered?: boolean | undefined;
        title?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        code: string;
        language?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        code: string;
        language?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        value: number;
        max?: number | undefined;
        label?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        value: number;
        max?: number | undefined;
        label?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label?: string | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        action?: {
            type: "open_url";
            url: string;
        } | {
            type: "continue_conversation";
            context?: string | undefined;
        } | {
            type: string;
            params?: Record<string, any> | undefined;
        } | undefined;
        variant?: "ghost" | "primary" | "secondary" | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        action?: {
            type: "open_url";
            url: string;
        } | {
            type: "continue_conversation";
            context?: string | undefined;
        } | {
            type: string;
            params?: Record<string, any> | undefined;
        } | undefined;
        variant?: "ghost" | "primary" | "secondary" | undefined;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        placeholder?: string | undefined;
        value: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        placeholder?: string | undefined;
        value: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        options: (string | {
            label: string;
            value: string;
        })[];
        value: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        options: (string | {
            label: string;
            value: string;
        })[];
        value: import("@openuidev/lang-core").StateField<string | undefined>;
    }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
        description?: string | undefined;
    }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
        label: string;
        checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
        description?: string | undefined;
    }>, unknown>>]>>;
    direction: z.ZodOptional<z.ZodEnum<{
        horizontal: "horizontal";
        vertical: "vertical";
    }>>;
    gap: z.ZodOptional<z.ZodEnum<{
        lg: "lg";
        md: "md";
        none: "none";
        sm: "sm";
    }>>;
}, z.core.$strip>, string>;
export declare const TUI_COMPONENTS: {
    readonly Stack: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        children: z.ZodArray<z.ZodUnion<readonly [z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            title: string;
            subtitle?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            title: string;
            subtitle?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            children: (import("@openuidev/lang-core").SubComponentOf<{
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                title: string;
                subtitle?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                text: string;
                muted?: boolean | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                value: string | number;
                delta?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                columns: string[];
                rows: (string | number | boolean | null)[][];
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                items: string[];
                ordered?: boolean | undefined;
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                code: string;
                language?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                value: number;
                max?: number | undefined;
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                action?: {
                    type: "open_url";
                    url: string;
                } | {
                    type: "continue_conversation";
                    context?: string | undefined;
                } | {
                    type: string;
                    params?: Record<string, any> | undefined;
                } | undefined;
                variant?: "ghost" | "primary" | "secondary" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                placeholder?: string | undefined;
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                options: (string | {
                    label: string;
                    value: string;
                })[];
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                description?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                tabs: import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    children: (import("@openuidev/lang-core").SubComponentOf<{
                        label?: string | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        title: string;
                        subtitle?: string | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        text: string;
                        muted?: boolean | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        label: string;
                        tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        label: string;
                        value: string | number;
                        delta?: string | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        columns: string[];
                        rows: (string | number | boolean | null)[][];
                        title?: string | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        items: string[];
                        ordered?: boolean | undefined;
                        title?: string | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        code: string;
                        language?: string | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        value: number;
                        max?: number | undefined;
                        label?: string | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        label: string;
                        action?: {
                            type: "open_url";
                            url: string;
                        } | {
                            type: "continue_conversation";
                            context?: string | undefined;
                        } | {
                            type: string;
                            params?: Record<string, any> | undefined;
                        } | undefined;
                        variant?: "ghost" | "primary" | "secondary" | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        label: string;
                        placeholder?: string | undefined;
                        value: import("@openuidev/lang-core").StateField<string | undefined>;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        label: string;
                        options: (string | {
                            label: string;
                            value: string;
                        })[];
                        value: import("@openuidev/lang-core").StateField<string | undefined>;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        label: string;
                        checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                        description?: string | undefined;
                    }>)[];
                }>[];
                active: import("@openuidev/lang-core").StateField<string | undefined>;
            }>)[];
            title?: string | undefined;
            bordered?: boolean | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            children: (import("@openuidev/lang-core").SubComponentOf<{
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                title: string;
                subtitle?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                text: string;
                muted?: boolean | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                value: string | number;
                delta?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                columns: string[];
                rows: (string | number | boolean | null)[][];
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                items: string[];
                ordered?: boolean | undefined;
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                code: string;
                language?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                value: number;
                max?: number | undefined;
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                action?: {
                    type: "open_url";
                    url: string;
                } | {
                    type: "continue_conversation";
                    context?: string | undefined;
                } | {
                    type: string;
                    params?: Record<string, any> | undefined;
                } | undefined;
                variant?: "ghost" | "primary" | "secondary" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                placeholder?: string | undefined;
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                options: (string | {
                    label: string;
                    value: string;
                })[];
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                description?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                tabs: import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    children: (import("@openuidev/lang-core").SubComponentOf<{
                        label?: string | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        title: string;
                        subtitle?: string | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        text: string;
                        muted?: boolean | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        label: string;
                        tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        label: string;
                        value: string | number;
                        delta?: string | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        columns: string[];
                        rows: (string | number | boolean | null)[][];
                        title?: string | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        items: string[];
                        ordered?: boolean | undefined;
                        title?: string | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        code: string;
                        language?: string | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        value: number;
                        max?: number | undefined;
                        label?: string | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        label: string;
                        action?: {
                            type: "open_url";
                            url: string;
                        } | {
                            type: "continue_conversation";
                            context?: string | undefined;
                        } | {
                            type: string;
                            params?: Record<string, any> | undefined;
                        } | undefined;
                        variant?: "ghost" | "primary" | "secondary" | undefined;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        label: string;
                        placeholder?: string | undefined;
                        value: import("@openuidev/lang-core").StateField<string | undefined>;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        label: string;
                        options: (string | {
                            label: string;
                            value: string;
                        })[];
                        value: import("@openuidev/lang-core").StateField<string | undefined>;
                    }> | import("@openuidev/lang-core").SubComponentOf<{
                        label: string;
                        checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                        description?: string | undefined;
                    }>)[];
                }>[];
                active: import("@openuidev/lang-core").StateField<string | undefined>;
            }>)[];
            title?: string | undefined;
            bordered?: boolean | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            tabs: import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                children: (import("@openuidev/lang-core").SubComponentOf<{
                    label?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    title: string;
                    subtitle?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    text: string;
                    muted?: boolean | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    value: string | number;
                    delta?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    columns: string[];
                    rows: (string | number | boolean | null)[][];
                    title?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    items: string[];
                    ordered?: boolean | undefined;
                    title?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    code: string;
                    language?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    value: number;
                    max?: number | undefined;
                    label?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    action?: {
                        type: "open_url";
                        url: string;
                    } | {
                        type: "continue_conversation";
                        context?: string | undefined;
                    } | {
                        type: string;
                        params?: Record<string, any> | undefined;
                    } | undefined;
                    variant?: "ghost" | "primary" | "secondary" | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    placeholder?: string | undefined;
                    value: import("@openuidev/lang-core").StateField<string | undefined>;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    options: (string | {
                        label: string;
                        value: string;
                    })[];
                    value: import("@openuidev/lang-core").StateField<string | undefined>;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                    description?: string | undefined;
                }>)[];
            }>[];
            active: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            tabs: import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                children: (import("@openuidev/lang-core").SubComponentOf<{
                    label?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    title: string;
                    subtitle?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    text: string;
                    muted?: boolean | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    value: string | number;
                    delta?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    columns: string[];
                    rows: (string | number | boolean | null)[][];
                    title?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    items: string[];
                    ordered?: boolean | undefined;
                    title?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    code: string;
                    language?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    value: number;
                    max?: number | undefined;
                    label?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    action?: {
                        type: "open_url";
                        url: string;
                    } | {
                        type: "continue_conversation";
                        context?: string | undefined;
                    } | {
                        type: string;
                        params?: Record<string, any> | undefined;
                    } | undefined;
                    variant?: "ghost" | "primary" | "secondary" | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    placeholder?: string | undefined;
                    value: import("@openuidev/lang-core").StateField<string | undefined>;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    options: (string | {
                        label: string;
                        value: string;
                    })[];
                    value: import("@openuidev/lang-core").StateField<string | undefined>;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                    description?: string | undefined;
                }>)[];
            }>[];
            active: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            text: string;
            muted?: boolean | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            text: string;
            muted?: boolean | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            value: string | number;
            delta?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            value: string | number;
            delta?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            columns: string[];
            rows: (string | number | boolean | null)[][];
            title?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            columns: string[];
            rows: (string | number | boolean | null)[][];
            title?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            items: string[];
            ordered?: boolean | undefined;
            title?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            items: string[];
            ordered?: boolean | undefined;
            title?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            code: string;
            language?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            code: string;
            language?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            value: number;
            max?: number | undefined;
            label?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            value: number;
            max?: number | undefined;
            label?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            action?: {
                type: "open_url";
                url: string;
            } | {
                type: "continue_conversation";
                context?: string | undefined;
            } | {
                type: string;
                params?: Record<string, any> | undefined;
            } | undefined;
            variant?: "ghost" | "primary" | "secondary" | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            action?: {
                type: "open_url";
                url: string;
            } | {
                type: "continue_conversation";
                context?: string | undefined;
            } | {
                type: string;
                params?: Record<string, any> | undefined;
            } | undefined;
            variant?: "ghost" | "primary" | "secondary" | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            placeholder?: string | undefined;
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            placeholder?: string | undefined;
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            options: (string | {
                label: string;
                value: string;
            })[];
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            options: (string | {
                label: string;
                value: string;
            })[];
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
            description?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
            description?: string | undefined;
        }>, unknown>>]>>;
        direction: z.ZodOptional<z.ZodEnum<{
            horizontal: "horizontal";
            vertical: "vertical";
        }>>;
        gap: z.ZodOptional<z.ZodEnum<{
            lg: "lg";
            md: "md";
            none: "none";
            sm: "sm";
        }>>;
    }, z.core.$strip>, string>;
    readonly Card: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        children: z.ZodArray<z.ZodUnion<readonly [z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            title: string;
            subtitle?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            title: string;
            subtitle?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            text: string;
            muted?: boolean | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            text: string;
            muted?: boolean | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            value: string | number;
            delta?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            value: string | number;
            delta?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            columns: string[];
            rows: (string | number | boolean | null)[][];
            title?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            columns: string[];
            rows: (string | number | boolean | null)[][];
            title?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            items: string[];
            ordered?: boolean | undefined;
            title?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            items: string[];
            ordered?: boolean | undefined;
            title?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            code: string;
            language?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            code: string;
            language?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            value: number;
            max?: number | undefined;
            label?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            value: number;
            max?: number | undefined;
            label?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            action?: {
                type: "open_url";
                url: string;
            } | {
                type: "continue_conversation";
                context?: string | undefined;
            } | {
                type: string;
                params?: Record<string, any> | undefined;
            } | undefined;
            variant?: "ghost" | "primary" | "secondary" | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            action?: {
                type: "open_url";
                url: string;
            } | {
                type: "continue_conversation";
                context?: string | undefined;
            } | {
                type: string;
                params?: Record<string, any> | undefined;
            } | undefined;
            variant?: "ghost" | "primary" | "secondary" | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            placeholder?: string | undefined;
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            placeholder?: string | undefined;
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            options: (string | {
                label: string;
                value: string;
            })[];
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            options: (string | {
                label: string;
                value: string;
            })[];
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
            description?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
            description?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            tabs: import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                children: (import("@openuidev/lang-core").SubComponentOf<{
                    label?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    title: string;
                    subtitle?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    text: string;
                    muted?: boolean | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    value: string | number;
                    delta?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    columns: string[];
                    rows: (string | number | boolean | null)[][];
                    title?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    items: string[];
                    ordered?: boolean | undefined;
                    title?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    code: string;
                    language?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    value: number;
                    max?: number | undefined;
                    label?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    action?: {
                        type: "open_url";
                        url: string;
                    } | {
                        type: "continue_conversation";
                        context?: string | undefined;
                    } | {
                        type: string;
                        params?: Record<string, any> | undefined;
                    } | undefined;
                    variant?: "ghost" | "primary" | "secondary" | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    placeholder?: string | undefined;
                    value: import("@openuidev/lang-core").StateField<string | undefined>;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    options: (string | {
                        label: string;
                        value: string;
                    })[];
                    value: import("@openuidev/lang-core").StateField<string | undefined>;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                    description?: string | undefined;
                }>)[];
            }>[];
            active: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            tabs: import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                children: (import("@openuidev/lang-core").SubComponentOf<{
                    label?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    title: string;
                    subtitle?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    text: string;
                    muted?: boolean | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    value: string | number;
                    delta?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    columns: string[];
                    rows: (string | number | boolean | null)[][];
                    title?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    items: string[];
                    ordered?: boolean | undefined;
                    title?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    code: string;
                    language?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    value: number;
                    max?: number | undefined;
                    label?: string | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    action?: {
                        type: "open_url";
                        url: string;
                    } | {
                        type: "continue_conversation";
                        context?: string | undefined;
                    } | {
                        type: string;
                        params?: Record<string, any> | undefined;
                    } | undefined;
                    variant?: "ghost" | "primary" | "secondary" | undefined;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    placeholder?: string | undefined;
                    value: import("@openuidev/lang-core").StateField<string | undefined>;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    options: (string | {
                        label: string;
                        value: string;
                    })[];
                    value: import("@openuidev/lang-core").StateField<string | undefined>;
                }> | import("@openuidev/lang-core").SubComponentOf<{
                    label: string;
                    checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                    description?: string | undefined;
                }>)[];
            }>[];
            active: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown>>]>>;
        title: z.ZodOptional<z.ZodString>;
        bordered: z.ZodOptional<z.ZodBoolean>;
    }, z.core.$strip>, string>;
    readonly Divider: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        label: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>, string>;
    readonly Tabs: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        tabs: z.ZodArray<z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            children: (import("@openuidev/lang-core").SubComponentOf<{
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                title: string;
                subtitle?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                text: string;
                muted?: boolean | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                value: string | number;
                delta?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                columns: string[];
                rows: (string | number | boolean | null)[][];
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                items: string[];
                ordered?: boolean | undefined;
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                code: string;
                language?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                value: number;
                max?: number | undefined;
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                action?: {
                    type: "open_url";
                    url: string;
                } | {
                    type: "continue_conversation";
                    context?: string | undefined;
                } | {
                    type: string;
                    params?: Record<string, any> | undefined;
                } | undefined;
                variant?: "ghost" | "primary" | "secondary" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                placeholder?: string | undefined;
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                options: (string | {
                    label: string;
                    value: string;
                })[];
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                description?: string | undefined;
            }>)[];
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            children: (import("@openuidev/lang-core").SubComponentOf<{
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                title: string;
                subtitle?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                text: string;
                muted?: boolean | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                value: string | number;
                delta?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                columns: string[];
                rows: (string | number | boolean | null)[][];
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                items: string[];
                ordered?: boolean | undefined;
                title?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                code: string;
                language?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                value: number;
                max?: number | undefined;
                label?: string | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                action?: {
                    type: "open_url";
                    url: string;
                } | {
                    type: "continue_conversation";
                    context?: string | undefined;
                } | {
                    type: string;
                    params?: Record<string, any> | undefined;
                } | undefined;
                variant?: "ghost" | "primary" | "secondary" | undefined;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                placeholder?: string | undefined;
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                options: (string | {
                    label: string;
                    value: string;
                })[];
                value: import("@openuidev/lang-core").StateField<string | undefined>;
            }> | import("@openuidev/lang-core").SubComponentOf<{
                label: string;
                checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
                description?: string | undefined;
            }>)[];
        }>, unknown>>>;
        active: z.ZodType<import("@openuidev/lang-core").StateField<string | undefined>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").StateField<string | undefined>, unknown>>;
    }, z.core.$strip>, string>;
    readonly Tab: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        label: z.ZodString;
        children: z.ZodArray<z.ZodUnion<readonly [z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            title: string;
            subtitle?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            title: string;
            subtitle?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            text: string;
            muted?: boolean | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            text: string;
            muted?: boolean | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            tone?: "danger" | "info" | "neutral" | "success" | "warning" | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            value: string | number;
            delta?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            value: string | number;
            delta?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            columns: string[];
            rows: (string | number | boolean | null)[][];
            title?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            columns: string[];
            rows: (string | number | boolean | null)[][];
            title?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            items: string[];
            ordered?: boolean | undefined;
            title?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            items: string[];
            ordered?: boolean | undefined;
            title?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            code: string;
            language?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            code: string;
            language?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            value: number;
            max?: number | undefined;
            label?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            value: number;
            max?: number | undefined;
            label?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label?: string | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            action?: {
                type: "open_url";
                url: string;
            } | {
                type: "continue_conversation";
                context?: string | undefined;
            } | {
                type: string;
                params?: Record<string, any> | undefined;
            } | undefined;
            variant?: "ghost" | "primary" | "secondary" | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            action?: {
                type: "open_url";
                url: string;
            } | {
                type: "continue_conversation";
                context?: string | undefined;
            } | {
                type: string;
                params?: Record<string, any> | undefined;
            } | undefined;
            variant?: "ghost" | "primary" | "secondary" | undefined;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            placeholder?: string | undefined;
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            placeholder?: string | undefined;
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            options: (string | {
                label: string;
                value: string;
            })[];
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            options: (string | {
                label: string;
                value: string;
            })[];
            value: import("@openuidev/lang-core").StateField<string | undefined>;
        }>, unknown>>, z.core.$ZodType<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
            description?: string | undefined;
        }>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").SubComponentOf<{
            label: string;
            checked: import("@openuidev/lang-core").StateField<boolean | undefined>;
            description?: string | undefined;
        }>, unknown>>]>>;
    }, z.core.$strip>, string>;
    readonly CardHeader: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        title: z.ZodString;
        subtitle: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>, string>;
    readonly TextContent: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        text: z.ZodString;
        muted: z.ZodOptional<z.ZodBoolean>;
    }, z.core.$strip>, string>;
    readonly Badge: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        label: z.ZodString;
        tone: z.ZodOptional<z.ZodEnum<{
            danger: "danger";
            info: "info";
            neutral: "neutral";
            success: "success";
            warning: "warning";
        }>>;
    }, z.core.$strip>, string>;
    readonly MetricCard: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        label: z.ZodString;
        value: z.ZodUnion<readonly [z.ZodString, z.ZodNumber]>;
        delta: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>, string>;
    readonly Table: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        columns: z.ZodArray<z.ZodString>;
        rows: z.ZodArray<z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodNumber, z.ZodBoolean, z.ZodNull]>>>;
        title: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>, string>;
    readonly List: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        items: z.ZodArray<z.ZodString>;
        ordered: z.ZodOptional<z.ZodBoolean>;
        title: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>, string>;
    readonly CodeBlock: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        code: z.ZodString;
        language: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>, string>;
    readonly ProgressBar: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        value: z.ZodNumber;
        max: z.ZodOptional<z.ZodNumber>;
        label: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>, string>;
    readonly Button: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        label: z.ZodString;
        action: z.ZodOptional<z.ZodUnion<readonly [z.ZodObject<{
            type: z.ZodLiteral<"open_url">;
            url: z.ZodString;
        }, z.core.$strip>, z.ZodObject<{
            type: z.ZodLiteral<"continue_conversation">;
            context: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>, z.ZodObject<{
            type: z.ZodString;
            params: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
        }, z.core.$strip>]>>;
        variant: z.ZodOptional<z.ZodEnum<{
            ghost: "ghost";
            primary: "primary";
            secondary: "secondary";
        }>>;
    }, z.core.$strip>, string>;
    readonly Input: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        label: z.ZodString;
        placeholder: z.ZodOptional<z.ZodString>;
        value: z.ZodType<import("@openuidev/lang-core").StateField<string | undefined>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").StateField<string | undefined>, unknown>>;
    }, z.core.$strip>, string>;
    readonly Select: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        label: z.ZodString;
        options: z.ZodArray<z.ZodUnion<readonly [z.ZodString, z.ZodObject<{
            label: z.ZodString;
            value: z.ZodString;
        }, z.core.$strip>]>>;
        value: z.ZodType<import("@openuidev/lang-core").StateField<string | undefined>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").StateField<string | undefined>, unknown>>;
    }, z.core.$strip>, string>;
    readonly Checkbox: import("@openuidev/lang-core").DefinedComponent<z.ZodObject<{
        label: z.ZodString;
        checked: z.ZodType<import("@openuidev/lang-core").StateField<boolean | undefined>, unknown, z.core.$ZodTypeInternals<import("@openuidev/lang-core").StateField<boolean | undefined>, unknown>>;
        description: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>, string>;
};
/**
 * The `openui-tui` component library. Pass this to `createParser`,
 * `createLibrary(...).extend(...)`, the renderer, and the prompt helper.
 */
export declare const openuiLibrary: Library<unknown>;
export declare const LIBRARY_COMPONENT_NAMES: string[];
export default openuiLibrary;
