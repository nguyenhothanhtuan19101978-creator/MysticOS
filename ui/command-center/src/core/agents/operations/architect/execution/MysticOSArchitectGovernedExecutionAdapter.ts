import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectGovernancePreflightResult
} from "../validation/MysticOSArchitectGovernancePreflight";

import {
    MysticOSArchitectExecutionGate
} from "./MysticOSArchitectExecutionGate";

import {
    MysticOSArchitectExecutionRuntime
} from "./MysticOSArchitectExecutionRuntime";

export class MysticOSArchitectGovernedExecutionAdapter {

    private readonly gate:
        MysticOSArchitectExecutionGate;

    private readonly runtime:
        MysticOSArchitectExecutionRuntime;

    constructor(){

        this.gate =
            new MysticOSArchitectExecutionGate();

        this.runtime =
            new MysticOSArchitectExecutionRuntime();

    }

    execute(
        plan:
            MysticOSArchitectPlan,

        preflight:
            MysticOSArchitectGovernancePreflightResult,

        governanceDecision?:
            "ALLOW"
            | "REVIEW"
            | "BLOCK"
    ){

        const gate =
            this.gate.evaluate(
                plan,
                preflight,
                governanceDecision
            );

        const receipt =
            this.runtime.execute(
                plan,
                gate
            );

        return {

            gate,

            receipt

        };

    }

}
