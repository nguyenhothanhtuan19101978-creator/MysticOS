import {
    describe,
    expect,
    it,
} from "vitest";

import {
    JSXSemanticAnalyzer,
} from "../JSXSemanticAnalyzer";

import {
    JSXSemanticDataflowAnalyzer,
} from "../JSXSemanticDataflowAnalyzer";

import {
    createJSXSemanticDataflowContext,
} from "../JSXSemanticDataflowContext";

describe(
    "MCK-EYE-INTELLIGENCE-002.3 â€” JSX Semantic Dataflow Intelligence",
    () => {

        const source = `
            export function MainScreen() {
                return (
                    <RealityShell mode="active">
                        <PresenceSurface
                            visible={true}
                            onOpen={handleOpen}
                        >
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

        it("builds valid dataflow analysis", () => {
            const result =
                new JSXSemanticDataflowAnalyzer()
                    .analyze(
                        analyze().tree,
                    );

            expect(result.valid).toBe(true);

            expect(
                result.flows.length,
            ).toBeGreaterThan(0);
        });

        it("detects prop value flow", () => {
            const result =
                new JSXSemanticDataflowAnalyzer()
                    .analyze(
                        analyze().tree,
                    );

            expect(
                result.propFlows.length,
            ).toBe(1);

            expect(
                result.propFlows[0]
                    .metadata.prop,
            ).toBe("mode");
        });

        it("detects expression value flow", () => {
            const result =
                new JSXSemanticDataflowAnalyzer()
                    .analyze(
                        analyze().tree,
                    );

            expect(
                result.expressionFlows.length,
            ).toBe(1);
        });

        it("detects parent to child data flow", () => {
            const result =
                new JSXSemanticDataflowAnalyzer()
                    .analyze(
                        analyze().tree,
                    );

            expect(
                result.parentToChildFlows.length,
            ).toBe(2);
        });

        it("detects callback flow", () => {
            const result =
                new JSXSemanticDataflowAnalyzer()
                    .analyze(
                        analyze().tree,
                    );

            expect(
                result.callbackFlows.length,
            ).toBe(1);
        });

        it("detects event binding", () => {
            const result =
                new JSXSemanticDataflowAnalyzer()
                    .analyze(
                        analyze().tree,
                    );

            expect(
                result.eventFlows.length,
            ).toBe(1);

            expect(
                result.eventFlows[0]
                    .metadata.event,
            ).toBe("onOpen");
        });

        it("detects state references", () => {

            const stateSource = `
                export function Counter() {
                    return (
                        <CounterPanel
                            value={count}
                            onChange={setCount}
                        />
                    );
                }
            `;

            const analysis =
                new JSXSemanticAnalyzer().analyze(
                    "Counter.tsx",
                    stateSource,
                );

            const result =
                new JSXSemanticDataflowAnalyzer()
                    .analyze(
                        analysis.tree,
                    );

            expect(
                result.stateReferences.length,
            ).toBe(1);
        });

        it("preserves source node identity", () => {

            const analysis =
                analyze();

            const result =
                new JSXSemanticDataflowAnalyzer()
                    .analyze(
                        analysis.tree,
                    );

            const reality =
                analysis.components.find(
                    node =>
                        node.name ===
                        "RealityShell",
                );

            expect(reality).toBeDefined();

            expect(
                result.propFlows.some(
                    flow =>
                        flow.sourceId ===
                        reality!.id,
                ),
            ).toBe(true);
        });

        it("preserves immutable dataflow boundaries", () => {

            const result =
                new JSXSemanticDataflowAnalyzer()
                    .analyze(
                        analyze().tree,
                    );

            expect(
                Object.isFrozen(result),
            ).toBe(true);

            expect(
                Object.isFrozen(
                    result.flows,
                ),
            ).toBe(true);

            expect(
                Object.isFrozen(
                    result.flows[0],
                ),
            ).toBe(true);

            expect(
                Object.isFrozen(
                    result.flows[0].metadata,
                ),
            ).toBe(true);
        });

        it("creates semantic dataflow context", () => {

            const context =
                createJSXSemanticDataflowContext(
                    analyze().tree,
                );

            expect(
                context.valid,
            ).toBe(true);

            expect(
                context.flowCount,
            ).toBeGreaterThan(0);

            expect(
                context.propFlowCount,
            ).toBe(1);

            expect(
                context.parentToChildFlowCount,
            ).toBe(2);

            expect(
                context.callbackFlowCount,
            ).toBe(1);

            expect(
                context.eventFlowCount,
            ).toBe(1);
        });
    },
);
