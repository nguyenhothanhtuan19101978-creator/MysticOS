import { useEffect, useState } from "react";

import { mysticMotionRuntime } from "./SpatialMotionRuntime";

export function useSpatialMotion() {
  const [motion, setMotion] = useState(mysticMotionRuntime.getState());

  useEffect(() => {
    let frame: number;

    function loop(time: number) {
      mysticMotionRuntime.update(time);

      setMotion({
        ...mysticMotionRuntime.getState(),
      });

      frame = requestAnimationFrame(loop);
    }

    frame = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(frame);
  }, []);

  return motion;
}
