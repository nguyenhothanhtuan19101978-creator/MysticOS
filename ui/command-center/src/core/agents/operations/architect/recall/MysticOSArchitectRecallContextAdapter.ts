import type {
    MysticOSArchitectRecallResult
} from "./MysticOSArchitectRecallResult";

export interface MysticOSArchitectDeliberationRecallContext {

    pairId:string;

    capabilityId:string;

    recalledMemoryIds:string[];

    criticalWarnings:string[];

    lessons:string[];

    generatedAt:number;

    sealed:boolean;

}

export class MysticOSArchitectRecallContextAdapter {

    create(
        pairId:string,
        capabilityId:string,
        results:MysticOSArchitectRecallResult[]
    ):MysticOSArchitectDeliberationRecallContext {

        const critical =
            results.filter(
                result =>
                    result.importance ===
                    "CRITICAL"
            );

        return {

            pairId,

            capabilityId,

            recalledMemoryIds:
                results.map(
                    result =>
                        result.memoryId
                ),

            criticalWarnings:
                critical.map(
                    result =>
                        result.lesson
                ),

            lessons:
                results.map(
                    result =>
                        result.lesson
                ),

            generatedAt:
                Date.now(),

            sealed:true

        };

    }

}
