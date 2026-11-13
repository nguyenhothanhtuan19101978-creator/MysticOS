import { createRoot } from "react-dom/client";
import { MysticOSGeneralWorkbookImport } from "../../../src/features/excel-center/MysticOSGeneralWorkbookImport";

const root = document.getElementById("root");
if (!root) throw new Error("Browser E2E fixture root element is missing.");

createRoot(root).render(
  <MysticOSGeneralWorkbookImport onClose={() => {
    document.body.dataset.closed = "true";
  }} />
);
