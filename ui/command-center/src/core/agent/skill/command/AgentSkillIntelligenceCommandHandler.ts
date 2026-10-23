/**
 * MysticOS Agent Skill Intelligence Command Handler
 *
 * MCK-083.6.2
 */


import type {
    AgentSkillIntelligenceCommand,
    AgentSkillIntelligenceCommandResponse
} from "./AgentSkillIntelligenceCommand";


import type {
    AgentSkillIntelligenceSurface
} from "../intelligence/AgentSkillIntelligenceSurfaceAdapter";



export class AgentSkillIntelligenceCommandHandler {


    private readonly surface:
        AgentSkillIntelligenceSurface;



    constructor(
        surface:
            AgentSkillIntelligenceSurface
    ) {

        this.surface = surface;

    }



    handle(
        command:
            AgentSkillIntelligenceCommand
    ):
        AgentSkillIntelligenceCommandResponse {



        if (
            command.skillId !==
            this.surface.snapshot.skillId
        ) {

            return {

                commandId:
                    command.commandId,

                status:
                    "NOT_FOUND",

                timestamp:
                    Date.now()

            };

        }



        return {

            commandId:
                command.commandId,

            status:
                "SUCCESS",

            data:
                this.surface,

            evidenceIds:
                this.surface.evidence.evidenceIds,

            timestamp:
                Date.now()

        };

    }
}