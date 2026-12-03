import {
    NORTHERN_XSMB_PRIZE_LAYOUT_V1,
    NORTHERN_XSMB_RESULT_SCHEMA_VERSION,
    type NorthernXsmbPrizeTierId,
    type NorthernXsmbResultCandidate
} from "../../contracts/NorthernXsmbResultContracts";

export const XOSOMB_CANDIDATE_SOURCE_ID = "xosomb-candidate" as const;

export interface NorthernXsmbHtmlSnapshot {
    readonly sourceRecordId: string;
    /** SHA-256 digest of the exact immutable HTML bytes, supplied by the vault. */
    readonly contentHash: string;
    readonly retrievedAt: string;
}

export type NorthernXsmbParseErrorCode =
    | "DOM_PARSER_UNAVAILABLE"
    | "INVALID_HTML"
    | "XSMB_DRAW_DATE_NOT_FOUND"
    | "XSMB_RESULT_TABLE_NOT_FOUND"
    | "XSMB_DUPLICATE_PRIZE_TIER"
    | "XSMB_PRIZE_TIER_MISSING"
    | "XSMB_PRIZE_CARDINALITY_MISMATCH"
    | "XSMB_PRIZE_VALUE_INVALID"
    | "INVALID_SOURCE_SNAPSHOT";

export class NorthernXsmbParseError extends Error {
    readonly code: NorthernXsmbParseErrorCode;

    constructor(code: NorthernXsmbParseErrorCode, message: string) {
        super(message);
        this.name = "NorthernXsmbParseError";
        this.code = code;
    }
}

const HASH_PATTERN = /^sha256:[a-f0-9]{64}$/;
const OFFSET_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/;
const SOURCE_ID_PATTERN = /^[a-z0-9][a-z0-9._-]{0,99}$/i;

function normalizeLabel(value: string): string {
    return value.replace(/\s+/g, "").normalize("NFC").toLocaleUpperCase("vi-VN");
}

function parseLocalDate(dayText: string, monthText: string, yearText: string): string {
    const day = Number(dayText);
    const month = Number(monthText);
    const year = Number(yearText);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
        throw new NorthernXsmbParseError("INVALID_HTML", "XSMB result heading contains an invalid local draw date.");
    }
    return [String(year).padStart(4, "0"), String(month).padStart(2, "0"), String(day).padStart(2, "0")].join("-");
}

function extractDrawDate(document: Document): string {
    for (const heading of Array.from(document.querySelectorAll("h1, h2, h3"))) {
        const headingText = heading.textContent ?? "";
        if (!/\b(?:XSMB|SXMB|XSTD|XSHN)\b/i.test(headingText)) continue;
        const match = /(\d{1,2})-(\d{1,2})-(\d{4})/.exec(headingText);
        if (match) return parseLocalDate(match[1], match[2], match[3]);
    }
    throw new NorthernXsmbParseError("XSMB_DRAW_DATE_NOT_FOUND", "Could not identify a local XSMB draw date from a result heading.");
}

function extractCellValues(cell: Element): string[] {
    const numericLeaves = Array.from(cell.querySelectorAll("*"))
        .filter(element => element.children.length === 0)
        .map(element => (element.textContent ?? "").trim())
        .filter(value => /^\d+$/.test(value));
    if (numericLeaves.length > 0) return numericLeaves;
    return (cell.textContent ?? "").match(/\d+/g) ?? [];
}

function extractRows(document: Document): Map<string, string[]> {
    const expectedLabels = new Set(NORTHERN_XSMB_PRIZE_LAYOUT_V1.map(tier => normalizeLabel(tier.sourceLabel)));
    const rows = new Map<string, string[]>();
    for (const table of Array.from(document.querySelectorAll("table"))) {
        for (const row of Array.from(table.querySelectorAll("tr"))) {
            const cells = Array.from(row.querySelectorAll(":scope > th, :scope > td"));
            if (cells.length < 2) continue;
            const label = normalizeLabel(cells[0].textContent ?? "");
            if (!expectedLabels.has(label)) continue;
            if (rows.has(label)) {
                throw new NorthernXsmbParseError("XSMB_DUPLICATE_PRIZE_TIER", "XSMB result table contains duplicate " + label + " rows.");
            }
            rows.set(label, cells.slice(1).flatMap(extractCellValues));
        }
    }
    return rows;
}

function extractSpecialTicketSymbol(document: Document): string | undefined {
    for (const table of Array.from(document.querySelectorAll("table"))) {
        for (const row of Array.from(table.querySelectorAll("tr"))) {
            const cells = Array.from(row.querySelectorAll(":scope > th, :scope > td"));
            if (cells.length < 2 || normalizeLabel(cells[0].textContent ?? "") !== normalizeLabel("Mã ĐB")) continue;
            const value = (cells.slice(1).map(cell => (cell.textContent ?? "").trim()).join(" ").match(/[0-9A-Za-z]+/g) ?? []).join("");
            return value || undefined;
        }
    }
    return undefined;
}

/**
 * Parses an already-captured, synthetic-or-vault-provided HTML snapshot.
 * It performs no network access, computes no digest, approves no publisher,
 * and returns only a pending candidate (never a RegionalLotteryDraw).
 */
export function parseNorthernXsmbHtml(
    html: string,
    snapshot: NorthernXsmbHtmlSnapshot
): NorthernXsmbResultCandidate {
    if (typeof html !== "string" || !html.trim()) {
        throw new NorthernXsmbParseError("INVALID_HTML", "HTML snapshot must be a non-empty string.");
    }
    if (!snapshot || typeof snapshot.sourceRecordId !== "string" || !SOURCE_ID_PATTERN.test(snapshot.sourceRecordId) ||
        typeof snapshot.contentHash !== "string" || !HASH_PATTERN.test(snapshot.contentHash) ||
        typeof snapshot.retrievedAt !== "string" || !OFFSET_TIMESTAMP_PATTERN.test(snapshot.retrievedAt) ||
        !Number.isFinite(Date.parse(snapshot.retrievedAt))) {
        throw new NorthernXsmbParseError("INVALID_SOURCE_SNAPSHOT", "A snapshot ID, SHA-256 digest and timezone-aware retrieval timestamp are required.");
    }
    if (typeof DOMParser === "undefined") {
        throw new NorthernXsmbParseError("DOM_PARSER_UNAVAILABLE", "DOMParser is unavailable in this runtime.");
    }

    const document = new DOMParser().parseFromString(html, "text/html");
    if (!document.documentElement || document.querySelector("parsererror")) {
        throw new NorthernXsmbParseError("INVALID_HTML", "HTML snapshot could not be parsed.");
    }

    const drawDate = extractDrawDate(document);
    const rows = extractRows(document);
    if (rows.size === 0) {
        throw new NorthernXsmbParseError("XSMB_RESULT_TABLE_NOT_FOUND", "No Northern XSMB prize rows were found.");
    }

    const prizes = NORTHERN_XSMB_PRIZE_LAYOUT_V1.map(definition => {
        const label = normalizeLabel(definition.sourceLabel);
        const values = rows.get(label);
        if (!values) {
            throw new NorthernXsmbParseError("XSMB_PRIZE_TIER_MISSING", "XSMB result table is missing " + definition.sourceLabel + ".");
        }
        if (values.length !== definition.resultCount) {
            throw new NorthernXsmbParseError("XSMB_PRIZE_CARDINALITY_MISMATCH", definition.sourceLabel + " requires " + definition.resultCount + " values; received " + values.length + ".");
        }
        if (values.some(value => value.length !== definition.digitLength)) {
            throw new NorthernXsmbParseError("XSMB_PRIZE_VALUE_INVALID", definition.sourceLabel + " contains a value that is not exactly " + definition.digitLength + " digits.");
        }
        return Object.freeze({
            tierId: definition.tierId as NorthernXsmbPrizeTierId,
            sourceLabel: definition.sourceLabel,
            values: Object.freeze([...values])
        });
    });

    return Object.freeze({
        schemaVersion: NORTHERN_XSMB_RESULT_SCHEMA_VERSION,
        lotteryTypeId: "xsmb",
        drawDate,
        prizes: Object.freeze(prizes),
        ...(extractSpecialTicketSymbol(document) ? { specialTicketSymbol: extractSpecialTicketSymbol(document) } : {}),
        source: Object.freeze({
            sourceId: XOSOMB_CANDIDATE_SOURCE_ID,
            sourceRecordId: snapshot.sourceRecordId,
            contentHash: snapshot.contentHash,
            retrievedAt: snapshot.retrievedAt,
            publisherVerification: "unverified",
            reviewStatus: "pending_review"
        }),
        status: "pending"
    });
}
