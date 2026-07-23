import CommandCenter from "../../scenes/CommandCenter";
import KnowledgeGalaxy from "../../scenes/KnowledgeGalaxy";
import LegacyLibrary from "../../scenes/LegacyLibrary";
import AICouncil from "../../scenes/AICouncil";
import EnterpriseCity from "../../scenes/EnterpriseCity";

export function SceneLoader(scene: string) {
  switch (scene) {
    case "knowledge-galaxy":
      return <KnowledgeGalaxy />;

    case "legacy-library":
      return <LegacyLibrary />;

    case "ai-council":
      return <AICouncil />;

    case "enterprise-city":
      return <EnterpriseCity />;

    default:
      return <CommandCenter />;
  }
}
