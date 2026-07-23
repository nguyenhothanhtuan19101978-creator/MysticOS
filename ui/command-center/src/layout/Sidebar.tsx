import { useNavigation } from "../core/navigation/NavigationContext";
import { usePortal } from "../core/world/usePortal";
import type { SceneId } from "../core/navigation/NavigationContext";

type MenuItem = {
  id: SceneId;
  label: string;
  icon: string;
};

const items: MenuItem[] = [
  {
    id:"command-center",
    label: "Command Center",
    icon: "🧭",
  },
  {
    id:"founder-sanctum",
    label: "Founder Sanctum",
    icon: "👑",
  },
  {
    id:"ai-council",
    label: "AI Council",
    icon: "🤖",
  },
  {
    id:"knowledge-galaxy",
    label: "Knowledge Galaxy",
    icon: "🌌",
  },
  {
    id:"revenue-hub",
    label: "Revenue Hub",
    icon: "💰",
  },
  {
    id:"runtime-monitor",
    label: "Runtime Monitor",
    icon: "⚙️",
  },
  {
    id: "mission-control",
    label: "Mission Control",
    icon: "🚀",
  },
];

export default function Sidebar() {
  const { currentScene } = useNavigation();

  const portal = usePortal();

  return (
    <aside className="sidebar">
      <div className="sidebar-title">
        MysticOS
      </div>

      {items.map((item) => (
        <button
          key={item.id}
          className={
            currentScene === item.id
              ? "menu-item active"
              : "menu-item"
          }
          onClick={() => portal.travel(item.id)}
        >
          <span className="menu-icon">
            {item.icon}
          </span>

          <span>
            {item.label}
          </span>
        </button>
      ))}
    </aside>
  );
}