import { bootCommunication } from "../core/kernel/boot/bootCommunication";

const rootElement =
  document.getElementById("root");

if (!rootElement) {
  throw new Error(
    "MysticOS Reality E2E root element not found",
  );
}

rootElement.innerHTML = `
  <main
    data-mysticos-reality-target="true"
    style="
      min-height:100vh;
      box-sizing:border-box;
      padding:48px;
      font-family:sans-serif;
      background:#090b16;
      color:white;
    "
  >
    <h1>
      MysticOS Reality E2E Target
    </h1>

    <p data-reality-status="ready">
      REALITY_TARGET_READY
    </p>

    <section>
      <h2>
        Reality Inspection Target
      </h2>

      <p>
        Browser reality inspection target is mounted.
      </p>
    </section>
  </main>
`;

/*
 * ============================================================
 * CANONICAL MYSTICOS COMMUNICATION BOOT
 *
 * E2E browser must use the same communication runtime as
 * the production browser runtime.
 *
 * This registers:
 *
 *   GET_CONTENT
 *   GET_RUNTIME
 *   GET_FILE_EVIDENCE
 *   GET_EVIDENCE_BUNDLE
 *   GET_EVIDENCE_MANIFEST
 *   GET_DASHBOARD_SNAPSHOT
 *   ...
 *
 * and creates the canonical:
 *
 *   window.__MYSTICOS_COUNCIL_CONSULT__
 *
 * bridge.
 * ============================================================
 */

await bootCommunication();

console.log(
  "=== MYSTICOS COUNCIL BRIDGE READY ===",
  typeof (
    window as any
  ).__MYSTICOS_COUNCIL_CONSULT__,
);
