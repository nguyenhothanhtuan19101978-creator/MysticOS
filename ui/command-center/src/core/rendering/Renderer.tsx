import {
  CameraManager
} from "./CameraManager";

import {
  LightManager
} from "./LightManager";

import {
  EffectManager
} from "./EffectManager";


interface RendererProps {

  children: React.ReactNode;

}



export default function Renderer(
{
  children
}: RendererProps
){


  const camera =
    new CameraManager();


  const light =
    new LightManager();


  const effect =
    new EffectManager();



  return (

    <div className="mystic-renderer">

      {/* Runtime managers */}

      <div
        data-camera={
          JSON.stringify(
            camera.getPosition()
          )
        }
      />


      <div
        data-light={
          light.getIntensity()
        }
      />


      <div
        data-effects={
          effect.list().join(",")
        }
      />


      <main>

        {children}

      </main>


    </div>

  );

}