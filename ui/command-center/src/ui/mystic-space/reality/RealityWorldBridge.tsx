import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export function RealityWorldBridge({ children }: Props) {
  return (
    <div
      data-reality-world-bridge="true"

      style={{
        position: "relative",

        width: "100%",

        height: "100%",

        transformStyle: "preserve-3d",

        perspective: "1200px",
      }}
    >
      {children}
    </div>
  );
}
