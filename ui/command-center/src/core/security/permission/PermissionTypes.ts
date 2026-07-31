import type {

    IdentityType

}
from "../identity/IdentityTypes";




export type PermissionAction =

    | "READ"

    | "WRITE"

    | "EXECUTE"

    | "ADMIN";




export interface PermissionRequest {


    identityId:string;


    identityType:IdentityType;


    action:PermissionAction;


    resource:string;


    timestamp:number;


}




export interface PermissionResult {


    allowed:boolean;


    reason:string;


    timestamp:number;


}
