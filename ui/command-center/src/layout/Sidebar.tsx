import {
  useNavigation,
  type SceneId,
} from "../core/navigation/NavigationContext";

const items: {
  id: SceneId;
  label: string;
}[] = [
  { id: "command-center", label: "Command Center" },
  { id: "founder-sanctum", label: "Founder Sanctum" },
  { id: "ai-council", label: "AI Council" },
  { id: "knowledge-galaxy", label: "Knowledge Galaxy" },
  { id: "revenue-hub", label: "Revenue Hub" },
  { id: "runtime-monitor", label: "Runtime Monitor" },
  { id: "mission-control", label: "Mission Control" },
  { id: "legacy-library", label: "Legacy Library" },
  { id: "enterprise-city", label: "Enterprise City" },
];

export default function Sidebar() {
  const { currentScene, navigate } = useNavigation();

  return (
    <aside className="sidebar">
      {items.map((item) => (
        <div
          key={item.id}
          className={`menu-item ${
            currentScene === item.id ? "active" : ""
          }`}
          onClick={() => navigate(item.id)}
        >
          {item.label}
        </div>
      ))}
    </aside>
  );
}