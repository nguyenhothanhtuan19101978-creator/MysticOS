import CommandCenterScene from "../../scenes/CommandCenterScene";
import KnowledgeGalaxyScene from "../../scenes/KnowledgeGalaxyScene";
import AICouncilScene from "../../scenes/AICouncilScene";


export type SceneComponent =
  React.ComponentType;


export const SceneRegistry:
Record<string, SceneComponent> = {


  "command-center":
    CommandCenterScene,


  "knowledge-galaxy":
    KnowledgeGalaxyScene,


  "ai-council":
    AICouncilScene,

};