import CommandCenterScene from "../../scenes/CommandCenterScene";
import KnowledgeGalaxyScene from "../../scenes/KnowledgeGalaxyScene";
import AICouncilScene from "../../scenes/AICouncilScene";

export function SceneLoader(scene: string) {
  switch (scene) {
    case "knowledge-galaxy":
      return <KnowledgeGalaxyScene />;

    case "ai-council":
      return <AICouncilScene />;

    default:
      return <CommandCenterScene />;
  }
}