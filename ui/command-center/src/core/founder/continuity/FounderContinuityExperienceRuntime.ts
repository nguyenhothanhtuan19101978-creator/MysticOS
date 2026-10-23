import type { FounderExperienceContext,
} from "./FounderContinuityExperienceBinding";


export interface FounderExperienceRuntimeState {

  context: FounderExperienceContext;

  active: boolean;

  lastObservedAt: number;

}



export class FounderContinuityExperienceRuntime {


  private runtimeState:
    FounderExperienceRuntimeState;



  constructor(
    context: FounderExperienceContext
  ){

    this.runtimeState = {

      context,

      active: true,

      lastObservedAt:
        Date.now(),

    };

  }



  observe():

  FounderExperienceContext {

    this.runtimeState.lastObservedAt =
      Date.now();


    return this.runtimeState.context;

  }



  updateContext(
    context: FounderExperienceContext
  ){

    this.runtimeState = {

      ...this.runtimeState,

      context,

      lastObservedAt:
        Date.now(),

    };

  }



  getRuntimeState():

  FounderExperienceRuntimeState {

    return this.runtimeState;

  }



  shutdown(){

    this.runtimeState.active =
      false;

  }

}


