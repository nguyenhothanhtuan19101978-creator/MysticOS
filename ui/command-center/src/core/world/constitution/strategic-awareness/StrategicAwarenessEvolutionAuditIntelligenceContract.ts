import type {
    StrategicAwarenessEvolutionAuditContext
}
from "./StrategicAwarenessEvolutionAuditContext";


import type {
    StrategicAwarenessEvolutionAuditResult
}
from "./StrategicAwarenessEvolutionAuditResult";


export interface StrategicAwarenessEvolutionAuditIntelligenceContract {


    analyzeAudit(
        context:
            StrategicAwarenessEvolutionAuditContext
    ):
        StrategicAwarenessEvolutionAuditResult;


}
