/**
 * MysticOS Founder Profile
 *
 * MCK-003.GOV.SEC.5.1
 */


export interface FounderProfile {


    founderId:string;


    displayName:string;


    role:string;


    createdAt:number;


    updatedAt:number;


    status:
        | "ACTIVE"
        | "LOCKED";


}