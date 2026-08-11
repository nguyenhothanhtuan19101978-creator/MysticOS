$target = "src/core/founder/intelligence/FounderCommandIntelligenceEvidenceAdapter.ts"

$content = @'
import type {
    FounderCommandIntelligenceInsight
}
from "./FounderCommandIntelligenceContract";


export interface FounderCommandIntelligenceEvidence {

    evidenceId: string;

    insight: FounderCommandIntelligenceInsight;

    createdAt: number;

}



export class FounderCommandIntelligenceEvidenceAdapter {


    static create(
        insight: FounderCommandIntelligenceInsight
    ): FounderCommandIntelligenceEvidence {


        return {

            evidenceId:
                crypto.randomUUID(),


            insight,


            createdAt:
                Date.now()

        };

    }

}
'@


Set-Content `
    -Path $target `
    -Value $content `
    -Encoding UTF8


Write-Host "MCK-FOUNDER-COMMAND-006.3 materialized"