import ts from "typescript";

import type { JSXSemanticNode } from "./JSXSemanticNode";
import type { JSXSemanticAttribute } from "./JSXSemanticNode";

export interface JSXSemanticTree {
    readonly file: string;
    readonly roots: readonly string[];
    readonly nodes: Readonly<Record<string, JSXSemanticNode>>;
}

function getTagName(tagName: ts.JsxOpeningLikeElement["tagName"]): string {
    return tagName.getText();
}

function getAttributes(
    attributes: ts.JsxAttributes,
): readonly JSXSemanticAttribute[] {
    return attributes.properties.map(property => {
        if (ts.isJsxAttribute(property)) {
            return {
                name: property.name.getText(),
                value: property.initializer
                    ? property.initializer.getText()
                    : null,
            };
        }

        return {
            name: property.name.getText(),
            value: property.getText(),
        };
    });
}

export function createJSXSemanticTree(
    file: string,
    source: string,
): JSXSemanticTree {
    const sourceFile = ts.createSourceFile(
        file,
        source,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX,
    );

    const nodes: Record<string, JSXSemanticNode> = {};
    const roots: string[] = [];

    let sequence = 0;

    const nextId = (): string =>
        `jsx-${sequence++}`;

    const register = (
        node: JSXSemanticNode,
        parentId: string | null,
    ): string => {
        nodes[node.id] = node;

        if (parentId === null) {
            roots.push(node.id);
        }

        return node.id;
    };

    const visit = (
        node: ts.Node,
        parentId: string | null,
    ): string | null => {
        if (ts.isJsxElement(node)) {
            const id = nextId();
            const childIds: string[] = [];

            const semantic: JSXSemanticNode = {
                id,
                type: "ELEMENT",
                name: getTagName(
                    node.openingElement.tagName,
                ),
                file,
                parentId,
                children: childIds,
                attributes: getAttributes(
                    node.openingElement.attributes,
                ),
                text: null,
                expression: null,
                start: node.getStart(sourceFile),
                end: node.getEnd(),
            };

            register(
                semantic,
                parentId,
            );

            for (
                const attribute
                of node.openingElement.attributes.properties
            ) {
                if (
                    ts.isJsxAttribute(attribute) &&
                    attribute.initializer &&
                    ts.isJsxExpression(
                        attribute.initializer,
                    )
                ) {
                    const expressionId =
                        visit(
                            attribute.initializer,
                            id,
                        );

                    if (
                        expressionId !== null
                    ) {
                        childIds.push(
                            expressionId,
                        );
                    }
                }
            }

            for (
                const child
                of node.children
            ) {
                const childId =
                    visit(
                        child,
                        id,
                    );

                if (
                    childId !== null
                ) {
                    childIds.push(
                        childId,
                    );
                }
            }

            nodes[id] = {
                ...semantic,
                children:
                    Object.freeze(
                        [...childIds],
                    ),
            };

            return id;
        }

        if (
            ts.isJsxSelfClosingElement(node)
        ) {
            const id = nextId();
            const childIds: string[] = [];

            const semantic: JSXSemanticNode = {
                id,
                type: "SELF_CLOSING_ELEMENT",
                name: getTagName(
                    node.tagName,
                ),
                file,
                parentId,
                children: childIds,
                attributes:
                    getAttributes(
                        node.attributes,
                    ),
                text: null,
                expression: null,
                start: node.getStart(
                    sourceFile,
                ),
                end: node.getEnd(),
            };

            register(
                semantic,
                parentId,
            );

            for (
                const attribute
                of node.attributes.properties
            ) {
                if (
                    ts.isJsxAttribute(attribute) &&
                    attribute.initializer &&
                    ts.isJsxExpression(
                        attribute.initializer,
                    )
                ) {
                    const expressionId =
                        visit(
                            attribute.initializer,
                            id,
                        );

                    if (
                        expressionId !== null
                    ) {
                        childIds.push(
                            expressionId,
                        );
                    }
                }
            }

            nodes[id] = {
                ...semantic,
                children:
                    Object.freeze(
                        [...childIds],
                    ),
            };

            return id;
        }

        if (
            ts.isJsxFragment(node)
        ) {
            const id = nextId();
            const childIds: string[] = [];

            const semantic: JSXSemanticNode = {
                id,
                type: "FRAGMENT",
                name: "Fragment",
                file,
                parentId,
                children: childIds,
                attributes: [],
                text: null,
                expression: null,
                start: node.getStart(
                    sourceFile,
                ),
                end: node.getEnd(),
            };

            register(
                semantic,
                parentId,
            );

            for (
                const child
                of node.children
            ) {
                const childId =
                    visit(
                        child,
                        id,
                    );

                if (
                    childId !== null
                ) {
                    childIds.push(
                        childId,
                    );
                }
            }

            nodes[id] = {
                ...semantic,
                children:
                    Object.freeze(
                        [...childIds],
                    ),
            };

            return id;
        }

        if (
            ts.isJsxText(node)
        ) {
            const text =
                node
                    .getText(
                        sourceFile,
                    )
                    .trim();

            if (!text) {
                return null;
            }

            return register(
                {
                    id: nextId(),
                    type: "TEXT",
                    name: "JSXText",
                    file,
                    parentId,
                    children: [],
                    attributes: [],
                    text,
                    expression: null,
                    start: node.getStart(
                        sourceFile,
                    ),
                    end: node.getEnd(),
                },
                parentId,
            );
        }

        if (
            ts.isJsxExpression(node)
        ) {
            return register(
                {
                    id: nextId(),
                    type: "EXPRESSION",
                    name: "JSXExpression",
                    file,
                    parentId,
                    children: [],
                    attributes: [],
                    text: null,
                    expression:
                        node.expression
                            ?.getText(
                                sourceFile,
                            ) ?? null,
                    start: node.getStart(
                        sourceFile,
                    ),
                    end: node.getEnd(),
                },
                parentId,
            );
        }

        return null;
    };

    const visitSource = (
        node: ts.Node,
    ): void => {
        if (
            ts.isJsxElement(node) ||
            ts.isJsxSelfClosingElement(node) ||
            ts.isJsxFragment(node)
        ) {
            visit(
                node,
                null,
            );

            return;
        }

        node.forEachChild(
            visitSource,
        );
    };

    visitSource(
        sourceFile,
    );

    return Object.freeze({
        file,
        roots:
            Object.freeze(
                [...roots],
            ),
        nodes:
            Object.freeze(
                {...nodes},
            ),
    });
}

export function isJSXSemanticTree(
    tree: JSXSemanticTree,
): boolean {
    if (!tree.file) {
        return false;
    }

    for (
        const rootId
        of tree.roots
    ) {
        const root =
            tree.nodes[rootId];

        if (
            !root ||
            root.parentId !== null
        ) {
            return false;
        }
    }

    for (
        const node
        of Object.values(
            tree.nodes,
        )
    ) {
        if (
            node.parentId !== null
        ) {
            const parent =
                tree.nodes[
                    node.parentId
                ];

            if (!parent) {
                return false;
            }

            if (
                !parent.children.includes(
                    node.id,
                )
            ) {
                return false;
            }
        }

        for (
            const childId
            of node.children
        ) {
            const child =
                tree.nodes[
                    childId
                ];

            if (
                !child ||
                child.parentId !== node.id
            ) {
                return false;
            }
        }
    }

    return true;
}

