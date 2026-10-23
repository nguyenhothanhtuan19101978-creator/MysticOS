import type {
    WorkspaceCommandContract
} from "../../WorkspaceCommandContract";


import {
    WorkspaceCommandGovernanceDecisionProvider
} from "../WorkspaceCommandGovernanceDecisionProvider";



const command: WorkspaceCommandContract = {

    commandId:
        "workspace-command-governance-test",


    commandType:
        "inspect",


    source:
        "founder-command-center",


    target:
        "intelligence-workspace",


    payload:
    {
        scope:
            "workspace"
    },


    governanceRequired:
        true,


    createdAt:
        new Date().toISOString()

};



const provider =
    new WorkspaceCommandGovernanceDecisionProvider();



const decision =
    provider.provide(command);



const result = {

    commandId:
        decision.commandId,


    governanceState:
        decision.governanceState,


    reason:
        decision.reason,


    constitutionBoundary:
        decision.constitutionBoundary,


    confidence:
        decision.confidence

};



if (

    result.governanceState !==
        "observing"

    ||

    result.constitutionBoundary !==
        "preserved"

    ||

    result.confidence <= 0

) {

    throw new Error(
        "WorkspaceCommandGovernanceIntegrationTest FAILED"
    );

}



console.log(
    "WorkspaceCommandGovernanceIntegrationTest PASS",
    result
);