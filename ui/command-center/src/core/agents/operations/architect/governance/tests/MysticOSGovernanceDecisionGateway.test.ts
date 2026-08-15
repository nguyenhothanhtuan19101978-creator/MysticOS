import {
    MysticOSGovernanceDecisionEngine
} from "../MysticOSGovernanceDecisionEngine";

import {
    MysticOSGovernanceExecutionBoundary
} from "../MysticOSGovernanceExecutionBoundary";

import {
    MysticOSGovernanceDecisionRegistry
} from "../MysticOSGovernanceDecisionRegistry";

import {
    MysticOSGovernanceDecisionEvidenceFactory
} from "../MysticOSGovernanceDecisionEvidence";

export function MysticOSGovernanceDecisionGatewayTest(){

    const engine =
        new MysticOSGovernanceDecisionEngine();

    const boundary =
        new MysticOSGovernanceExecutionBoundary();

    const registry =
        new MysticOSGovernanceDecisionRegistry();

    const evidenceFactory =
        new MysticOSGovernanceDecisionEvidenceFactory();

    const context = {

        pairId:
            "pair-001",

        proposalId:
            "proposal-001",

        counterProposalId:
            "counter-001",

        evidenceReliability:
            86,

        evidenceSufficient:
            true,

        contradictionDetected:
            false,

        dissentPresent:
            false,

        conflictSeverity:
            "LOW" as const,

        constitutionCompliant:
            true,

        founderReviewRequired:
            false,

        riskScore:
            25,

        evidenceIds:[
            "evidence-001",
            "evidence-002"
        ]

    };

    const decision =
        engine.evaluate(
            context
        );

    registry.register(
        decision
    );

    if (
        decision.decision !==
        "ALLOW"
    ){

        throw new Error(
            "Strong evidence and low risk should produce ALLOW."
        );

    }

    if (
        !boundary.canExecute(
            decision
        )
    ){

        throw new Error(
            "ALLOW decision must permit execution."
        );

    }

    const evidence =
        evidenceFactory.create(
            decision
        );

    if (
        !evidence.sealed
    ){

        throw new Error(
            "Governance evidence must be sealed."
        );

    }

    const constitutionViolation =
        engine.evaluate({

            ...context,

            constitutionCompliant:
                false

        });

    if (
        constitutionViolation.decision !==
        "REJECT"
    ){

        throw new Error(
            "Constitution violation must always reject."
        );

    }

    if (
        boundary.canExecute(
            constitutionViolation
        )
    ){

        throw new Error(
            "Rejected governance decision must never execute."
        );

    }

    const highRisk =
        engine.evaluate({

            ...context,

            contradictionDetected:
                true,

            dissentPresent:
                true,

            conflictSeverity:
                "HIGH",

            riskScore:
                80

        });

    if (
        highRisk.decision !==
        "REVIEW"
    ){

        throw new Error(
            "High-risk contradiction must require review."
        );

    }

    const insufficient =
        engine.evaluate({

            ...context,

            evidenceReliability:
                40,

            evidenceSufficient:
                false

        });

    if (
        insufficient.decision !==
        "DEFER"
    ){

        throw new Error(
            "Insufficient evidence must defer."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-028 PASS";

}
