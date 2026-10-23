/**
 * MCK-UI-009.2
 *
 * Workspace Command Provider
 *
 * Responsibility:
 * Creates workspace commands
 * while preserving command boundary.
 */

import type {
    WorkspaceCommandContract,
    WorkspaceCommandType
}
from "./WorkspaceCommandContract";



export interface WorkspaceCommandRequest {


    commandType:
        WorkspaceCommandType;



    payload:
        Record<string, unknown>;

}



export class WorkspaceCommandProvider {


    private readonly source:
        WorkspaceCommandContract["source"];



    constructor(
        source:
            WorkspaceCommandContract["source"]
            = "founder-command-center"
    ) {

        this.source = source;

    }



    create(
        request:
            WorkspaceCommandRequest
    ):
        WorkspaceCommandContract {



        return {


            commandId:
                `workspace-command-${Date.now()}`,



            commandType:
                request.commandType,



            source:
                this.source,



            target:
                "intelligence-workspace",



            payload:
                request.payload,



            governanceRequired:
                true,



            createdAt:
                new Date().toISOString()

        };

    }


}