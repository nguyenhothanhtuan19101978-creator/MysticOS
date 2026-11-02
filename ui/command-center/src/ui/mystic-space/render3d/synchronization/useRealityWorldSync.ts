
import { useEffect, useRef, useState } from "react";

export function useRealityWorldSync<T>(
  adapter: { read: () => T },
) {
  const [state, setState] = useState(adapter.read());
  const adapterRef = useRef(adapter);

  useEffect(() => {
    adapterRef.current = adapter;
  }, [adapter]);

  useEffect(() => {
    const timer = setInterval(() => {
      setState(adapterRef.current.read());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return state;
}
