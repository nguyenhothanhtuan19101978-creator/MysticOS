import type {
    ReactNode
}
from "react";


import {

    createContext,

    useContext

}
from "react";


import {

    DEFAULT_MYSTICOS_STATE

}
from "./MysticOSStateConfig";


import type {

    MysticOSStateContract

}
from "../contracts/MysticOSStateContract";



export const Context =
  createContext<MysticOSStateContract>(
    DEFAULT_MYSTICOS_STATE
  );



interface Props {

    children:ReactNode;

}



export function MysticOSStateProvider(
{
    children
}:Props
){


    return (

        <Context.Provider

            value={
                DEFAULT_MYSTICOS_STATE
            }

        >

            {children}


        </Context.Provider>

    );

}



export function useMysticOSState(){

    return useContext(Context);

}