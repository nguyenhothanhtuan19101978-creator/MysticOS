
import { useEffect, useRef } from "react";

export function useAutonomousWorldLoop(tick: () => void) {
  const tickRef = useRef(tick);

  useEffect(() => {
    tickRef.current = tick;
  }, [tick]);

  useEffect(() => {
    const timer = setInterval(() => {
      tickRef.current();
    }, 1000);

    return () => clearInterval(timer);
  }, []);
}
