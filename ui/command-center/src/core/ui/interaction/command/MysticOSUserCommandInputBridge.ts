import type {
    MysticOSUserCommand
}
from "./MysticOSUserCommandContract";


import {
    createMysticOSUserCommand
}
from "./MysticOSUserCommandFactory";



export class MysticOSUserCommandInputBridge {



    receive(

        type:
        | "CLICK"
        | "SELECT"
        | "OPEN"
        | "FOCUS"
        | "EXECUTE",

        target:string,

        source:string,

        payload?:unknown

    ):MysticOSUserCommand {


        return createMysticOSUserCommand(

            type,

            target,

            source,

            payload

        );

    }



}