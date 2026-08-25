export interface CouncilBicanhEvidenceFileProvider {

  capture(
    resource: string,
  ):
  {
    available: boolean;
    resource: string;
    content: string | null;
    capturedAt: string;
  };

}