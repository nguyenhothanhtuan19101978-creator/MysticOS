import { FounderContinuityBridge,
 } from "./FounderContinuityBridge";


export interface FounderDecisionEvent {
  decision: string;
}


export interface FounderActionEvent {
  action: string;
}


export interface FounderExecutionEvent {
  execution: string;
}


export interface FounderFeedbackEvent {
  feedback: string;
}


export interface FounderAdaptationEvent {
  adaptation: string;
}


export class FounderContinuityConnector {

  private bridge:
    FounderContinuityBridge;




  constructor(
 bridge: FounderContinuityBridge
) {
 this.bridge = bridge;
}



  onDecision(
    event: FounderDecisionEvent
  ) {
this.bridge.recordDecision(
      event.decision
    );

  }



  onAction(
    event: FounderActionEvent
  ) {
this.bridge.recordAction(
      event.action
    );

  }



  onExecution(
    event: FounderExecutionEvent
  ) {
this.bridge.recordExecution(
      event.execution
    );

  }



  onFeedback(
    event: FounderFeedbackEvent
  ) {
this.bridge.recordFeedback(
      event.feedback
    );

  }



  onAdaptation(
    event: FounderAdaptationEvent
  ) {
this.bridge.recordAdaptation(
      event.adaptation
    );

  }

}





