import {
  createContext,
  useContext,
  useState
} from "react";

import type {
  ReactNode
} from "react";


export type SceneId =
  | "command"
  | "founder"
  | "ai"
  | "knowledge"
  | "revenue"
  | "runtime"
  | "command-center"
  | "knowledge-galaxy"
  | "legacy-library"
  | "ai-council"
  | "enterprise-city"
  | "founder-sanctum"
  | "mission-control"
  | "revenue-hub"
  | "runtime-monitor";



interface NavigationContextType {

  currentScene: SceneId;

  navigate(
    scene: SceneId
  ): void;

}



const NavigationContext =
createContext<
NavigationContextType | undefined
>(undefined);



export function NavigationProvider(
{
 children
}:{
 children:ReactNode
}
){


 const [
  currentScene,
  setCurrentScene
 ] =
 useState<SceneId>(
  "command"
 );



 function navigate(
  scene:SceneId
 ){

  setCurrentScene(
   scene
  );

 }



 return (

 <NavigationContext.Provider

 value={{

  currentScene,

  navigate

 }}

 >

 {children}

 </NavigationContext.Provider>

 );

}



export function useNavigation(){

 const context =
 useContext(
  NavigationContext
 );


 if(!context){

  throw new Error(
   "useNavigation must be inside NavigationProvider"
  );

 }


 return context;

}