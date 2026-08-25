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



export class BrowserCouncilBicanhEvidenceFileProvider
implements CouncilBicanhEvidenceFileProvider {


  capture(
    resource: string,
  ) {

    return {

      available: false,

      resource,

      content: null,

      capturedAt:
        new Date().toISOString(),

    };

  }

}