import type { ReactNode } from "react";

interface Props {
  x: number;

  y: number;

  z: number;

  scale?: number;

  rotate?: number;

  depth?: number;

  children: ReactNode;
}

export function SpatialObject({
  x,

  y,

  z,

  scale = 1,

  rotate = 0,

  depth = 0,

  children,
}: Props) {
  return (
    <div
      data-spatial-object="true"

      style={{
        position: "absolute",

        left: "50%",

        top: "50%",

        transform: `

translate3d(
${x}px,
${y}px,
${z + depth}px
)

scale(${scale})

rotateY(${rotate}deg)

`,

        transformStyle: "preserve-3d",
      }}
    >
      {children}
    </div>
  );
}
