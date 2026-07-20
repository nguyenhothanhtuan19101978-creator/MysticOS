import UniverseBackground from "./UniverseBackground";
import Starfield from "./Starfield";
import PortalNode from "./PortalNode";

export default function UniverseScene() {
  return (
    <div className="universe-scene">
      <UniverseBackground />
      <Starfield />
      <PortalNode />
    </div>
  );
}