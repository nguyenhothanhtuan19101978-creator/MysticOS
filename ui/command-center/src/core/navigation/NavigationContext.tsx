import {
  createContext,
  useContext,
  useState
} from "react";

import type {
  ReactNode
} from "react";


export type SceneId =
  | "command-center"
  | "founder-sanctum"
  | "ai-council"
  | "knowledge-galaxy"
  | "revenue-hub"
  | "runtime-monitor"
  | "mission-control";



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
 useState<SceneId>("command-center");
 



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



// eslint-disable-next-line react-refresh/only-export-components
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
