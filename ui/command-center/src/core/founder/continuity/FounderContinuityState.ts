import type {
  FounderContinuityEvent,
  FounderContinuityIntent
} from "./FounderContinuityIntentContract";


export interface FounderContinuityState {

  founderId: string;

  active: boolean;


  currentIntent?: FounderContinuityIntent;


  previousDecision?: string;

  latestAction?: string;

  latestExecution?: string;

  latestOutcome?: string;


  feedbackHistory: string[];

  adaptationNotes: string[];


  continuityScore: number;


  lastEvent?: FounderContinuityEvent;


  updatedAt: number;

}


export function createFounderContinuityState(
  founderId: string
): FounderContinuityState {

  return {

    founderId,

    active: false,


    currentIntent: undefined,


    previousDecision: undefined,

    latestAction: undefined,

    latestExecution: undefined,

    latestOutcome: undefined,


    feedbackHistory: [],

    adaptationNotes: [],


    continuityScore: 0,


    lastEvent: undefined,


    updatedAt: Date.now()

  };

}