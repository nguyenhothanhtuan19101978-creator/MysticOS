import {
    describe,
    expect,
    it,
} from "vitest";

import {
    JSXSemanticAnalyzer,
} from "../JSXSemanticAnalyzer";

import {
    createJSXSemanticContext,
} from "../JSXSemanticContext";

describe(
    "MCK-EYE-INTELLIGENCE-002.1 — JSX Semantic Tree Intelligence",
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

        it("builds a valid JSX semantic tree", () => {
            const analysis =
                new JSXSemanticAnalyzer().analyze(
                    "MainScreen.tsx",
                    source,
                );

            expect(analysis.valid).toBe(true);
            expect(analysis.tree.roots.length).toBe(1);
        });

        it("detects JSX elements", () => {
            const analysis =
                new JSXSemanticAnalyzer().analyze(
                    "MainScreen.tsx",
                    source,
                );

            expect(analysis.elements.length).toBe(3);
        });

        it("detects components", () => {
            const analysis =
                new JSXSemanticAnalyzer().analyze(
                    "MainScreen.tsx",
                    source,
                );

            expect(
                analysis.components.map(
                    node => node.name,
                ),
            ).toEqual([
                "RealityShell",
                "PresenceSurface",
                "CommandPanel",
            ]);
        });

        it("preserves parent-child relationships", () => {
            const analysis =
                new JSXSemanticAnalyzer().analyze(
                    "MainScreen.tsx",
                    source,
                );

            const reality =
                analysis.components.find(
                    node =>
                        node.name === "RealityShell",
                );

            const presence =
                analysis.components.find(
                    node =>
                        node.name === "PresenceSurface",
                );

            expect(reality).toBeDefined();
            expect(presence).toBeDefined();

            expect(
                presence!.parentId,
            ).toBe(reality!.id);

            expect(
                reality!.children,
            ).toContain(presence!.id);
        });

        it("extracts JSX attributes", () => {
            const analysis =
                new JSXSemanticAnalyzer().analyze(
                    "MainScreen.tsx",
                    source,
                );

            const reality =
                analysis.components.find(
                    node =>
                        node.name === "RealityShell",
                );

            expect(
                reality!.attributes,
            ).toContainEqual({
                name: "mode",
                value: '"active"',
            });
        });

        it("detects JSX expressions", () => {
            const analysis =
                new JSXSemanticAnalyzer().analyze(
                    "MainScreen.tsx",
                    source,
                );

            expect(
                analysis.expressions.length,
            ).toBe(1);

            expect(
                analysis.expressions[0].expression,
            ).toBe("true");
        });

        it("creates semantic context", () => {
            const context =
                createJSXSemanticContext(
                    "MainScreen.tsx",
                    source,
                );

            expect(context.valid).toBe(true);
            expect(context.rootCount).toBe(1);
            expect(context.elementCount).toBe(3);
            expect(context.componentCount).toBe(3);
            expect(context.expressionCount).toBe(1);
        });

        it("preserves immutable tree boundaries", () => {
            const analysis =
                new JSXSemanticAnalyzer().analyze(
                    "MainScreen.tsx",
                    source,
                );

            expect(
                Object.isFrozen(
                    analysis.tree,
                ),
            ).toBe(true);

            expect(
                Object.isFrozen(
                    analysis.tree.roots,
                ),
            ).toBe(true);
        });
    },
);
