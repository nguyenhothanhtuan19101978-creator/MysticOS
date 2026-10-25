import type { ReactNode } from "react";

interface Props {
  children: ReactNode;

  fallback?: ReactNode;
}

export function MysticRealityRecoverySurface({
  children,

  fallback,
}: Props) {
  try {
    return children;
  } catch (error) {
    console.error(
      "Mystic Reality Recovery Activated",

      error,
    );

    return (
      fallback ?? (
        <div data-reality-recovery="true">
          🏛 MysticOS Reality Recovery Surface
        </div>
      )
    );
  }
}
