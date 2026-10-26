import {
    describe,
    expect,
    it
}
from "vitest";


import {
    JSXSafeMigrationPlanner
}
from "../JSXSafeMigrationPlanner";


describe(
"MCK-EYE-INTELLIGENCE-002.9 — Safe Auto Migration Planner",
()=>{


it(
"creates safe migration plan from simulation",
()=>{


const planner =
new JSXSafeMigrationPlanner();



const result =
planner.plan({

    safe:true,

    targetNodeId:
    "jsx-10"

} as unknown as Parameters<JSXSafeMigrationPlanner["plan"]>[0]);



expect(
    result.length
)
.toBe(1);



expect(
    result[0].reversible
)
.toBe(true);



expect(
    result[0].approved
)
.toBe(false);



});


});
