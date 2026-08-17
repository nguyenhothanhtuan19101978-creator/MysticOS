import { UIArchitectRuntime } from "../architects/UIArchitectRuntime";
import { RealityArchitectRuntime } from "../architects/RealityArchitectRuntime";


const uiArchitect =
new UIArchitectRuntime();


const realityArchitect =
new RealityArchitectRuntime();



const design = {

 ui:
 uiArchitect.defineSurface(
  "Mystic Temple Surface"
 ),


 reality:
 realityArchitect.defineSpace(
  "Mystic Realm Reality"
 )

};



console.log(
 "ARCHITECT RUNTIME PASS",
 design
);

