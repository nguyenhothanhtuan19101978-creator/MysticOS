/**
 * MysticOS Architecture Intelligence
 *
 * Architecture Event
 *
 * Runtime event contract.
 *
 * MCK-019.C.6.6.2.4
 */


import type {
    ArchitectureState
} from "./ArchitectureState";





export type ArchitectureEventType =

    "ARCHITECTURE_UPDATED"

    |

    "ARCHITECTURE_WARNING"

    |

    "ARCHITECTURE_REGRESSION";







export interface ArchitectureEvent {


    type:
        ArchitectureEventType;



    state:
        ArchitectureState;



    timestamp:
        string;



}