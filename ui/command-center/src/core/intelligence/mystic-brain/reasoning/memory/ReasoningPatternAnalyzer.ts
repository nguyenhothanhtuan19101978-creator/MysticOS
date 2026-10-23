import type {
  ReasoningMemoryRecord
} from "./ReasoningMemoryRecord";


export class ReasoningPatternAnalyzer {


  analyze(
    record:
      ReasoningMemoryRecord
  ): string {


    if (
      record.observation.state ===
      "EVOLVING"
    ){

      return "EVOLUTION_PATTERN_DETECTED";

    }


    return "STABLE_PATTERN_DETECTED";

  }

}
