import { useEffect, useState } from "react";
import { kernel, bootKernel } from "../core/kernel";

export default function RuntimeMonitorScene() {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    bootKernel();

    const timer = setInterval(() => {
      forceUpdate((v) => v + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div
      style={{
        padding: 32,
        color: "white",
      }}
    >
      <h1>⚙ MysticOS Runtime</h1>

      <div
        style={{
          marginTop: 24,
          background: "#111827",
          borderRadius: 12,
          padding: 20,
          maxWidth: 500,
        }}
      >
        <p>
          <strong>Kernel</strong>
        </p>

        <p
          style={{
            color: kernel.isOnline() ? "#22c55e" : "#ef4444",
          }}
        >
          {kernel.getState()}
        </p>

        <hr />

        <p>Version : 0.1.0</p>

        <p>Uptime : {kernel.getUptime()} s</p>
      </div>
    </div>
  );
}