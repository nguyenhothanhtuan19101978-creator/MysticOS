/**
 * MysticOS — Main Screen Composition Runtime
 *
 * MCK-UI-SCREEN-002
 *
 * Runtime authority for Main Screen Composition.
 *
 * Rules:
 * - Immutable transitions
 * - No React dependency
 * - No domain ownership
 * - Preserves MCK-UI-SCREEN-001.1
 */


import {
  MAIN_SCREEN_COMPOSITION_CONTRACT,
  DEFAULT_MAIN_SCREEN_STATE,
  validateMainScreenCompositionContract,

  MainScreenLayer,
  MainScreenSurface,
  MainScreenVisualState,
  MainScreenResponsiveMode,

  type MainScreenCompositionContract,
  type MainScreenStateContract,

} from "./MainScreenCompositionContract";



/* -------------------------------------------------------------------------- */
/* Identity                                                                   */
/* -------------------------------------------------------------------------- */


export const MAIN_SCREEN_COMPOSITION_RUNTIME_ID =
  "mystic-os.main-screen-composition-runtime" as const;


export const MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION =
  "1.0" as const;


export const MAIN_SCREEN_COMPOSITION_RUNTIME_VERSION =
  MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION;



/* -------------------------------------------------------------------------- */
/* Layer order                                                                */
/* -------------------------------------------------------------------------- */


export const MAIN_SCREEN_LAYER_ORDER:
readonly MainScreenLayer[] =
[
  MainScreenLayer.REALITY,
  MainScreenLayer.PRESENCE,
  MainScreenLayer.CONTEXT,
  MainScreenLayer.COMMAND,
  MainScreenLayer.INTELLIGENCE,
  MainScreenLayer.SYSTEM,
];



/* -------------------------------------------------------------------------- */
/* Runtime State                                                              */
/* -------------------------------------------------------------------------- */


export interface MainScreenCompositionRuntimeState
extends MainScreenStateContract {}



/* -------------------------------------------------------------------------- */
/* Layer Definition                                                           */
/* -------------------------------------------------------------------------- */


export interface MainScreenLayerDefinition {

  readonly layer:
    MainScreenLayer;

  readonly zIndex:
    number;

  readonly name:
    string;

}



export const MAIN_SCREEN_LAYER_DEFINITIONS:
readonly MainScreenLayerDefinition[] =
[
  {
    layer:
      MainScreenLayer.REALITY,

    zIndex:
      0,

    name:
      "Reality",
  },


  {
    layer:
      MainScreenLayer.PRESENCE,

    zIndex:
      10,

    name:
      "Presence",
  },


  {
    layer:
      MainScreenLayer.CONTEXT,

    zIndex:
      20,

    name:
      "Context",
  },


  {
    layer:
      MainScreenLayer.COMMAND,

    zIndex:
      30,

    name:
      "Command",
  },


  {
    layer:
      MainScreenLayer.INTELLIGENCE,

    zIndex:
      40,

    name:
      "Intelligence",
  },


  {
    layer:
      MainScreenLayer.SYSTEM,

    zIndex:
      50,

    name:
      "System",
  },

];



/* -------------------------------------------------------------------------- */
/* Runtime Contract                                                           */
/* -------------------------------------------------------------------------- */


export interface MainScreenCompositionRuntimeContract {


 readonly runtimeId:
 typeof MAIN_SCREEN_COMPOSITION_RUNTIME_ID;


 readonly schemaVersion:
 typeof MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION;


 readonly runtimeVersion:
 typeof MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION;


 readonly composition:
 MainScreenCompositionContract;


 readonly state:
 MainScreenCompositionRuntimeState;


 readonly activeSurface:
 MainScreenSurface | null;


 readonly visualState:
 MainScreenVisualState;


 readonly responsiveMode:
 MainScreenResponsiveMode;


 readonly layerOrder:
 readonly MainScreenLayer[];



 activateSurface(
  surface:
  MainScreenSurface,
 ):
 MainScreenCompositionRuntimeContract;



 deactivateSurface():
 MainScreenCompositionRuntimeContract;



 setVisualState(
  state:
  MainScreenVisualState,
 ):
 MainScreenCompositionRuntimeContract;



 setResponsiveMode(
  mode:
  MainScreenResponsiveMode,
 ):
 MainScreenCompositionRuntimeContract;



 isValid():
 boolean;



 getLayer(
  layer:
  MainScreenLayer,
 ):
 MainScreenLayerDefinition | null;



 isAbove(
  upper:
  MainScreenLayer,

  lower:
  MainScreenLayer,
 ):
 boolean;



 isBelow(
  lower:
  MainScreenLayer,

  upper:
  MainScreenLayer,
 ):
 boolean;


}



/* -------------------------------------------------------------------------- */
/* Default State                                                              */
/* -------------------------------------------------------------------------- */


export const DEFAULT_MAIN_SCREEN_COMPOSITION_RUNTIME_STATE:
MainScreenCompositionRuntimeState =
{
  ...DEFAULT_MAIN_SCREEN_STATE,
};




/* -------------------------------------------------------------------------- */
/* Runtime Builder                                                            */
/* -------------------------------------------------------------------------- */


function buildRuntime(
 state:
 MainScreenCompositionRuntimeState,
):
MainScreenCompositionRuntimeContract {


 const runtime:
 MainScreenCompositionRuntimeContract =
 {

  runtimeId:
  MAIN_SCREEN_COMPOSITION_RUNTIME_ID,


  schemaVersion:
  MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION,


  runtimeVersion:
  MAIN_SCREEN_COMPOSITION_RUNTIME_VERSION,


  composition:
  MAIN_SCREEN_COMPOSITION_CONTRACT,



  state,



  activeSurface:
  state.activeSurface,



  visualState:
  state.visualState,



  responsiveMode:
  state.responsiveMode,



  layerOrder:
  MAIN_SCREEN_LAYER_ORDER,




  activateSurface(
    surface:
    MainScreenSurface,
  ){

    return buildRuntime({

      ...state,

      activeSurface:
      surface,

      visualState:
      MainScreenVisualState.ACTIVE,

    });

  },




  deactivateSurface(){

    return buildRuntime({

      ...state,

      activeSurface:
      null,

      visualState:
      MainScreenVisualState.IDLE,

    });

  },




  setVisualState(
    visualState:
    MainScreenVisualState,
  ){

    return buildRuntime({

      ...state,

      visualState,

    });

  },




  setResponsiveMode(
    responsiveMode:
    MainScreenResponsiveMode,
  ){

    return buildRuntime({

      ...state,

      responsiveMode,

    });

  },




  isValid(){

    return validateMainScreenCompositionRuntime(
      runtime,
    );

  },




  getLayer(
    layer:
    MainScreenLayer,
  ){

    return (

      MAIN_SCREEN_LAYER_DEFINITIONS.find(
        item =>
        item.layer === layer,
      )

      ??

      null

    );

  },




  isAbove(
    upper,
    lower,
  ){

    const upperLayer =
    MAIN_SCREEN_LAYER_DEFINITIONS.find(
      item =>
      item.layer === upper,
    );


    const lowerLayer =
    MAIN_SCREEN_LAYER_DEFINITIONS.find(
      item =>
      item.layer === lower,
    );


    if(
      !upperLayer ||
      !lowerLayer
    ){

      return false;

    }


    return (
      upperLayer.zIndex >
      lowerLayer.zIndex
    );

  },




  isBelow(
    lower,
    upper,
  ){

    const lowerLayer =
    MAIN_SCREEN_LAYER_DEFINITIONS.find(
      item =>
      item.layer === lower,
    );


    const upperLayer =
    MAIN_SCREEN_LAYER_DEFINITIONS.find(
      item =>
      item.layer === upper,
    );


    if(
      !lowerLayer ||
      !upperLayer
    ){

      return false;

    }


    return (
      lowerLayer.zIndex <
      upperLayer.zIndex
    );

  },


 };


 return runtime;

}



/* -------------------------------------------------------------------------- */
/* Factory                                                                    */
/* -------------------------------------------------------------------------- */


export function createMainScreenCompositionRuntime(
 state:
 Partial<MainScreenCompositionRuntimeState> = {},
):
MainScreenCompositionRuntimeContract {


 return buildRuntime({

  ...DEFAULT_MAIN_SCREEN_COMPOSITION_RUNTIME_STATE,

  ...state,

 });

}



/* -------------------------------------------------------------------------- */
/* Layer Helpers                                                              */
/* -------------------------------------------------------------------------- */


export function getMainScreenLayerIndex(
  layer:
  MainScreenLayer,
):
number {

  return MAIN_SCREEN_LAYER_ORDER.indexOf(
    layer,
  );

}



export function isMainScreenLayerAbove(
 upper:
 MainScreenLayer,

 lower:
 MainScreenLayer,
):
boolean {


 return (
  getMainScreenLayerIndex(
    upper,
  )

  >

  getMainScreenLayerIndex(
    lower,
  )
 );

}



export function isMainScreenLayerBelow(
 lower:
 MainScreenLayer,

 upper:
 MainScreenLayer,
):
boolean {


 return (
  getMainScreenLayerIndex(
    lower,
  )

  <

  getMainScreenLayerIndex(
    upper,
  )
 );

}



/* -------------------------------------------------------------------------- */
/* Actions                                                                    */
/* -------------------------------------------------------------------------- */


export function activateMainScreenSurface(
 runtime:
 MainScreenCompositionRuntimeContract,

 surface:
 MainScreenSurface,
){

 return runtime.activateSurface(
  surface,
 );

}



export function deactivateMainScreenSurface(
 runtime:
 MainScreenCompositionRuntimeContract,
){

 return runtime.deactivateSurface();

}



export function setMainScreenVisualState(
 runtime:
 MainScreenCompositionRuntimeContract,

 state:
 MainScreenVisualState,
){

 return runtime.setVisualState(
  state,
 );

}



export function setMainScreenResponsiveMode(
 runtime:
 MainScreenCompositionRuntimeContract,

 mode:
 MainScreenResponsiveMode,
){

 return runtime.setResponsiveMode(
  mode,
 );

}



/* -------------------------------------------------------------------------- */
/* Validation                                                                 */
/* -------------------------------------------------------------------------- */


export function validateMainScreenCompositionRuntime(
 value:
 unknown,
):
boolean {


 if(
  !value ||
  typeof value !== "object"
 ){

  return false;

 }


 const runtime =
 value as MainScreenCompositionRuntimeContract;



 return (

  runtime.runtimeId ===
  MAIN_SCREEN_COMPOSITION_RUNTIME_ID


  &&


  runtime.schemaVersion ===
  MAIN_SCREEN_COMPOSITION_RUNTIME_SCHEMA_VERSION


  &&


  runtime.runtimeVersion ===
  MAIN_SCREEN_COMPOSITION_RUNTIME_VERSION


  &&


  validateMainScreenCompositionContract(
    runtime.composition,
  )


  &&


  runtime.layerOrder ===
  MAIN_SCREEN_LAYER_ORDER


  &&


  runtime.state.visualState ===
  runtime.visualState


  &&


  runtime.state.activeSurface ===
  runtime.activeSurface


  &&


  runtime.state.responsiveMode ===
  runtime.responsiveMode

 );

}



export function isMainScreenCompositionRuntime(
 value:
 unknown,
):
value is MainScreenCompositionRuntimeContract {


 return validateMainScreenCompositionRuntime(
  value,
 );

}



/* -------------------------------------------------------------------------- */
/* Canonical Runtime                                                          */
/* -------------------------------------------------------------------------- */


export const MAIN_SCREEN_COMPOSITION_RUNTIME =
createMainScreenCompositionRuntime();



export function resetMainScreenCompositionRuntime(){

 return createMainScreenCompositionRuntime();

}