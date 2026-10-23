/**
 * MCK-ARCHITECT-AUTO-001-B
 *
 * Architect Guard Pipeline
 *
 * Responsibility:
 * - Define validation stages
 * - Track architecture verification state
 * - Produce guard result
 *
 * Does NOT:
 * - execute repair
 * - modify source
 * - make decisions
 */


export const ARCHITECT_GUARD_PIPELINE_VERSION =
  "1.0" as const;



export type ArchitectGuardStage =
  | "ARCHITECTURE"
  | "TYPESCRIPT"
  | "TEST"
  | "BUILD"
  | "EVIDENCE";



export type ArchitectGuardStatus =
  | "PENDING"
  | "PASS"
  | "FAILED";



export interface ArchitectGuardStageResult {


  stage:
    ArchitectGuardStage;


  status:
    ArchitectGuardStatus;


  message:
    string;


  timestamp:
    string;

}



export interface ArchitectGuardPipelineResult {


  version:
    typeof ARCHITECT_GUARD_PIPELINE_VERSION;


  proposalId:
    string;


  stages:
    ArchitectGuardStageResult[];


  status:
    ArchitectGuardStatus;


}



export function createArchitectGuardStageResult(

  stage:
    ArchitectGuardStage,

  status:
    ArchitectGuardStatus,

  message:
    string,

):
ArchitectGuardStageResult {


  return {

    stage,

    status,

    message,

    timestamp:
      new Date().toISOString(),

  };

}



export function createArchitectGuardPipelineResult(

  proposalId:
    string,

  stages:
    ArchitectGuardStageResult[],

):
ArchitectGuardPipelineResult {


  const failed =
    stages.some(
      stage =>
        stage.status === "FAILED",
    );


  return {

    version:
      ARCHITECT_GUARD_PIPELINE_VERSION,


    proposalId,


    stages,


    status:
      failed
        ? "FAILED"
        : "PASS",

  };

}



export function validateArchitectGuardPipeline(

  result:
    ArchitectGuardPipelineResult,

):
boolean {


  if(
    result.version !==
    ARCHITECT_GUARD_PIPELINE_VERSION
  ){

    return false;

  }


  if(
    result.proposalId.trim().length === 0
  ){

    return false;

  }


  if(
    result.stages.length === 0
  ){

    return false;

  }


  return true;

}