$root =
"src/core/agent/domain/runtime/spatial/agent"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-011.1
 *
 * Spatial Agent Entity Contract
 */


export type SpatialAgentIntelligenceState =
    | "active"
    | "idle"
    | "unknown";



export interface SpatialAgentEntityContract {


    entityId:
        string;



    agentId:
        string;



    role:
        string;



    intelligenceState:
        SpatialAgentIntelligenceState;



    spatialZone:
        string;



    state:
        "ready"
        |
        "inactive";

}
'@ |
Set-Content `
"$root/SpatialAgentEntityContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-011.1
 *
 * Spatial Agent Entity Provider
 */


import type {
SpatialAgentEntityContract
}
from "./SpatialAgentEntityContract";



export class SpatialAgentEntityProvider {



    provide():
        SpatialAgentEntityContract {


        return {


            entityId:
                "spatial-agent-entity",



            agentId:
                "mystic-agent",



            role:
                "reasoning-agent",



            intelligenceState:
                "active",



            spatialZone:
                "intelligence-zone",



            state:
                "ready"


        };

    }

}
'@ |
Set-Content `
"$root/SpatialAgentEntityProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-011.1
 *
 * Spatial Agent Entity Provider Test
 */


import {
SpatialAgentEntityProvider
}
from "../SpatialAgentEntityProvider";



const provider =
new SpatialAgentEntityProvider();



const entity =
provider.provide();



if(
entity.entityId !==
"spatial-agent-entity"
){

throw new Error(
"Entity identity failed"
);

}



if(
entity.agentId !==
"mystic-agent"
){

throw new Error(
"Agent mapping failed"
);

}



if(
entity.spatialZone !==
"intelligence-zone"
){

throw new Error(
"Spatial zone failed"
);

}



console.log(
"SpatialAgentEntityProviderTest PASS",
entity
);
'@ |
Set-Content `
"$root/tests/SpatialAgentEntityProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-011.1 Materialization Complete
"