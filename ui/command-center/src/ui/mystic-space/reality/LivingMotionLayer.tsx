import type { ReactNode } from "react";

import { useSpatialMotion } from "./useSpatialMotion";

interface Props {
  children: ReactNode;
}

export function LivingMotionLayer({ children }: Props) {
  const motion = useSpatialMotion();

  return (
    <div
      data-living-motion-layer="true"

      style={{
        position: "relative",

        width: "100%",

        height: "100%",

        transform: `

translateY(${motion.floatOffset}px)

rotateY(${motion.rotation}deg)

scale(${motion.pulse})

`,

        transformStyle: "preserve-3d",
      }}
    >
      {children}
    </div>
  );
}
