import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export function MysticRealitySurface({ children }: Props) {
  return (
    <div
      data-mystic-reality-surface="true"

      style={{
        position: "relative",

        width: "100%",

        height: "100vh",

        overflow: "hidden",

        perspective: "1600px",

        transformStyle: "preserve-3d",

        background: `
radial-gradient(
circle at center,
#26345f,
#02030a
)
`,
      }}
    >
      {children}
    </div>
  );
}
