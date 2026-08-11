export interface StrategicAwarenessEvolutionAuditResult {

    auditId:
        string;

    integrityStatus:
        "VALID"
        |
        "WARNING";

    evidenceCount:
        number;

    requiresGovernanceReview:
        boolean;

}
