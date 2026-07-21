import { memoryStore } from "./MemoryStore";

class MemoryBus {

    remember(
        source: string,
        key: string,
        value: unknown
    ) {

        memoryStore.set({

            source,

            key,

            value,

            timestamp: Date.now()

        });

    }

    recall(key: string) {

        return memoryStore.get(key);

    }

}

export const memoryBus =
    new MemoryBus();