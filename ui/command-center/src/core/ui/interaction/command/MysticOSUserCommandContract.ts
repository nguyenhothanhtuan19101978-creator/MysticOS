export type MysticOSUserCommandType =
    | "CLICK"
    | "SELECT"
    | "OPEN"
    | "FOCUS"
    | "EXECUTE";


export interface MysticOSUserCommand {

    id:string;

    type:
        MysticOSUserCommandType;


    target:string;


    source:string;


    payload?:
        unknown;


    timestamp:number;

}