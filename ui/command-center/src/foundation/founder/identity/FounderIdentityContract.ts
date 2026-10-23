/**
 * MCK-FOUNDER-DOMAIN-001
 *
 * Founder Independent Identity Boundary
 *
 * Responsibility:
 * - represent Founder identity
 * - store identity evidence
 *
 * Does NOT:
 * - execute commands
 * - control runtime
 * - override Brain
 */


export type FounderPresenceState =

    | "KNOWN"

    | "UNKNOWN";




export interface FounderEvidence {


    source:
    string;


    timestamp:
    number;


    evidence:
    unknown;

}




export interface FounderIdentityRecord {


    founderId:
    string;


    displayName:
    string;


    presence:
    FounderPresenceState;


    evidence:
    FounderEvidence[];


}