import { createRoot } from "react-dom/client";
import { MysticOSSpatialCompositionRoot } from "../ui/mystic-space/layout/MysticOSSpatialCompositionRoot";

const rootElement = document.getElementById("root");

if (!rootElement) {
    throw new Error("MysticOS E2E Reality root element not found");
}

createRoot(rootElement).render(
    <MysticOSSpatialCompositionRoot />
);
