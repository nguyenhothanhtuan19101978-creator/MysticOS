import { BrowserEvidenceContentSource } from "./content/BrowserEvidenceContentSource";

export function captureCurrentEvidenceContent() {
  return new BrowserEvidenceContentSource().capture();
}
