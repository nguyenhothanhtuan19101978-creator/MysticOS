/**
 * MysticOS Runtime Healing
 *
 * Constitution Query Layer
 * Integration Test v1.0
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
 * Query Result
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



console.log(
    "🚀 Runtime Healing Constitution Query Integration Test"
);



console.log(
    "\nSTEP 1: Create Evidence\n"
);



const evidence = {

    evidenceId:
        "test-query-evidence-001",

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
    "\nSTEP 3: Create Audit Timeline\n"
);



const auditTimeline =
    new ConstitutionAuditTimelineService();


auditTimeline.appendObservation(
    observation
);



console.log(
    auditTimeline.getTimeline()
);



console.log(
    "\nSTEP 4: Create Query Service\n"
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
    "\nSTEP 5: Execute Query\n"
);



const result =
    queryService.queryState();



console.log(
    result
);



console.log(
    "\nSTEP 6: Validate Query Result\n"
);



if (
    result.success !== true
) {

    throw new Error(
        "Query failed"
    );
}



if (
    result.state.auditCount !== 1
) {

    throw new Error(
        "Query state mapping failed"
    );
}



if (
    result.state.currentObservation?.observationId
    !== observation.observationId
) {

    throw new Error(
        "Observation trace lost"
    );
}



if (
    result.state.confidence
    !== evidence.confidence
) {

    throw new Error(
        "Confidence propagation failed"
    );
}



console.log(
    "✅ Query Result validation PASS"
);



console.log(
    "\nSTEP 7: Validate Read Only Boundary\n"
);



if (
    result.readonly !== true
) {

    throw new Error(
        "Query readonly boundary violated"
    );
}



if (
    result.state.readonly !== true
) {

    throw new Error(
        "State readonly boundary violated"
    );
}



console.log(
    "✅ Read Only Boundary PASS"
);



console.log(
    "\n================================"
);



console.log(
    "✅ Constitution Query Integration PASS"
);



console.log(
    "================================"
);