import {
  SceneRegistry
} from "./SceneRegistry";


interface Props {

  scene:string;

}


export default function SceneLoader(
{
  scene
}:Props
){


  const normalized =
    {
      command:
        "command-center",

      ai:
        "ai-council",

      knowledge:
        "knowledge-galaxy",

      founder:
        "founder-sanctum",

      revenue:
        "revenue-hub",

      runtime:
        "runtime-monitor"

    }[scene] ?? scene;



  const Scene =
    SceneRegistry[normalized];



  if(!Scene){

    return (

      <div>

        Scene not found:
        {scene}

      </div>

    );

  }



  return (

    <Scene />

  );

}