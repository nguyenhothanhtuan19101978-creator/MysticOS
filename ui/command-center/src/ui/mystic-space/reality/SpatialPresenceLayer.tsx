import type { ReactNode } from "react";

import { useEffect, useState } from "react";

import { spatialPresenceRuntime } from "./SpatialPresenceRuntime";

interface Props {
  children: ReactNode;
}

export function SpatialPresenceLayer({ children }: Props) {
  const [presence, setPresence] = useState(spatialPresenceRuntime.getState());

  useEffect(() => {
    let frame: number;

    function animate(time: number) {
      const pulse = 1 + Math.sin(time / 900) * 0.08;

      spatialPresenceRuntime.pulse(pulse);

      setPresence({
        ...spatialPresenceRuntime.getState(),
      });

      frame = requestAnimationFrame(animate);
    }

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div
      data-spatial-presence="true"

      style={{
        position: "relative",

        width: "100%",

        height: "100%",

        filter: `

drop-shadow(

0 0 ${presence.pulse * 20}px

rgba(120,160,255,0.45)

)

`,
      }}
    >
      {children}
    </div>
  );
}
