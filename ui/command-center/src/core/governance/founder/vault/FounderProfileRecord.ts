/**
 * Founder Profile Secure Record
 *
 * MCK-003.GOV.SEC.5.2
 */


export interface FounderProfileRecord {


    id:string;


    encryptedData:string;


    checksum:string;


    version:number;


    createdAt:number;


    status:
        | "ACTIVE"
        | "ARCHIVED";


}