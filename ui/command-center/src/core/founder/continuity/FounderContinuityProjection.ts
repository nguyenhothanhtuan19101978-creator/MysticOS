import type {
  FounderContinuityState,
} from "./FounderContinuityState";


export interface FounderContinuityProjectionView {

  founderId: string;

  activeIntent: string;

  lastDecision: string;

  lastAction: string;

  lastExecution: string;

  latestOutcome: string;

  learningSignals: string[];

  continuityLevel: number;

  generatedAt: number;

}


export class FounderContinuityProjection {


  project(
    state: FounderContinuityState
  ): FounderContinuityProjectionView {

    return {

      founderId:
        state.founderId ?? "",


      activeIntent:
        state.currentIntent?.statement ?? "",


      lastDecision:
        state.previousDecision ?? "",


      lastAction:
        state.latestAction ?? "",


      lastExecution:
        state.latestExecution ?? "",


      latestOutcome:
        state.latestOutcome ?? "",


      learningSignals:
        [
          ...(state.feedbackHistory ?? []),
          ...(state.adaptationNotes ?? []),
        ],


      continuityLevel:
        state.continuityScore ?? 0,


      generatedAt:
        Date.now(),

    };

  }

}