import { runtimeStatus } from "./data/runtime";

export default function App() {
  return (
    <div style={{ padding: 24 }}>
      <h1>MysticOS Command Center</h1>

      <p>Version: {runtimeStatus.version}</p>
      <p>State: {runtimeStatus.state}</p>
      <p>Modules: {runtimeStatus.modules}</p>
      <p>Uptime: {runtimeStatus.uptime}s</p>
    </div>
  );
}