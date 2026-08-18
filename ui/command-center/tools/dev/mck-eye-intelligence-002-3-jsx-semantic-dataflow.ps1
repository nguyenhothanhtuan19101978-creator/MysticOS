<#
MCK-EYE-INTELLIGENCE-002.3
JSX Semantic Dataflow Intelligence

Consumes:
    MCK-EYE-INTELLIGENCE-002.1
    MCK-EYE-INTELLIGENCE-002.2

Produces:
    JSXSemanticDataflow.ts
    JSXSemanticDataflowAnalyzer.ts
    JSXSemanticDataflowContext.ts
    JSXSemanticDataflowAnalyzer.test.ts
    evidence
#>

$ErrorActionPreference = "Stop"

$Root = Resolve-Path "."

$CodeVision = Join-Path `
    $Root `
    "src/core/intelligence/code-vision"

$Tests = Join-Path `
    $CodeVision `
    "__tests__"

$Evidence = Join-Path `
    $Root `
    "tools/dev/evidence/MCK-EYE-INTELLIGENCE-002.3"

New-Item `
    -ItemType Directory `
    -Force `
    -Path $CodeVision |
    Out-Null

New-Item `
    -ItemType Directory `
    -Force `
    -Path $Tests |
    Out-Null

New-Item `
    -ItemType Directory `
    -Force `
    -Path $Evidence |
    Out-Null

Write-Host ""
Write-Host "======================================"
Write-Host " MCK-EYE-INTELLIGENCE-002.3"
Write-Host " JSX SEMANTIC DATAFLOW INTELLIGENCE"
Write-Host "======================================"
Write-Host ""

$Dataflow = @'
export type JSXSemanticDataflowType =
    | "PROP_FLOW"
    | "EXPRESSION_FLOW"
    | "PARENT_TO_CHILD_FLOW"
    | "CALLBACK_FLOW"
    | "EVENT_FLOW"
    | "STATE_REFERENCE";

export interface JSXSemanticDataflow {
    readonly id: string;
    readonly type: JSXSemanticDataflowType;
    readonly sourceId: string;
    readonly targetId: string;
    readonly file: string;
    readonly label: string;
    readonly metadata: Readonly<Record<string, string>>;
}

export function createJSXSemanticDataflow(
    type: JSXSemanticDataflowType,
    sourceId: string,
    targetId: string,
    file: string,
    label: string,
    metadata: Readonly<Record<string, string>> = {},
): JSXSemanticDataflow {
    return Object.freeze({
        id: [
            type,
            sourceId,
            targetId,
            label,
        ].join(":"),
        type,
        sourceId,
        targetId,
        file,
        label,
        metadata: Object.freeze({
            ...metadata,
        }),
    });
}

export function isJSXSemanticDataflow(
    value: unknown,
): value is JSXSemanticDataflow {
    if (
        !value ||
        typeof value !== "object"
    ) {
        return false;
    }

    const flow =
        value as JSXSemanticDataflow;

    return (
        typeof flow.id === "string" &&
        typeof flow.type === "string" &&
        typeof flow.sourceId === "string" &&
        typeof flow.targetId === "string" &&
        typeof flow.file === "string" &&
        typeof flow.label === "string" &&
        typeof flow.metadata === "object"
    );
}
'@

$DataflowAnalyzer = @'
import {
    JSXSemanticNode,
} from "./JSXSemanticNode";

import {
    JSXSemanticTree,
} from "./JSXSemanticTree";

import {
    JSXSemanticDataflow,
    JSXSemanticDataflowType,
    createJSXSemanticDataflow,
    isJSXSemanticDataflow,
} from "./JSXSemanticDataflow";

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

                if (
                    isExpressionValue(
                        attribute.value,
                    )
                ) {

                    const expression =
                        attribute.value
                            .slice(1, -1)
                            .trim();

                    const classified =
                        classifyExpression(
                            expression,
                        );

                    flows.push(
                        createFlow(
                            classified,
                            node,
                            node.id,
                            "expression-value",
                            {
                                prop:
                                    attribute.name,

                                expression,
                            },
                        ),
                    );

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

                } else {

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
                }
            }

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

        for (
            const node of nodes
        ) {

            if (
                node.type !== "EXPRESSION" ||
                node.parentId === null
            ) {
                continue;
            }

            flows.push(
                createFlow(
                    "EXPRESSION_FLOW",
                    node,
                    node.parentId,
                    "expression-value-flow",
                    {
                        expression:
                            node.expression ?? "",
                    },
                ),
            );
        }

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
            file: tree.file,
            tree,
            flows: frozenFlows,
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
'@

$DataflowContext = @'
import {
    JSXSemanticDataflowAnalysis,
    JSXSemanticDataflowAnalyzer,
} from "./JSXSemanticDataflowAnalyzer";

import {
    JSXSemanticTree,
} from "./JSXSemanticTree";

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
'@

$TestsContent = @'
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
    "MCK-EYE-INTELLIGENCE-002.3 — JSX Semantic Dataflow Intelligence",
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
'@

$EvidenceContent = @'
{
    "milestone": "MCK-EYE-INTELLIGENCE-002.3",
    "capability": "JSX_SEMANTIC_DATAFLOW_INTELLIGENCE",
    "status": "JSX_SEMANTIC_DATAFLOW_READY",
    "health": "GREEN",
    "foundation": "MCK-EYE-INTELLIGENCE-002.2",
    "analyzers": [
        "Prop Value Flow",
        "Expression Value Flow",
        "Parent Child Data Flow",
        "Callback Flow",
        "Event Binding",
        "State Reference Detection",
        "Semantic Dataflow Validation"
    ]
}
'@

Set-Content `
    (Join-Path $CodeVision "JSXSemanticDataflow.ts") `
    $Dataflow `
    -Encoding utf8

Set-Content `
    (Join-Path $CodeVision "JSXSemanticDataflowAnalyzer.ts") `
    $DataflowAnalyzer `
    -Encoding utf8

Set-Content `
    (Join-Path $CodeVision "JSXSemanticDataflowContext.ts") `
    $DataflowContext `
    -Encoding utf8

Set-Content `
    (Join-Path $Tests "JSXSemanticDataflowAnalyzer.test.ts") `
    $TestsContent `
    -Encoding utf8

Set-Content `
    (Join-Path $Evidence "jsx-semantic-dataflow.json") `
    $EvidenceContent `
    -Encoding utf8

Write-Host "[1/3] TypeScript validation..."

npx tsc --noEmit

if ($LASTEXITCODE -ne 0) {
    throw "MCK-EYE-INTELLIGENCE-002.3 TypeScript validation failed."
}

Write-Host "[2/3] Dataflow tests..."

npx vitest run `
    src/core/intelligence/code-vision/__tests__/JSXSemanticDataflowAnalyzer.test.ts

if ($LASTEXITCODE -ne 0) {
    throw "MCK-EYE-INTELLIGENCE-002.3 tests failed."
}

Write-Host "[3/3] Evidence validation..."

if (
    -not (
        Test-Path `
            (Join-Path `
                $Evidence `
                "jsx-semantic-dataflow.json"
            )
    )
) {
    throw "MCK-EYE-INTELLIGENCE-002.3 evidence missing."
}

Write-Host ""
Write-Host "======================================"
Write-Host " MCK-EYE-INTELLIGENCE-002.3"
Write-Host " JSX SEMANTIC DATAFLOW COMPLETE"
Write-Host " Health: GREEN"
Write-Host "======================================"