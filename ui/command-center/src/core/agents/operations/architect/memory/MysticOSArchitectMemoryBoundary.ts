import type {
    MysticOSArchitectLongTermMemory
} from "./MysticOSArchitectLongTermMemory";

export class MysticOSArchitectMemoryBoundary {

    canInfluenceArchitecture(
        memory:MysticOSArchitectLongTermMemory
    ){

        if (
            !memory.sealed
        ){

            throw new Error(
                "Unsealed memory cannot influence architecture."
            );

        }

        return {

            allowed:
                memory.confidence >= 60 &&
                memory.evidenceIds.length > 0,

            reason:
                memory.confidence >= 60 &&
                memory.evidenceIds.length > 0
                    ? "Evidence-backed long-term memory may inform future reasoning."
                    : "Insufficient evidence for architectural influence."

        };

    }

    isCritical(
        memory:MysticOSArchitectLongTermMemory
    ){

        return (
            memory.importance ===
            "CRITICAL"
        );

    }

}
