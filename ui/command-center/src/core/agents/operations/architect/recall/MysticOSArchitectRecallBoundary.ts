import type {
    MysticOSArchitectRecallResult
} from "./MysticOSArchitectRecallResult";

export class MysticOSArchitectRecallBoundary {

    selectForDeliberation(
        results:MysticOSArchitectRecallResult[]
    ){

        return results.filter(
            result =>
                result.confidence >= 60 &&
                result.evidenceIds.length > 0
        );

    }

    getCriticalWarnings(
        results:MysticOSArchitectRecallResult[]
    ){

        return results.filter(
            result =>
                result.importance ===
                "CRITICAL"
        );

    }

    mustAcknowledge(
        result:MysticOSArchitectRecallResult
    ){

        return (
            result.importance ===
            "CRITICAL"
        );

    }

}
