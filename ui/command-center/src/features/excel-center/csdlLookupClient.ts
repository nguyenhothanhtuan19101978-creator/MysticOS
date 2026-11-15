export interface CsdlLookupRequest {
  readonly sheetName: "CSDL";
  readonly range: string;
  readonly lookupValue: string | number | boolean;
  readonly columnIndex: number;
}

export interface CsdlLookupResult {
  readonly found: boolean;
  readonly value: unknown;
  readonly sourceRevision: string;
}

/**
 * Calls the same-origin reverse-proxy endpoint. The service credential is
 * injected by the trusted server-side proxy and must never enter browser code.
 */
export async function lookupCsdlValue(
  request: CsdlLookupRequest,
  signal?: AbortSignal,
): Promise<CsdlLookupResult> {
  const response = await fetch("/__mysticos/excel-csdl/lookup", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
    signal,
  });

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    const message =
      typeof payload === "object" && payload !== null &&
      "error" in payload && typeof payload.error === "string"
        ? payload.error
        : "CSDL lookup service is unavailable";
    throw new Error(message);
  }

  const result: unknown = await response.json();
  if (
    typeof result !== "object" || result === null ||
    typeof (result as { found?: unknown }).found !== "boolean" ||
    typeof (result as { sourceRevision?: unknown }).sourceRevision !== "string"
  ) {
    throw new Error("CSDL lookup service returned an invalid response");
  }

  const record = result as { found: boolean; value: unknown; sourceRevision: string };
  return {
    found: record.found,
    value: record.value,
    sourceRevision: record.sourceRevision,
  };
}
