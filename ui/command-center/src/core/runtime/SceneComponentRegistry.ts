import type {
  ComponentType
} from "react";



class SceneComponentRegistry {


  private components:
  Record<string, ComponentType> = {};



  register(
    id:string,
    component:ComponentType
  ){

    this.components[id] =
      component;


    console.log(
      "ðŸ§© Scene Component Registered:",
      id
    );

  }



  get(
    id:string
  ){

    return this.components[id];

  }



}



export const sceneComponentRegistry =
 new SceneComponentRegistry();
