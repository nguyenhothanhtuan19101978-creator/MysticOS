import { Html } from "@react-three/drei";

interface Props {
  children: any;
}

export function RealitySpatialLabel({ children }: Props) {
  return (
    <Html distanceFactor={10}>
      <div
        style={{
          padding: "8px",

          background: "rgba(0,0,0,0.6)",

          borderRadius: "8px",

          color: "white",
        }}
      >
        {children}
      </div>
    </Html>
  );
}
