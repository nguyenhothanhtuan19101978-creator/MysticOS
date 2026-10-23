/**
 * MCK-SECURITY-FOUNDATION-001.17
 *
 * Execution Runtime Command Security Policy
 *
 * Maps execution command types to the minimum
 * Security Foundation capability required to proceed.
 */

import type {
    SecurityCapability
} from "../../../security/context/SecurityContextTypes";

import type {
    ExecutionRuntimeCommandType
} from "./ExecutionRuntimeCommandContract";


export interface ExecutionRuntimeCommandSecurityRequirement {

    capability:
        SecurityCapability;

    resource:
        string;

}


export class ExecutionRuntimeCommandSecurityPolicy {


    resolve(
        type:
            ExecutionRuntimeCommandType
    ):
        ExecutionRuntimeCommandSecurityRequirement {

        switch(type){

            case "EXECUTE_RUNTIME_ACTION":

                return {

                    capability:
                        "MACHINE_INTERVENTION",

                    resource:
                        "runtime",

                };


            case "INSPECT_RUNTIME_STATE":

                return {

                    capability:
                        "MEMORY_READ",

                    resource:
                        "runtime-state",

                };


            case "QUERY_RUNTIME_EVIDENCE":

                return {

                    capability:
                        "EVIDENCE_READ",

                    resource:
                        "runtime-evidence",

                };

        }

    }

}


export const executionRuntimeCommandSecurityPolicy =
    new ExecutionRuntimeCommandSecurityPolicy();
