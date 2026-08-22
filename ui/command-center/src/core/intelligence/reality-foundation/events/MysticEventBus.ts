/**
 * MCK-MYSTICOS-EVENT-BUS-001
 *
 * Civilization Nervous System
 */

export type MysticEventType =
    | "OBSERVATION_CREATED"
    | "MEMORY_UPDATED"
    | "KNOWLEDGE_CHANGED"
    | "DECISION_CREATED"
    | "EXECUTION_STARTED"
    | "EXECUTION_COMPLETED"
    | "REALITY_STATE_CHANGED";


export interface MysticEvent<T = unknown> {

    type: MysticEventType;

    timestamp: number;

    source: string;

    payload: T;

}


type Listener<T = unknown> =
    (event: MysticEvent<T>) => void;


export class MysticEventBus {

    private listeners:
    Map<MysticEventType, Listener[]> =
    new Map();


    subscribe<T>(
        type: MysticEventType,
        listener: Listener<T>
    ){

        const current =
        this.listeners.get(type) ?? [];


        current.push(
            listener as Listener
        );


        this.listeners.set(
            type,
            current
        );


        return () => {

            const updated =
            this.listeners
            .get(type)
            ?.filter(
                item => item !== listener
            );


            this.listeners.set(
                type,
                updated ?? []
            );

        };

    }


    publish<T>(
        event: MysticEvent<T>
    ){

        const listeners =
        this.listeners.get(event.type)
        ?? [];


        listeners.forEach(
            listener =>
            listener(event)
        );

    }

}


export const mysticEventBus =
new MysticEventBus();
