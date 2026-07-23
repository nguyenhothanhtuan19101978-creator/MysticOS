import {
  Portal
} from "./Portal";


export class SpatialNavigator {


  private currentScene:string;



  constructor(
    initialScene:string = "command"
  ){

    this.currentScene =
      initialScene;

  }



  /**
   * Travel through portal
   */
  navigate(
    portal:Portal
  ){

    portal.travel(
      portal.target
    );


    this.currentScene =
      portal.target;


    console.log(
      "🌌 Spatial Navigation:",
      this.currentScene
    );


  }



  /**
   * Get current scene
   */
  getCurrentScene(){

    return this.currentScene;

  }



  /**
   * Direct move
   */
  moveTo(
    scene:string
  ){

    this.currentScene =
      scene;


    console.log(
      "🚀 Moving to:",
      scene
    );

  }


}



export const spatialNavigator =
  new SpatialNavigator();