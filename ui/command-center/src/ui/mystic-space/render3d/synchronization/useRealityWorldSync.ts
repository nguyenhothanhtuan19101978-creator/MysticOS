import { useEffect, useState } from "react";

export function useRealityWorldSync<T>(adapter: { read: () => T }) {
  const [state, setState] = useState(adapter.read());

  useEffect(() => {
    const timer = setInterval(() => {
      setState(adapter.read());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return state;
}
