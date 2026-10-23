import type {
    SpatialFounderCommandContract,
    SpatialFounderCommandType
}
from "./SpatialFounderCommandContract";


export interface SpatialFounderCommandRequest {

    commandType:
        SpatialFounderCommandType;


    target:
        string;

}



export class SpatialFounderCommandGateway {


    private readonly request:
        SpatialFounderCommandRequest;



    constructor(
        request:
            SpatialFounderCommandRequest
    ) {

        this.request =
            request;

    }



    execute():
        SpatialFounderCommandContract {


        return {

            commandId:
                "founder-spatial-command",


            commandType:
                this.request.commandType,


            target:
                this.request.target,


            state:
                "executed",


            confidence:
                0.99

        };

    }

}
