/**
 * MysticOS
 *
 * MCK-EYE-INTELLIGENCE-002.2
 *
 * Semantic Relationship Context.
 */

import {
  JSXSemanticRelationshipAnalyzer,
} from "./JSXSemanticRelationshipAnalyzer";
import type { JSXSemanticRelationshipAnalysis } from "./JSXSemanticRelationshipAnalyzer";

import type { JSXSemanticTree } from "./JSXSemanticTree";

export interface JSXSemanticRelationshipContext {
    readonly file: string;
    readonly analysis: JSXSemanticRelationshipAnalysis;

    readonly relationshipCount: number;
    readonly parentChildCount: number;
    readonly containsCount: number;
    readonly componentUsageCount: number;
    readonly propBindingCount: number;
    readonly expressionBindingCount: number;
    readonly rendersCount: number;

    readonly valid: boolean;
}

export function createJSXSemanticRelationshipContext(
    tree: JSXSemanticTree,
): JSXSemanticRelationshipContext {
    const analysis =
        new JSXSemanticRelationshipAnalyzer()
            .analyze(tree);

    return Object.freeze({
        file: tree.file,

        analysis,

        relationshipCount:
            analysis.relationships.length,

        parentChildCount:
            analysis.parentChild.length,

        containsCount:
            analysis.contains.length,

        componentUsageCount:
            analysis.componentUsage.length,

        propBindingCount:
            analysis.propBindings.length,

        expressionBindingCount:
            analysis.expressionBindings.length,

        rendersCount:
            analysis.renders.length,

        valid:
            analysis.valid,
    });
}
