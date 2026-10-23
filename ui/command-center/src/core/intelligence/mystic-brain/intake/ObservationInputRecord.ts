export interface ObservationInputRecord {

  source:
    "MYSTIC_EYE";

  type:
    "OBSERVATION_INPUT_RECORD";

  payload: {

    contextCount: number;

    state:
      "STABLE"
      | "CHANGING"
      | "EVOLVING";

  };

  timestamp: string;

  authority:
    "OBSERVATION_INPUT_ONLY";
}
