import {
LivingWorldSyncService
}
from "../../../src/core/spatial/reality/synchronization/LivingWorldSyncService";


const service =
new LivingWorldSyncService();



const evidence =
service.execute();



if(
evidence.synchronizationState !== "SYNCHRONIZED"
){

throw new Error(
"Living world synchronization failed"
);

}



console.log(
"MCK-SPATIAL-RENDER-021 PASS"
);

