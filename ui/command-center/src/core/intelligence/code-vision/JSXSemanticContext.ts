import {
  JSXSemanticAnalyzer,
} from "./JSXSemanticAnalyzer";
import type { JSXSemanticAnalysis } from "./JSXSemanticAnalyzer";

export interface JSXSemanticContext {
    readonly file: string;
    readonly analysis: JSXSemanticAnalysis;
    readonly rootCount: number;
    readonly elementCount: number;
    readonly componentCount: number;
    readonly expressionCount: number;
    readonly valid: boolean;
}

export function createJSXSemanticContext(
    file: string,
    source: string,
): JSXSemanticContext {
    const analysis =
        new JSXSemanticAnalyzer().analyze(
            file,
            source,
        );

    return Object.freeze({
        file,
        analysis,
        rootCount: analysis.tree.roots.length,
        elementCount: analysis.elements.length,
        componentCount: analysis.components.length,
        expressionCount: analysis.expressions.length,
        valid: analysis.valid,
    });
}
