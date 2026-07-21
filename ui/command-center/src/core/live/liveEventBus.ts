import type { LiveEvent } from "./liveEventTypes";

type Listener = (event: LiveEvent) => void;

class LiveEventBus {

    private listeners: Listener[] = [];

    subscribe(listener: Listener) {

        this.listeners.push(listener);

        return () => {

            this.listeners =
                this.listeners.filter(
                    l => l !== listener
                );

        };

    }

    emit(event: LiveEvent) {

        for (const listener of this.listeners) {

            listener(event);

        }

    }

}

export const liveEventBus =
    new LiveEventBus();