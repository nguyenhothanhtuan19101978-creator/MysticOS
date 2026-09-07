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


export class BrowserCouncilBicanhEvidenceFileProvider
  implements CouncilBicanhEvidenceFileProvider {


  async capture(
    resource: string,
  ) {

    const capturedAt =
      new Date().toISOString();


    const baseOrigin =
      typeof globalThis.location !== "undefined" &&
      globalThis.location.origin &&
      globalThis.location.origin !== "null"
        ? globalThis.location.origin
       : "http://localhost:5173";


    const resolvedResource =
      resource.startsWith("http://") ||
      resource.startsWith("https://")
        ? resource
        : new URL(
            resource,
            baseOrigin,
          ).toString();


    try {

      const response =
        await fetch(
          resolvedResource,
        );


      if (!response.ok) {

        return {

          available:
            false,

          resource:

            resource,

          content:
            null,

          capturedAt,

        };

      }
      const contentType =
  response.headers.get("content-type") ?? "";

const requestedPath =
  new URL(resolvedResource).pathname;

if (
  contentType.includes("text/html") &&
  /\.[^/]+$/.test(requestedPath)
) {
  return {
    available: false,
    resource,
    content: null,
    capturedAt,
  };
}

      const content =
        await response.text();


      return {

        available:
          true,

        resource:

          resource,

        content,

        capturedAt,

      };

    } catch {

      return {

        available:
          false,

        resource:

          resource,

        content:
          null,

        capturedAt,

      };

    }

  }

}