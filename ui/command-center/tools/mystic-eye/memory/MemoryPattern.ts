/**
 * Mystic Eye Memory Pattern
 *
 * MXA-EYE-008.A.3
 */

export interface MemoryPatternEntry {
    readonly category: string;
    readonly frequency: number;
    readonly signal: string;
}

export interface MemoryPatternSummary {
    readonly totalRecords: number;
    readonly patterns: readonly MemoryPatternEntry[];
}

export interface MemoryPattern {

    source:
        "MYSTIC_EYE";

    type:
        "MEMORY_PATTERN";

    pattern:
        MemoryPatternSummary;

    authority:
        "PERCEPTION_ONLY";

}