/**
 * MysticOS Agent Skill Governance Command Handler
 *
 * MCK-083.7.2
 *
 * Handles read-only governance queries.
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

import type {
    AgentSkillGovernance
} from "../AgentSkillGovernance";



export class AgentSkillGovernanceCommandHandler {


    private readonly governance:
        AgentSkillGovernance;


    private readonly evidenceIds:
        string[];



    constructor(
        governance:
            AgentSkillGovernance,

        evidenceIds:
            string[] = []
    ) {

        this.governance =
            governance;

        this.evidenceIds =
            evidenceIds;
    }



    handle(
        command:
            AgentSkillGovernanceCommand
    ):
        AgentSkillGovernanceCommandResponse {


        if (
            command.skillId !==
            this.governance.skillId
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
                this.governance,

            evidenceIds:
                this.evidenceIds,

            timestamp:
                Date.now()
        };
    }
}