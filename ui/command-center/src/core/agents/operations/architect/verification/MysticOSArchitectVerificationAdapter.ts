import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectExecutionReceipt
} from "../execution/MysticOSArchitectExecutionGateResult";

import type {
    MysticOSArchitectRealityObservation
} from "./MysticOSArchitectVerificationResult";

import {
    MysticOSArchitectExecutionVerificationEngine
} from "./MysticOSArchitectExecutionVerificationEngine";

export class MysticOSArchitectVerificationAdapter {

    private readonly engine:
        MysticOSArchitectExecutionVerificationEngine;

    constructor(){

        this.engine =
            new MysticOSArchitectExecutionVerificationEngine();

    }

    verify(
        plan:
            MysticOSArchitectPlan,

        receipt:
            MysticOSArchitectExecutionReceipt,

        observations:
            MysticOSArchitectRealityObservation[]
    ){

        return this.engine.verify(
            plan,
            receipt,
            observations
        );

    }

}
