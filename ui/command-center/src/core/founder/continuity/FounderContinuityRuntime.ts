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

  private calculateContinuityScore(): number {

  const hasDecision =
    Boolean(this.state.previousDecision);

  const hasAction =
    Boolean(this.state.latestAction);

  const hasExecution =
    Boolean(this.state.latestExecution);

  const hasFeedback =
    this.state.feedbackHistory.length > 0;

  const hasAdaptation =
    this.state.adaptationNotes.length > 0;

  const completedSignals = [
    hasDecision,
    hasAction,
    hasExecution,
    hasFeedback,
    hasAdaptation,
  ].filter(Boolean).length;

  return completedSignals === 5
    ? 1
    : completedSignals / 5;
}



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
) {
  this.state.currentIntent = intent;

  switch (intent.type) {

    case "DECISION_RECORDED":
      this.state.previousDecision =
        intent.value;
      break;

    case "ACTION_RECORDED":
      this.state.latestAction =
        intent.value;
      break;

    case "EXECUTION_COMPLETED":
      this.state.latestExecution =
        intent.value;
      break;

    case "FEEDBACK_RECEIVED":
      if (intent.value !== undefined) {
        this.state.feedbackHistory.push(
          intent.value
        );
      }
      break;

    case "ADAPTATION_CREATED":
      if (intent.value !== undefined) {
        this.state.adaptationNotes.push(
          intent.value
        );
      }
      break;

    default:
      break;
  }

  this.state.continuityScore =
    this.calculateContinuityScore();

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