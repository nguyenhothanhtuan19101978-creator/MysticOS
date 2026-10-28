$root =
"src/core/agent/domain/runtime/spatial/experience/constitution"


New-Item `
-ItemType Directory `
-Force `
"$root/tests" |
Out-Null



@'
/**
 * MCK-SPACE-010.4
 *
 * Constitution Spatial Governance View Contract
 */


export interface ConstitutionSpatialGovernanceViewContract {


    viewId:
        string;



    commandCenterId:
        string;



    constitutionNodeId:
        string;



    governanceNodes:
        string[];



    governanceState:
        "healthy"
        |
        "warning"
        |
        "critical";



    activeZone:
        string;



    state:
        "ready"
        |
        "inactive";

}
'@ |
Set-Content `
"$root/ConstitutionSpatialGovernanceViewContract.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-010.4
 *
 * Constitution Spatial Governance View Provider
 */


import type {
ConstitutionSpatialGovernanceViewContract
}
from "./ConstitutionSpatialGovernanceViewContract";



export class ConstitutionSpatialGovernanceViewProvider {



    provide():
        ConstitutionSpatialGovernanceViewContract {


        return {


            viewId:
                "constitution-spatial-governance-view",



            commandCenterId:
                "founder-spatial-command-center",



            constitutionNodeId:
                "constitution-core-node",



            governanceNodes:
            [
                "rule-governance-node",
                "audit-governance-node",
                "awareness-governance-node"
            ],



            governanceState:
                "healthy",



            activeZone:
                "constitution-zone",



            state:
                "ready"


        };

    }

}
'@ |
Set-Content `
"$root/ConstitutionSpatialGovernanceViewProvider.ts" `
-Encoding UTF8





@'
/**
 * MCK-SPACE-010.4
 *
 * Constitution Spatial Governance View Test
 */


import {
ConstitutionSpatialGovernanceViewProvider
}
from "../ConstitutionSpatialGovernanceViewProvider";



const provider =
new ConstitutionSpatialGovernanceViewProvider();



const view =
provider.provide();



if(
view.viewId !==
"constitution-spatial-governance-view"
){

throw new Error(
"View identity failed"
);

}



if(
view.constitutionNodeId !==
"constitution-core-node"
){

throw new Error(
"Constitution node failed"
);

}



if(
view.activeZone !==
"constitution-zone"
){

throw new Error(
"Zone mapping failed"
);

}



console.log(
"ConstitutionSpatialGovernanceViewProviderTest PASS",
view
);
'@ |
Set-Content `
"$root/tests/ConstitutionSpatialGovernanceViewProviderTest.ts" `
-Encoding UTF8



Write-Host "
MCK-SPACE-010.4 Materialization Complete
"