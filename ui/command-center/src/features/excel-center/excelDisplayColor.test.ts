import { describe, expect, it } from "vitest";

import { getExcelColor } from "./excelDisplayColor";

describe("Excel display color conversion", () => {
    it("uses the fallback for fully transparent ARGB values", () => {
        expect(getExcelColor({ argb: "00000000" }, "#ffffff")).toBe("#ffffff");
        expect(getExcelColor({ argb: "00112233" }, "#abcdef")).toBe("#abcdef");
    });

    it("preserves opaque black and other opaque RGB colors", () => {
        expect(getExcelColor({ argb: "FF000000" }, "#ffffff")).toBe("#000000");
        expect(getExcelColor({ argb: "FFFF0000" }, "#ffffff")).toBe("#FF0000");
        expect(getExcelColor({ argb: "00FF00" }, "#ffffff")).toBe("#00FF00");
    });

    it("retains partial alpha instead of making the color opaque", () => {
        expect(getExcelColor({ argb: "800000FF" }, "#ffffff")).toBe("rgba(0, 0, 255, 0.502)");
    });

    it("uses the fallback when the color has no supported ARGB value", () => {
        expect(getExcelColor(undefined, "#ffffff")).toBe("#ffffff");
        expect(getExcelColor({ indexed: 64 }, "#ffffff")).toBe("#ffffff");
    });
});
