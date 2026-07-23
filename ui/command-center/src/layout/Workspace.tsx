import { useNavigation } from "../core/navigation/NavigationContext";

import {
  CommandCenterScene,
  FounderSanctumScene,
  AICouncilScene,
  KnowledgeGalaxyScene,
  RevenueHubScene,
  RuntimeMonitorScene,
  MissionControlScene,
} from "../scenes";

export default function Workspace() {
  const { currentScene } = useNavigation();

  switch (currentScene) {
    case "founder-sanctum":
      return <FounderSanctumScene />;

    case "ai-council":
      return <AICouncilScene />;

    case "knowledge-galaxy":
      return <KnowledgeGalaxyScene />;

    case "revenue-hub":
      return <RevenueHubScene />;

    case "runtime-monitor":
      return <RuntimeMonitorScene />;

    case "mission-control":
      return <MissionControlScene />;

    case "command-center":
    default:
      return <CommandCenterScene />;
  }
}