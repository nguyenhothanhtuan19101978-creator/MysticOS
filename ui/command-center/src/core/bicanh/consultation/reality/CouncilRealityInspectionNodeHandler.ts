import type {
  IncomingMessage,
} from "node:http";

import type {
  BrowserRealityProofArtifact,
} from "../../evidence/artifact/BrowserRealityProofArtifactContract.js";

interface CouncilRealityInspectionHttpResponse {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(value: string): void;
}

export interface CouncilRealityInspectionArtifactProducer {
  produce(): Promise<BrowserRealityProofArtifact>;
}

export class CouncilRealityInspectionNodeHandler {
  private readonly producer:
    CouncilRealityInspectionArtifactProducer;

  constructor(
    producer:
      CouncilRealityInspectionArtifactProducer,
  ) {
    this.producer = producer;
  }

  async handle():
    Promise<BrowserRealityProofArtifact> {
    return await this.producer.produce();
  }

  async handleHttp(
  req: Pick<IncomingMessage, "method">,
  res: CouncilRealityInspectionHttpResponse,
): Promise<void> {
    if (req.method !== "POST") {
      res.statusCode = 405;
      res.setHeader(
        "Content-Type",
        "application/json",
      );
      res.end(
        JSON.stringify({
          error: "Method Not Allowed",
        }),
      );
      return;
    }

    try {
      const artifact =
        await this.handle();

      res.statusCode = 200;
      res.setHeader(
        "Content-Type",
        "application/json",
      );
      res.end(
        JSON.stringify(artifact),
      );
    } catch (error) {
      res.statusCode = 500;
      res.setHeader(
        "Content-Type",
        "application/json",
      );
      res.end(
        JSON.stringify({
          error:
            error instanceof Error
              ? error.message
              : "Reality inspection failed",
        }),
      );
    }
  }
}