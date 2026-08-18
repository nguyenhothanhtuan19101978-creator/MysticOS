/**
 * MysticOS
 *
 * MCK-EYE-INTELLIGENCE-002.2
 *
 * JSX Semantic Relationship Intelligence
 *
 * Derives immutable semantic relationships from the
 * canonical MCK-EYE-INTELLIGENCE-002.1 JSX Semantic Tree.
 *
 * Architectural rules:
 * - Does not parse source independently.
 * - Does not mutate JSXSemanticTree.
 * - Does not modify JSXSemanticNode.
 * - Does not modify ComponentRelationshipGraph.
 * - Produces derived semantic evidence only.
 * - Remains independent from React runtime concerns.
 */

import {
    JSXSemanticNode,
} from "./JSXSemanticNode";

export type JSXSemanticRelationshipType =
    | "PARENT_CHILD"
    | "CONTAINS"
    | "COMPONENT_USAGE"
    | "PROP_BINDING"
    | "EXPRESSION_BINDING"
    | "RENDERS";

export interface JSXSemanticRelationship {
    readonly id: string;
    readonly type: JSXSemanticRelationshipType;
    readonly sourceId: string;
    readonly targetId: string;
    readonly file: string;
    readonly label: string;
    readonly metadata: Readonly<Record<string, string>>;
}

export function createJSXSemanticRelationship(
    type: JSXSemanticRelationshipType,
    source: JSXSemanticNode,
    targetId: string,
    label: string,
    metadata: Readonly<Record<string, string>> = {},
): JSXSemanticRelationship {
    const id =
        `${type}:${source.id}:${targetId}`;

    return Object.freeze({
        id,
        type,
        sourceId: source.id,
        targetId,
        file: source.file,
        label,
        metadata: Object.freeze({
            ...metadata,
        }),
    });
}

export function isJSXSemanticRelationship(
    value: unknown,
): value is JSXSemanticRelationship {
    if (
        typeof value !== "object" ||
        value === null
    ) {
        return false;
    }

    const relationship =
        value as JSXSemanticRelationship;

    return (
        typeof relationship.id === "string" &&
        typeof relationship.type === "string" &&
        typeof relationship.sourceId === "string" &&
        typeof relationship.targetId === "string" &&
        typeof relationship.file === "string" &&
        typeof relationship.label === "string" &&
        typeof relationship.metadata === "object" &&
        relationship.metadata !== null
    );
}
