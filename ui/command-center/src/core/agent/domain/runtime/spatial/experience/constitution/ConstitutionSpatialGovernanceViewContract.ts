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
