import {
    describe,
    it,
    expect,
} from "vitest";

import {
    JSXMigrationExecutionPlanner,
} from "../JSXMigrationExecutionPlanner";


describe(
"MCK-EYE-INTELLIGENCE-003.1 — Migration Execution Planner",
()=>{

    it(
    "creates executable migration plan",
    ()=>{

        const planner =
            new JSXMigrationExecutionPlanner();


        const result =
            planner.createPlan({
                approved:true,
            });


        expect(
            result.executable
        )
        .toBe(true);


    });

});