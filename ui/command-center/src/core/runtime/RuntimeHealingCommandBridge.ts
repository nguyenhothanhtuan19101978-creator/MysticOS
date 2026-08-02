/**
 * MysticOS Runtime Healing Command Bridge v1.1
 *
 * Connect Runtime Command Layer
 * with Runtime Healing Intelligence.
 */


import {
    RuntimeHealingCommandService
} from "./RuntimeHealingCommandService";


import {
    runtimeCommandRegistry
} from "../commands/RuntimeCommandRegistry";







export class RuntimeHealingCommandBridge {



    private readonly service:
        RuntimeHealingCommandService;





    constructor(

        service:
            RuntimeHealingCommandService

    ){

        this.service = service;

    }








    status(){

        return this.service.status();

    }








    analyze(){

        return this.service.analyze();

    }








    execute(){

        return this.service.execute();

    }



}








export function registerRuntimeHealingCommands(

    bridge:
        RuntimeHealingCommandBridge

){





    runtimeCommandRegistry.register(

        "RUNTIME_HEALING_STATUS",

        ()=>{

            return bridge.status();

        }

    );







    runtimeCommandRegistry.register(

        "RUNTIME_HEALING_ANALYZE",

        ()=>{

            return bridge.analyze();

        }

    );







    runtimeCommandRegistry.register(

        "RUNTIME_HEALING_EXECUTE",

        ()=>{

            return bridge.execute();

        }

    );



}