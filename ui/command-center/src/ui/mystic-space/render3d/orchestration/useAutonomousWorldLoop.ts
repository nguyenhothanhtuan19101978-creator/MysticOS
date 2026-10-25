import { useEffect } from "react";

export function useAutonomousWorldLoop(tick: () => void) {
  useEffect(() => {
    const timer = setInterval(() => {
      tick();
    }, 1000);

    return () => clearInterval(timer);
  }, []);
}
