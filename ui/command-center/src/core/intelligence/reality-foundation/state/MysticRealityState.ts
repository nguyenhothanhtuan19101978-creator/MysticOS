/**
 * MCK-MYSTICOS-REALITY-STATE-001
 *
 * Unified Reality State Contract
 *
 * Responsibility:
 * - provide shared reality snapshot
 * - connect intelligence domains
 * - feed visualization layers
 *
 * No business logic.
 */


export interface CivilizationState {

    identity: string;

    phase: string;

}


export interface IntelligenceState {

    activeModule: string;

    confidence: number;

}


export interface MemoryState {

    activeMemoryDomain: string;

    lastUpdate: number;

}


export interface OperationalState {

    activeWorkflow: string;

    status: 
        | "IDLE"
        | "RUNNING"
        | "COMPLETED"
        | "FAILED";

}


export interface EnvironmentState {

    world: string;

    location: string;

}


export interface PresenceState {

    entities: string[];

}



export interface MysticRealityState {


    civilization:
    CivilizationState;


    intelligence:
    IntelligenceState;


    memory:
    MemoryState;


    operation:
    OperationalState;


    environment:
    EnvironmentState;


    presence:
    PresenceState;


    timestamp:
    number;

}



export function createInitialRealityState()
: MysticRealityState {


    return {


        civilization: {

            identity:
            "MysticOS",

            phase:
            "foundation"

        },


        intelligence: {

            activeModule:
            "none",

            confidence:
            0

        },


        memory: {

            activeMemoryDomain:
            "none",

            lastUpdate:
            Date.now()

        },


        operation: {

            activeWorkflow:
            "none",

            status:
            "IDLE"

        },


        environment: {

            world:
            "MysticReality",

            location:
            "Unknown"

        },


        presence: {

            entities:
            []

        },


        timestamp:
        Date.now()


    };

}