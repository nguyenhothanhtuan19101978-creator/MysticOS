import type {
    MysticOSArchitectPlan
} from "../planning/MysticOSArchitectPlan";

import type {
    MysticOSArchitectExecutionReceipt
} from "../execution/MysticOSArchitectExecutionGateResult";

import {
    MysticOSArchitectRealityReconciliationEngine
} from "./MysticOSArchitectRealityReconciliationEngine";

export class MysticOSArchitectExecutionVerificationEngine {

    private readonly reconciliation:
        MysticOSArchitectRealityReconciliationEngine;

    constructor(){

        this.reconciliation =
            new MysticOSArchitectRealityReconciliationEngine();

    }

    verify(
        plan:
            MysticOSArchitectPlan,

        receipt:
            MysticOSArchitectExecutionReceipt,

        observations = []
    ){

        return this.reconciliation.verify(
            plan,
            receipt,
            observations
        );

    }

}
