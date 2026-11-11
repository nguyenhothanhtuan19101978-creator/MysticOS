import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { MysticOSExcelCenter } from "./MysticOSExcelCenter";

describe("MysticOSExcelCenter", () => {
    it("renders the import, export, and evidence-backed history areas", () => {
        render(<MysticOSExcelCenter onClose={vi.fn()} />);

        expect(screen.getByRole("heading", { name: "Excel Center" })).toBeTruthy();
        expect(screen.getByRole("heading", { name: "Import workbook" })).toBeTruthy();
        expect(screen.getByRole("heading", { name: "Export canonical snapshot" })).toBeTruthy();
        expect(screen.getByRole("heading", { name: "Exchange history" })).toBeTruthy();
        expect(screen.getByText("No exchange evidence recorded yet.")).toBeTruthy();
    });

    it("closes through the owning command surface callback", () => {
        const onClose = vi.fn();
        render(<MysticOSExcelCenter onClose={onClose} />);

        fireEvent.click(screen.getByRole("button", { name: "Close" }));

        expect(onClose).toHaveBeenCalledTimes(1);
    });
});
