/**
 * MysticOS Agent Skill Intelligence Command Center Final Provider
 *
 * MCK-083.11.2
 *
 * Provides final read-only observation
 * for Command Center.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval logic
 * - policy mutation
 * - runtime control
 */


import type {
    AgentSkillIntelligenceCommandCenterFinalContract
} from "./AgentSkillIntelligenceCommandCenterFinalContract";

import type {
    AgentSkillFinalGovernanceSurface
} from "../../intelligence/final/AgentSkillFinalGovernanceSurfaceProvider";



export class AgentSkillIntelligenceCommandCenterFinalProvider {


    provide(
        surface:
            AgentSkillFinalGovernanceSurface

    ):
        AgentSkillIntelligenceCommandCenterFinalContract {


        return {

            skillId:
                surface.snapshot.skillId,


            state:
                surface.snapshot.health,


            intelligence: {

                capabilityType:
                    surface.snapshot.intelligence.capabilityType,

                confidence:
                    surface.snapshot.intelligence.confidence
            },


            governance: {

                level:
                    surface.snapshot.governance.level,

                status:
                    surface.snapshot.governance.status
            },


            constitution: {

                alignment:
                    surface.snapshot.constitution.alignment,

                reference:
                    surface.snapshot.constitution.reference
            },


            evidenceIds:
                surface.evidence.intelligenceEvidenceIds
                    .concat(
                        surface.evidence.governanceEvidenceIds,
                        surface.evidence.constitutionalEvidenceIds
                    ),


            metadata: {

                source:
                    "AgentSkillCommandCenter",

                generatedAt:
                    Date.now()
            }
        };
    }
}