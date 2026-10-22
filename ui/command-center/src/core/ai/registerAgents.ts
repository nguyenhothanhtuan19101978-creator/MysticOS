import { agentRegistry } from "./AgentRegistry";

export function registerAgents() {
  agentRegistry.register({
    id: "knowledge-agent",

    name: "Knowledge Agent",

    role: "Research & Learning",

    department: "Knowledge",

    intelligence: 90,

    status: "idle",
  });

  agentRegistry.register({
    id: "council-agent",

    name: "AI Council Agent",

    role: "Decision Support",

    department: "Council",

    intelligence: 95,

    status: "idle",
  });

  agentRegistry.register({
    id: "strategy-agent",

    name: "Strategy Agent",

    role: "Future Analysis",

    department: "Strategy",

    intelligence: 92,

    status: "idle",
  });
}
