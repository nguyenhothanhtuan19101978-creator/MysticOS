/**
 * Mystic Eye Intelligence Feedback Loop
 *
 * MXA-EYE-003.A.3
 *
 * Responsibility:
 * Receive Brain analysis feedback.
 *
 * No decision authority.
 */

import {
    IntelligenceFeedbackSignal,
} from "./IntelligenceFeedbackContract";

export class IntelligenceFeedbackLoop {

    receive(
        analysisResult: Record<string, unknown>
    ): IntelligenceFeedbackSignal {

        const feedback:
        IntelligenceFeedbackSignal = {

            source:
                "MYSTIC_BRAIN",

            target:
                "MYSTIC_EYE",

            type:
                "ANALYSIS_FEEDBACK",

            result:
                analysisResult,

            authority:
                "LEARNING_UPDATE_ONLY"

        };

        return feedback;

    }

}