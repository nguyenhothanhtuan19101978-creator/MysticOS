export interface ReasoningPatternRecord {

  source:
    "MYSTIC_BRAIN";


  type:
    "REASONING_PATTERN_RECORD";


  previousPattern:
    string;


  currentPattern:
    string;


  evolution:
    "UNCHANGED"
    | "EVOLVING";


  authority:
    "REASONING_ONLY";


  timestamp:
    string;

}
