// src/ui/temple/navigation/PortalController.ts


import type {

    NavigationState

} from "./NavigationState";





export class PortalController {



    navigate(

        state:NavigationState,

        target:string

    ){



        return {


            ...state,


            currentRoom:

                target


        };


    }


}