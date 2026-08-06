/**
 * MysticOS Decision Intelligence Command Observation Surface
 *
 * MCK-098.2.4.1
 *
 * Defines read-only observation boundary
 * for Decision Intelligence Command Surface.
 *
 * MUST NOT:
 * - execute commands
 * - mutate decision state
 * - alter governance decisions
 */


export interface DecisionIntelligenceCommandObservationSurface {


    module:
        "DECISION_INTELLIGENCE_COMMAND_OBSERVATION_SURFACE";


    available:
        boolean;


    commandReady:
        boolean;


    evidenceId:
        string;


    observedAt:
        number;

}