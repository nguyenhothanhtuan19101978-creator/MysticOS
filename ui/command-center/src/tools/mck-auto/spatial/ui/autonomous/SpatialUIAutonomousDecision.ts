export interface SpatialUIAutonomousDecision {


    action:

        | "MAINTAIN"

        | "OPTIMIZE"

        | "EVOLVE";


    confidence:
        number;


    timestamp:
        number;

}