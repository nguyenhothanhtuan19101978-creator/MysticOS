/**
 * MCK-UI-SCREEN-001.1
 *
 * Main Screen Composition Contract
 *
 * Defines the architectural boundary of the MysticOS
 * main screen without coupling it to concrete UI components.
 */

export const MAIN_SCREEN_COMPOSITION_SCHEMA_VERSION =
  "1.0" as const;
export const MAIN_SCREEN_COMPOSITION_CONTRACT_ID =
  "MCK-UI-SCREEN-001.1" as const;

export const MAIN_SCREEN_CONTRACT_ID =
  "MCK-UI-SCREEN-001.1" as const;


export const MAIN_SCREEN_COMPOSITION_ID =
  "mystic-os.main-screen-composition" as const;

// ============================================================
// LAYERS
// ============================================================

export const MainScreenLayer = {

  REALITY:0,

  PRESENCE:10,

  CONTEXT:20,

  COMMAND:30,

  INTELLIGENCE:40,

  SYSTEM:50,

} as const;


export type MainScreenLayer =
  typeof MainScreenLayer[keyof typeof MainScreenLayer];



// ============================================================
// SURFACE
// ============================================================


export const MainScreenSurface = {

  REALITY:"REALITY",

  PRESENCE:"PRESENCE",

  CONTEXT:"CONTEXT",

  COMMAND:"COMMAND",

  INTELLIGENCE:"INTELLIGENCE",

  SYSTEM:"SYSTEM",

} as const;


export type MainScreenSurface =
 typeof MainScreenSurface[keyof typeof MainScreenSurface];



// ============================================================
// VISUAL STATE
// ============================================================


export const MainScreenVisualState = {

 IDLE:"IDLE",

 FOCUS:"FOCUS",

 ACTIVE:"ACTIVE",

 ALERT:"ALERT",

} as const;


export type MainScreenVisualState =
 typeof MainScreenVisualState[keyof typeof MainScreenVisualState];



// ============================================================
// RESPONSIVE
// ============================================================


export const MainScreenResponsiveMode = {

 DESKTOP:"DESKTOP",

 TABLET:"TABLET",

 MOBILE:"MOBILE",

} as const;


export type MainScreenResponsiveMode =
 typeof MainScreenResponsiveMode[keyof typeof MainScreenResponsiveMode];



// ============================================================
// VISIBILITY
// ============================================================


export const MainScreenVisibility = {

 HIDDEN:"HIDDEN",

 SUBTLE:"SUBTLE",

 VISIBLE:"VISIBLE",

 DOMINANT:"DOMINANT",

} as const;


export type MainScreenVisibility =
 typeof MainScreenVisibility[keyof typeof MainScreenVisibility];



// ============================================================
// SURFACE CONTRACT
// ============================================================


export interface MainScreenSurfaceContract {

 readonly surface:
  MainScreenSurface;


 readonly layer:
  MainScreenLayer;


 readonly required:
  boolean;


 readonly visibility:
  MainScreenVisibility;

}



// ============================================================
// RESPONSIVE CONTRACT
// ============================================================


export interface MainScreenResponsiveContract {

 readonly mode:
  MainScreenResponsiveMode;


 readonly fullViewportReality:
  boolean;


 readonly compactCommands:
  boolean;


 readonly compactIntelligence:
  boolean;

}



// ============================================================
// STATE CONTRACT
// ============================================================


export interface MainScreenStateContract {

 readonly visualState:
  MainScreenVisualState;


 readonly activeSurface:
  MainScreenSurface | null;


 readonly responsiveMode:
  MainScreenResponsiveMode;

}



// ============================================================
// MAIN CONTRACT
// ============================================================


export interface MainScreenCompositionContract {


 /**
  * Compatibility widened.
  *
  * Contract identity is validated at runtime,
  * not frozen at type level.
  */
 readonly schemaVersion:
  string;



 /**
  * Compatibility widened.
  *
  * Allows invalid-contract tests.
  */
 readonly id:
  string;



 readonly name:
  string;



 readonly surfaces:
  readonly MainScreenSurfaceContract[];



 readonly responsive:
  readonly MainScreenResponsiveContract[];



 readonly state:
  MainScreenStateContract;

}



// ============================================================
// SURFACES
// ============================================================


export const MAIN_SCREEN_SURFACES:
 readonly MainScreenSurfaceContract[] =
[

 {

  surface:
   MainScreenSurface.REALITY,

  layer:
   MainScreenLayer.REALITY,

  required:true,

  visibility:
   MainScreenVisibility.DOMINANT,

 },


 {

  surface:
   MainScreenSurface.PRESENCE,

  layer:
   MainScreenLayer.PRESENCE,

  required:true,

  visibility:
   MainScreenVisibility.VISIBLE,

 },


 {

  surface:
   MainScreenSurface.CONTEXT,

  layer:
   MainScreenLayer.CONTEXT,

  required:true,

  visibility:
   MainScreenVisibility.SUBTLE,

 },


 {

  surface:
   MainScreenSurface.COMMAND,

  layer:
   MainScreenLayer.COMMAND,

  required:true,

  visibility:
   MainScreenVisibility.SUBTLE,

 },


 {

  surface:
   MainScreenSurface.INTELLIGENCE,

  layer:
   MainScreenLayer.INTELLIGENCE,

  required:false,

  visibility:
   MainScreenVisibility.SUBTLE,

 },


 {

  surface:
   MainScreenSurface.SYSTEM,

  layer:
   MainScreenLayer.SYSTEM,

  required:false,

  visibility:
   MainScreenVisibility.HIDDEN,

 },

];



// ============================================================
// RESPONSIVE
// ============================================================


export const MAIN_SCREEN_RESPONSIVE_CONTRACTS:
 readonly MainScreenResponsiveContract[] =
[

 {

  mode:
   MainScreenResponsiveMode.DESKTOP,

  fullViewportReality:true,

  compactCommands:false,

  compactIntelligence:false,

 },


 {

  mode:
   MainScreenResponsiveMode.TABLET,

  fullViewportReality:true,

  compactCommands:true,

  compactIntelligence:true,

 },


 {

  mode:
   MainScreenResponsiveMode.MOBILE,

  fullViewportReality:true,

  compactCommands:true,

  compactIntelligence:true,

 },

];



// ============================================================
// DEFAULT STATE
// ============================================================


export const DEFAULT_MAIN_SCREEN_STATE:
 MainScreenStateContract =
{

 visualState:
  MainScreenVisualState.IDLE,


 activeSurface:
  null,


 responsiveMode:
  MainScreenResponsiveMode.DESKTOP,

};



// ============================================================
// CANONICAL CONTRACT
// ============================================================


export const MAIN_SCREEN_COMPOSITION_CONTRACT:
 MainScreenCompositionContract =
{

 schemaVersion:
  MAIN_SCREEN_COMPOSITION_SCHEMA_VERSION,


 id:
  MAIN_SCREEN_COMPOSITION_ID,


 name:
  "MysticOS Main Screen Composition",


 surfaces:
  MAIN_SCREEN_SURFACES,


 responsive:
  MAIN_SCREEN_RESPONSIVE_CONTRACTS,


 state:
  DEFAULT_MAIN_SCREEN_STATE,

};



// ============================================================
// HELPERS
// ============================================================


export function getMainScreenSurface(
 surface:MainScreenSurface,
):
 MainScreenSurfaceContract | undefined {

 return MAIN_SCREEN_SURFACES.find(
  entry =>
   entry.surface === surface
 );

}



export function getMainScreenResponsiveContract(
 mode:MainScreenResponsiveMode,
):
 MainScreenResponsiveContract | undefined {

 return MAIN_SCREEN_RESPONSIVE_CONTRACTS.find(
  entry =>
   entry.mode === mode
 );

}



// ============================================================
// VALIDATION
// ============================================================


export function validateMainScreenCompositionContract(
 contract:MainScreenCompositionContract =
 MAIN_SCREEN_COMPOSITION_CONTRACT
):boolean {


 if(
  contract.schemaVersion !==
  MAIN_SCREEN_COMPOSITION_SCHEMA_VERSION
 ){
  return false;
 }



 if(
  contract.id !==
  MAIN_SCREEN_COMPOSITION_ID
 ){
  return false;
 }



 if(
  contract.name !==
  "MysticOS Main Screen Composition"
 ){
  return false;
 }



 const requiredSurfaces = [

  MainScreenSurface.REALITY,

  MainScreenSurface.PRESENCE,

  MainScreenSurface.CONTEXT,

  MainScreenSurface.COMMAND,

 ];



 for(
  const surface of requiredSurfaces
 ){

  const entry =
   contract.surfaces.find(
    candidate =>
     candidate.surface === surface
   );


  if(
   !entry ||
   !entry.required
  ){
   return false;
  }

 }


 return true;

}
