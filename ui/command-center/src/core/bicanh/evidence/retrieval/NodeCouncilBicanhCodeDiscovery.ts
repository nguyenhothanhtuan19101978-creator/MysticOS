import {
  existsSync,
  readdirSync,
  readFileSync,
} from "fs";

import {
  resolve,
  relative,
} from "path";

import type {
  CouncilBicanhCodeDiscoveryRequest,
  CouncilBicanhCodeDiscoveryResponse,
} from "./CouncilBicanhCodeDiscoveryContract.js";


const SOURCE_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
]);


const IGNORED_DIRECTORIES = new Set([
  ".git",
  "node_modules",
  "dist",
  "build",
  "coverage",
]);


const MAX_FILE_BYTES =
  512 * 1024;


/*
 * Internal mutable accumulator.
 *
 * The public response contract may expose readonly results,
 * but discovery needs a mutable collection while walking files.
 */
type MutableCodeDiscoveryResults =
  CouncilBicanhCodeDiscoveryResponse["results"][number][];


export class NodeCouncilBicanhCodeDiscovery {


  discover(
    request: CouncilBicanhCodeDiscoveryRequest,
  ): CouncilBicanhCodeDiscoveryResponse {

    const discoveredAt =
      new Date().toISOString();


    const root =
      resolve(
        process.cwd(),
        request.root ?? ".",
      );


    const maxResults =
      request.maxResults ?? 12;


    if (!existsSync(root)) {

      return {

        available:
          false,

        root,

        results:
          [],

        discoveredAt,

      };

    }


    const terms =
      this.extractTerms(
        request.question,
      );


    const results:
      MutableCodeDiscoveryResults =
        [];


    this.walk(
      root,
      root,
      terms,
      maxResults,
      results,
    );


    return {

      available:
        results.length > 0,

      root,

      results,

      discoveredAt,

    };

  }


  private walk(
    root: string,
    directory: string,
    terms: readonly string[],
    maxResults: number,
    results: MutableCodeDiscoveryResults,
  ): void {

    if (
      results.length >=
      maxResults
    ) {

      return;

    }


    let entries;

    try {

      entries =
        readdirSync(
          directory,
          {
            withFileTypes:
              true,
          },
        );

    } catch {

      return;

    }


    for (
      const entry of entries
    ) {

      if (
        results.length >=
        maxResults
      ) {

        return;

      }


      if (
        entry.isDirectory() &&
        !IGNORED_DIRECTORIES.has(
          entry.name,
        )
      ) {

        this.walk(
          root,
          resolve(
            directory,
            entry.name,
          ),
          terms,
          maxResults,
          results,
        );


        continue;

      }


      if (
        !entry.isFile()
      ) {

        continue;

      }


      const extension =
        entry.name.slice(
          entry.name.lastIndexOf("."),
        );


      if (
        !SOURCE_EXTENSIONS.has(
          extension,
        )
      ) {

        continue;

      }


      const file =
        resolve(
          directory,
          entry.name,
        );


      let content:
        string;


      try {

        const size =
          readdirSync(
            directory,
            {
              withFileTypes:
                true,
            },
          ).find(
            item =>
              item.name ===
              entry.name,
          );


        if (!size) {

          continue;

        }


        content =
          readFileSync(
            file,
            "utf-8",
          ).slice(
            0,
            MAX_FILE_BYTES,
          );

      } catch {

        continue;

      }


      const lowerContent =
        content.toLowerCase();


      const lowerName =
        entry.name.toLowerCase();


      const matchedTerms =
        terms.filter(
          term =>
            lowerContent.includes(
              term,
            ) ||
            lowerName.includes(
              term,
            ),
        );


      if (
        matchedTerms.length === 0
      ) {

        continue;

      }


      results.push({

        path:
          relative(
            root,
            file,
          ).replaceAll(
            "\\",
            "/",
          ),


        name:
          entry.name,


        matchedTerms,

      });

    }

  }


  private extractTerms(
    question: string,
  ): readonly string[] {

    return [

      ...new Set(

        question
          .toLowerCase()
          .match(
            /[a-zA-Z_$][a-zA-Z0-9_$.-]{2,}/g,
          )
          ?? [],

      ),

    ].slice(
      0,
      12,
    );

  }

}