import { BrowserEvidenceContentSource } from "./content/BrowserEvidenceContentSource.js";

export function captureCurrentEvidenceContent() {
  const snapshot =
    new BrowserEvidenceContentSource()
      .capture();

  return {
    source:
      "BICANH" as const,

    capability:
      "GET_CONTENT" as const,

    /*
     * Evidence availability means that Bí Cảnh
     * successfully captured the current content snapshot.
     *
     * It must not depend on snapshot.elements.length.
     *
     * An empty/quiet DOM is still a valid observation.
     */
    available:
      snapshot !== null &&
      snapshot !== undefined,

    content:
      snapshot,

    retrievedAt:
      new Date().toISOString(),
  };
}