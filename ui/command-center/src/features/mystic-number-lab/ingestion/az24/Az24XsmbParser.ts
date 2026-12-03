export { AZ24_XSMB_PARSER_ID, AZ24_XSMB_PARSER_VERSION } from "../../contracts/LotteryDrawResultCaptureContracts";
export const AZ24_XSMB_SOURCE_URL = "https://az24.vn/xsmb-sxmb-xo-so-mien-bac.html" as const;
export const AZ24_XSMB_SOURCE_ID = "az24-xsmb" as const;

export type Az24PrizeTierId = "special" | "first" | "second" | "third" | "fourth" | "fifth" | "sixth" | "seventh";

export interface Az24PrizeTier {
    readonly tierId: Az24PrizeTierId;
    readonly sourceLabel: string;
    readonly values: readonly string[];
}

export interface Az24SourceSnapshot {
    readonly sourceRecordId: string;
    readonly contentHash: string;
    /** Timestamp of the captured bytes, with an explicit timezone. */
    readonly retrievedAt: string;
}

export interface Az24XsmbCandidate {
    readonly schemaVersion: 1;
    readonly drawId: string;
    readonly lotteryCode: "xsmb";
    readonly drawDate: string;
    readonly prizes: readonly Az24PrizeTier[];
    readonly source: {
        readonly sourceId: typeof AZ24_XSMB_SOURCE_ID;
        readonly authority: "secondary";
        readonly sourceUrl: typeof AZ24_XSMB_SOURCE_URL;
        readonly sourceRecordId: string;
        readonly contentHash: string;
        readonly retrievedAt: string;
    };
    /** Parser output is never domain validation or source approval. */
    readonly reviewStatus: "pending_review";
}

export type Az24ParseErrorCode =
    | "DOM_PARSER_UNAVAILABLE"
    | "INVALID_HTML"
    | "XSMB_DRAW_DATE_NOT_FOUND"
    | "XSMB_RESULT_TABLE_NOT_FOUND"
    | "XSMB_DUPLICATE_PRIZE_TIER"
    | "XSMB_PRIZE_TIER_MISSING"
    | "XSMB_PRIZE_CARDINALITY_MISMATCH"
    | "XSMB_PRIZE_VALUE_INVALID"
    | "INVALID_SOURCE_SNAPSHOT";

export class Az24XsmbParseError extends Error {
    readonly code: Az24ParseErrorCode;

    constructor(code: Az24ParseErrorCode, message: string) {
        super(message);
        this.name = "Az24XsmbParseError";
        this.code = code;
    }
}

const TIER_DEFINITIONS: readonly {
    readonly sourceLabel: string;
    readonly tierId: Az24PrizeTierId;
    readonly count: number;
    readonly digits: number;
}[] = [
    { sourceLabel: "ĐB", tierId: "special", count: 1, digits: 5 },
    { sourceLabel: "G1", tierId: "first", count: 1, digits: 5 },
    { sourceLabel: "G2", tierId: "second", count: 2, digits: 5 },
    { sourceLabel: "G3", tierId: "third", count: 6, digits: 5 },
    { sourceLabel: "G4", tierId: "fourth", count: 4, digits: 4 },
    { sourceLabel: "G5", tierId: "fifth", count: 6, digits: 4 },
    { sourceLabel: "G6", tierId: "sixth", count: 3, digits: 3 },
    { sourceLabel: "G7", tierId: "seventh", count: 4, digits: 2 }
];

const HASH_PATTERN = /^sha256:[a-f0-9]{64}$/;
const OFFSET_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/;

function normalizeLabel(value: string): string {
    return value.replace(/\s+/g, "").normalize("NFC").toLocaleUpperCase("vi-VN");
}

function extractDrawDate(document: Document): string {
    const headings = Array.from(document.querySelectorAll("h1, h2, h3"));
    for (const heading of headings) {
        const text = heading.textContent ?? "";
        if (!/\b(?:XSMB|SXMB|XSTD|XSHN)\b/i.test(text)) continue;
        const match = /(\d{1,2})-(\d{1,2})-(\d{4})/.exec(text);
        if (!match) continue;
        const day = Number(match[1]);
        const month = Number(match[2]);
        const year = Number(match[3]);
        const date = new Date(Date.UTC(year, month - 1, day));
        if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
            throw new Az24XsmbParseError("INVALID_HTML", "AZ24 XSMB heading contains an invalid draw date.");
        }
        return [String(year).padStart(4, "0"), String(month).padStart(2, "0"), String(day).padStart(2, "0")].join("-");
    }
    throw new Az24XsmbParseError("XSMB_DRAW_DATE_NOT_FOUND", "Could not identify an XSMB draw date from a result heading.");
}

function extractCellValues(cell: Element): string[] {
    // Adjacent result elements can have no whitespace between them in textContent.
    // Read numeric leaf elements separately before falling back to delimited text.
    const numericLeaves = Array.from(cell.querySelectorAll("*"))
        .filter(element => element.children.length === 0)
        .map(element => (element.textContent ?? "").trim())
        .filter(value => /^\d+$/.test(value));
    if (numericLeaves.length > 0) return numericLeaves;
    return (cell.textContent ?? "").match(/\d+/g) ?? [];
}

function extractPrizeRows(document: Document): Map<string, string[]> {
    const rows = new Map<string, string[]>();
    for (const table of Array.from(document.querySelectorAll("table"))) {
        for (const row of Array.from(table.querySelectorAll("tr"))) {
            const cells = Array.from(row.querySelectorAll(":scope > th, :scope > td"));
            if (cells.length < 2) continue;
            const label = normalizeLabel(cells[0].textContent ?? "");
            if (!TIER_DEFINITIONS.some(tier => normalizeLabel(tier.sourceLabel) === label)) continue;
            if (rows.has(label)) {
                throw new Az24XsmbParseError("XSMB_DUPLICATE_PRIZE_TIER", "AZ24 result table contains a duplicate " + label + " row.");
            }
            const values = cells.slice(1).flatMap(extractCellValues);
            rows.set(label, values);
        }
    }
    return rows;
}

/**
 * Parses an already-captured AZ24 XSMB HTML snapshot.
 *
 * This function performs no network access, does not compute the raw-byte digest,
 * and deliberately does not construct RegionalLotteryDraw because AZ24 is a
 * secondary source and cannot establish issuer/station/issuance identity.
 */
export function parseAz24XsmbHtml(
    html: string,
    snapshot: Az24SourceSnapshot
): Az24XsmbCandidate {
    if (typeof html !== "string" || !html.trim()) {
        throw new Az24XsmbParseError("INVALID_HTML", "HTML snapshot must be a non-empty string.");
    }
    if (!snapshot || typeof snapshot.sourceRecordId !== "string" || !/^[a-z0-9][a-z0-9._-]{0,99}$/i.test(snapshot.sourceRecordId) ||
        typeof snapshot.contentHash !== "string" || !HASH_PATTERN.test(snapshot.contentHash) ||
        typeof snapshot.retrievedAt !== "string" || !OFFSET_TIMESTAMP_PATTERN.test(snapshot.retrievedAt) ||
        !Number.isFinite(Date.parse(snapshot.retrievedAt))) {
        throw new Az24XsmbParseError("INVALID_SOURCE_SNAPSHOT", "A valid immutable snapshot ID, SHA-256 and timezone-aware retrieval timestamp are required.");
    }
    if (typeof DOMParser === "undefined") {
        throw new Az24XsmbParseError("DOM_PARSER_UNAVAILABLE", "DOMParser is unavailable in this runtime.");
    }

    const document = new DOMParser().parseFromString(html, "text/html");
    if (!document.documentElement || document.querySelector("parsererror")) {
        throw new Az24XsmbParseError("INVALID_HTML", "HTML snapshot could not be parsed.");
    }
    const drawDate = extractDrawDate(document);
    const rows = extractPrizeRows(document);
    if (rows.size === 0) {
        throw new Az24XsmbParseError("XSMB_RESULT_TABLE_NOT_FOUND", "No XSMB prize result rows were found.");
    }

    const prizes: Az24PrizeTier[] = TIER_DEFINITIONS.map(tier => {
        const label = normalizeLabel(tier.sourceLabel);
        const values = rows.get(label);
        if (!values) {
            throw new Az24XsmbParseError("XSMB_PRIZE_TIER_MISSING", "AZ24 result table is missing " + tier.sourceLabel + ".");
        }
        if (values.length !== tier.count) {
            throw new Az24XsmbParseError("XSMB_PRIZE_CARDINALITY_MISMATCH", tier.sourceLabel + " requires " + tier.count + " values; received " + values.length + ".");
        }
        if (values.some(value => value.length !== tier.digits)) {
            throw new Az24XsmbParseError("XSMB_PRIZE_VALUE_INVALID", tier.sourceLabel + " contains a value that is not exactly " + tier.digits + " digits.");
        }
        return Object.freeze({ tierId: tier.tierId, sourceLabel: tier.sourceLabel, values: Object.freeze([...values]) });
    });

    return Object.freeze({
        schemaVersion: 1,
        drawId: "az24-xsmb-" + drawDate,
        lotteryCode: "xsmb",
        drawDate,
        prizes: Object.freeze(prizes),
        source: Object.freeze({
            sourceId: AZ24_XSMB_SOURCE_ID,
            authority: "secondary",
            sourceUrl: AZ24_XSMB_SOURCE_URL,
            sourceRecordId: snapshot.sourceRecordId,
            contentHash: snapshot.contentHash,
            retrievedAt: snapshot.retrievedAt
        }),
        reviewStatus: "pending_review"
    });
}
