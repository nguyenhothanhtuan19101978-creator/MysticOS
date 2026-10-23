import type {
  CouncilBicanhCodeEvidence,
} from "./CouncilBicanhCodeEvidenceContract.js";

import type {
  CouncilBicanhCodeEvidenceProvider,
} from "./CouncilBicanhCodeEvidenceProvider.js";

export class BrowserCouncilBicanhCodeEvidenceProvider
  implements CouncilBicanhCodeEvidenceProvider {

  async capture(
    question: string,
  ): Promise<CouncilBicanhCodeEvidence> {

    const response =
      await fetch(
        "/__mysticos/council/code-evidence",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question,
          }),
        },
      );

    if (!response.ok) {
      throw new Error(
        `Code evidence bridge failed: ${response.status}`,
      );
    }

    const evidence =
      await response.json();

    return evidence as CouncilBicanhCodeEvidence;
  }
}