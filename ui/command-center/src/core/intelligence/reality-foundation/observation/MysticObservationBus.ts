/**
 * MCK-MYSTICOS-OBSERVATION-BUS-001
 *
 * Mystic Eyes Runtime Observation Layer
 *
 * Responsibility:
 * - receive runtime observations
 * - convert observations into events
 * - provide evidence stream
 *
 * No business logic.
 */


import {
    mysticEventBus,
    MysticEventBus
}
from "../events/MysticEventBus";


import type {
    MysticEvent
}
from "../events/MysticEventBus";

export interface MysticObservation {


    observer:
    string;


    category:
    | "CODE"
    | "ARCHITECTURE"
    | "RUNTIME"
    | "USER"
    | "REALITY";


    subject:
    string;


    evidence:
    unknown;


}



export class MysticObservationBus {


    private eventBus: MysticEventBus;


    constructor(
        eventBus: MysticEventBus = mysticEventBus
    ){

        this.eventBus = eventBus;

    }


    observe(
        observation: MysticObservation
    ){


        const event = {

    type:
    "OBSERVATION_CREATED" as const,

    timestamp:
    Date.now(),

    source:
    observation.observer,

    payload:
    observation

} satisfies MysticEvent<MysticObservation>;



        this.eventBus.publish(
    event
);


        return event;

    }


}



export const mysticObservationBus =
new MysticObservationBus();