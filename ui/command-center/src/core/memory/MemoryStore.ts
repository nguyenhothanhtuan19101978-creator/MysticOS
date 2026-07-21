import type { MemoryRecord } from "./MemoryRecord";

class MemoryStore {

    private memory = new Map<string, MemoryRecord>();

    set(record: MemoryRecord) {
        this.memory.set(record.key, record);
    }

    get(key: string) {
        return this.memory.get(key);
    }

    list() {
        return [...this.memory.values()];
    }

}

export const memoryStore =
    new MemoryStore();