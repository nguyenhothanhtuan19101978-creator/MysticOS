import { BrowserEvidenceContentSource } from "./content/BrowserEvidenceContentSource";

export function captureCurrentEvidenceContent() {

  const snapshot =
    new BrowserEvidenceContentSource()
      .capture();


  return {

    source:
      "BICANH",


    capability:
      "GET_CONTENT",


    available:
      snapshot.elements.length > 0,


    content:
      snapshot,


    retrievedAt:
      new Date().toISOString(),

  };
}