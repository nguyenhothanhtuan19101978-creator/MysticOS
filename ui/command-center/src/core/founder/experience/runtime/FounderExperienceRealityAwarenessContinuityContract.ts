/**
 * MCK-FOUNDER-DOMAIN-003.1.20
 *
 * Founder Experience Reality Awareness Continuity Contract
 *
 * Awareness boundary for founder reality runtime.
 */


import type {
    FounderExperienceRealityMemoryContinuityContract
} from "./FounderExperienceRealityMemoryContinuityContract";



export interface FounderExperienceRealityAwarenessContinuityContract {


    continuity:

        FounderExperienceRealityMemoryContinuityContract;



    awarenessAvailable:

        boolean;



    awarenessContextId:

        string;



    timestamp:

        number;


}