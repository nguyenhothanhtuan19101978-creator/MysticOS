export interface PermissionAuditRecord {


    id:string;


    identityId:string;


    action:string;


    resource:string;


    allowed:boolean;


    reason:string;


    timestamp:number;


}
