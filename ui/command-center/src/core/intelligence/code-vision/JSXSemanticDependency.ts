export type JSXSemanticDependencyType =
    | "PROP_DEPENDENCY"
    | "STATE_DEPENDENCY"
    | "CALLBACK_DEPENDENCY"
    | "EVENT_DEPENDENCY"
    | "EXPRESSION_DEPENDENCY";


export interface JSXSemanticDependency {

    readonly id: string;

    readonly type:
        JSXSemanticDependencyType;

    readonly sourceId: string;

    readonly targetId: string;

    readonly file: string;

    readonly label: string;

    readonly metadata:
        Readonly<Record<string,string>>;
}


export function createJSXSemanticDependency(
    type: JSXSemanticDependencyType,
    sourceId: string,
    targetId: string,
    file: string,
    label: string,
    metadata:
        Readonly<Record<string,string>> = {},
): JSXSemanticDependency {


    return Object.freeze({

        id:[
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

        metadata:Object.freeze({
            ...metadata,
        }),

    });

}