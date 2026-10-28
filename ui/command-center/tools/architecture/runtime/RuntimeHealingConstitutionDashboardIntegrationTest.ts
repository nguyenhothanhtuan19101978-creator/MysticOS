/**
 * MysticOS Runtime Healing
 *
 * Constitution Dashboard Integration Test v1.0
 *
 * Flow:
 *
 * Observation
 *      |
 *      v
 * Audit Timeline
 *      |
 *      v
 * Command Service
 *      |
 *      v
 * Query Service
 *      |
 *      v
 * Dashboard Adapter
 *      |
 *      v
 * Dashboard State
 *
 * Boundary:
 * READ ONLY
 */


import {
    ConstitutionInterpretationService
} from "../../../src/core/constitution/intelligence/ConstitutionInterpretationService";


import {
    ConstitutionReasoningService
} from "../../../src/core/constitution/reasoning/ConstitutionReasoningService";


import {
    ConstitutionGovernanceObservationService
} from "../../../src/core/constitution/observation/ConstitutionGovernanceObservationService";


import {
    ConstitutionAuditTimelineService
} from "../../../src/core/constitution/audit/ConstitutionAuditTimelineService";


import {
    ConstitutionCommandService
} from "../../../src/core/constitution/command/ConstitutionCommandService";


import {
    ConstitutionQueryService
} from "../../../src/core/constitution/query/ConstitutionQueryService";


import {
    ConstitutionDashboardAdapter
} from "../../../src/core/constitution/dashboard/ConstitutionDashboardAdapter";



console.log(
    "🚀 Runtime Healing Constitution Dashboard Integration Test"
);



console.log(
    "\nSTEP 1: Create Evidence\n"
);



const evidence = {

    evidenceId:
        "test-dashboard-evidence-001",

    status:
        "CRITICAL",

    confidence:
        0.45,

    timestamp:
        Date.now()
};



console.log(
    evidence
);



console.log(
    "\nSTEP 2: Generate Observation\n"
);



const insight =
    new ConstitutionInterpretationService()
        .interpret(
            evidence
        );


const reasoning =
    new ConstitutionReasoningService()
        .reason(
            insight
        );


const observation =
    new ConstitutionGovernanceObservationService()
        .createObservation(
            insight,
            reasoning
        );



console.log(
    observation
);



console.log(
    "\nSTEP 3: Create Query Pipeline\n"
);



const auditTimeline =
    new ConstitutionAuditTimelineService();


auditTimeline.appendObservation(
    observation
);



const commandService =
    new ConstitutionCommandService(
        auditTimeline
    );


const queryService =
    new ConstitutionQueryService(
        commandService
    );



console.log(
    "\nSTEP 4: Query Constitution State\n"
);



const queryResult =
    queryService.queryState();



console.log(
    queryResult
);



console.log(
    "\nSTEP 5: Adapt Dashboard State\n"
);



const dashboardAdapter =
    new ConstitutionDashboardAdapter();


const dashboardState =
    dashboardAdapter.adapt(
        queryResult
    );



console.log(
    dashboardState
);



console.log(
    "\nSTEP 6: Validate Dashboard State\n"
);



if (
    dashboardState.governanceState
    !== "ESCALATION"
) {

    throw new Error(
        "Governance state mapping failed"
    );
}



if (
    dashboardState.observation?.observationId
    !== observation.observationId
) {

    throw new Error(
        "Observation trace lost"
    );
}



if (
    dashboardState.latestAudit?.evidenceId
    !== evidence.evidenceId
) {

    throw new Error(
        "Audit trace lost"
    );
}



if (
    dashboardState.confidence
    !== evidence.confidence
) {

    throw new Error(
        "Confidence propagation failed"
    );
}



console.log(
    "✅ Dashboard State validation PASS"
);



console.log(
    "\nSTEP 7: Validate Read Only Boundary\n"
);



if (
    dashboardState.readonly !== true
) {

    throw new Error(
        "Dashboard readonly boundary violated"
    );
}



console.log(
    "✅ Read Only Boundary PASS"
);



console.log(
    "\n================================"
);



console.log(
    "✅ Constitution Dashboard Integration PASS"
);



console.log(
    "================================"
);