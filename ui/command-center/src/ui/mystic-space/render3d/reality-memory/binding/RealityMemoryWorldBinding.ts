import type { RealityMemoryPersistenceState } from "../contracts/RealityMemoryPersistenceState";

export class RealityMemoryWorldBinding {


bind(memory: RealityMemoryPersistenceState){

return {

worldMemoryConnected:true,

source:

memory,

timestamp:

Date.now()

};

}


}

