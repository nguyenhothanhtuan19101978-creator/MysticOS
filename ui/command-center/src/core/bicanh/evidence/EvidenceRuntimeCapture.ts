import { BrowserEvidenceRuntimeSource } from "./runtime/BrowserEvidenceRuntimeSource.js";

export function captureCurrentEvidenceRuntime() {
  return new BrowserEvidenceRuntimeSource().capture();
}
