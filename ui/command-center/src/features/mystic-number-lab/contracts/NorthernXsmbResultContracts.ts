/**
 * Candidate contract for Northern regional XSMB result ingestion.
 *
 * This is a data-shape contract only. It does not approve a source, authenticate
 * a publisher, validate a draw, or authorize research activation.
 */
export const NORTHERN_XSMB_RESULT_SCHEMA_VERSION = 1 as const;

export type NorthernXsmbPrizeTierId =
    | "special"
    | "first"
    | "second"
    | "third"
    | "fourth"
    | "fifth"
    | "sixth"
    | "seventh";

export interface NorthernXsmbPrizeTierResult {
    readonly tierId: NorthernXsmbPrizeTierId;
    readonly sourceLabel: string;
    /** Exact published digit strings; never coerce to numbers. */
    readonly values: readonly string[];
}

export interface NorthernXsmbSourceProvenance {
    readonly sourceId: string;
    readonly sourceRecordId: string;
    /** SHA-256 of the exact immutable captured bytes. */
    readonly contentHash: string;
    readonly retrievedAt: string;
    /** Candidate publisher identity is unverified until a separate review. */
    readonly publisherVerification: "unverified" | "verified";
    readonly reviewStatus: "pending_review";
}

export interface NorthernXsmbResultCandidate {
    readonly schemaVersion: typeof NORTHERN_XSMB_RESULT_SCHEMA_VERSION;
    readonly lotteryTypeId: "xsmb";
    /** Local draw date, not retrieval date. */
    readonly drawDate: string;
    readonly prizes: readonly NorthernXsmbPrizeTierResult[];
    /**
     * The special ticket symbol is a separate field, not part of the five-digit
     * special-prize result. It may be absent when the source snapshot omits it.
     */
    readonly specialTicketSymbol?: string;
    readonly source: NorthernXsmbSourceProvenance;
    /** Candidate parser output is never a validated domain draw. */
    readonly status: "pending";
}

/** Northern regional prize layout from the reviewed rules, versioned independently. */
export const NORTHERN_XSMB_PRIZE_LAYOUT_V1 = [
    { tierId: "special", sourceLabel: "ĐB", resultCount: 1, digitLength: 5 },
    { tierId: "first", sourceLabel: "G1", resultCount: 1, digitLength: 5 },
    { tierId: "second", sourceLabel: "G2", resultCount: 2, digitLength: 5 },
    { tierId: "third", sourceLabel: "G3", resultCount: 6, digitLength: 5 },
    { tierId: "fourth", sourceLabel: "G4", resultCount: 4, digitLength: 4 },
    { tierId: "fifth", sourceLabel: "G5", resultCount: 6, digitLength: 4 },
    { tierId: "sixth", sourceLabel: "G6", resultCount: 3, digitLength: 3 },
    { tierId: "seventh", sourceLabel: "G7", resultCount: 4, digitLength: 2 }
] as const satisfies readonly {
    readonly tierId: NorthernXsmbPrizeTierId;
    readonly sourceLabel: string;
    readonly resultCount: number;
    readonly digitLength: number;
}[];
