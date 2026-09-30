import { readFile } from "node:fs/promises";
import path from "node:path";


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
      globalThis.location?.origin ??
      "http://localhost:5173";


    const resolvedResource =
      resource.startsWith("http://") ||
      resource.startsWith("https://")
        ? resource
        : new URL(
            resource,
            baseOrigin,
          ).toString();


    console.log(
      "=== BICANH FILE PROVIDER DIAGNOSTIC ===",
      JSON.stringify(
        {
          resource,
          baseOrigin,
          resolvedResource,
        },
        null,
        2,
      ),
    );



    try {


      /*
       * ==========================================================
       * NODE / VITEST LOCAL EVIDENCE FALLBACK
       *
       * evidence/MCK-xxx.txt
       *        ↓
       * projectRoot/evidence/MCK-xxx.txt
       *
       * ==========================================================
       */

      if (
        typeof process !== "undefined" &&
        process.versions?.node
      ) {

        const filename =
          path.basename(resource);


        const localEvidencePath =
          path.resolve(
            process.cwd(),
            "evidence",
            filename,
          );


        try {

          const content =
            await readFile(
              localEvidencePath,
              "utf8",
            );


          console.log(
            "=== BICANH FILE PROVIDER LOCAL CAPTURED ===",
            JSON.stringify(
              {
                resource,
                localEvidencePath,
                size:
                  content.length,
              },
              null,
              2,
            ),
          );


          return {

            available:
              true,

            resource,

            content,

            capturedAt,

          };


        } catch {

          console.log(
            "=== BICANH LOCAL EVIDENCE NOT FOUND ===",
            JSON.stringify(
              {
                localEvidencePath,
              },
              null,
              2,
            ),
          );

        }

      }



      /*
       * ==========================================================
       * BROWSER HTTP PROVIDER
       * ==========================================================
       */


      const response =
        await fetch(
          resolvedResource,
        );


      if (!response.ok) {


        console.log(
          "=== BICANH FILE PROVIDER HTTP FAILURE ===",
          JSON.stringify(
            {
              resource,
              resolvedResource,
              status:
                response.status,
              statusText:
                response.statusText,
            },
            null,
            2,
          ),
        );


        return {

          available:
            false,

          resource,

          content:
            null,

          capturedAt,

        };

      }



      const contentType =
        response.headers.get(
          "content-type",
        ) ?? "";



      const requestedPath =
        new URL(
          resolvedResource,
        ).pathname;



      if (
        contentType.includes(
          "text/html",
        ) &&
        /\.[^/]+$/.test(
          requestedPath,
        )
      ) {


        console.log(
          "=== BICANH FILE PROVIDER HTML FALLBACK ===",
          JSON.stringify(
            {
              resource,
              resolvedResource,
              contentType,
              requestedPath,
            },
            null,
            2,
          ),
        );


        return {

          available:
            false,

          resource,

          content:
            null,

          capturedAt,

        };

      }



      const content =
        await response.text();



      console.log(
        "=== BICANH FILE PROVIDER CAPTURED ===",
        JSON.stringify(
          {
            resource,
            resolvedResource,
            contentType,
            size:
              content.length,
          },
          null,
          2,
        ),
      );



      return {

        available:
          true,

        resource,

        content,

        capturedAt,

      };


    } catch (error) {


      console.log(
        "=== BICANH FILE PROVIDER ERROR ===",
        JSON.stringify(
          {
            resource,
            baseOrigin,
            resolvedResource,
            error:
              error instanceof Error
                ? error.message
                : String(error),
          },
          null,
          2,
        ),
      );


      return {

        available:
          false,

        resource,

        content:
          null,

        capturedAt,

      };

    }

  }

}