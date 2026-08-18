/**
 * MCK-EYE-INTELLIGENCE-003.4.1
 *
 * Artifact Integrity Contract
 */


export type ArtifactIssueType =

  | "EMPTY_FILE"

  | "NO_EXPORT"

  | "PLACEHOLDER"

  | "MISSING_IMPLEMENTATION"

  | "DEAD_MODULE";



export type ArtifactSeverity =

  | "LOW"

  | "MEDIUM"

  | "HIGH"

  | "CRITICAL";



export interface ArtifactIntegrityIssue {


  file:string;


  type:ArtifactIssueType;


  severity:ArtifactSeverity;


  message:string;


  recommendation:string;


  detectedAt:string;


}