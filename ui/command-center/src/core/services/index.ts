import type { World } from "../world/World";
// src/core/services/index.ts


import {

    RuntimeService

}

from "./RuntimeService";



import {

    WorldService

}

from "./WorldService";



import {

    NavigationService

}

from "./NavigationService";





// =====================================
// Public exports
// =====================================


export {

    RuntimeService,

    WorldService,

    NavigationService

};





// =====================================
// Runtime Service Compatibility
// =====================================


let _runtimeService:

RuntimeService | null = null;




export function setRuntimeService(
    service: RuntimeService
){

    _runtimeService = service;

}





export const runtimeService = {



    get instance(){


        if(!_runtimeService){


            throw new Error(

                "RuntimeService not initialized"

            );

        }


        return _runtimeService;


    },



    initialize(){


        return this.instance.initialize();


    },



    start(){


        return this.instance.start();


    },



    stop(){


        return this.instance.stop();


    },



    dispose(){


        return this.instance.dispose();


    },



    getRuntime() {
        return this.instance.getRuntime();
    },

    getKernelState() {
        return this.instance.getKernelState();
    }


};





// =====================================
// World Service Compatibility
// =====================================


let _worldService:

WorldService | null = null;





export function setWorldService(
    service: WorldService
){

    _worldService = service;

}





export const worldService = {



    get instance(){


        if(!_worldService){


            throw new Error(

                "WorldService not initialized"

            );

        }


        return _worldService;


    },





    registerWorld(
        world:World
    ){


        if(

            typeof this.instance.registerWorld === "function"

        ){


            return this.instance.registerWorld(
                world
            );


        }


    },





    getWorld(
        id:string
    ){


        if(

            typeof this.instance.getWorld === "function"

        ){


            return this.instance.getWorld(
                id
            );


        }


        return null;


    },





    listWorlds(){


        if(

            typeof this.instance.listWorlds === "function"

        ){


            return this.instance.listWorlds();


        }


        return [];


    },





    enterWorld(
        worldId:string
    ){


        if(

            typeof this.instance.enterWorld === "function"

        ){


            return this.instance.enterWorld(
                worldId
            );


        }


    },





    getCurrentWorld(){


        if(

            typeof this.instance.getCurrentWorld === "function"

        ){


            return this.instance.getCurrentWorld();


        }


        return null;


    }



};