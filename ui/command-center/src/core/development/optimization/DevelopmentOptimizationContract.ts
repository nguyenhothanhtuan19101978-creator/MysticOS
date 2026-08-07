/**
 * MCK-AUTO-023.1
 *
 * Development Optimization Contract v0.1
 *
 * Defines optimization recommendation boundaries.
 */

export type OptimizationPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";


export interface DevelopmentOptimizationSignal {

  source: string;

  category: string;

  priority: OptimizationPriority;

  description: string;

  confidence: number;

  createdAt: string;
}


export interface DevelopmentOptimizationRecommendation {

  id: string;

  signal: DevelopmentOptimizationSignal;

  action: string;

  governanceRequired: boolean;
}