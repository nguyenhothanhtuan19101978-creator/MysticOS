export interface SceneDefinition {

  id:string;

  name:string;

  component?:unknown;

}


class SceneRegistry {


  private scenes:
  Record<string, SceneDefinition> = {};



  register(
    scene:SceneDefinition
  ){

    this.scenes[scene.id] = scene;


    console.log(
      "🎬 Scene registered:",
      scene.id
    );

  }



  getScene(
    id:string
  ){

    return this.scenes[id];

  }



  getScenes(){

    return Object.values(
      this.scenes
    );

  }


}



export const sceneRegistry =
 new SceneRegistry();