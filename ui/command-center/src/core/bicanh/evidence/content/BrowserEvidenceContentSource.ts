import type {
  EvidenceContentElement,
  EvidenceContentSnapshot,
  EvidenceContentSource,
} from "./EvidenceContentContract.js";

const TEXT_SELECTOR =
  "h1,h2,h3,h4,h5,h6,p,button,a,input,textarea,select,[role='button'],[role='status'],[aria-label]";

function clean(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function classify(element: Element): EvidenceContentElement["kind"] {
  const tag = element.tagName.toLowerCase();
  const role = element.getAttribute("role");

  if (/^h[1-6]$/.test(tag)) return "heading";
  if (tag === "button" || role === "button") return "button";
  if (tag === "a") return "link";
  if (tag === "input" || tag === "textarea" || tag === "select") return "input";
  if (role === "status") return "status";
  if (tag === "p") return "paragraph";
  return "other";
}

function isVisible(element: Element): boolean {
  if (!(element instanceof HTMLElement)) return false;

  const style = window.getComputedStyle(element);

  return (
    style.display !== "none" &&
    style.visibility !== "hidden" &&
    Number(style.opacity) !== 0
  );
}

export class BrowserEvidenceContentSource implements EvidenceContentSource {
  capture(): EvidenceContentSnapshot {
    const elements: EvidenceContentElement[] = [];

    document.querySelectorAll(TEXT_SELECTOR).forEach((element) => {
      if (!isVisible(element)) return;

      const text = clean(
        element.textContent ||
          element.getAttribute("aria-label") ||
          (element instanceof HTMLInputElement ? element.value : ""),
      );

      if (!text) return;

      const role = element.getAttribute("role") ?? undefined;

      const accessibleName =
        element.getAttribute("aria-label") ??
        (element instanceof HTMLButtonElement
          ? clean(element.textContent)
          : undefined);

      elements.push({
        kind: classify(element),
        text,
        role,
        accessibleName,
      });
    });

    const headings = elements
      .filter((element) => element.kind === "heading")
      .map((element) => element.text);

    const interactive = elements.filter((element) =>
      ["button", "link", "input"].includes(element.kind),
    );

    return {
      capturedAt: new Date().toISOString(),

      source: {
        url: window.location.href,
        title: document.title,
        route: window.location.pathname,
      },

      visibleText: clean(
        elements
          .map((element) => element.text)
          .filter(Boolean)
          .join("\n"),
      ),

      headings,

      elements,

      counts: {
        headings: headings.length,
        interactive: interactive.length,
        totalElements: elements.length,
      },
    };
  }
}
