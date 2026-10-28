/**
 * MysticOS Runtime Healing
 *
 * Constitution Command Surface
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
 * Command State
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



console.log(
    "🚀 Runtime Healing Constitution Command Integration Test"
);



console.log(
    "\nSTEP 1: Create Evidence\n"
);



const evidence = {

    evidenceId:
        "test-command-evidence-001",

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
    "\nSTEP 2: Generate Insight\n"
);



const insight =
    new ConstitutionInterpretationService()
        .interpret(
            evidence
        );



console.log(
    insight
);



console.log(
    "\nSTEP 3: Generate Reasoning\n"
);



const reasoning =
    new ConstitutionReasoningService()
        .reason(
            insight
        );



console.log(
    reasoning
);



console.log(
    "\nSTEP 4: Generate Observation\n"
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
    "\nSTEP 5: Store Audit Timeline\n"
);



const auditTimeline =
    new ConstitutionAuditTimelineService();


const auditRecord =
    auditTimeline.appendObservation(
        observation
    );



console.log(
    auditRecord
);



console.log(
    "\nSTEP 6: Generate Command State\n"
);



const commandService =
    new ConstitutionCommandService(
        auditTimeline
    );


const state =
    commandService.getState();



console.log(
    state
);



console.log(
    "\nSTEP 7: Validate Command State\n"
);



if (
    state.auditCount !== 1
) {

    throw new Error(
        "Audit count invalid"
    );
}



if (
    state.latestAudit?.evidenceId
    !== evidence.evidenceId
) {

    throw new Error(
        "Evidence trace lost"
    );
}



if (
    state.currentObservation?.observationId
    !== observation.observationId
) {

    throw new Error(
        "Observation trace lost"
    );
}



if (
    state.confidence
    !== evidence.confidence
) {

    throw new Error(
        "Confidence propagation failed"
    );
}



console.log(
    "✅ Command State validation PASS"
);



console.log(
    "\nSTEP 8: Validate Read Only Boundary\n"
);



if (
    state.readonly !== true
) {

    throw new Error(
        "Command state readonly violation"
    );
}



console.log(
    "✅ Read Only Boundary PASS"
);



console.log(
    "\n================================"
);



console.log(
    "✅ Constitution Command Integration PASS"
);



console.log(
    "================================"
);