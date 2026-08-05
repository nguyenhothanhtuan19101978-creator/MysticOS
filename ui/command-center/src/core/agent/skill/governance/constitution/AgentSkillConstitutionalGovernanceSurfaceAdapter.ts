/**
 * MysticOS Agent Skill Constitutional Governance Surface Adapter
 *
 * MCK-083.9.4
 *
 * Combines constitutional governance
 * contract and evidence surface.
 *
 * MUST NOT contain:
 * - execution logic
 * - approval logic
 * - policy mutation
 */


import type {
    AgentSkillConstitutionalGovernanceContract
} from "./AgentSkillConstitutionalGovernanceContract";

import type {
    AgentSkillConstitutionalGovernanceEvidenceSurface
} from "./evidence/AgentSkillConstitutionalGovernanceEvidenceSurface";



export interface AgentSkillConstitutionalGovernanceSurface {


    contract:
        AgentSkillConstitutionalGovernanceContract;


    evidence:
        AgentSkillConstitutionalGovernanceEvidenceSurface;


    generatedAt:
        number;
}



export class AgentSkillConstitutionalGovernanceSurfaceAdapter {


    createSurface(
        contract:
            AgentSkillConstitutionalGovernanceContract,

        evidence:
            AgentSkillConstitutionalGovernanceEvidenceSurface
    ):
        AgentSkillConstitutionalGovernanceSurface {


        return {

            contract,

            evidence,

            generatedAt:
                Date.now()
        };
    }
}