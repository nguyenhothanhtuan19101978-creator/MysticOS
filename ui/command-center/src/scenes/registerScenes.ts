import { sceneRegistry } from "../core/navigation/SceneRegistry";

import {
  CommandCenterScene,
  FounderSanctumScene,
  AICouncilScene,
  KnowledgeGalaxyScene,
  RevenueHubScene,
  RuntimeMonitorScene,
  MissionControlScene,
} from "./index";

export function registerScenes() {
  sceneRegistry.register({
    id: "command-center",
    title: "Command Center",
    component: CommandCenterScene,
  });

  sceneRegistry.register({
    id: "founder-sanctum",
    title: "Founder Sanctum",
    component: FounderSanctumScene,
  });

  sceneRegistry.register({
    id: "ai-council",
    title: "AI Council",
    component: AICouncilScene,
  });

  sceneRegistry.register({
    id: "knowledge-galaxy",
    title: "Knowledge Galaxy",
    component: KnowledgeGalaxyScene,
  });

  sceneRegistry.register({
    id: "revenue-hub",
    title: "Revenue Hub",
    component: RevenueHubScene,
  });

  sceneRegistry.register({
    id: "runtime-monitor",
    title: "Runtime Monitor",
    component: RuntimeMonitorScene,
  });

  sceneRegistry.register({
    id: "mission-control",
    title: "Mission Control",
    component: MissionControlScene,
  });
}