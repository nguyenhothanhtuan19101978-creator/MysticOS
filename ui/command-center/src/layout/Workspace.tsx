import { useNavigation } from "../core/navigation/NavigationContext";

import {
  CommandCenterScene,
  FounderSanctumScene,
  AICouncilScene,
  KnowledgeGalaxyScene,
  RevenueHubScene,
} from "../scenes";

export default function Workspace() {
  const { currentScene } = useNavigation();

  switch (currentScene) {
    case "founder":
      return <FounderSanctumScene />;

    case "ai":
      return <AICouncilScene />;

    case "knowledge":
      return <KnowledgeGalaxyScene />;

    case "revenue":
      return <RevenueHubScene />;

    default:
      return <CommandCenterScene />;
  }
}