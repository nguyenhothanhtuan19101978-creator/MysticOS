import { FounderContinuityRuntime,
 } from "./FounderContinuityRuntime";


export class FounderContinuityBridge {

  private runtime: FounderContinuityRuntime;



  constructor(
 runtime: FounderContinuityRuntime
){

 this.runtime = runtime;

}


  recordDecision(
    decision: string
  ) {
this.runtime.dispatch({
      type:
        "DECISION_RECORDED",

      value:
        decision,
    });

  }


  recordAction(
    action: string
  ) {
this.runtime.dispatch({
      type:
        "ACTION_RECORDED",

      value:
        action,
    });

  }


  recordExecution(
    execution: string
  ) {
this.runtime.dispatch({
      type:
        "EXECUTION_COMPLETED",

      value:
        execution,
    });

  }


  recordFeedback(
    feedback: string
  ) {
this.runtime.dispatch({
      type:
        "FEEDBACK_RECEIVED",

      value:
        feedback,
    });

  }


  recordAdaptation(
    adaptation: string
  ) {
this.runtime.dispatch({
      type:
        "ADAPTATION_CREATED",

      value:
        adaptation,
    });

  }

}





