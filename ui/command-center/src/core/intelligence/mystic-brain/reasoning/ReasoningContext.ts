export interface ReasoningContext {

  source:
    "MYSTIC_BRAIN";

  type:
    "REASONING_CONTEXT";

  observation:

  {
    contextCount: number;

    state:
      "STABLE"
      | "CHANGING"
      | "EVOLVING";
  };


  analysis:

  {
    pattern:
      "OBSERVED";
  };


  timestamp: string;


  authority:
    "REASONING_ONLY";
}
