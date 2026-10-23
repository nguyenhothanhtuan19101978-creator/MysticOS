/**
 * MysticOS
 *
 * MCK-EYE-INTELLIGENCE-002.2
 *
 * JSX Semantic Relationship Analyzer
 *
 * Consumes the canonical JSX Semantic Tree from 002.1
 * and derives semantic relationships without mutating it.
 */

import type { JSXSemanticNode } from "./JSXSemanticNode";

import type { JSXSemanticTree } from "./JSXSemanticTree";

import {
  createJSXSemanticRelationship,
  isJSXSemanticRelationship,
} from "./JSXSemanticRelationship";
import type { JSXSemanticRelationshipType } from "./JSXSemanticRelationship";
import type { JSXSemanticRelationship } from "./JSXSemanticRelationship";

export interface JSXSemanticRelationshipAnalysis {
    readonly file: string;
    readonly tree: JSXSemanticTree;
    readonly relationships: readonly JSXSemanticRelationship[];
    readonly parentChild: readonly JSXSemanticRelationship[];
    readonly contains: readonly JSXSemanticRelationship[];
    readonly componentUsage: readonly JSXSemanticRelationship[];
    readonly propBindings: readonly JSXSemanticRelationship[];
    readonly expressionBindings: readonly JSXSemanticRelationship[];
    readonly renders: readonly JSXSemanticRelationship[];
    readonly valid: boolean;
}

function isElementNode(
    node: JSXSemanticNode,
): boolean {
    return (
        node.type === "ELEMENT" ||
        node.type === "SELF_CLOSING_ELEMENT"
    );
}

function isComponentNode(
    node: JSXSemanticNode,
): boolean {
    return (
        isElementNode(node) &&
        (
            /^[A-Z]/.test(node.name) ||
            node.name.includes(".")
        )
    );
}

function relationshipKey(
    relationship: JSXSemanticRelationship,
): string {
    return relationship.id;
}

function freezeRelationships(
    relationships: JSXSemanticRelationship[],
): readonly JSXSemanticRelationship[] {
    const unique =
        new Map<string, JSXSemanticRelationship>();

    for (
        const relationship of relationships
    ) {
        unique.set(
            relationshipKey(relationship),
            relationship,
        );
    }

    return Object.freeze([
        ...unique.values(),
    ]);
}

function createRelationship(
    type: JSXSemanticRelationshipType,
    source: JSXSemanticNode,
    targetId: string,
    label: string,
    metadata: Readonly<Record<string, string>> = {},
): JSXSemanticRelationship {
    return createJSXSemanticRelationship(
        type,
        source,
        targetId,
        label,
        metadata,
    );
}

export class JSXSemanticRelationshipAnalyzer {

    analyze(
        tree: JSXSemanticTree,
    ): JSXSemanticRelationshipAnalysis {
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

        const relationships:
            JSXSemanticRelationship[] = [];

        for (
            const node of nodes
        ) {
            /*
             * Structural relationships are restricted to
             * JSX element -> JSX element boundaries.
             *
             * Expressions are semantic bindings, not
             * structural parent-child relationships.
             */
            if (
                isElementNode(node) &&
                node.parentId !== null
            ) {
                const parent =
                    nodeById.get(node.parentId);

                if (
                    parent &&
                    isElementNode(parent)
                ) {
                    relationships.push(
                        createRelationship(
                            "PARENT_CHILD",
                            node,
                            parent.id,
                            "parent-child",
                        ),
                    );

                    relationships.push(
                        createRelationship(
                            "CONTAINS",
                            node,
                            parent.id,
                            "contained-by",
                        ),
                    );
                }
            }

            /*
             * Component usage identifies semantic component
             * nodes independently from structural relations.
             */
            if (
                isComponentNode(node)
            ) {
                relationships.push(
                    createRelationship(
                        "COMPONENT_USAGE",
                        node,
                        node.id,
                        "component-usage",
                        {
                            component:
                                node.name,
                        },
                    ),
                );
            }

            /*
             * Every JSX attribute remains a prop binding.
             * Expression-valued attributes are additionally
             * represented through EXPRESSION_BINDING below.
             */
            for (
                const attribute of node.attributes
            ) {
                relationships.push(
                    createRelationship(
                        "PROP_BINDING",
                        node,
                        `${node.id}:prop:${attribute.name}`,
                        "prop-binding",
                        {
                            prop:
                                attribute.name,

                            value:
                                attribute.value ??
                                "",
                        },
                    ),
                );
            }

            /*
             * Expressions are deliberately isolated from
             * structural containment.
             */
            if (
                node.type === "EXPRESSION"
            ) {
                if (
                    node.parentId !== null
                ) {
                    relationships.push(
                        createRelationship(
                            "EXPRESSION_BINDING",
                            node,
                            node.parentId,
                            "expression-binding",
                            {
                                expression:
                                    node.expression ??
                                    "",
                            },
                        ),
                    );
                }
            }
        }

        /*
         * Render relationships exist only between component
         * nodes and component children.
         */
        for (
            const node of nodes
        ) {
            if (
                !isComponentNode(node)
            ) {
                continue;
            }

            for (
                const childId of node.children
            ) {
                const child =
                    nodeById.get(childId);

                if (
                    child &&
                    isComponentNode(child)
                ) {
                    relationships.push(
                        createRelationship(
                            "RENDERS",
                            node,
                            child.id,
                            "renders",
                            {
                                component:
                                    child.name,
                            },
                        ),
                    );
                }
            }
        }

        const frozenRelationships =
            freezeRelationships(
                relationships,
            );

        const parentChild =
            Object.freeze(
                frozenRelationships.filter(
                    relationship =>
                        relationship.type ===
                        "PARENT_CHILD",
                ),
            );

        const contains =
            Object.freeze(
                frozenRelationships.filter(
                    relationship =>
                        relationship.type ===
                        "CONTAINS",
                ),
            );

        const componentUsage =
            Object.freeze(
                frozenRelationships.filter(
                    relationship =>
                        relationship.type ===
                        "COMPONENT_USAGE",
                ),
            );

        const propBindings =
            Object.freeze(
                frozenRelationships.filter(
                    relationship =>
                        relationship.type ===
                        "PROP_BINDING",
                ),
            );

        const expressionBindings =
            Object.freeze(
                frozenRelationships.filter(
                    relationship =>
                        relationship.type ===
                        "EXPRESSION_BINDING",
                ),
            );

        const renders =
            Object.freeze(
                frozenRelationships.filter(
                    relationship =>
                        relationship.type ===
                        "RENDERS",
                ),
            );

        return Object.freeze({
            file: tree.file,
            tree,

            relationships:
                frozenRelationships,

            parentChild,

            contains,

            componentUsage,

            propBindings,

            expressionBindings,

            renders,

            valid:
                this.validate(
                    tree,
                    frozenRelationships,
                ),
        });
    }

    private validate(
        tree: JSXSemanticTree,
        relationships:
            readonly JSXSemanticRelationship[],
    ): boolean {
        if (
            !tree ||
            typeof tree.file !== "string"
        ) {
            return false;
        }

        const nodeIds =
            new Set(
                Object.keys(tree.nodes),
            );

        const nodeById =
            new Map(
                Object.values(tree.nodes)
                    .map(
                        node => [
                            node.id,
                            node,
                        ] as const,
                    ),
            );

        for (
            const relationship of relationships
        ) {
            if (
                !isJSXSemanticRelationship(
                    relationship,
                )
            ) {
                return false;
            }

            if (
                !nodeIds.has(
                    relationship.sourceId,
                )
            ) {
                return false;
            }

            if (
                relationship.type ===
                    "PARENT_CHILD" ||
                relationship.type ===
                    "CONTAINS"
            ) {
                if (
                    !nodeIds.has(
                        relationship.targetId,
                    )
                ) {
                    return false;
                }

                const source =
                    nodeById.get(
                        relationship.sourceId,
                    );

                const target =
                    nodeById.get(
                        relationship.targetId,
                    );

                if (
                    !source ||
                    !target ||
                    !isElementNode(source) ||
                    !isElementNode(target)
                ) {
                    return false;
                }
            }

            if (
                relationship.type ===
                    "COMPONENT_USAGE" &&
                !nodeIds.has(
                    relationship.sourceId,
                )
            ) {
                return false;
            }

            if (
                relationship.type ===
                    "EXPRESSION_BINDING" &&
                !nodeIds.has(
                    relationship.targetId,
                )
            ) {
                return false;
            }

            if (
                relationship.type ===
                    "RENDERS" &&
                !nodeIds.has(
                    relationship.targetId,
                )
            ) {
                return false;
            }
        }

        return true;
    }
}
