import {
    JSXSemanticDependency,
} from "./JSXSemanticDependency";


export interface JSXSemanticDependencyContext {

    readonly file: string;

    readonly dependencies:
        readonly JSXSemanticDependency[];

    readonly valid: boolean;

}



export function createJSXSemanticDependencyContext(
    file: string,
    dependencies:
        readonly JSXSemanticDependency[] = [],
)
:
JSXSemanticDependencyContext
{

    return Object.freeze({

        file,

        dependencies:
            Object.freeze([
                ...dependencies ?? [],
            ]),

        valid: true,

    });

}