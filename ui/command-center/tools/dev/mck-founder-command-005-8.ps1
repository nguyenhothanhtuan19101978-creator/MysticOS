$ErrorActionPreference = "Stop"

$base = "src/core/founder/executor"


@"
export interface FounderExecutorEvidenceRecord {

    evidenceId: string;

    commandId: string;

    executor: string;

    state: string;

    timestamp: number;

}



export class FounderExecutorRuntimeEvidenceLedger {



    private static records:
        FounderExecutorEvidenceRecord[] = [];



    static record(

        commandId: string,

        executor: string,

        state: string

    ): FounderExecutorEvidenceRecord {



        const evidence: FounderExecutorEvidenceRecord = {

            evidenceId:
                crypto.randomUUID(),

            commandId,

            executor,

            state,

            timestamp:
                Date.now()

        };



        this.records.push(
            evidence
        );



        return evidence;

    }



    static list():

        FounderExecutorEvidenceRecord[] {


        return [
            ...this.records
        ];

    }

}
"@ | Set-Content "$base/FounderExecutorRuntimeEvidenceLedger.ts"


Write-Host "MCK-FOUNDER-COMMAND-005.8 materialized"