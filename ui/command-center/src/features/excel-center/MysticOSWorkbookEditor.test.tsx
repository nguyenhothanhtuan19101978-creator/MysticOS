import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
    }, 15_000);

    it("keeps formula drafts responsive in grid cells and the formula bar", () => {
        render(<MysticOSWorkbookEditor onClose={vi.fn()} />);
        fireEvent.click(screen.getByRole("button", { name: "New" }));

        const cellA1 = screen.getByRole("textbox", { name: "Cell A1" });
        fireEvent.change(cellA1, { target: { value: "=" } });
        expect((cellA1 as HTMLTextAreaElement).value).toBe("=");
        fireEvent.change(cellA1, { target: { value: "=1+2" } });
        expect((cellA1 as HTMLTextAreaElement).value).toBe("=1+2");
        fireEvent.blur(cellA1);

        // Formula evaluation is intentionally deferred during cell editing to keep large workbooks responsive.
        expect((screen.getByRole("textbox", { name: "Cell A1" }) as HTMLTextAreaElement).value).toBe("=1+2");
        const formulaBar = screen.getByRole("textbox", { name: "Selected cell value" });
        expect((formulaBar as HTMLInputElement).value).toBe("=1+2");

        fireEvent.focus(formulaBar);
        fireEvent.change(formulaBar, { target: { value: "=" } });
        expect((formulaBar as HTMLInputElement).value).toBe("=");
        fireEvent.change(formulaBar, { target: { value: "=4+5" } });
        expect((formulaBar as HTMLInputElement).value).toBe("=4+5");
        fireEvent.blur(formulaBar);

        expect((screen.getByRole("textbox", { name: "Cell A1" }) as HTMLTextAreaElement).value).toBe("=4+5");
    }, 15_000);

    it("protects edited cells when starting a new workbook", () => {
        const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
        render(<MysticOSWorkbookEditor onClose={vi.fn()} />);

        fireEvent.click(screen.getByRole("button", { name: "New" }));
        fireEvent.change(screen.getByRole("textbox", { name: "Cell A1" }), { target: { value: "Keep this data" } });
        fireEvent.click(screen.getByRole("button", { name: "New" }));

        expect(confirm).toHaveBeenCalledOnce();
        expect((screen.getByRole("textbox", { name: "Cell A1" }) as HTMLInputElement).value).toBe("Keep this data");
        confirm.mockRestore();
    });

    it("protects edited cells when closing the editor", () => {
        const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
        const onClose = vi.fn();
        render(<MysticOSWorkbookEditor onClose={onClose} />);

        fireEvent.click(screen.getByRole("button", { name: "New" }));
        fireEvent.change(screen.getByRole("textbox", { name: "Cell A1" }), { target: { value: "Unsaved" } });
        fireEvent.click(screen.getByRole("button", { name: "Back" }));

        expect(confirm).toHaveBeenCalledOnce();
        expect(onClose).not.toHaveBeenCalled();
        confirm.mockRestore();
    });

    it("pastes tabular clipboard data into a worksheet range", () => {
        render(<MysticOSWorkbookEditor onClose={vi.fn()} />);
        fireEvent.click(screen.getByRole("button", { name: "New" }));

        fireEvent.paste(screen.getByRole("textbox", { name: "Cell A1" }), {
            clipboardData: { getData: () => "one\ttwo\nthree\tfour" }
        });

        expect((screen.getByRole("textbox", { name: "Cell A1" }) as HTMLInputElement).value).toBe("one");
        expect((screen.getByRole("textbox", { name: "Cell B1" }) as HTMLInputElement).value).toBe("two");
        expect((screen.getByRole("textbox", { name: "Cell A2" }) as HTMLInputElement).value).toBe("three");
        expect((screen.getByRole("textbox", { name: "Cell B2" }) as HTMLInputElement).value).toBe("four");
    }, 15_000);

    it("moves cell selection with spreadsheet arrow keys", () => {
        render(<MysticOSWorkbookEditor onClose={vi.fn()} />);
        fireEvent.click(screen.getByRole("button", { name: "New" }));

        const cellA1 = screen.getByRole("textbox", { name: "Cell A1" });
        fireEvent.keyDown(cellA1, { key: "ArrowRight" });

        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Cell B1" }));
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

    it("falls back to a browser download when the native save picker is blocked", async () => {
        const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
        const createObjectURL = vi.fn(() => "blob:excel-workbook");
        const revokeObjectURL = vi.fn();
        const anchorClick = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
        const savePicker = vi.fn().mockRejectedValue(
            new DOMException("Save picker is blocked in this browser context.", "NotAllowedError")
        );

        Object.defineProperty(window, "showSaveFilePicker", {
            configurable: true,
            value: savePicker
        });
        vi.stubGlobal("URL", {
            ...URL,
            createObjectURL,
            revokeObjectURL
        });

        try {
            render(<MysticOSWorkbookEditor onClose={vi.fn()} />);
            fireEvent.click(screen.getByRole("button", { name: "New" }));
            fireEvent.click(screen.getByRole("button", { name: "Lưu file .xlsx" }));

            expect(await screen.findByRole("dialog", { name: "Password protection" })).toBeTruthy();
            fireEvent.click(screen.getByRole("button", { name: "Không đặt mật khẩu" }));
            expect(await screen.findByRole("dialog", { name: "Choose save location" })).toBeTruthy();
            fireEvent.click(screen.getByRole("button", { name: "Choose location and save" }));

            await waitFor(() => {
                expect(savePicker).toHaveBeenCalledTimes(1);
                expect(anchorClick).toHaveBeenCalledTimes(1);
            });
            expect(createObjectURL).toHaveBeenCalledTimes(1);
            expect(screen.queryByRole("dialog", { name: "Choose save location" })).toBeNull();
        } finally {
            confirm.mockRestore();
            anchorClick.mockRestore();
            vi.unstubAllGlobals();
            delete (window as Window & { showSaveFilePicker?: unknown }).showSaveFilePicker;
        }
    });


});
