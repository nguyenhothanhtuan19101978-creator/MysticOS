import {
  existsSync,
  readdirSync,
  readFileSync,
} from "fs";

import {
  relative,
  resolve,
} from "path";

import type {
  CouncilBicanhCodeEvidence,
  CouncilBicanhCodeEvidenceResult,
} from "./CouncilBicanhCodeEvidenceContract.js";

import type {
  CouncilBicanhCodeEvidenceProvider,
} from "./CouncilBicanhCodeEvidenceProvider.js";

const SOURCE_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
]);

const IGNORED_DIRECTORIES = new Set([
  ".git",
  ".worktrees",
  "node_modules",
  "dist",
  "build",
  "coverage",
]);

const MAX_RESULTS = 8;
const MAX_FILE_BYTES = 256 * 1024;
const MAX_EVIDENCE_BYTES = 32 * 1024;

export class NodeCouncilBicanhCodeEvidenceProvider
  implements CouncilBicanhCodeEvidenceProvider {

  capture(
    question: string,
  ): CouncilBicanhCodeEvidence {

    const capturedAt =
      new Date().toISOString();

    const root =
      resolve(process.cwd());

    if (!existsSync(root)) {
      return {
        kind: "COUNCIL_BICANH_CODE_EVIDENCE",
        available: false,
        question,
        root,
        capturedAt,
        results: [],
      };
    }

    const terms =
      this.extractTerms(question);

    const exactCandidates =
      this.findExactFileCandidates(
        root,
        terms,
      );

    const results:
      CouncilBicanhCodeEvidenceResult[] = [
        ...exactCandidates,
      ];

    this.walkForContentMatches(
      root,
      root,
      terms,
      results,
    );

    const deduplicatedResults =
      this.deduplicateResults(
        results,
      ).slice(
        0,
        MAX_RESULTS,
      );

    return {
      kind: "COUNCIL_BICANH_CODE_EVIDENCE",
      available:
        deduplicatedResults.length > 0,
      question,
      root,
      capturedAt,
      results:
        deduplicatedResults,
    };
  }

  private findExactFileCandidates(
    root: string,
    terms: readonly string[],
  ): CouncilBicanhCodeEvidenceResult[] {

    const candidates:
      CouncilBicanhCodeEvidenceResult[] = [];

    const targetTerms =
      terms.filter(
        term =>
          term.length >= 5,
      );

    this.findExactFiles(
      root,
      root,
      targetTerms,
      candidates,
    );

    return candidates;
  }

  private findExactFiles(
    root: string,
    directory: string,
    terms: readonly string[],
    candidates: CouncilBicanhCodeEvidenceResult[],
  ): void {

    if (
      candidates.length >= MAX_RESULTS
    ) {
      return;
    }

    let entries;

    try {
      entries =
        readdirSync(
          directory,
          { withFileTypes: true },
        );
    } catch {
      return;
    }

    for (const entry of entries) {

      if (
        candidates.length >= MAX_RESULTS
      ) {
        return;
      }

      if (entry.isDirectory()) {

        if (
          IGNORED_DIRECTORIES.has(
            entry.name,
          )
        ) {
          continue;
        }

        this.findExactFiles(
          root,
          resolve(
            directory,
            entry.name,
          ),
          terms,
          candidates,
        );

        continue;
      }

      if (!entry.isFile()) {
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

      const lowerName =
        entry.name.toLowerCase();

      const exactMatch =
        terms.some(
          term =>
            lowerName === `${term}.ts` ||
            lowerName === `${term}.tsx` ||
            lowerName === `${term}.js` ||
            lowerName === `${term}.jsx`,
        );

      if (!exactMatch) {
        continue;
      }

      const file =
        resolve(
          directory,
          entry.name,
        );

      let content: string;

      try {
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

      const matchedTerms =
        terms.filter(
          term =>
            lowerName.includes(term) ||
            content
              .toLowerCase()
              .includes(term),
        );

      candidates.push({
        path:
          relative(
            root,
            file,
          ).replaceAll("\\", "/"),

        name:
          entry.name,

        matchedTerms,

        content:
          content.slice(
            0,
            MAX_EVIDENCE_BYTES,
          ),
      });
    }
  }

  private walkForContentMatches(
    root: string,
    directory: string,
    terms: readonly string[],
    results: CouncilBicanhCodeEvidenceResult[],
  ): void {

    if (
      results.length >= MAX_RESULTS
    ) {
      return;
    }

    let entries;

    try {
      entries =
        readdirSync(
          directory,
          { withFileTypes: true },
        );
    } catch {
      return;
    }

    for (const entry of entries) {

      if (
        results.length >= MAX_RESULTS
      ) {
        return;
      }

      if (entry.isDirectory()) {

        if (
          IGNORED_DIRECTORIES.has(
            entry.name,
          )
        ) {
          continue;
        }

        this.walkForContentMatches(
          root,
          resolve(
            directory,
            entry.name,
          ),
          terms,
          results,
        );

        continue;
      }

      if (!entry.isFile()) {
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

      let content: string;

      try {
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
            lowerContent.includes(term) ||
            lowerName.includes(term),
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
          ).replaceAll("\\", "/"),

        name:
          entry.name,

        matchedTerms,

        content:
          content.slice(
            0,
            MAX_EVIDENCE_BYTES,
          ),
      });
    }
  }

  private deduplicateResults(
    results: readonly CouncilBicanhCodeEvidenceResult[],
  ): CouncilBicanhCodeEvidenceResult[] {

    const seen =
      new Set<string>();

    const deduplicated:
      CouncilBicanhCodeEvidenceResult[] = [];

    for (const result of results) {

      const key =
        result.path
          .toLowerCase();

      if (
        seen.has(key)
      ) {
        continue;
      }

      seen.add(key);
      deduplicated.push(result);
    }

    return deduplicated;
  }

  private extractTerms(
    question: string,
  ): readonly string[] {

    return [
      ...new Set(
        question
          .match(
            /[A-Za-z_$][A-Za-z0-9_$.-]{2,}/g,
          )
          ?.map(
            term =>
              term.toLowerCase(),
          )
          ?? [],
      ),
    ].slice(0, 12);
  }
}

