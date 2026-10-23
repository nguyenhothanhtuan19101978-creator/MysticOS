export interface BrowserRealityProofArtifact {

  readonly kind:
    "BROWSER_REALITY_PROOF_ARTIFACT";

  readonly version:
    "1.0";

  readonly proofId:
    string;

  readonly valid:
    boolean;

  readonly source:
    "REAL_BROWSER_SCREENSHOT";

  readonly url:
    string;

  readonly title:
    string;

  readonly capturedAt:
    string;

  readonly content:
  {
    readonly visibleText:
      string;

    readonly headings:
      readonly string[];

    readonly counts:
    {
      readonly headings:
        number;

      readonly interactive:
        number;

      readonly totalElements:
        number;
    };
  };

  readonly viewport:
  {
    readonly width:
      number;

    readonly height:
      number;
  };

  readonly realityState:
    "OBSERVED";

  readonly confidence:
    "HIGH";

  readonly signals:
    readonly string[];

  readonly proof:
  {
    readonly screenshotPresent:
      boolean;

    readonly pngSignatureValid:
      boolean;

    readonly viewportValid:
      boolean;

    readonly browserRealityReachable:
      boolean;

    readonly evidenceAccepted:
      boolean;
  };
}


export interface BrowserRealityProofArtifactInput {

  readonly proofId:
    string;

  readonly url:
    string;

  readonly title:
    string;

  readonly capturedAt:
    string;

  readonly viewport:
  {
    readonly width:
      number;

    readonly height:
      number;
  };

  readonly content:
  {
    readonly visibleText:
      string;

    readonly headings:
      readonly string[];

    readonly counts:
    {
      readonly headings:
        number;

      readonly interactive:
        number;

      readonly totalElements:
        number;
    };
  };

  readonly signals:
    readonly string[];

  readonly screenshotPresent:
    boolean;

  readonly pngSignatureValid:
    boolean;

  readonly viewportValid:
    boolean;

  readonly browserRealityReachable:
    boolean;

  readonly evidenceAccepted:
    boolean;
}


export interface BrowserRealityProofArtifactBuilder {

  build(
    input:
      BrowserRealityProofArtifactInput,
  ):
    BrowserRealityProofArtifact;
}