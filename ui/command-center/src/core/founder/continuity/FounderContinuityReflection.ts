import type { FounderExperienceRuntimeState,
} from "./FounderContinuityExperienceRuntime";


export interface FounderContinuityReflection {

  continuitySignal:
    | "INITIAL"
    | "FORMING"
    | "STABLE"
    | "EVOLVING";


  reflection:
    string;


  confidence:
    number;


  generatedAt:
    number;

}



export class FounderContinuityReflectionLayer {


  reflect(
    runtimeState: FounderExperienceRuntimeState
  ): FounderContinuityReflection {


    const context =
      runtimeState.context;


    return {

      continuitySignal:
        this.resolveSignal(
          context.continuityState
        ),


      reflection:
        this.createReflection(
          context.continuityState
        ),


      confidence:
        this.calculateConfidence(
          context.strategicMemory.length
        ),


      generatedAt:
        Date.now(),

    };

  }



  private resolveSignal(
    state: string
  ):
    "INITIAL"
    | "FORMING"
    | "STABLE"
    | "EVOLVING" {


    switch(state){

      case "FORMING":
        return "FORMING";


      case "STABLE":
        return "STABLE";


      case "EVOLVING":
        return "EVOLVING";


      default:
        return "INITIAL";

    }

  }



  private createReflection(
    state: string
  ): string {


    switch(state){

      case "STABLE":

        return "Founder direction remains coherent";


      case "EVOLVING":

        return "Founder trajectory is expanding";


      case "FORMING":

        return "Founder direction is taking shape";


      default:

        return "Founder continuity initialized";

    }

  }



  private calculateConfidence(
    signals: number
  ): number {


    return Math.min(
      signals / 10,
      1
    );

  }

}


