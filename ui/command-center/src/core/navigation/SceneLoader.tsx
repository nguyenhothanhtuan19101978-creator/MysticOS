import { sceneRegistry } from "./SceneRegistry";
import type { SceneId } from "./NavigationContext";

interface SceneLoaderProps {
  scene: SceneId;
}

export function SceneLoader({
  scene,
}: SceneLoaderProps) {
  const definition = sceneRegistry.get(scene);

  if (!definition) {
    return <>Scene "{scene}" not found.</>;
  }

  const Component = definition.component;

  return <Component />;
}