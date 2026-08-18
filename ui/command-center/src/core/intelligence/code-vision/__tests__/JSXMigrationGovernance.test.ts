import {
    describe,
    expect,
    it
}
from "vitest";


import {
    JSXMigrationGovernance
}
from "../JSXMigrationGovernance";


describe(
"MCK-EYE-INTELLIGENCE-003.0 — Autonomous Migration Governance",
()=>{


it(
"creates governance decision for safe migration",
()=>{


const governance =
new JSXMigrationGovernance();



const result =
governance.evaluate({

    id:"migration-001",

    action:
    "EXTRACT_COMPONENT",

    targetNodeId:
    "jsx-10",

    description:
    "extract component",

    risk:
    "LOW",

    confidence:
    0.95,

    reversible:
    true,

    approved:
    false

});



expect(
    result.status
)
.toBe(
    "REVIEW_REQUIRED"
);



expect(
    result.rollbackRequired
)
.toBe(true);



});


});