/**
 * MCK-UI-009.3
 *
 * Workspace Command Integration Test
 *
 * Validates:
 *
 * Founder Intent
 *      ↓
 * Command Provider
 *      ↓
 * Command Contract
 *      ↓
 * Workspace Boundary
 */


import {
    WorkspaceCommandProvider
}
from "../WorkspaceCommandProvider";



const provider =
    new WorkspaceCommandProvider();



const command =
    provider.create({

        commandType:
            "inspect",


        payload:
            {

                target:
                    "unified-intelligence-panel",

                scope:
                    "workspace"

            }

    });



if (
    command.commandType !==
    "inspect"
) {

    throw new Error(
        "Command type propagation failed"
    );

}



if (
    command.source !==
    "founder-command-center"
) {

    throw new Error(
        "Founder source boundary failed"
    );

}



if (
    command.target !==
    "intelligence-workspace"
) {

    throw new Error(
        "Workspace target boundary failed"
    );

}



if (
    command.governanceRequired !==
    true
) {

    throw new Error(
        "Governance preservation failed"
    );

}



if (
    command.payload.target !==
    "unified-intelligence-panel"
) {

    throw new Error(
        "Payload integrity failed"
    );

}



console.log(
    "WorkspaceCommandIntegrationTest PASS",
    {

        commandId:
            command.commandId,


        commandType:
            command.commandType,


        source:
            command.source,


        target:
            command.target,


        governanceRequired:
            command.governanceRequired,


        payload:
            command.payload

    }
);
