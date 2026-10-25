import { useEffect } from "react";
import type { ReactNode } from "react";

import { MysticRealityRendererGuardian } from "../runtime/MysticRealityRendererGuardian";

interface Props {
  children: ReactNode;
}

const guardian = new MysticRealityRendererGuardian();

export function MysticRealityGuardian({ children }: Props) {
  useEffect(() => {
    const handler = () => {
      guardian.markLost();

      console.warn("Mystic Reality Guardian detected WebGL loss");

      guardian.recover();
    };

    window.addEventListener(
      "webglcontextlost",

      handler,
    );

    return () => {
      window.removeEventListener(
        "webglcontextlost",

        handler,
      );
    };
  }, []);

  return <>{children}</>;
}
