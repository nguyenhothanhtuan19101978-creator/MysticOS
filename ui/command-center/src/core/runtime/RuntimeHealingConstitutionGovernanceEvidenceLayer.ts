/**
 * MysticOS Runtime Healing Constitution Governance Evidence Layer v1.1
 *
 * Role:
 * - Convert intelligence audit into governance evidence
 * - Convert awareness report into governance evidence
 * - Provide observation evidence
 * - No authority
 */


import type {

    ConstitutionAuditEvent

}
from "./RuntimeHealingConstitutionAuditStream";


import type {

    ConstitutionAwarenessReport

}
from "./RuntimeHealingConstitutionAwarenessReportGenerator";





export interface ConstitutionGovernanceEvidence {


    evidenceId:string;


    source:string;


    state:string;


    confidence:number;


    observation:string;


    createdAt:number;


    predictedState?:string;


    riskLevel?:string;


    signals?:string[];


    reasoning?:string[];


}








export class RuntimeHealingConstitutionGovernanceEvidenceLayer {






    create(

        event:

            ConstitutionAuditEvent

    ):

    ConstitutionGovernanceEvidence {


        return {


            evidenceId:

                event.id,


            source:

                event.source,


            state:

                event.status,


            confidence:

                event.confidence,


            observation:

                event.message,


            createdAt:

                event.timestamp

        };


    }








    createFromAwarenessReport(

        report:

            ConstitutionAwarenessReport

    ):

    ConstitutionGovernanceEvidence {


        return {


            evidenceId:

                crypto.randomUUID(),



            source:

                "ConstitutionAwarenessReport",



            state:

                report.status,



            confidence:

                report.confidence,



            observation:

                report.summary,



            predictedState:

                report.predictedState,



            riskLevel:

                report.riskLevel,



            signals:

                report.signals,



            reasoning:

                report.reasoning,



            createdAt:

                report.generatedAt


        };


    }





}








export const runtimeHealingConstitutionGovernanceEvidenceLayer =

    new RuntimeHealingConstitutionGovernanceEvidenceLayer();