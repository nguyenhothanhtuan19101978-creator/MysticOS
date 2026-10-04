import { createRoot } from "react-dom/client";

import {
  bootCommunication,
} from "../core/kernel/boot/bootCommunication";

import {
  MysticReality3DRenderer,
} from "../ui/mystic-space/render3d/components/MysticReality3DRenderer";

import {
  MysticLivingReality3DScene,
} from "../ui/mystic-space/render3d/scene/MysticLivingReality3DScene";


const rootElement =
  document.getElementById("root");

if (!rootElement) {
  throw new Error(
    "MysticOS Reality E2E root element not found",
  );
}


/*
 * ============================================================
 * CANONICAL MYSTICOS REALITY 3D RUNTIME
 *
 * The E2E browser target mounts the actual Reality renderer
 * and Living Reality scene.
 *
 * WebGL readiness is emitted by
 * MysticReality3DRenderer through:
 *
 *   data-reality-3d-canvas="true"
 *   data-reality-3d-ready="true"
 *
 * when the R3F Canvas has been created.
 * ============================================================
 */

createRoot(rootElement).render(
  <MysticReality3DRenderer>
    <MysticLivingReality3DScene />
  </MysticReality3DRenderer>,
);


/*
 * ============================================================
 * CANONICAL MYSTICOS COMMUNICATION BOOT
 *
 * E2E browser uses the same communication runtime as the
 * production browser runtime.
 *
 * This registers the canonical Council bridge:
 *
 *   window.__MYSTICOS_COUNCIL_CONSULT__
 *
 * together with the supported communication commands.
 * ============================================================
 */

await bootCommunication();

console.log(
  "=== MYSTICOS COUNCIL BRIDGE READY ===",
  typeof (
    window as any
  ).__MYSTICOS_COUNCIL_CONSULT__,
);