import type { MysticEvent } from "./eventTypes";

type Listener = (event: MysticEvent) => void;
type LegacyListener = (payload: any) => void;

class EventBus {

    //----------------------------------------
    // New API listeners
    //----------------------------------------

    private listeners: Listener[] = [];

    //----------------------------------------
    // Overloads
    //----------------------------------------

    subscribe(listener: Listener): () => void;

    subscribe(
        eventName: string,
        listener: LegacyListener
    ): () => void;

    //----------------------------------------
    // Implementation
    //----------------------------------------

    subscribe(...args: any[]) {

        //----------------------------------------
        // Legacy API
        //----------------------------------------

        if (typeof args[0] === "string") {

            // Compatibility layer
            return () => {};

        }

        //----------------------------------------
        // New API
        //----------------------------------------

        const listener = args[0] as Listener;

        this.listeners.push(listener);

        return () => {

            this.listeners =
                this.listeners.filter(
                    l => l !== listener
                );

        };

    }

    //----------------------------------------
    // New API
    //----------------------------------------

    emit(event: MysticEvent) {

        for (const listener of this.listeners) {

            listener(event);

        }

    }

    //----------------------------------------
    // Legacy API
    //----------------------------------------

    publish(
        eventName: string,
        payload: any
    ) {

        console.log(
            "[Legacy Event]",
            eventName,
            payload
        );

    }

}

export const eventBus =
    new EventBus();