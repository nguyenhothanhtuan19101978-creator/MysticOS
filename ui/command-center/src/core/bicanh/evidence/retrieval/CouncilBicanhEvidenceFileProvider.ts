export interface CouncilBicanhEvidenceFileProvider {

  capture(
    resource: string,
  ):
    Promise<{
      available: boolean;
      resource: string;
      content: string | null;
      capturedAt: string;
    }>;

}
