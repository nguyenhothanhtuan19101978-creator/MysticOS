import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

import { transitionManager } from "./TransitionManager";

export type SceneId =

  | "command"

  | "founder"

  | "ai"

  | "knowledge"

  | "revenue"

  | "runtime"

  | "mission-control";

interface NavigationContextType {
  currentScene: SceneId;
  navigate: (scene: SceneId) => Promise<void>;
}

const NavigationContext = createContext<NavigationContextType | undefined>(
  undefined
);

export function NavigationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [currentScene, setCurrentScene] =
    useState<SceneId>("command");

  const navigate = async (scene: SceneId) => {
    if (scene === currentScene) return;

    await transitionManager.transition(
      currentScene,
      scene,
      () => {
        setCurrentScene(scene);
      }
    );
  };

  return (
    <NavigationContext.Provider
      value={{
        currentScene,
        navigate,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);

  if (!context) {
    throw new Error(
      "useNavigation must be used inside NavigationProvider"
    );
  }

  return context;
}