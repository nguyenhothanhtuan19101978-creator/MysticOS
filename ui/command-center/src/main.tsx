import { createRoot } from "react-dom/client";

import "./index.css";
import "./App.css";
import { MysticOSApplicationHost } from "./composition/MysticOSApplicationHost";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("ROOT MISSING");
}

createRoot(rootElement).render(<MysticOSApplicationHost />);
