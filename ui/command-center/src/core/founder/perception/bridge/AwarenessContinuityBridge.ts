import type {
  AwarenessContinuityPacket
} from "./AwarenessContinuityPacket";


export interface AwarenessContextInput {

  state:
    "STABLE"
    | "CHANGING"
    | "EVOLVING";

}


export class AwarenessContinuityBridge {


  createPacket(
    contexts: AwarenessContextInput[]
  ): AwarenessContinuityPacket {


    const latest =
      contexts[contexts.length - 1];


    return {

      source:
        "MYSTIC_EYE",

      type:
        "AWARENESS_CONTINUITY_PACKET",

      payload: {

        contextCount:
          contexts.length,

        latestState:
          latest?.state ?? "STABLE"

      },

      timestamp:
        new Date().toISOString(),

      authority:
        "PERCEPTION_ONLY"
    };
  }
}
