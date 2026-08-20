/**
 * MCK-ARCHITECT-AUTO-001-A
 *
 * Architect Change Proposal Contract
 *
 * Responsibility:
 * - Describe architectural change intention
 * - Define ownership boundary
 * - Define allowed / forbidden actions
 * - Provide automation preparation contract
 *
 * Architect does NOT:
 * - execute code changes
 * - make business decisions
 * - replace Mystic Brain
 */


export const ARCHITECT_CHANGE_PROPOSAL_SCHEMA_VERSION =
  "1.0" as const;



export type ArchitectDomainOwner =
  | "MYSTIC_EYE"
  | "MYSTIC_BRAIN"
  | "REALITY"
  | "UI"
  | "ARCHITECTURE"
  | "SYSTEM";



export type ArchitectAction =
  | "READ"
  | "OBSERVE"
  | "ANALYZE"
  | "EMIT_EVENT"
  | "STORE_MEMORY"
  | "DECIDE"
  | "EXECUTE"
  | "MODIFY";



export interface ArchitectChangeProposal {


  schemaVersion:
    typeof ARCHITECT_CHANGE_PROPOSAL_SCHEMA_VERSION;



  id:
    string;



  owner:
    ArchitectDomainOwner;



  title:
    string;



  purpose:
    string;



  allowedActions:
    ArchitectAction[];



  forbiddenActions:
    ArchitectAction[];



  affectedAreas:
    string[];



  requiresHumanApproval:
    boolean;



  createdAt:
    string;

}



export function createArchitectChangeProposal(

  proposal:
    Omit<
      ArchitectChangeProposal,
      "schemaVersion"
    >,

):
ArchitectChangeProposal {


  return {

    schemaVersion:
      ARCHITECT_CHANGE_PROPOSAL_SCHEMA_VERSION,


    ...proposal,

  };

}



export function validateArchitectChangeProposal(

  proposal:
    ArchitectChangeProposal,

):
boolean {


  if(
    proposal.schemaVersion !==
    ARCHITECT_CHANGE_PROPOSAL_SCHEMA_VERSION
  ){

    return false;

  }


  if(
    proposal.id.trim().length === 0
  ){

    return false;

  }


  if(
    proposal.owner.trim().length === 0
  ){

    return false;

  }


  if(
    proposal.purpose.trim().length === 0
  ){

    return false;

  }


  return true;

}