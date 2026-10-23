import {
    describe,
    expect,
    it
} from "vitest";


import {
    JSXAutonomousRefactoringAnalyzer
} from "../JSXAutonomousRefactoringAnalyzer";


import {
    JSXSemanticDependencyGraphBuilder
} from "../JSXSemanticDependencyGraphBuilder";



describe(
"MCK-EYE-INTELLIGENCE-002.7 — Autonomous Refactoring Intelligence",
()=>{


it(
"proposes component extraction for high fanout nodes",
()=>{


const graph =
new JSXSemanticDependencyGraphBuilder()
.build([

{
sourceId:"component-A",
targetId:"component-B",
type:"DATA"
},

{
sourceId:"component-A",
targetId:"component-C",
type:"DATA"
},

{
sourceId:"component-A",
targetId:"component-D",
type:"DATA"
}

]);



const analyzer =
new JSXAutonomousRefactoringAnalyzer();



const result =
analyzer.analyze(graph);



expect(
result.valid
)
.toBe(true);



expect(
result.count
)
.toBe(1);



expect(
result.proposals[0].action
)
.toBe(
"EXTRACT_COMPONENT"
);



});



});