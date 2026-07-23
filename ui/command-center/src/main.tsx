import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import App from "./App";

import { NavigationProvider } from "./core/navigation/NavigationContext";
import { bootstrap } from "./core/kernel/Bootstrap";


async function startMysticOS() {

  await bootstrap();


  createRoot(
    document.getElementById("root")!
  ).render(
    <StrictMode>
      <NavigationProvider>
        <App />
      </NavigationProvider>
    </StrictMode>
  );

}


startMysticOS();