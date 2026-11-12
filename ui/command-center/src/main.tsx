import {
  createRoot
} from "react-dom/client";

import "./index.css";
import "./App.css";


console.log(
  "=== MAIN MODULE LOADED ===",
);


async function start() {

  console.log(
    "=== START ENTER ===",
  );


  console.log(
    "=== BEFORE APP IMPORT ===",
  );


  const {
    default: App
  } =
    await import("./App");


  console.log(
    "=== AFTER APP IMPORT ===",
  );


  console.log(
    "=== BEFORE BOOTSTRAP IMPORT ===",
  );


  const {
    MysticOSApplicationBootstrap
  } =
    await import(
      "./composition/MysticOSApplicationBootstrap"
    );


  console.log(
    "=== AFTER BOOTSTRAP IMPORT ===",
  );


  const rootElement =
    document.getElementById(
      "root",
    );


  if (!rootElement) {
    throw new Error(
      "ROOT MISSING",
    );
  }


  console.log(
    "=== BEFORE BOOTSTRAP CALL ===",
  );


  const bootstrapPromise =
    MysticOSApplicationBootstrap();


  console.log(
    "=== BOOTSTRAP PROMISE CREATED ===",
  );


  try {
    await bootstrapPromise;
  } catch (bootstrapError) {
    try {
      const { MysticOSApplicationShutdown } =
        await import("./composition/MysticOSApplicationBootstrap");
      await MysticOSApplicationShutdown();
    } catch (shutdownError) {
      console.error(
        "=== CLEANUP AFTER BOOTSTRAP FAILURE FAILED ===",
        shutdownError,
      );
    }

    throw bootstrapError;
  }


  console.log(
    "=== BOOTSTRAP FINISHED ===",
  );

  const { MysticOSApplicationShutdown } =
    await import("./composition/MysticOSApplicationBootstrap");

  window.addEventListener(
    "pagehide",
    (event) => {
      // A page entering the back/forward cache is suspended, not terminated.
      if (event.persisted) return;

      void MysticOSApplicationShutdown().catch((shutdownError) => {
        console.error(
          "=== APPLICATION SHUTDOWN FAILED ===",
          shutdownError,
        );
      });
    },
    { once: true },
  );


  createRoot(rootElement)
    .render(
      <App />,
    );


  console.log(
    "=== RENDER FINISHED ===",
  );

}


start()
.catch(
  error => {

    console.error(
      "=== MAIN FAILED ===",
      error,
    );

  },
);
