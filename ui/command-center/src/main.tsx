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


  await Promise.race([
    bootstrapPromise,

    new Promise(
      (_, reject) =>
        setTimeout(
          () =>
            reject(
              new Error(
                "BOOTSTRAP TIMEOUT 10s",
              ),
            ),
          10000,
        ),
    ),
  ]);


  console.log(
    "=== BOOTSTRAP FINISHED ===",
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