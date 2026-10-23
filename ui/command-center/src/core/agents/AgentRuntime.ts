import { agentRegistry } from "./AgentRegistry";

class AgentRuntime {

    async boot() {

        for (const agent of agentRegistry.list()) {

            console.log(
                `Boot Agent: ${agent.name}`
            );

            await agent.start();

        }

    }

    async thinkAll() {

        for (const agent of agentRegistry.list()) {

            await agent.think();

        }

    }

}

export const agentRuntime =
    new AgentRuntime();