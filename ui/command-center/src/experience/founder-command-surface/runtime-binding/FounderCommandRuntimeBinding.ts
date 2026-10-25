import { FounderExperienceRuntime,
 } from "../experience-runtime/FounderExperienceRuntime";


import type { FounderCommandExperienceContext,
} from "./FounderCommandExperienceContext";


export class FounderCommandRuntimeBinding {


  bind(
    runtime:
      FounderExperienceRuntime

  ): FounderCommandExperienceContext {


    const state =
      runtime.getState();


    return {

      mission:
        state.activeDomain
          ??
          "Founder Direction",


      operationFocus:
        "Operational Control",


      decisionFocus:
        "Founder Decision Space",


      reflectionSignal:
        state.lastSignal
          ??
          "No reflection signal",


      generatedAt:
        Date.now(),

    };

  }

}



