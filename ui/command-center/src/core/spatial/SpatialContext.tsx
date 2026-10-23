// src/core/spatial/SpatialContext.tsx


import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";


import type {
    ReactNode
} from "react";


import {
    spatialNavigator
} from "./SpatialNavigator";


import {
    spatialService
} from "./SpatialService";



interface SpatialContextState {


    /**
     * Current world / space
     */
    currentSpace:string;



    /**
     * Move to another space
     */
    moveTo:
    (
        spaceId:string
    ) => boolean;



    /**
     * Navigation history
     */
    history:string[];


}



const SpatialContext =
    createContext<
        SpatialContextState | undefined
    >(undefined);




interface SpatialProviderProps {


    children:
        ReactNode;

}




export function SpatialProvider(
    {
        children
    }: SpatialProviderProps
){



    const [
        currentSpace,
        setCurrentSpace
    ] =
    useState<string>(
        spatialNavigator.getCurrentSpace()
        ??
        "founder-sanctum"
    );



    const [
        history,
        setHistory
    ] =
    useState<string[]>(
        spatialNavigator.getHistory()
    );





    useEffect(()=>{


        console.log(
            "🌌 Spatial Context Initialized:",
            currentSpace
        );


    }, [currentSpace]);





    function moveTo(
        spaceId:string
    ):boolean {



        const success =
            spatialService.moveTo(
                spaceId
            );



        if(success){


            const next =
                spatialNavigator.getCurrentSpace()
                ??
                spaceId;



            setCurrentSpace(
                next
            );



            setHistory(
                spatialNavigator.getHistory()
            );


        }



        return success;


    }






    return (

        <SpatialContext.Provider

            value={{

                currentSpace,

                moveTo,

                history

            }}

        >

            {children}


        </SpatialContext.Provider>

    );

}





// eslint-disable-next-line react-refresh/only-export-components -- Keep the public hook export in this module for compatibility.
export function useSpatial(){



    const context =
        useContext(
            SpatialContext
        );



    if(!context){


        throw new Error(
            "useSpatial must be used inside SpatialProvider"
        );


    }



    return context;


}