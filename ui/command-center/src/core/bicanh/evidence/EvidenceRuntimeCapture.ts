import { BrowserEvidenceRuntimeSource } from "./runtime/BrowserEvidenceRuntimeSource";

export function captureCurrentEvidenceRuntime() {
  return new BrowserEvidenceRuntimeSource().capture();
}
