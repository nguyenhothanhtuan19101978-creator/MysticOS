export type JSXSemanticNodeType =
    | "ELEMENT"
    | "SELF_CLOSING_ELEMENT"
    | "FRAGMENT"
    | "TEXT"
    | "EXPRESSION";

export interface JSXSemanticAttribute {
    readonly name: string;
    readonly value: string | null;
}

export interface JSXSemanticNode {
    readonly id: string;
    readonly type: JSXSemanticNodeType;
    readonly name: string;
    readonly file: string;
    readonly parentId: string | null;
    readonly children: readonly string[];
    readonly attributes: readonly JSXSemanticAttribute[];
    readonly text: string | null;
    readonly expression: string | null;
    readonly start: number;
    readonly end: number;
}
