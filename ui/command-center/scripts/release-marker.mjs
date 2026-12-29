export const MYSTICOS_RELEASE_MARKER_NAME = "mysticos-release-id";

const FULL_GIT_COMMIT_SHA = /^[a-f0-9]{40}$/i;

export function resolveMysticosReleaseId({ gitRevision, declaredRevision }) {
  if (
    typeof gitRevision !== "string" ||
    !FULL_GIT_COMMIT_SHA.test(gitRevision)
  ) {
    throw new Error(
      "A full 40-character Git commit SHA is required for the release ID.",
    );
  }

  const releaseId = gitRevision.toLowerCase();
  const declared =
    typeof declaredRevision === "string" ? declaredRevision.trim() : "";

  if (
    declared &&
    (!FULL_GIT_COMMIT_SHA.test(declared) ||
      declared.toLowerCase() !== releaseId)
  ) {
    throw new Error(
      "MYSTICOS_SOURCE_REVISION must match the checked-out Git commit SHA.",
    );
  }

  return releaseId;
}

export function injectMysticosReleaseMarker(html, releaseId) {
  if (
    typeof html !== "string" ||
    !FULL_GIT_COMMIT_SHA.test(releaseId)
  ) {
    throw new Error(
      "A valid HTML document and full Git commit SHA are required.",
    );
  }

  const markerPattern =
    /<meta\b[^>]*\bname\s*=\s*(["'])mysticos-release-id\1[^>]*>/i;
  if (markerPattern.test(html)) {
    throw new Error(
      "index.html already contains a mysticos-release-id marker.",
    );
  }

  const headTags = html.match(/<head\b[^>]*>/gi) ?? [];
  if (headTags.length !== 1) {
    throw new Error("index.html must contain exactly one head element.");
  }

  const marker = [
    `<meta name="${MYSTICOS_RELEASE_MARKER_NAME}"`,
    `content="${releaseId.toLowerCase()}" />`,
  ].join(" ");
  return html.replace(headTags[0], `${headTags[0]}\n    ${marker}`);
}
