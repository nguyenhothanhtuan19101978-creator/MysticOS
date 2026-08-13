import type {
RealityExperienceMemoryContract
}
from "./RealityExperienceMemoryContract";


import type {
RealityExperienceMemoryState
}
from "./RealityExperienceMemoryState";


export class RealityExperienceMemoryAdapter {


static materialize(
contract:RealityExperienceMemoryContract
):RealityExperienceMemoryState{


return {


memoryId:
`${contract.entityId}-${contract.timestamp}`,


entityId:
contract.entityId,


realmId:
contract.realmId,


experience:
contract.experience,


timestamp:
contract.timestamp


};


}

}
