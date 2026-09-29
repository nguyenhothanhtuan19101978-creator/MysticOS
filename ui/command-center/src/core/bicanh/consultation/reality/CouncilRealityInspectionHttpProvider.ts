import type {
  BrowserRealityProofArtifact,
} from "../../evidence/artifact/BrowserRealityProofArtifactContract";

import type {
  CouncilRealityInspectionProvider,
} from "./CouncilRealityInspectionProvider";

export interface CouncilRealityInspectionHttpProviderOptions {
  readonly baseUrl?: string;
}

export class CouncilRealityInspectionHttpProvider
  implements CouncilRealityInspectionProvider
{
  private readonly endpoint: string;

  constructor(
    options: CouncilRealityInspectionHttpProviderOptions = {},
  ) {
    const baseUrl =
  options.baseUrl ??
  "http://127.0.0.1:5173";

    this.endpoint =
      `${baseUrl.replace(/\/$/, "")}/__mysticos/council/reality-inspection`;
  }

  async inspect(): Promise<BrowserRealityProofArtifact> {
    const startedAt =
      Date.now();

    console.log(
      "=== REALITY HTTP FETCH START ===",
      {
        endpoint:
          this.endpoint,
      },
    );

    const response =
      await fetch(
        this.endpoint,
        {
          method:
            "POST",

          headers:
          {
            "Content-Type":
              "application/json",
          },

          body:
            JSON.stringify({}),
        },
      );

    console.log(
      "=== REALITY HTTP FETCH RESPONSE ===",
      {
        status:
          response.status,

        elapsedMs:
          Date.now() - startedAt,
      },
    );


    if (!response.ok) {
      throw new Error(
        `Reality inspection request failed: ${response.status}`,
      );
    }


    const artifact =
      await response.json() as BrowserRealityProofArtifact;


    console.log(
      "=== REALITY HTTP FETCH COMPLETE ===",
      {
        elapsedMs:
          Date.now() - startedAt,

        valid:
          artifact.valid,
      },
    );


    return artifact;
  }
}