/**
 * Founder Vault Events
 *
 * MCK-003.GOV.SEC.5.3
 */


export type FounderVaultEventType =

    | "PROFILE_CREATED"

    | "PROFILE_UPDATED"

    | "PROFILE_RESTORED"

    | "PROFILE_LOCKED";





export interface FounderVaultEvent {


    id:string;


    type:FounderVaultEventType;


    timestamp:number;


    description:string;


}