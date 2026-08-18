/**
 * MCK-EYE-003.7.1
 *
 * File Mutation Contract
 */


export interface FileMutationRequest {


 targetFile:string;


 newContent:string;


 reason:string;


 repairId:string;


}



export interface FileMutationResult {


 success:boolean;


 targetFile:string;


 previousSize:number;


 newSize:number;


 message:string;


 timestamp:string;


}