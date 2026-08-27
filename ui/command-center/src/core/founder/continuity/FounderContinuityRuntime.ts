import type {
  FounderContinuityIntent
} from "./FounderContinuityIntentContract";


import {
  createFounderContinuityState,
  type FounderContinuityState
} from "./FounderContinuityState";


import {
  FounderContinuityLifecycle
} from "./FounderContinuityLifecycle";


export class FounderContinuityRuntime {


  private state: FounderContinuityState;


  private lifecycle: FounderContinuityLifecycle;



  constructor(
    state?: FounderContinuityState
  ){

    this.state =
      state ??
      createFounderContinuityState(
  "founder"
);


    this.lifecycle =
      new FounderContinuityLifecycle(
  this.state
)

  }



  dispatch(
    intent: FounderContinuityIntent
  ){

    this.state.currentIntent = intent;

    this.state.updatedAt =
      Date.now();


    return this.state;

  }



  activate(){

    this.lifecycle.activate();

    this.state.active = true;

  }



  deactivate(){

    this.lifecycle.deactivate();

    this.state.active = false;

  }



  getState(){

    return this.state;

  }

}