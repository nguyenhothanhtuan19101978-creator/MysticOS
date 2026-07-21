import { useTravel } from "../hooks/useTravel";

export default function PortalNode() {
  const { startTravel } = useTravel();

  return (
    <div
      className="portal-node"
      onClick={() => startTravel("founder")}
    >
      <div className="portal-ring" />
      <div className="portal-core">
        ENTER
      </div>
    </div>
  );
}