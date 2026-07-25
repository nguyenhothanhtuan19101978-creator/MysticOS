// src/core/services/NavigationService.ts


import {
    WorldService
} from "./WorldService";



export class NavigationService {


    id = "navigation-service";


    private worldService: WorldService;



    constructor(
        worldService: WorldService
    ){

        this.worldService = worldService;

    }



    async initialize(): Promise<void>{

        console.log(
            "[NavigationService] initialized"
        );

    }



    async start(): Promise<void>{

        console.log(
            "[NavigationService] started"
        );

    }



    async stop(): Promise<void>{

        console.log(
            "[NavigationService] stopped"
        );

    }



    async dispose(): Promise<void>{

        console.log(
            "[NavigationService] disposed"
        );

    }



    navigate(
        worldId:string
    ){

        return this.worldService.enterWorld(
            worldId
        );

    }



    getCurrentWorld(){

        return this.worldService.getCurrentWorld();

    }



    getWorld(
        worldId:string
    ){

        return this.worldService.getWorld(
            worldId
        );

    }



    listWorlds(){

        return this.worldService.listWorlds();

    }


}