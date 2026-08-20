


import {
  MainScreenLayer,
  MainScreenSurface,
  MainScreenVisualState,
  MainScreenResponsiveMode,
} from "./MainScreenCompositionContract";


import {
  createMainScreenCompositionRuntime,
  isMainScreenCompositionRuntime,
} from "./MainScreenCompositionRuntime";

import type {
  MainScreenCompositionRuntimeContract,
} from "./MainScreenCompositionRuntime";

/* =========================================================
 * Identity
 * ======================================================= */


export const MAIN_SCREEN_RUNTIME_INTEGRATION_ID =
  "mystic-os.main-screen-runtime-integration";


export const MAIN_SCREEN_RUNTIME_INTEGRATION_VERSION =
  "1.0.0";




/* =========================================================
 * Integration State
 * ======================================================= */


export interface MainScreenRuntimeIntegrationState {

  readonly realityConnected:
    boolean;

  readonly presenceConnected:
    boolean;

  readonly intelligenceConnected:
    boolean;

}





/* =========================================================
 * Contract
 * ======================================================= */


export interface MainScreenRuntimeIntegrationContract {

  readonly integrationId:
    string;


  readonly integrationVersion:
    string;


  readonly runtime:
    MainScreenCompositionRuntimeContract;


  readonly integration:
    MainScreenRuntimeIntegrationState;



  connectReality():
    MainScreenRuntimeIntegrationContract;


  disconnectReality():
    MainScreenRuntimeIntegrationContract;


  connectPresence():
    MainScreenRuntimeIntegrationContract;


  disconnectPresence():
    MainScreenRuntimeIntegrationContract;


  connectIntelligence():
    MainScreenRuntimeIntegrationContract;


  disconnectIntelligence():
    MainScreenRuntimeIntegrationContract;



  activateSurface(
    surface:
      MainScreenSurface,
  ):
    MainScreenRuntimeIntegrationContract;



  setVisualState(
    visualState:
      MainScreenVisualState,
  ):
    MainScreenRuntimeIntegrationContract;



  setResponsiveMode(
    responsiveMode:
      MainScreenResponsiveMode,
  ):
    MainScreenRuntimeIntegrationContract;



  isValid():
    boolean;


  isRealityReady():
    boolean;


  isPresenceReady():
    boolean;


  isIntelligenceReady():
    boolean;


  isIntegrated():
    boolean;

}






/* =========================================================
 * Defaults
 * ======================================================= */


export const DEFAULT_MAIN_SCREEN_RUNTIME_INTEGRATION_STATE:
MainScreenRuntimeIntegrationState =
Object.freeze({

  realityConnected:false,

  presenceConnected:false,

  intelligenceConnected:false,

});






/* =========================================================
 * Factory
 * ======================================================= */


export function createMainScreenRuntimeIntegration(

 runtime:
 MainScreenCompositionRuntimeContract =
 createMainScreenCompositionRuntime(),


 integrationState:
 Partial<MainScreenRuntimeIntegrationState> = {},

):
MainScreenRuntimeIntegrationContract {


 return createIntegration(

   runtime,

   {

    ...DEFAULT_MAIN_SCREEN_RUNTIME_INTEGRATION_STATE,

    ...integrationState,

   },

 );

}






function cloneIntegration(

 state:
 MainScreenRuntimeIntegrationState,

):
MainScreenRuntimeIntegrationState {


 return {

  realityConnected:
    state.realityConnected,


  presenceConnected:
    state.presenceConnected,


  intelligenceConnected:
    state.intelligenceConnected,

 };

}







function createIntegration(

 runtime:
 MainScreenCompositionRuntimeContract,


 integration:
 MainScreenRuntimeIntegrationState,

):
MainScreenRuntimeIntegrationContract {



 const instance:
 MainScreenRuntimeIntegrationContract =
 {


 integrationId:
 MAIN_SCREEN_RUNTIME_INTEGRATION_ID,


 integrationVersion:
 MAIN_SCREEN_RUNTIME_INTEGRATION_VERSION,


 runtime,



 integration:
 cloneIntegration(
   integration,
 ),






 connectReality(){

   return createIntegration(

    runtime,

    {

     ...integration,

     realityConnected:true,

    },

   );

 },





 disconnectReality(){

   return createIntegration(

    runtime,

    {

     ...integration,

     realityConnected:false,

    },

   );

 },





 connectPresence(){

   return createIntegration(

    runtime,

    {

     ...integration,

     presenceConnected:true,

    },

   );

 },





 disconnectPresence(){

   return createIntegration(

    runtime,

    {

     ...integration,

     presenceConnected:false,

    },

   );

 },






 connectIntelligence(){

   return createIntegration(

    runtime,

    {

     ...integration,

     intelligenceConnected:true,

    },

   );

 },






 disconnectIntelligence(){

   return createIntegration(

    runtime,

    {

     ...integration,

     intelligenceConnected:false,

    },

   );

 },







 activateSurface(
  surface:
  MainScreenSurface,
 ){

  return createIntegration(

    runtime.activateSurface(
      surface,
    ),

    integration,

  );

 },







 setVisualState(
  visualState:
  MainScreenVisualState,
 ){

  return createIntegration(

    runtime.setVisualState(
      visualState,
    ),

    integration,

  );

 },







 setResponsiveMode(
  responsiveMode:
  MainScreenResponsiveMode,
 ){

  return createIntegration(

    runtime.setResponsiveMode(
      responsiveMode,
    ),

    integration,

  );

 },







 isValid(){

   return validateIntegration(
     instance,
   );

 },







 isRealityReady(){

   return integration.realityConnected;

 },





 isPresenceReady(){

   return integration.presenceConnected;

 },





 isIntelligenceReady(){

   return integration.intelligenceConnected;

 },





 isIntegrated(){

   return (

    integration.realityConnected

    &&

    integration.presenceConnected

    &&

    integration.intelligenceConnected

   );

 },


 };


 return instance;

}






/* =========================================================
 * Validation
 * ======================================================= */


function validateIntegration(

 integration:
 MainScreenRuntimeIntegrationContract,

):
boolean {


 if(
 integration.integrationId !==
 MAIN_SCREEN_RUNTIME_INTEGRATION_ID
 )
 {
  return false;
 }



 if(
 integration.integrationVersion !==
 MAIN_SCREEN_RUNTIME_INTEGRATION_VERSION
 )
 {
  return false;
 }



 if(
 !isMainScreenCompositionRuntime(
  integration.runtime,
 )
 )
 {
  return false;
 }



 if(
 !integration.runtime.isValid()
 )
 {
  return false;
 }



 return validateLayerRealityAuthority(
   integration.runtime,
 );

}






/* =========================================================
 * Layer Authority Rules
 * ======================================================= */


function validateLayerRealityAuthority(

 runtime:
 MainScreenCompositionRuntimeContract,

):
boolean {


 const reality =
 runtime.getLayer(
  MainScreenLayer.REALITY,
 );


 const presence =
 runtime.getLayer(
  MainScreenLayer.PRESENCE,
 );


 const intelligence =
 runtime.getLayer(
  MainScreenLayer.INTELLIGENCE,
 );


 const command =
 runtime.getLayer(
  MainScreenLayer.COMMAND,
 );



 if(
 !reality ||
 !presence ||
 !intelligence ||
 !command
 )
 {
  return false;
 }




 /*
  * Reality is always deepest.
  */

 if(
 reality.zIndex >=
 presence.zIndex
 )
 {
  return false;
 }



 /*
  * Intelligence observes.
  * It cannot become Reality.
  */

 if(
 intelligence.zIndex <=
 reality.zIndex
 )
 {
  return false;
 }




 /*
  * Command remains below Intelligence.
  */

 if(
 command.zIndex >=
 intelligence.zIndex
 )
 {
  return false;
 }



 return true;

}






/* =========================================================
 * Helpers
 * ======================================================= */


export function connectMainScreenReality(
 integration:
 MainScreenRuntimeIntegrationContract,
){

 return integration.connectReality();

}



export function connectMainScreenPresence(
 integration:
 MainScreenRuntimeIntegrationContract,
){

 return integration.connectPresence();

}



export function connectMainScreenIntelligence(
 integration:
 MainScreenRuntimeIntegrationContract,
){

 return integration.connectIntelligence();

}



export function activateIntegratedMainScreenSurface(
 integration:
 MainScreenRuntimeIntegrationContract,

 surface:
 MainScreenSurface,

){

 return integration.activateSurface(
  surface,
 );

}



export function setIntegratedMainScreenVisualState(
 integration:
 MainScreenRuntimeIntegrationContract,

 visualState:
 MainScreenVisualState,

){

 return integration.setVisualState(
  visualState,
 );

}



export function setIntegratedMainScreenResponsiveMode(
 integration:
 MainScreenRuntimeIntegrationContract,

 responsiveMode:
 MainScreenResponsiveMode,

){

 return integration.setResponsiveMode(
  responsiveMode,
 );

}




/* =========================================================
 * Singleton
 * ======================================================= */


export const MAIN_SCREEN_RUNTIME_INTEGRATION =
 createMainScreenRuntimeIntegration();