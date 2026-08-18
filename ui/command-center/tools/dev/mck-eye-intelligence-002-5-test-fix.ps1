$ErrorActionPreference = "Stop"


$test =
@'
import {
    describe,
    expect,
    it,
} from "vitest";


import {
    JSXSemanticDependencyGraphBuilder,
} from "../JSXSemanticDependencyGraphBuilder";


describe(
"MCK-EYE-INTELLIGENCE-002.5 — JSX Semantic Dependency Graph Reasoning",
()=>{


it(
"builds dependency graph",
()=>{


const builder =
    new JSXSemanticDependencyGraphBuilder();


const graph =
    builder.build([

        {
            sourceId:
                "ComponentA",

            targetId:
                "ComponentB",
        },

    ]);



expect(
    graph.valid
)
.toBe(true);



expect(
    graph.edges.length
)
.toBe(1);



expect(
    graph.nodes.ComponentA.dependencies
)
.toContain(
    "ComponentB"
);



expect(
    graph.nodes.ComponentB.dependents
)
.toContain(
    "ComponentA"
);


});


});
'@



Set-Content `
"src/core/intelligence/code-vision/__tests__/JSXSemanticDependencyGraphBuilder.test.ts" `
$test `
-Encoding UTF8



Write-Host ""
Write-Host "MCK-EYE-INTELLIGENCE-002.5 TEST RESTORED"