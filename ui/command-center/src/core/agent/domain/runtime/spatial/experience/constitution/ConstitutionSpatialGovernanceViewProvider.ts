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
