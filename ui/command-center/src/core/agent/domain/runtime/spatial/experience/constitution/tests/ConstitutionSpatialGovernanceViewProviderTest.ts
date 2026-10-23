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
