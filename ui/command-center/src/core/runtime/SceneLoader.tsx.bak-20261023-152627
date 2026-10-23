import {
  useEffect,
  useState
} from "react";


import {
  eventBus
} from "../kernel/EventBus";


import {
  sceneComponentRegistry
} from "./SceneComponentRegistry";



export default function SceneLoader(){


 const [
  Scene,
  setScene
 ]
 =
 useState<any>(null);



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

    🌌 Loading Scene...

   </div>

  );

 }



 return (

   <Scene/>

 );

}