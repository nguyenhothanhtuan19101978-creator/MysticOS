export function isCouncilEvidenceRequest(
  question: string,
  kind: string,
): boolean {
  const normalized = question.toLowerCase();

  return (
    kind === "EVIDENCE" ||
    normalized.includes("evidence") ||
    normalized.includes("content") ||
    normalized.includes("nội dung") ||
    normalized.includes("bằng chứng")
  );
}
