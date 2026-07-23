import { kernel } from "../../core/kernel";

export function RuntimeMonitor() {

  const online = kernel.isOnline();

  const state = kernel.getState();

  return (
    <div>
      <h2>
        MysticOS Runtime Monitor
      </h2>

      <p>
        Status:
        {" "}
        {online ? "ONLINE" : "OFFLINE"}
      </p>

      <p>
        Uptime:
        {" "}
        {state.uptime} ms
      </p>

      <h3>
        Kernel State
      </h3>

      <pre>
        {
          JSON.stringify(
            state,
            null,
            2
          )
        }
      </pre>

    </div>
  );
}