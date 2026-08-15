import type {
    MysticOSArchitectLongTermMemory
} from "./MysticOSArchitectLongTermMemory";

export class MysticOSArchitectPairMemoryRegistry {

    private readonly memories =
        new Map<
            string,
            MysticOSArchitectLongTermMemory
        >();

    register(
        memory:MysticOSArchitectLongTermMemory
    ){

        if (
            !memory.sealed
        ){

            throw new Error(
                "Only sealed memories may be registered."
            );

        }

        this.memories.set(
            memory.memoryId,
            memory
        );

        return memory;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.memories.values()
        ].filter(
            memory =>
                memory.pairId ===
                pairId
        );

    }

    getCritical(
        pairId:string
    ){

        return [
            ...this.memories.values()
        ].filter(
            memory =>
                memory.pairId === pairId &&
                memory.importance ===
                "CRITICAL"
        );

    }

}
