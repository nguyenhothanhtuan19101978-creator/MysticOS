// src/core/intelligence/runtime/RuntimeEventStore.ts

import type {
    RuntimeEvent
} from "./RuntimeEvent";



export class RuntimeEventStore {

    private readonly events:
        RuntimeEvent[] = [];



    add(
        event: RuntimeEvent
    ): void {

        this.events.push(event);

    }



    getAll():
    RuntimeEvent[] {

        return [...this.events];

    }



    last(
        count = 10
    ):
    RuntimeEvent[] {

        return this.events.slice(-count);

    }



    count():
    number {

        return this.events.length;

    }



    clear():
    void {

        this.events.length = 0;

    }

}