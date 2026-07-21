import {
  useNavigation,
  type SceneId,
} from "../core/navigation/NavigationContext";

const items: {
  id: SceneId;
  label: string;
}[] = [
  { id: "command", label: "Command Center" },
  { id: "founder", label: "Founder Sanctum" },
  { id: "ai", label: "AI Council" },
  { id: "knowledge", label: "Knowledge Galaxy" },
  { id: "revenue", label: "Revenue Hub" },
  { id: "runtime", label: "Runtime Monitor" },
  { id: "mission-control", label: "Mission Control" },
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