import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export function RealityScene({ children }: Props) {
  return (
    <div
      data-reality-scene="true"

      style={{
        position: "relative",

        width: "100%",

        height: "100%",

        transformStyle: "preserve-3d",
      }}
    >
      {children}
    </div>
  );
}
