export class AgentRegistry {
  agents: unknown[] = [];

  register(agent: unknown) {
    this.agents.push(agent);
  }

  list() {
    return this.agents;
  }
}
