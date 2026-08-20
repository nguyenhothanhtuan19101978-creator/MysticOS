import {
  JSXSemanticDataflowAnalyzer,
} from "./JSXSemanticDataflowAnalyzer";
import type { JSXSemanticDataflowAnalysis } from "./JSXSemanticDataflowAnalyzer";

import type { JSXSemanticTree } from "./JSXSemanticTree";

export interface JSXSemanticDataflowContext {
    readonly file: string;
    readonly analysis: JSXSemanticDataflowAnalysis;

    readonly flowCount: number;
    readonly propFlowCount: number;
    readonly expressionFlowCount: number;
    readonly parentToChildFlowCount: number;
    readonly callbackFlowCount: number;
    readonly eventFlowCount: number;
    readonly stateReferenceCount: number;

    readonly valid: boolean;
}

export function createJSXSemanticDataflowContext(
    tree: JSXSemanticTree,
): JSXSemanticDataflowContext {

    const analysis =
        new JSXSemanticDataflowAnalyzer()
            .analyze(tree);

    return Object.freeze({
        file: tree.file,
        analysis,

        flowCount:
            analysis.flows.length,

        propFlowCount:
            analysis.propFlows.length,

        expressionFlowCount:
            analysis.expressionFlows.length,

        parentToChildFlowCount:
            analysis.parentToChildFlows.length,

        callbackFlowCount:
            analysis.callbackFlows.length,

        eventFlowCount:
            analysis.eventFlows.length,

        stateReferenceCount:
            analysis.stateReferences.length,

        valid:
            analysis.valid,
    });
}
