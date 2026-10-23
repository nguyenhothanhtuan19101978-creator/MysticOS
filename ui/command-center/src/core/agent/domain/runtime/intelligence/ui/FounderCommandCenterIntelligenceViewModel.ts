/**
 * MCK-UI-003.13.2
 *
 * Founder Command Center Intelligence View Model
 *
 * Responsibility:
 * - Define read-only representation for Command Center UI.
 *
 * Boundary:
 * View model represents.
 * Intelligence decides.
 */


export interface FounderCommandCenterIntelligenceViewModel {


    header:
        string;


    health:
        string;


    confidenceLabel:
        string;


    observation:
        string;


    evidenceSummary:
        string;


    governanceSummary:
        string;

}
