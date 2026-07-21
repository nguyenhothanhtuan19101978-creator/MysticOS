import Header from "./Header";
import Sidebar from "./Sidebar";
import Workspace from "./Workspace";
import StatusBar from "./StatusBar";

export default function MainLayout() {
  return (
    <div className="app-shell">
      <Header />

      <div className="main-content">
        <Sidebar />
        <Workspace />
      </div>

      <StatusBar />
    </div>
  );
}