import {
    describe,
    expect,
    it
} from "vitest";


import {
    JSXSemanticImpactAnalyzer
} from "../JSXSemanticImpactAnalyzer";


import {
    JSXSemanticDependencyGraphBuilder
} from "../JSXSemanticDependencyGraphBuilder";



describe(
"MCK-EYE-INTELLIGENCE-002.6 — Semantic Change Impact Prediction",
()=>{


it(
"predicts dependency impact",
()=>{


const graph =
new JSXSemanticDependencyGraphBuilder()
.build([
{
sourceId:"jsx-1",
targetId:"jsx-2",
type:"DATA"
}
]);


const analyzer =
new JSXSemanticImpactAnalyzer();


const result =
analyzer.analyze(
graph,
"jsx-1"
);



expect(
result.valid
)
.toBe(true);



expect(
result.affectedCount
)
.toBe(1);



expect(
result.risk
)
.toBe("HIGH");



});



});