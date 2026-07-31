import {
 sceneComponentRegistry
} from "./SceneComponentRegistry";
import KnowledgeGalaxyScene
from "../../scenes/KnowledgeGalaxyScene";
import LegacyLibraryScene
from "../../scenes/LegacyLibraryScene";


import SimulationScene
from "../../scenes/SimulationScene";


import IntelligenceCenterScene
from "../../scenes/IntelligenceCenterScene";

import AICouncilScene
from "../../scenes/AICouncilScene";

import CommandCenterScene
from "../../scenes/CommandCenterScene";

sceneComponentRegistry.register(
 "KnowledgeGalaxyScene",
 KnowledgeGalaxyScene
);

sceneComponentRegistry.register(
 "LegacyLibraryScene",
 LegacyLibraryScene
);


sceneComponentRegistry.register(
 "SimulationScene",
 SimulationScene
);


sceneComponentRegistry.register(
 "IntelligenceCenterScene",
 IntelligenceCenterScene
);
sceneComponentRegistry.register(
 "AICouncilScene",
 AICouncilScene
);

export function registerSceneComponents(){


 sceneComponentRegistry.register(

  "CommandCenterScene",

  CommandCenterScene

 );


}
