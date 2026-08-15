import type {
    MysticOSArchitectConflict
} from "./MysticOSArchitectConflict";

import type {
    MysticOSDissentRecord
} from "./MysticOSDissentRecord";

export interface MysticOSConflictGovernanceEvidence {

    conflictId:string;

    pairId:string;

    status:string;

    severity:string;

    dissentPresent:boolean;

    resolutionPresent:boolean;

    evidenceIds:string[];

    sealed:boolean;

    generatedAt:number;

}

export class MysticOSConflictGovernanceEvidenceFactory {

    create(
        conflict:MysticOSArchitectConflict,
        dissents:MysticOSDissentRecord[]
    ):MysticOSConflictGovernanceEvidence {

        return {

            conflictId:
                conflict.conflictId,

            pairId:
                conflict.pairId,

            status:
                conflict.status,

            severity:
                conflict.severity,

            dissentPresent:
                dissents.length > 0,

            resolutionPresent:
                !!conflict.resolution,

            evidenceIds:[
                ...new Set(
                    [
                        ...conflict.evidenceIds,
                        ...dissents.flatMap(
                            dissent =>
                                dissent.evidenceIds
                        )
                    ]
                )
            ],

            sealed:true,

            generatedAt:
                Date.now()

        };

    }

}
