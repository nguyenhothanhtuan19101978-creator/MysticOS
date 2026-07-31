import {
 eventBus
} from "../kernel/EventBus";


import {
 worldGraph
} from "../world/WorldGraph";


import {
 sceneRuntime
} from "./SceneRuntime";



eventBus.on(
 "space.changed",
 (
  data:{
   to:string
  }
 )=>{


  const node =
   worldGraph.getNode(
    data.to
   );


  if(!node){

    return;

  }



  sceneRuntime.activateScene(
    node.scene
  );


 }
);
