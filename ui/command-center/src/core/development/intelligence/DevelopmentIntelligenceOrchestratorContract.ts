/**
 * MCK-AUTO-020.1
 *
 * Development Intelligence Orchestrator Contract v0.1
 *
 * Defines the shared context contract
 * for coordinating development intelligence layers.
 *
 * Responsibility:
 * - Represent intelligence context
 * - Connect memory, learning, governance states
 * - Preserve orchestration trace
 *
 * Non-responsibility:
 * - No execution
 * - No autonomous decision authority
 * - No governance override
 */


export interface DevelopmentIntelligenceMemoryContext {

  id: string;

  summary: string;

  source: string;
}


export interface DevelopmentIntelligenceLearningContext {

  id: string;

  pattern: string;

  confidence: string;
}


export interface DevelopmentIntelligenceGovernanceContext {

  id: string;

  status: string;

  decision: string;
}


export interface DevelopmentIntelligenceOrchestratorContext {

  id: string;

  memory:
    DevelopmentIntelligenceMemoryContext[];

  learning:
    DevelopmentIntelligenceLearningContext[];

  governance:
    DevelopmentIntelligenceGovernanceContext[];

  createdAt: string;
}


export interface DevelopmentIntelligenceInsight {

  id: string;

  contextId: string;

  summary: string;

  confidence: string;
}