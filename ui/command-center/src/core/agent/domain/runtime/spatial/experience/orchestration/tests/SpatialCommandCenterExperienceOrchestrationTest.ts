/**
 * MCK-SPACE-005.8
 *
 * Spatial Command Center Experience Orchestration Test
 */


import {
SpatialCommandCenterExperienceOrchestrator
}
from "../SpatialCommandCenterExperienceOrchestrator";



const orchestrator =
new SpatialCommandCenterExperienceOrchestrator({

    entityId:
        "constitution-core-node",


    focusActive:
        true

});



const experience =
orchestrator.orchestrate();



if(
experience.experienceId !==
"spatial-command-center-experience"
){

throw new Error(
"Experience identity failed"
);

}



if(
experience.activeEntityId !==
"constitution-core-node"
){

throw new Error(
"Entity orchestration failed"
);

}



if(
experience.status !==
"focused"
){

throw new Error(
"Experience state failed"
);

}



if(
experience.synchronized !== true
){

throw new Error(
"Synchronization failed"
);

}



console.log(
"SpatialCommandCenterExperienceOrchestrationTest PASS",
experience
);
