import type { ComponentType } from "react";

import {
  useEffect,
  useState
} from "react";


import type { ComponentType } from "react";

import {
  eventBus
} from "../kernel/EventBus";


import type { ComponentType } from "react";

import {
  sceneComponentRegistry
} from "./SceneComponentRegistry";



export default function SceneLoader(){


 const [
  Scene,
  setScene
 ]
 =
 useState<ComponentType | null>(null);



 useEffect(()=>{


  const handler =
  (
   data:{
    sceneId:string
   }
  )=>{


    const component =
     sceneComponentRegistry.get(
      data.sceneId
     );


    if(component){

      setScene(
       ()=>component
      );

    }


  };



  eventBus.on(
   "scene.changed",
   handler
  );


 },[]);



 if(!Scene){

  return (

   <div>

    ðŸŒŒ Loading Scene...

   </div>

  );

 }



 return (

   <Scene/>

 );

}
