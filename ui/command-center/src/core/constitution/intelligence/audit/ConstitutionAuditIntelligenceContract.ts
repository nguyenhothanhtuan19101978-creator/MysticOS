export type ConstitutionAuditStatus =

    | "PASS"

    | "WARNING"

    | "FAIL";



export interface ConstitutionAuditRecord {


    auditId:

        string;


    event:

        string;


    source:

        string;


    status:

        ConstitutionAuditStatus;


    timestamp:

        number;

}



export interface ConstitutionAuditIntelligenceReport {


    constitutionId:

        string;


    totalAudits:

        number;


    passed:

        number;


    warnings:

        number;


    failures:

        number;


    health:

        ConstitutionAuditStatus;


    generatedAt:

        number;

}