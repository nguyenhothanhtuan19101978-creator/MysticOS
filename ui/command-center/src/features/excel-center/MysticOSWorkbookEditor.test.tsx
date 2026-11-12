import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { MysticOSWorkbookEditor } from "./MysticOSWorkbookEditor";

describe("MysticOSWorkbookEditor", () => {
    it("creates a workbook, edits cells, and switches worksheets without losing edits", () => {
        render(<MysticOSWorkbookEditor onClose={vi.fn()} />);

        fireEvent.click(screen.getByRole("button", { name: "New" }));

        const cellA1 = screen.getByRole("textbox", { name: "Cell A1" });
        fireEvent.change(cellA1, { target: { value: "MysticOS workbook" } });
        expect((cellA1 as HTMLInputElement).value).toBe("MysticOS workbook");

        fireEvent.click(screen.getByRole("button", { name: "＋ Sheet" }));
        expect(screen.getByRole("button", { name: "Sheet2" })).toBeTruthy();

        fireEvent.click(screen.getByRole("button", { name: "Sheet1" }));
        expect((screen.getByRole("textbox", { name: "Cell A1" }) as HTMLInputElement).value).toBe("MysticOS workbook");
    });

    it("keeps at least one worksheet in the workbook", () => {
        render(<MysticOSWorkbookEditor onClose={vi.fn()} />);

        fireEvent.click(screen.getByRole("button", { name: "New" }));
        fireEvent.click(screen.getByRole("button", { name: "Delete" }));

        expect(screen.getByRole("alert").textContent).toContain("A workbook must contain at least one worksheet.");
        expect(screen.getByRole("button", { name: "Sheet1" })).toBeTruthy();
    });

    it("returns to the owning Excel Center surface", () => {
        const onClose = vi.fn();
        render(<MysticOSWorkbookEditor onClose={onClose} />);

        fireEvent.click(screen.getByRole("button", { name: "Back" }));

        expect(onClose).toHaveBeenCalledOnce();
    });
});
