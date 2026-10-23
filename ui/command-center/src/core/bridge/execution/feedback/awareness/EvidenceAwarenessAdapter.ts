import type { EvidenceAwarenessContext } from "./EvidenceAwarenessContext";
import type { EvidenceAwarenessResult } from "./EvidenceAwarenessResult";

export class EvidenceAwarenessAdapter {

    synchronize(
        context: EvidenceAwarenessContext
    ): EvidenceAwarenessResult {

        return {
            awarenessId:
                `AWARENESS-${Date.now()}`,

            synchronized: true,

            message:
                `Evidence ${context.evidenceId} synchronized`
        };
    }
}