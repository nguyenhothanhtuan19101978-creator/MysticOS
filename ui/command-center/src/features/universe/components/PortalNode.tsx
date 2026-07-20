import { useTravel } from "../hooks/useTravel";

export default function PortalNode() {
  const { startTravel } = useTravel();

  const handlePortalClick = () => {
    startTravel(() => {
      // Build #009
      // SceneManager.enter("FounderSanctum");
    });
  };

  return (
    <div
      className="portal-node"
      onClick={handlePortalClick}
    >
      <div className="portal-ring" />
      <div className="portal-core">
        ENTER
      </div>
    </div>
  );
}