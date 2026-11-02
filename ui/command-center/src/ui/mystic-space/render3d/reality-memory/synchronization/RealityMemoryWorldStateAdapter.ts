import type {
  RealityMemoryWorldState
} from "../contracts/RealityMemoryWorldState";

export class RealityMemoryWorldStateAdapter {


apply<TWorld extends object>(state: RealityMemoryWorldState, world: TWorld){


return {


...world,


memoryState:

state,


synchronized:

true


};


}



}

