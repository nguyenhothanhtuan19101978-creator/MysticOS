import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
 mysticKernel
} from "./core/kernel/MysticKernel";


mysticKernel.boot();
import {
 registerExecutive
}
from "./core/intelligence/executive/registerExecutive";
import {
 registerAgents
}
from "./core/ai/registerAgents";
import {
 registerSceneComponents
}
from "./core/runtime/registerSceneComponents";
import "./core/runtime/SceneController";
import {
 registerTasks
}
from "./core/ai/tasks/registerTasks";
import {
 registerMemory
}
from "./core/ai/memory/registerMemory";
import {
 registerDepartments
}
from "./core/ai/workforce/registerDepartments";
import {
 registerDecisions
}
from "./core/ai/decision/registerDecisions";
registerScenes();
registerSceneComponents();
registerAgents();
registerDepartments();
registerTasks();
registerMemory();
import "./index.css";
import {
  SpatialProvider
} from "./core/spatial/SpatialContext";
import App from "./App";

import { NavigationProvider } from "./core/navigation/NavigationContext";
import { bootstrap } from "./core/kernel/Bootstrap";

import { registerScenes } from "./scenes/registerScenes";
import { registerWorld } from "./core/world/registerWorld";
import {
 registerCouncil
}
from "./core/ai/council/registerCouncil";
import {
 registerIntelligenceSpace
}
from "./core/world/registerIntelligenceSpace";
import {
 registerIntelligence
}
from "./core/intelligence/registerIntelligence";
import {
 registerQueries
}
from "./core/intelligence/query/registerQueries";
registerScenes();
registerWorld();
registerDecisions();
registerScenes();
registerCouncil();
registerIntelligence();
registerExecutive();
registerQueries();
registerIntelligenceSpace();
async function startMysticOS() {

  await bootstrap();


  createRoot(
    document.getElementById("root")!
  ).render(
    <StrictMode>
      <NavigationProvider>

 <SpatialProvider>

   <App/>

 </SpatialProvider>

</NavigationProvider>
    </StrictMode>
  );

}


startMysticOS();