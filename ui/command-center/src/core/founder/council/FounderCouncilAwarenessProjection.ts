import type {
  CouncilDecisionMemoryRecord,
} from "../../bicanh/consultation/memory/CouncilDecisionMemoryContract";

import type {
  FounderAwarenessContext,
} from "../awareness/FounderAwarenessContract";


export class FounderCouncilAwarenessProjection {

  project(
    records: CouncilDecisionMemoryRecord[],
  ): FounderAwarenessContext {

    return {

      observations:
        records.map(
          record => ({
            id:
              record.id,

            domain:
              "SYSTEM_STATE",

            summary:
              `${record.question}: ${record.answer}`,

            severity:
              "NORMAL",

            timestamp:
              Date.now(),
          }),
        ),

      generatedAt:
        Date.now(),

      authority:
        "FOUNDER",
    };
  }

}