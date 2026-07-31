import {
  sceneRegistry
} from "../spatial/SceneRegistry";


import {
  eventBus
} from "../kernel/EventBus";



class SceneRuntime {


  private currentScene:string | null =
    null;



  activateScene(
    sceneId:string
  ){


    const scene =
      sceneRegistry.getScene(
        sceneId
      );



    if(!scene){

      console.error(
        "Scene not found:",
        sceneId
      );

      return false;

    }



    this.currentScene =
      sceneId;



    console.log(
      "ðŸŽ¬ Scene Activated:",
      scene.name
    );



    eventBus.emit(
      "scene.changed",
      {
        sceneId
      }
    );



    return true;

  }



  getCurrentScene(){

    return this.currentScene;

  }



}



export const sceneRuntime =
  new SceneRuntime();
