import "./RuntimeMonitor.css";
import { kernel } from "../../core/kernel";

export default function RuntimeMonitor() {
  return (
    <div className="runtime-monitor">

      <h2>MysticOS Runtime</h2>

      <div className="runtime-card">

        <div className="runtime-row">
          <span>Kernel</span>
          <span
            className={
              kernel.isOnline()
                ? "status-online"
                : "status-offline"
            }
          >
            {kernel.getState()}
          </span>
        </div>

        <div className="runtime-row">
          <span>Version</span>
          <span>0.1.0</span>
        </div>

        <div className="runtime-row">
          <span>Uptime</span>
          <span>{kernel.getUptime()} s</span>
        </div>

      </div>

    </div>
  );
}