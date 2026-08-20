/**
 * MCK-ARCHITECT-AUTO-001-C
 *
 * Architect Recommendation Contract
 *
 * Purpose:
 * - Store architecture improvement suggestions
 * - Bridge Architect -> Mystic Brain Memory
 */


export const ARCHITECT_RECOMMENDATION_SCHEMA_VERSION =
  "1.0" as const;



export type ArchitectRecommendationStatus =
  | "OPEN"
  | "DEFERRED"
  | "IMPLEMENTED";



export type ArchitectRecommendationPriority =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";



export interface ArchitectRecommendationContract {


  id:
    string;


  schemaVersion:
    string;


  source:
    "ARCHITECT_GUARD";


  category:
    string;


  title:
    string;


  description:
    string;


  priority:
    ArchitectRecommendationPriority;


  status:
    ArchitectRecommendationStatus;


  automationCandidate:
    string | null;


  createdAt:
    string;

}



export function createArchitectRecommendation(

  title: string,

  description: string,

  automationCandidate:
    string | null = null,

):

ArchitectRecommendationContract {


  return {


    id:
      `ARCH-${Date.now()}`,


    schemaVersion:
      ARCHITECT_RECOMMENDATION_SCHEMA_VERSION,


    source:
      "ARCHITECT_GUARD",


    category:
      "AUTOMATION",


    title,


    description,


    priority:
      "MEDIUM",


    status:
      "OPEN",


    automationCandidate,


    createdAt:
      new Date().toISOString(),

  };

}