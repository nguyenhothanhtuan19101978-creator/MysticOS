/**
 * MysticOS
 *
 * MCK-EYE-INTELLIGENCE-002.3
 *
 * JSX Semantic Dataflow Analyzer
 *
 * Consumes the canonical JSX Semantic Tree from 002.1
 * and derives semantic dataflow without mutating it.
 *
 * Architectural rule:
 *
 * JSXSemanticTree is the canonical semantic source.
 *
 * Therefore:
 * - JSX EXPRESSION nodes produce EXPRESSION_FLOW.
 * - JSX attribute expressions are classified only into
 *   CALLBACK_FLOW / STATE_REFERENCE / EVENT_FLOW.
 * - Plain attribute values produce PROP_FLOW.
 *
 * This prevents duplicate expression-flow edges.
 */

import type { JSXSemanticNode } from "./JSXSemanticNode";

import type { JSXSemanticTree } from "./JSXSemanticTree";

import {
  createJSXSemanticDataflow,
  isJSXSemanticDataflow,
} from "./JSXSemanticDataflow";
import type { JSXSemanticDataflowType } from "./JSXSemanticDataflow";
import type { JSXSemanticDataflow } from "./JSXSemanticDataflow";

export interface JSXSemanticDataflowAnalysis {
    readonly file: string;
    readonly tree: JSXSemanticTree;
    readonly flows: readonly JSXSemanticDataflow[];

    readonly propFlows: readonly JSXSemanticDataflow[];
    readonly expressionFlows: readonly JSXSemanticDataflow[];
    readonly parentToChildFlows: readonly JSXSemanticDataflow[];
    readonly callbackFlows: readonly JSXSemanticDataflow[];
    readonly eventFlows: readonly JSXSemanticDataflow[];
    readonly stateReferences: readonly JSXSemanticDataflow[];

    readonly valid: boolean;
}

function isElement(
    node: JSXSemanticNode,
): boolean {
    return (
        node.type === "ELEMENT" ||
        node.type === "SELF_CLOSING_ELEMENT"
    );
}

function isComponent(
    node: JSXSemanticNode,
): boolean {
    return (
        isElement(node) &&
        (
            /^[A-Z]/.test(node.name) ||
            node.name.includes(".")
        )
    );
}

function isExpressionValue(
    value: string | null,
): boolean {
    if (!value) {
        return false;
    }

    return (
        value.startsWith("{") &&
        value.endsWith("}")
    );
}

function classifyExpression(
    expression: string,
): JSXSemanticDataflowType {
    if (
        /^handle[A-Z]/.test(expression) ||
        /^on[A-Z]/.test(expression) ||
        expression.includes("=>") ||
        expression.includes("function")
    ) {
        return "CALLBACK_FLOW";
    }

    if (
        /^set[A-Z]/.test(expression) ||
        /^dispatch\b/.test(expression)
    ) {
        return "STATE_REFERENCE";
    }

    return "EXPRESSION_FLOW";
}

function freezeFlows(
    flows: JSXSemanticDataflow[],
): readonly JSXSemanticDataflow[] {
    const unique =
        new Map<string, JSXSemanticDataflow>();

    for (
        const flow of flows
    ) {
        unique.set(
            flow.id,
            flow,
        );
    }

    return Object.freeze([
        ...unique.values(),
    ]);
}

function createFlow(
    type: JSXSemanticDataflowType,
    source: JSXSemanticNode,
    targetId: string,
    label: string,
    metadata: Readonly<Record<string, string>> = {},
): JSXSemanticDataflow {
    return createJSXSemanticDataflow(
        type,
        source.id,
        targetId,
        source.file,
        label,
        metadata,
    );
}

export class JSXSemanticDataflowAnalyzer {

    analyze(
        tree: JSXSemanticTree,
    ): JSXSemanticDataflowAnalysis {

        const nodes =
            Object.values(tree.nodes);

        const nodeById =
            new Map(
                nodes.map(
                    node => [
                        node.id,
                        node,
                    ] as const,
                ),
            );

        const flows:
            JSXSemanticDataflow[] = [];

        /*
         * ------------------------------------------------------------
         * ELEMENT / ATTRIBUTE DATAFLOW
         * ------------------------------------------------------------
         */

        for (
            const node of nodes
        ) {

            if (
                !isElement(node)
            ) {
                continue;
            }

            for (
                const attribute of node.attributes
            ) {

                if (
                    attribute.value === null
                ) {
                    continue;
                }

                /*
                 * Plain JSX attribute value.
                 *
                 * Example:
                 *
                 * <RealityShell mode="active" />
                 *
                 * This is a PROP_FLOW.
                 */
                if (
                    !isExpressionValue(
                        attribute.value,
                    )
                ) {

                    flows.push(
                        createFlow(
                            "PROP_FLOW",
                            node,
                            node.id,
                            "prop-value",
                            {
                                prop:
                                    attribute.name,

                                value:
                                    attribute.value,
                            },
                        ),
                    );

                    continue;
                }

                /*
                 * JSX expression attribute.
                 *
                 * Example:
                 *
                 * visible={isVisible}
                 * onActivate={handleActivate}
                 *
                 * The canonical JSX expression itself is represented
                 * by an EXPRESSION node in JSXSemanticTree.
                 *
                 * Therefore we must NOT create another generic
                 * EXPRESSION_FLOW here.
                 *
                 * Only semantic classifications specific to the
                 * attribute are emitted.
                 */

                const expression =
                    attribute.value
                        .slice(1, -1)
                        .trim();

                const classified =
                    classifyExpression(
                        expression,
                    );

                /*
                 * Callback / state classification.
                 *
                 * Generic EXPRESSION_FLOW is deliberately excluded
                 * because the canonical EXPRESSION node below owns it.
                 */
                if (
                    classified === "CALLBACK_FLOW" ||
                    classified === "STATE_REFERENCE"
                ) {

                    flows.push(
                        createFlow(
                            classified,
                            node,
                            node.id,
                            classified ===
                                "CALLBACK_FLOW"
                                ? "callback-flow"
                                : "state-reference",
                            {
                                prop:
                                    attribute.name,

                                expression,
                            },
                        ),
                    );
                }

                /*
                 * Event binding is an independent semantic relation.
                 *
                 * Example:
                 *
                 * onClick={handleClick}
                 */
                if (
                    /^on[A-Z]/.test(
                        attribute.name,
                    )
                ) {

                    flows.push(
                        createFlow(
                            "EVENT_FLOW",
                            node,
                            node.id,
                            "event-binding",
                            {
                                event:
                                    attribute.name,

                                expression,
                            },
                        ),
                    );
                }
            }

            /*
             * --------------------------------------------------------
             * COMPONENT PARENT -> CHILD DATAFLOW
             * --------------------------------------------------------
             */

            if (
                node.parentId !== null
            ) {

                const parent =
                    nodeById.get(
                        node.parentId,
                    );

                if (
                    parent &&
                    isComponent(parent) &&
                    isComponent(node)
                ) {

                    flows.push(
                        createFlow(
                            "PARENT_TO_CHILD_FLOW",
                            parent,
                            node.id,
                            "component-data-flow",
                            {
                                parent:
                                    parent.name,

                                child:
                                    node.name,
                            },
                        ),
                    );
                }
            }
        }

        /*
         * ------------------------------------------------------------
         * CANONICAL JSX EXPRESSION DATAFLOW
         * ------------------------------------------------------------
         *
         * Every JSXSemanticNode with type EXPRESSION is the canonical
         * source of generic EXPRESSION_FLOW.
         *
         * This is the only place where generic EXPRESSION_FLOW is
         * emitted.
         */

        for (
    const node of nodes
) {

    if (
        node.type !== "EXPRESSION" ||
        node.parentId === null
    ) {
        continue;
    }

    const expression =
        node.expression ?? "";

    const classified =
        classifyExpression(
            expression,
        );

    if (
        classified === "EXPRESSION_FLOW"
    ) {
        flows.push(
            createFlow(
                "EXPRESSION_FLOW",
                node,
                node.parentId,
                "expression-value-flow",
                {
                    expression,
                },
            ),
        );
    }
}

        /*
         * ------------------------------------------------------------
         * IMMUTABLE FLOW SNAPSHOT
         * ------------------------------------------------------------
         */

        const frozenFlows =
            freezeFlows(
                flows,
            );

        const propFlows =
            Object.freeze(
                frozenFlows.filter(
                    flow =>
                        flow.type ===
                        "PROP_FLOW",
                ),
            );

        const expressionFlows =
            Object.freeze(
                frozenFlows.filter(
                    flow =>
                        flow.type ===
                        "EXPRESSION_FLOW",
                ),
            );

        const parentToChildFlows =
            Object.freeze(
                frozenFlows.filter(
                    flow =>
                        flow.type ===
                        "PARENT_TO_CHILD_FLOW",
                ),
            );

        const callbackFlows =
            Object.freeze(
                frozenFlows.filter(
                    flow =>
                        flow.type ===
                        "CALLBACK_FLOW",
                ),
            );

        const eventFlows =
            Object.freeze(
                frozenFlows.filter(
                    flow =>
                        flow.type ===
                        "EVENT_FLOW",
                ),
            );

        const stateReferences =
            Object.freeze(
                frozenFlows.filter(
                    flow =>
                        flow.type ===
                        "STATE_REFERENCE",
                ),
            );

        return Object.freeze({
            file:
                tree.file,

            tree,

            flows:
                frozenFlows,

            propFlows,

            expressionFlows,

            parentToChildFlows,

            callbackFlows,

            eventFlows,

            stateReferences,

            valid:
                this.validate(
                    tree,
                    frozenFlows,
                ),
        });
    }

    private validate(
        tree: JSXSemanticTree,
        flows:
            readonly JSXSemanticDataflow[],
    ): boolean {

        if (
            !tree ||
            typeof tree.file !== "string"
        ) {
            return false;
        }

        const nodeIds =
            new Set(
                Object.keys(
                    tree.nodes,
                ),
            );

        for (
            const flow of flows
        ) {

            if (
                !isJSXSemanticDataflow(
                    flow,
                )
            ) {
                return false;
            }

            if (
                !nodeIds.has(
                    flow.sourceId,
                )
            ) {
                return false;
            }

            if (
                !nodeIds.has(
                    flow.targetId,
                )
            ) {
                return false;
            }
        }

        return true;
    }
}