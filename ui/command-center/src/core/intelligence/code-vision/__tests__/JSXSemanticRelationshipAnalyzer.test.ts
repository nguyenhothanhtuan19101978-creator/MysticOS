import {
    describe,
    expect,
    it,
} from "vitest";

import {
    JSXSemanticAnalyzer,
} from "../JSXSemanticAnalyzer";

import {
    JSXSemanticRelationshipAnalyzer,
} from "../JSXSemanticRelationshipAnalyzer";

import {
    createJSXSemanticRelationshipContext,
} from "../JSXSemanticRelationshipContext";

describe(
    "MCK-EYE-INTELLIGENCE-002.2 — JSX Semantic Relationship Intelligence",
    () => {
        const source = `
            export function MainScreen() {
                return (
                    <RealityShell mode="active">
                        <PresenceSurface visible={true}>
                            <CommandPanel />
                        </PresenceSurface>
                    </RealityShell>
                );
            }
        `;

        function analyze() {
            return new JSXSemanticAnalyzer().analyze(
                "MainScreen.tsx",
                source,
            );
        }

        it("builds a valid relationship analysis", () => {
            const tree =
                analyze().tree;

            const result =
                new JSXSemanticRelationshipAnalyzer()
                    .analyze(tree);

            expect(result.valid).toBe(true);
            expect(
                result.relationships.length,
            ).toBeGreaterThan(0);
        });

        it("detects parent-child relationships", () => {
            const result =
                new JSXSemanticRelationshipAnalyzer()
                    .analyze(analyze().tree);

            expect(
                result.parentChild.length,
            ).toBe(2);
        });

        it("detects containment relationships", () => {
            const result =
                new JSXSemanticRelationshipAnalyzer()
                    .analyze(analyze().tree);

            expect(
                result.contains.length,
            ).toBe(2);
        });

        it("detects component usage", () => {
            const result =
                new JSXSemanticRelationshipAnalyzer()
                    .analyze(analyze().tree);

            expect(
                result.componentUsage.length,
            ).toBe(3);

            expect(
                result.componentUsage.map(
                    relationship =>
                        relationship.metadata.component,
                ),
            ).toEqual([
                "RealityShell",
                "PresenceSurface",
                "CommandPanel",
            ]);
        });

        it("detects prop bindings", () => {
            const result =
                new JSXSemanticRelationshipAnalyzer()
                    .analyze(analyze().tree);

            expect(
                result.propBindings.length,
            ).toBe(2);

            expect(
                result.propBindings.map(
                    relationship =>
                        relationship.metadata.prop,
                ),
            ).toEqual([
                "mode",
                "visible",
            ]);
        });

        it("detects expression bindings", () => {
            const result =
                new JSXSemanticRelationshipAnalyzer()
                    .analyze(analyze().tree);

            expect(
                result.expressionBindings.length,
            ).toBe(1);
        });

        it("detects render relationships", () => {
            const result =
                new JSXSemanticRelationshipAnalyzer()
                    .analyze(analyze().tree);

            expect(
                result.renders.length,
            ).toBe(2);
        });

        it("preserves source node identity", () => {
            const analysis =
                analyze();

            const result =
                new JSXSemanticRelationshipAnalyzer()
                    .analyze(analysis.tree);

            const reality =
                analysis.components.find(
                    node =>
                        node.name ===
                        "RealityShell",
                );

            expect(reality).toBeDefined();

            expect(
                result.componentUsage.some(
                    relationship =>
                        relationship.sourceId ===
                        reality!.id,
                ),
            ).toBe(true);
        });

        it("preserves immutable relationship boundaries", () => {
            const result =
                new JSXSemanticRelationshipAnalyzer()
                    .analyze(analyze().tree);

            expect(
                Object.isFrozen(
                    result,
                ),
            ).toBe(true);

            expect(
                Object.isFrozen(
                    result.relationships,
                ),
            ).toBe(true);

            expect(
                Object.isFrozen(
                    result.relationships[0],
                ),
            ).toBe(true);

            expect(
                Object.isFrozen(
                    result.relationships[0].metadata,
                ),
            ).toBe(true);
        });

        it("creates semantic relationship context", () => {
            const context =
                createJSXSemanticRelationshipContext(
                    analyze().tree,
                );

            expect(context.valid).toBe(true);

            expect(
                context.relationshipCount,
            ).toBeGreaterThan(0);

            expect(
                context.parentChildCount,
            ).toBe(2);

            expect(
                context.componentUsageCount,
            ).toBe(3);

            expect(
                context.propBindingCount,
            ).toBe(2);

            expect(
                context.expressionBindingCount,
            ).toBe(1);

            expect(
                context.rendersCount,
            ).toBe(2);
        });
    },
);
