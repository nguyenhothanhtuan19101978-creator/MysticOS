/**
 * MysticOS Agent Skill Governance Command Center Provider
 *
 * MCK-083.7.3
 *
 * Provides read-only governance command access.
 *
 * MUST NOT contain:
 * - approval execution
 * - policy mutation
 * - runtime control
 */


import type {
    AgentSkillGovernanceCommand,
    AgentSkillGovernanceCommandResponse
} from "./AgentSkillGovernanceCommand";

import {
    AgentSkillGovernanceCommandHandler
} from "./AgentSkillGovernanceCommandHandler";



export class AgentSkillGovernanceCommandCenterProvider {


    private readonly handler:
        AgentSkillGovernanceCommandHandler;



    constructor(
        handler:
            AgentSkillGovernanceCommandHandler
    ) {

        this.handler =
            handler;
    }



    query(
        command:
            AgentSkillGovernanceCommand
    ):
        AgentSkillGovernanceCommandResponse {


        return this.handler.handle(
            command
        );
    }
}