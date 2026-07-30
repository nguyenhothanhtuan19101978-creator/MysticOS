export interface ReasoningInsight {

  source:
    "MYSTIC_BRAIN";


  type:
    "REASONING_INSIGHT";


  insight:
    string;


  confidence:
    "LOW"
    | "MEDIUM"
    | "HIGH";


  authority:
    "REASONING_ONLY";


  timestamp:
    string;

}
