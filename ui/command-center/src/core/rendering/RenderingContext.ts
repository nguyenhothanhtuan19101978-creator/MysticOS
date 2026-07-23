import {
 CameraManager
}
from "./CameraManager";


import {
 LightManager
}
from "./LightManager";


import {
 EffectManager
}
from "./EffectManager";



export class RenderingContext {


 camera =
 new CameraManager();


 light =
 new LightManager();


 effect =
 new EffectManager();


}
