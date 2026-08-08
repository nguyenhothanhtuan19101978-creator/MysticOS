import type { ExecutionFeedbackEvidenceContext } from "./ExecutionFeedbackEvidenceContext";
import type { ExecutionFeedbackEvidenceResult } from "./ExecutionFeedbackEvidenceResult";


export class ExecutionFeedbackEvidenceAdapter {

    collect(
        context: ExecutionFeedbackEvidenceContext
    ): ExecutionFeedbackEvidenceResult {

        return {
            evidenceId:
                `EXEC-EVIDENCE-${Date.now()}`,

            accepted:
                context.success,

            reason:
                context.success
                    ? "Execution feedback accepted"
                    : "Execution feedback rejected"
        };
    }
}