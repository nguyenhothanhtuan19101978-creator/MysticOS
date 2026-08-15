import type {
    MysticOSArchitectConflict,
    MysticOSConflictSeverity,
    MysticOSConflictType
} from "./MysticOSArchitectConflict";

export class MysticOSArchitectConflictDetector {

    detect(
        pairId:string,
        architectA:string,
        architectB:string,
        type:MysticOSConflictType,
        subject:string,
        positionA:string,
        positionB:string,
        evidenceIds:string[],
        severity:MysticOSConflictSeverity
    ):MysticOSArchitectConflict {

        if (
            architectA ===
            architectB
        ){

            throw new Error(
                "A conflict requires two distinct architects."
            );

        }

        if (
            positionA.trim() ===
            positionB.trim()
        ){

            throw new Error(
                "Identical positions cannot form a conflict."
            );

        }

        return {

            conflictId:
                pairId +
                "-conflict-" +
                Date.now(),

            pairId,

            architectA,

            architectB,

            type,

            severity,

            subject,

            positionA,

            positionB,

            evidenceIds:[
                ...evidenceIds
            ],

            status:
                "OPEN",

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
