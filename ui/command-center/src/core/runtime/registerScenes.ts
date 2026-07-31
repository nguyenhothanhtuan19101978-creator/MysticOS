import {
 sceneRegistry
} from "../spatial/SceneRegistry";



export function registerScenes(){


 sceneRegistry.register({

  id:"CommandCenterScene",

  name:"Command Center"

 });



 sceneRegistry.register({

  id:"KnowledgeGalaxyScene",

  name:"Knowledge Galaxy"

 });



 sceneRegistry.register({

  id:"AICouncilScene",

  name:"AI Council Chamber"

 });



 sceneRegistry.register({

  id:"LegacyLibraryScene",

  name:"Legacy Library"

 });



 sceneRegistry.register({

  id:"SimulationScene",

  name:"Simulation World"

 });



 sceneRegistry.register({

  id:"IntelligenceCenterScene",

  name:"Intelligence Center"

 });


}
