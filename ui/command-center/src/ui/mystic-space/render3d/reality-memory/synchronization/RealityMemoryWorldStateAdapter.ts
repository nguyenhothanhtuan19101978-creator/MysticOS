import type { RealityMemoryWorldState } from "../contracts/RealityMemoryWorldState";

export class RealityMemoryWorldStateAdapter {


apply(

state: RealityMemoryWorldState,

world: Record<string, unknown>

){


return {


...world,


memoryState:

state,


synchronized:

true


};


}



}

