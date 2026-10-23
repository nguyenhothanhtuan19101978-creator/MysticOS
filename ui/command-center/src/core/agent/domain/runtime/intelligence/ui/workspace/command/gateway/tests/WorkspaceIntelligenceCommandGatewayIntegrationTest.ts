import type {
    WorkspaceCommandContract
} from "../../WorkspaceCommandContract";


import {
    WorkspaceIntelligenceCommandGatewayProvider
} from "../WorkspaceIntelligenceCommandGatewayProvider";



const command: WorkspaceCommandContract = {

    commandId:
        "workspace-gateway-integration-test",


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
    new WorkspaceIntelligenceCommandGatewayProvider();



const gateway =
    provider.provide(command);



const result = {

    gatewayId:
        gateway.gatewayId,


    commandId:
        gateway.commandId,


    workspaceId:
        gateway.workspaceId,


    source:
        gateway.source,


    state:
        gateway.state,


    governanceRequired:
        gateway.governanceRequired,


    constitutionBoundary:
        gateway.constitutionBoundary

};



if (

    result.source !==
        "founder-command-center"

    ||

    result.workspaceId !==
        "intelligence-command-center-workspace"

    ||

    result.constitutionBoundary !==
        "preserved"

    ||

    result.governanceRequired !== true

) {

    throw new Error(
        "WorkspaceIntelligenceCommandGatewayIntegrationTest FAILED"
    );

}



console.log(
    "WorkspaceIntelligenceCommandGatewayIntegrationTest PASS",
    result
);