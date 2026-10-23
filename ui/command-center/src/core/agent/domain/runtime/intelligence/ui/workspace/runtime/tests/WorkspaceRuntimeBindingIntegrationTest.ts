/**
 * MCK-UI-008.3
 *
 * Workspace Runtime Binding Integration Test
 *
 * Validates:
 *
 * Runtime Snapshot
 *
 *      ↓
 *
 * Runtime Binding Provider
 *
 *      ↓
 *
 * Workspace Composition
 */


import type {
    WorkspaceRuntimeSnapshot
} from "../WorkspaceRuntimeBindingProvider";


import {
    WorkspaceRuntimeBindingProvider
} from "../WorkspaceRuntimeBindingProvider";


import {
    IntelligenceWorkspaceProvider
} from "../../IntelligenceWorkspaceProvider";



const runtimeSnapshot: WorkspaceRuntimeSnapshot = {

    runtimeId:
        "runtime-intelligence-core",


    health:
        "healthy",


    observation:
        "active",


    confidence:
        0.99,


    evidenceCount:
        5,


    governance:
        "observing"

};



const bindingProvider =
    new WorkspaceRuntimeBindingProvider(
        runtimeSnapshot
    );



const binding =
    bindingProvider.provide();



if (
    binding.runtimeId !==
    "runtime-intelligence-core"
) {

    throw new Error(
        "Runtime binding identity failed"
    );

}



if (
    binding.runtimeHealth !==
    "healthy"
) {

    throw new Error(
        "Runtime health propagation failed"
    );

}



const workspaceProvider =
    new IntelligenceWorkspaceProvider(
        [

            {

                panelId:
                    "unified-intelligence-panel",


                title:
                    "Unified Intelligence",


                status:
                    "active",


                health:
                    "healthy",


                confidenceLabel:
                    "99%",


                summary:
                    "Runtime connected intelligence.",


                observation:
                    "Runtime observation active.",


                evidenceCount:
                    binding.evidenceCount

            }

        ]
    );



const workspace =
    workspaceProvider.provide();



if (
    workspace.state !==
    "ready"
) {

    throw new Error(
        "Workspace runtime state failed"
    );

}



if (
    workspace.observationCount !==
    1
) {

    throw new Error(
        "Workspace composition failed"
    );

}



console.log(
    "WorkspaceRuntimeBindingIntegrationTest PASS",
    {

        runtimeId:
            binding.runtimeId,


        runtimeHealth:
            binding.runtimeHealth,


        confidence:
            binding.confidence,


        evidenceCount:
            binding.evidenceCount,


        governanceState:
            binding.governanceState,


        workspaceId:
            workspace.workspaceId,


        workspaceState:
            workspace.state

    }
);