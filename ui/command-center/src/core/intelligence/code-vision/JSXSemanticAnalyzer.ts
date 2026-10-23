import type { JSXSemanticNode } from "./JSXSemanticNode";

import {
  createJSXSemanticTree,
  isJSXSemanticTree,
} from "./JSXSemanticTree";
import type { JSXSemanticTree } from "./JSXSemanticTree";

export interface JSXSemanticAnalysis {
    readonly file: string;
    readonly tree: JSXSemanticTree;
    readonly elements: readonly JSXSemanticNode[];
    readonly components: readonly JSXSemanticNode[];
    readonly expressions: readonly JSXSemanticNode[];
    readonly valid: boolean;
}

function isComponentName(name: string): boolean {
    return /^[A-Z]/.test(name) || name.includes(".");
}

export class JSXSemanticAnalyzer {
    analyze(
        file: string,
        source: string,
    ): JSXSemanticAnalysis {
        const tree = createJSXSemanticTree(
            file,
            source,
        );

        const nodes = Object.values(tree.nodes);

        return Object.freeze({
            file,
            tree,
            elements: Object.freeze(
                nodes.filter(
                    node =>
                        node.type === "ELEMENT" ||
                        node.type === "SELF_CLOSING_ELEMENT",
                ),
            ),
            components: Object.freeze(
                nodes.filter(
                    node =>
                        (
                            node.type === "ELEMENT" ||
                            node.type === "SELF_CLOSING_ELEMENT"
                        ) &&
                        isComponentName(node.name),
                ),
            ),
            expressions: Object.freeze(
                nodes.filter(
                    node =>
                        node.type === "EXPRESSION",
                ),
            ),
            valid: isJSXSemanticTree(tree),
        });
    }
}
