/**
 * MysticOS Capability Matching Adapter
 *
 * MCK-083.2.4
 *
 * Bridges capability matching intelligence
 * with evidence generation.
 *
 * MUST NOT contain:
 * - execution logic
 * - mission dispatch
 * - runtime mutation
 */


import type {
    AgentSkill
} from "../../skill/AgentSkill";

import {
    CapabilityMatchingEngine
} from "../CapabilityMatchingEngine";

import type {
    CapabilityMatch,
    CapabilityRequirement
} from "../CapabilityMatch";

import type {
    CapabilityMatchEvidence,
    CapabilityMatchEvidenceType
} from "../evidence/CapabilityMatchEvidence";



export class CapabilityMatchingAdapter {


    private readonly engine:
        CapabilityMatchingEngine;


    constructor(
        engine:
            CapabilityMatchingEngine
    ) {

        this.engine = engine;

    }



    evaluate(
        requirement:
            CapabilityRequirement,

        skills:
            AgentSkill[]
    ):
        {
            matches: CapabilityMatch[];
            evidence: CapabilityMatchEvidence[];
        } {


        const matches =
            this.engine.match(
                requirement,
                skills
            );



        const evidence:
            CapabilityMatchEvidence[] =

            matches.map(
                match => ({

                    evidenceId:
                        crypto.randomUUID(),

                    type:
    ("MATCH_CREATED" as CapabilityMatchEvidenceType),


                    matchId:
                        match.matchId,


                    skillId:
                        match.candidate.skillId,


                    providerAgentId:
                        match.candidate.providerAgentId,


                    score:
                        match.candidate.score,


                    confidence:
                        match.candidate.confidence,


                    timestamp:
                        Date.now()

                })
            );



        return {

            matches,

            evidence

        };
    }
}