import type {
    MysticOSUserCommand,
    MysticOSUserCommandType
}
from "./MysticOSUserCommandContract";



export function createMysticOSUserCommand(

    type:MysticOSUserCommandType,

    target:string,

    source:string,

    payload?:unknown

):MysticOSUserCommand {


    return {

        id:
            crypto.randomUUID(),


        type,


        target,


        source,


        payload,


        timestamp:
            Date.now()

    };

}