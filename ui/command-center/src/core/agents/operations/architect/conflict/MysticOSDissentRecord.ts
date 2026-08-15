import type {
    MysticOSArchitectConflict
} from "./MysticOSArchitectConflict";

export interface MysticOSDissentRecord {

    dissentId:string;

    conflictId:string;

    pairId:string;

    dissentingArchitect:string;

    opposingArchitect:string;

    reason:string;

    evidenceIds:string[];

    strength:number;

    acknowledged:boolean;

    createdAt:number;

    sealed:boolean;

}

export class MysticOSDissentRecordFactory {

    create(
        conflict:MysticOSArchitectConflict,
        dissentingArchitect:string,
        reason:string,
        evidenceIds:string[],
        strength:number
    ):MysticOSDissentRecord {

        if (
            dissentingArchitect !==
                conflict.architectA &&
            dissentingArchitect !==
                conflict.architectB
        ){

            throw new Error(
                "Dissenting architect must belong to the conflict."
            );

        }

        const opposingArchitect =
            dissentingArchitect ===
                conflict.architectA
                    ? conflict.architectB
                    : conflict.architectA;

        return {

            dissentId:
                conflict.conflictId +
                "-dissent-" +
                Date.now(),

            conflictId:
                conflict.conflictId,

            pairId:
                conflict.pairId,

            dissentingArchitect,

            opposingArchitect,

            reason,

            evidenceIds:[
                ...evidenceIds
            ],

            strength:
                Math.max(
                    0,
                    Math.min(
                        100,
                        strength
                    )
                ),

            acknowledged:false,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}
