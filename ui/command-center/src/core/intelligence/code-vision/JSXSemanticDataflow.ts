export type JSXSemanticDataflowType =
    | "PROP_FLOW"
    | "EXPRESSION_FLOW"
    | "PARENT_TO_CHILD_FLOW"
    | "CALLBACK_FLOW"
    | "EVENT_FLOW"
    | "STATE_REFERENCE";

export interface JSXSemanticDataflow {
    readonly id: string;
    readonly type: JSXSemanticDataflowType;
    readonly sourceId: string;
    readonly targetId: string;
    readonly file: string;
    readonly label: string;
    readonly metadata: Readonly<Record<string, string>>;
}

export function createJSXSemanticDataflow(
    type: JSXSemanticDataflowType,
    sourceId: string,
    targetId: string,
    file: string,
    label: string,
    metadata: Readonly<Record<string, string>> = {},
): JSXSemanticDataflow {
    return Object.freeze({
        id: [
            type,
            sourceId,
            targetId,
            label,
        ].join(":"),
        type,
        sourceId,
        targetId,
        file,
        label,
        metadata: Object.freeze({
            ...metadata,
        }),
    });
}

export function isJSXSemanticDataflow(
    value: unknown,
): value is JSXSemanticDataflow {
    if (
        !value ||
        typeof value !== "object"
    ) {
        return false;
    }

    const flow =
        value as JSXSemanticDataflow;

    return (
        typeof flow.id === "string" &&
        typeof flow.type === "string" &&
        typeof flow.sourceId === "string" &&
        typeof flow.targetId === "string" &&
        typeof flow.file === "string" &&
        typeof flow.label === "string" &&
        typeof flow.metadata === "object"
    );
}
