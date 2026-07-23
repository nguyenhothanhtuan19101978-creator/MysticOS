import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import type {
  ReactNode
} from "react";


import {
  spatialNavigator
} from "./SpatialNavigator";


import {
  eventBus
} from "../kernel/EventBus";



interface SpatialContextState {

  currentSpace:string;

  enterSpace(
    target:string
  ):boolean;

}



const SpatialContext =
createContext<SpatialContextState | null>(
  null
);



export function SpatialProvider(
 {
  children
 }:
 {
  children:ReactNode
 }
){

 const [currentSpace,setCurrentSpace]
 =
 useState(
  spatialNavigator.getCurrentSpace()
 );



 useEffect(()=>{


  const handler =
  (
   data:
   {
    from:string;
    to:string;
   }
  )=>{


   setCurrentSpace(
    data.to
   );


  };



  eventBus.on(
   "space.changed",
   handler
  );


 },
 []);



 function enterSpace(
  target:string
 ){

  return spatialNavigator.moveTo(
    target
  );

 }



 return (

  <SpatialContext.Provider

   value={{
    currentSpace,

    enterSpace

   }}

  >

   {children}

  </SpatialContext.Provider>

 );


}



export function useSpatial(){

 const context =
 useContext(
  SpatialContext
 );


 if(!context){

  throw new Error(
   "useSpatial must be inside SpatialProvider"
  );

 }


 return context;

}