/**
 * MCK-UI-009.2
 *
 * Workspace Command Provider Test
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
            "observe",


        payload:
            {

                scope:
                    "intelligence-workspace"

            }

    });



if (
    command.source !==
    "founder-command-center"
) {

    throw new Error(
        "Command source boundary failed"
    );

}



if (
    command.target !==
    "intelligence-workspace"
) {

    throw new Error(
        "Command target failed"
    );

}



if (
    command.governanceRequired !==
    true
) {

    throw new Error(
        "Governance flag failed"
    );

}



console.log(
    "WorkspaceCommandProviderTest PASS",
    command
);
