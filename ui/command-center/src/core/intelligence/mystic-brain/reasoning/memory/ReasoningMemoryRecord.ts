export interface ReasoningMemoryRecord {

  source:
    "MYSTIC_BRAIN";


  type:
    "REASONING_MEMORY_RECORD";


  observation:

    {
      contextCount:
        number;

      state:
        "EVOLVING"
        | "STABLE";
    };


  reasoning:

    {
      pattern:
        string;
    };


  authority:
    "REASONING_ONLY";


  timestamp:
    string;

}
