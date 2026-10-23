/**
 * MCK-AUTO-021.1
 *
 * Development Intelligence Runtime Contract v0.1
 *
 * Defines runtime integration context
 * between Development Intelligence Core
 * and Runtime Layer.
 *
 * Responsibility:
 * - Represent runtime intelligence state
 * - Preserve integration trace
 * - Provide runtime context contract
 *
 * Non-responsibility:
 * - No runtime execution
 * - No intelligence mutation
 * - No governance override
 */


export interface DevelopmentIntelligenceRuntimeState {

  id: string;

  module: string;

  status: string;

  confidence: string;
}


export interface DevelopmentRuntimeContext {

  id: string;

  runtimeId: string;

  environment: string;

  state: DevelopmentIntelligenceRuntimeState;

  createdAt: string;
}


export interface DevelopmentRuntimeObservation {

  id: string;

  contextId: string;

  observation: string;

  timestamp: string;
}