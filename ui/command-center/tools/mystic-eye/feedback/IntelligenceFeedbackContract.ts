/**
 * Mystic Eye Intelligence Feedback Contract
 *
 * MXA-EYE-003.A.3
 *
 * Responsibility:
 * Define Brain -> Eye feedback signal.
 *
 * No decision authority.
 */

export interface IntelligenceFeedbackSignal {

    source:
        "MYSTIC_BRAIN";

    target:
        "MYSTIC_EYE";

    type:
        "ANALYSIS_FEEDBACK";

    result:
        Record<string, unknown>;

    authority:
        "LEARNING_UPDATE_ONLY";

}