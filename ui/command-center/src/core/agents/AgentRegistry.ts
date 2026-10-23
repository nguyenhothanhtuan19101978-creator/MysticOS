import type { MysticAgent } from "./Agent";

class AgentRegistry {

    private agents = new Map<string, MysticAgent>();

    register(agent: MysticAgent) {
        this.agents.set(agent.id, agent);
    }

    get(id: string) {
        return this.agents.get(id);
    }

    list() {
        return [...this.agents.values()];
    }

}

export const agentRegistry =
    new AgentRegistry();