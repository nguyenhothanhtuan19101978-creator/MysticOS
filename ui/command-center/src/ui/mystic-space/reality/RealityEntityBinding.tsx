
import type { ReactNode } from "react";
import { useEffect } from "react";
import { realityEntityRegistry } from "./RealityEntityRegistry";

interface Props {
  id: string;
  name: string;
  type:
    | "founder"
    | "temple"
    | "intelligence"
    | "command";
  position?: {
    x: number;
    y: number;
    z: number;
  };
  children: ReactNode;
}

const DEFAULT_POSITION = {
  x: 0,
  y: 0,
  z: 0,
};

export function RealityEntityBinding({
  id,
  name,
  type,
  position = DEFAULT_POSITION,
  children,
}: Props) {
  useEffect(() => {
    realityEntityRegistry.register({
      id,
      name,
      type,
      transform: position,
      presence: 1,
      active: true,
    });
  }, [id, name, type, position]);

  return (
    <section
      data-reality-entity={id}
      style={{
        position: "relative",
        transform: `translate3d(${position.x}px, ${position.y}px, ${position.z}px)`,
        transformStyle: "preserve-3d",
      }}
    >
      {children}
    </section>
  );
}
