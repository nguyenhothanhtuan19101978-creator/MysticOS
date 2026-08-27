import type { FounderRealityIntent,
} from "./FounderRealityIntent";


export interface RealityIntegrationResult {

  accepted: boolean;

  intent:
    FounderRealityIntent;

}



export class FounderRealityIntegration {


  createIntent(
    type:
      FounderRealityIntent["type"],

    target: string,

    instruction: string

  ): RealityIntegrationResult {


    return {

      accepted:
        true,


      intent: {

        intentId:
          `reality-${Date.now()}`,

        type,

        target,

        instruction,

        source:
          "FOUNDER_SURFACE",

        createdAt:
          Date.now(),

      },

    };

  }



  validateIntent(
    intent:
      FounderRealityIntent

  ): boolean {


    return (

      intent.source ===
      "FOUNDER_SURFACE"

      &&

      intent.target.length > 0

      &&

      intent.instruction.length > 0

    );

  }

}


