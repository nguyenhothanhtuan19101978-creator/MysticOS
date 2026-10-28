$root =
"src/core/agent/domain/runtime/spatial/experience/gateway"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-010.5
 *
 * Founder Spatial Command Gateway Contract
 */


export interface FounderSpatialCommandGatewayContract {


    gatewayId:
        string;



    founderId:
        string;



    command:
        string;



    targetEntityId:
        string;



    executionState:
        "received"
        |
        "executed"
        |
        "rejected";



    state:
        "ready"
        |
        "inactive";

}
'@ |
Set-Content `
"$root/FounderSpatialCommandGatewayContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-010.5
 *
 * Founder Spatial Command Gateway Provider
 */


import type {
FounderSpatialCommandGatewayContract
}
from "./FounderSpatialCommandGatewayContract";



export interface FounderSpatialCommandRequest {


    command:
        string;



    targetEntityId:
        string;

}




export class FounderSpatialCommandGatewayProvider {


    private readonly request:
        FounderSpatialCommandRequest;



    constructor(
        request:
        FounderSpatialCommandRequest
    ){

        this.request =
            request;

    }



    provide():
        FounderSpatialCommandGatewayContract {


        return {


            gatewayId:
                "founder-spatial-command-gateway",



            founderId:
                "founder",



            command:
                this.request.command,



            targetEntityId:
                this.request.targetEntityId,



            executionState:
                "received",



            state:
                "ready"


        };

    }

}
'@ |
Set-Content `
"$root/FounderSpatialCommandGatewayProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-010.5
 *
 * Founder Spatial Command Gateway Test
 */


import {
FounderSpatialCommandGatewayProvider
}
from "../FounderSpatialCommandGatewayProvider";



const provider =
new FounderSpatialCommandGatewayProvider({

    command:
        "inspect",


    targetEntityId:
        "constitution-core-node"

});



const gateway =
provider.provide();



if(
gateway.gatewayId !==
"founder-spatial-command-gateway"
){

throw new Error(
"Gateway identity failed"
);

}



if(
gateway.targetEntityId !==
"constitution-core-node"
){

throw new Error(
"Target mapping failed"
);

}



if(
gateway.executionState !==
"received"
){

throw new Error(
"Execution state failed"
);

}



console.log(
"FounderSpatialCommandGatewayProviderTest PASS",
gateway
);
'@ |
Set-Content `
"$root/tests/FounderSpatialCommandGatewayProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-010.5 Materialization Complete
"