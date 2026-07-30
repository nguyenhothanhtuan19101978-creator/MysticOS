export interface AwarenessContinuityPacket {

  source:
    "MYSTIC_EYE";

  type:
    "AWARENESS_CONTINUITY_PACKET";

  payload: {

    contextCount: number;

    latestState:
      "STABLE"
      | "CHANGING"
      | "EVOLVING";

  };

  timestamp: string;

  authority:
    "PERCEPTION_ONLY";
}
