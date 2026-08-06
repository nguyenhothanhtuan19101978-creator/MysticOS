import type { AgentExecutionIntelligence } from "./AgentExecutionIntelligence";

export interface AgentExecutionIntelligenceFactory {
    create(): AgentExecutionIntelligence;
}