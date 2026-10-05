import { createRoot } from "react-dom/client";
import { MysticReality3DRenderer } from "../ui/mystic-space/render3d/components/MysticReality3DRenderer";
import { MysticLivingReality3DScene } from "../ui/mystic-space/render3d/scene/MysticLivingReality3DScene";

console.log("=== REALITY TARGET MINIMAL: IMPORTS COMPLETE ===");

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error(
    "MysticOS Reality E2E root element not found",
  );
}

console.log(
  "=== REALITY TARGET AUDIT: ROOT BEFORE RENDER ===",
  {
    childCount:
      rootElement.children.length,

    innerHTML:
      rootElement.innerHTML,
  },
);

const observer =
  new MutationObserver(
    (mutations) => {
      console.log(
        "=== REALITY TARGET AUDIT: ROOT MUTATION ===",
        {
          mutationCount:
            mutations.length,

          childCount:
            rootElement.children.length,

          innerHTML:
            rootElement.innerHTML.slice(
              0,
              1000,
            ),

          canvasCount:
            rootElement.querySelectorAll(
              "canvas",
            ).length,

          surfaceCount:
            rootElement.querySelectorAll(
              "[data-reality-3d-surface]",
            ).length,
        },
      );
    },
  );

observer.observe(
  rootElement,
  {
    childList: true,
    subtree: true,
  },
);

console.log(
  "=== REALITY TARGET MINIMAL: BEFORE CREATE ROOT ===",
);

const reactRoot =
  createRoot(rootElement);

console.log(
  "=== REALITY TARGET AUDIT: REACT ROOT CREATED ===",
);

reactRoot.render(
  <MysticReality3DRenderer>
    <MysticLivingReality3DScene />
  </MysticReality3DRenderer>,
);

console.log(
  "=== REALITY TARGET MINIMAL: RENDER CALLED ===",
);

let auditPollCount = 0;

const auditInterval =
  window.setInterval(
    () => {
      auditPollCount += 1;

      const canvas =
        rootElement.querySelector(
          "canvas",
        );

      const surface =
        rootElement.querySelector(
          "[data-reality-3d-surface]",
        );

      const realityCanvas =
        rootElement.querySelector(
          'canvas[data-reality-3d-canvas="true"]',
        );

      const realityReady =
        rootElement.querySelector(
          '[data-reality-3d-ready="true"]',
        );

      console.log(
        "=== REALITY TARGET AUDIT: DOM POLL ===",
        {
          poll:
            auditPollCount,

          childCount:
            rootElement.children.length,

          canvas:
            Boolean(canvas),

          surface:
            Boolean(surface),

          realityCanvas:
            Boolean(realityCanvas),

          realityReady:
            Boolean(realityReady),

          bodyChildCount:
            document.body.children.length,
        },
      );

      if (
        realityReady
      ) {
        window.clearInterval(
          auditInterval,
        );

        observer.disconnect();

        console.log(
          "=== REALITY TARGET AUDIT: REALITY READY OBSERVED ===",
        );
      }
    },
    250,
  );