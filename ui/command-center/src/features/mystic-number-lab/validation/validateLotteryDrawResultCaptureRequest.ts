import type { LotteryDrawResultCaptureRequest } from "../contracts/LotteryDrawResultCaptureContracts";
import { validationFailure, validationSuccess, type ValidationResult } from "./ValidationIssue";
import { validateLotteryEvidenceCaptureRequest } from "./validateLotteryEvidenceCapture";

/** Validates the AZ24/XSMB-specific request before it enters the shared capture worker. */
export function validateLotteryDrawResultCaptureRequest(value: unknown): ValidationResult<LotteryDrawResultCaptureRequest> {
    const result = validateLotteryEvidenceCaptureRequest(value);
    if (result.valid === false) return validationFailure(result.issues);
    if (result.value.targetType !== "draw_result" || result.value.captureKind !== "draw_result") {
        return validationFailure([{
            code: "NOT_A_DRAW_RESULT_CAPTURE_REQUEST",
            path: "targetType",
            message: "A draw-result capture request must use the draw_result target and capture kind.",
            severity: "error"
        }]);
    }
    return validationSuccess(result.value as LotteryDrawResultCaptureRequest);
}
