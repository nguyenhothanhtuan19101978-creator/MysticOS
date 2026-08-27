import type { FounderContinuityProjectionView,
} from "./FounderContinuityProjection";


export interface FounderExperienceContext {

  founderId: string;

  continuityState: string;

  strategicMemory: string[];

  activityTrail: string[];

  updatedAt: number;

}



export class FounderContinuityExperienceBinding {


  bind(
    projection: FounderContinuityProjectionView
  ): FounderExperienceContext {


    return {

      founderId:
        projection.founderId,


      continuityState:
        this.resolveContinuityState(
          projection.continuityLevel
        ),


      strategicMemory:
        projection.learningSignals,


      activityTrail:
        [
          projection.lastDecision,
          projection.lastAction,
          projection.lastExecution,
          projection.latestOutcome,
        ]
        .filter(
          Boolean
        ) as string[],


      updatedAt:
        Date.now(),
    };

  }



  private resolveContinuityState(
    level: number
  ): string {


    if(level <= 0){

      return "INITIAL";

    }


    if(level < 3){

      return "FORMING";

    }


    if(level < 10){

      return "STABLE";

    }


    return "EVOLVING";

  }

}


