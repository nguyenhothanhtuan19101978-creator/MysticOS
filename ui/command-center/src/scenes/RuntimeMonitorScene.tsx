import { kernel } from "../core/kernel";

export default function RuntimeMonitorScene() {

  const online = kernel.isOnline();

  const state = kernel.getState();


  return (
    <>
      <h1>
        🖥 Runtime Monitor
      </h1>

      <p>
        Kernel Status:
        {" "}
        {
          online
            ? "ONLINE"
            : "OFFLINE"
        }
      </p>


      <p>
        Uptime:
        {" "}
        {
          state.uptime
        }
        {" ms"}
      </p>


      <h2>
        Kernel State
      </h2>


      <pre>
        {
          JSON.stringify(
            state,
            null,
            2
          )
        }
      </pre>

    </>
  );
}