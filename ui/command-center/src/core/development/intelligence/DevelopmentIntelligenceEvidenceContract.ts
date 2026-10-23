/**
 * MCK-AUTO-020.4
 *
 * Development Intelligence Evidence Contract v0.1
 *
 * Defines evidence representation for
 * development intelligence insights.
 */

export interface DevelopmentIntelligenceEvidence {

  id: string;

  insightId: string;

  source: string;

  type: string;

  summary: string;

  createdAt: string;
}