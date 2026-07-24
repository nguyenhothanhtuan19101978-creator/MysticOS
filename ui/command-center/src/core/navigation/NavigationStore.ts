// src/core/navigation/NavigationStore.ts


import type {
    NavigationState
} from "./NavigationState";



class NavigationStore {



    private state:
        NavigationState;



    constructor(){


        this.state = {


            currentSpace:
                "founder-sanctum",


            previousSpace:
                null,


            history:
                [
                    "founder-sanctum"
                ],


            availablePortals:
                [],


            updatedAt:
                Date.now()


        };


    }





    getState():
        NavigationState {


        return {
            ...this.state
        };

    }





    updateLocation(
        nextSpace:string
    ){


        this.state.previousSpace =
            this.state.currentSpace;



        this.state.currentSpace =
            nextSpace;



        this.state.history.push(
            nextSpace
        );



        this.state.updatedAt =
            Date.now();


    }





    setPortals(
        portals:string[]
    ){


        this.state.availablePortals =
            portals;


    }



}



export const navigationStore =
    new NavigationStore();