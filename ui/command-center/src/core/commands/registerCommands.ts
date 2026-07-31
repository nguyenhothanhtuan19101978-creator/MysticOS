// src/core/commands/registerCommands.ts


import "./handlers/RuntimeCommandHandlers";


let initialized = false;



export function registerCommands():void {


    if(initialized){

        return;

    }



    initialized = true;



    console.log(
        "? Runtime Commands Registered"
    );


}
