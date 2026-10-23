/**
 * MysticOS Agent Skill Intelligence Command Center Provider
 *
 * MCK-083.6.3
 */


import type {
    AgentSkillIntelligenceCommand,
    AgentSkillIntelligenceCommandResponse
} from "./AgentSkillIntelligenceCommand";


import {
    AgentSkillIntelligenceCommandHandler
} from "./AgentSkillIntelligenceCommandHandler";



export class AgentSkillIntelligenceCommandCenterProvider {


    private readonly handler:
        AgentSkillIntelligenceCommandHandler;



    constructor(
        handler:
            AgentSkillIntelligenceCommandHandler
    ) {

        this.handler = handler;

    }



    query(
        command:
            AgentSkillIntelligenceCommand
    ):
        AgentSkillIntelligenceCommandResponse {


        return this.handler.handle(
            command
        );

    }
}