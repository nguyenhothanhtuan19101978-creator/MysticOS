/**
 * MysticOS Marketplace Governance Adapter
 *
 * MCK-083.4.4
 *
 * Bridges marketplace governance evaluation
 * with evidence generation.
 *
 * MUST NOT contain:
 * - execution logic
 * - mission dispatch
 * - runtime mutation
 */


import type {
    AgentSkill
} from "../../../AgentSkill";

import type {
    MarketplaceGovernanceRequest
} from "../MarketplaceGovernanceGate";

import {
    MarketplaceGovernanceGateEngine
} from "../MarketplaceGovernanceGateEngine";

import type {
    MarketplaceGovernanceEvidence
} from "../evidence/MarketplaceGovernanceEvidence";



export class MarketplaceGovernanceAdapter {


    private readonly engine:
        MarketplaceGovernanceGateEngine;



    constructor(
        engine:
            MarketplaceGovernanceGateEngine
    ) {

        this.engine =
            engine;
    }



    evaluate(
        request:
            MarketplaceGovernanceRequest,

        skill:
            AgentSkill
    ):
        {
            decision: string;
            evidence: MarketplaceGovernanceEvidence;
        } {


        const gate =
            this.engine.evaluate(
                request,
                skill
            );



        const evidence:
            MarketplaceGovernanceEvidence =
        {

            evidenceId:
                crypto.randomUUID(),

            type:
                gate.decision === "ALLOWED"
                    ? "ACCESS_ALLOWED"
                    : gate.decision === "DENIED"
                        ? "ACCESS_DENIED"
                        : "ACCESS_REVIEW_REQUIRED",

            evaluationId:
                gate.evaluationId,

            skillId:
                skill.skillId,

            decision:
                gate.decision,

            reason:
                gate.reason,

            timestamp:
                Date.now()
        };



        return {

            decision:
                gate.decision,

            evidence
        };
    }
}