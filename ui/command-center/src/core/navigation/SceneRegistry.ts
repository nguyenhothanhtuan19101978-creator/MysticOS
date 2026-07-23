import type { ComponentType } from "react";
import type { SceneId } from "./NavigationContext";

export interface SceneDefinition {
  id: SceneId;
  title: string;
  component: ComponentType;
}

export class SceneRegistry {
  private readonly scenes = new Map<SceneId, SceneDefinition>();

  register(scene: SceneDefinition): void {
    this.scenes.set(scene.id, scene);
  }

  get(id: SceneId): SceneDefinition | undefined {
    return this.scenes.get(id);
  }

  list(): SceneDefinition[] {
    return [...this.scenes.values()];
  }

  has(id: SceneId): boolean {
    return this.scenes.has(id);
  }
}

export const sceneRegistry = new SceneRegistry();