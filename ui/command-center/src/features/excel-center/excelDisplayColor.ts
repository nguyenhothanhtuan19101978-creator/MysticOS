import type ExcelJS from "exceljs";

/**
 * Convert Excel ARGB colors to CSS without turning transparent colors
 * (for example 00000000) into opaque black.
 */
export function getExcelColor(
    color: Partial<ExcelJS.Color> | undefined,
    fallback: string
): string {
    const argb = color?.argb;
    if (typeof argb !== "string") return fallback;

    if (/^[0-9A-F]{8}$/i.test(argb)) {
        const alpha = Number.parseInt(argb.slice(0, 2), 16) / 255;
        if (alpha === 0) return fallback;

        const rgb = argb.slice(2);
        if (alpha < 1) {
            const red = Number.parseInt(rgb.slice(0, 2), 16);
            const green = Number.parseInt(rgb.slice(2, 4), 16);
            const blue = Number.parseInt(rgb.slice(4, 6), 16);
            return `rgba(${red}, ${green}, ${blue}, ${Number(alpha.toFixed(3))})`;
        }
        return `#${rgb}`;
    }

    if (/^[0-9A-F]{6}$/i.test(argb)) return `#${argb}`;
    return fallback;
}
