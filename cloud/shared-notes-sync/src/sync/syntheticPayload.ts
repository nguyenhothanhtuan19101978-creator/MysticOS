export interface SyntheticNotePayload {
  schemaVersion: 1;
  protection: "synthetic-plaintext-v1";
  title: string;
  content: string;
}

export function encodeSyntheticNotePayload(input: {
  title: string;
  content: string;
}): string {
  return JSON.stringify({
    schemaVersion: 1,
    protection: "synthetic-plaintext-v1",
    title: input.title,
    content: input.content,
  } satisfies SyntheticNotePayload);
}

export function decodeSyntheticNotePayload(value: string): SyntheticNotePayload | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const record = parsed as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  const expected = ["content", "protection", "schemaVersion", "title"];
  if (keys.length !== expected.length || keys.some((key, index) => key !== expected[index])) return null;
  if (record.schemaVersion !== 1 || record.protection !== "synthetic-plaintext-v1") return null;
  if (typeof record.title !== "string" || typeof record.content !== "string") return null;
  return {
    schemaVersion: 1,
    protection: "synthetic-plaintext-v1",
    title: record.title,
    content: record.content,
  };
}
