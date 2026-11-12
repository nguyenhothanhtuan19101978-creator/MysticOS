import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const runtimeMock = vi.hoisted(() => {
    const listeners = new Set<() => void>();
    let revision = 0;
    let assignments: Array<{ id: string; objective: string }> = [];
    let evidence: Array<{
        id: string;
        assignmentId: string;
        action: string;
        source: string;
        timestamp: string;
        details: string;
    }> = [];

    return {
        listeners,
        previewWorkbook: vi.fn(),
        importWorkbook: vi.fn(),
        exportWorkbook: vi.fn(),
        subscribe: (listener: () => void) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        getRevision: () => revision,
        getAssignments: () => assignments,
        getAllEvidence: () => evidence,
        reset: () => {
            listeners.clear();
            revision = 0;
            assignments = [];
            evidence = [];
        },
        commit: (
            nextAssignments: typeof assignments,
            nextEvidence: typeof evidence = []
        ) => {
            assignments = nextAssignments;
            evidence = nextEvidence;
            revision += 1;
            listeners.forEach(listener => listener());
        }
    };
});

vi.mock("../../core/integration/excel/operation/OperationalAssignmentApplicationRuntime", () => ({
    operationalAssignmentRuntime: runtimeMock
}));

import { MysticOSExcelCenter } from "./MysticOSExcelCenter";

function selectWorkbook() {
    const file = new File(["workbook"], "assignments.xlsx", {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });
    Object.defineProperty(file, "arrayBuffer", {
        value: async () => new ArrayBuffer(8)
    });
    const input = document.querySelector('input[type="file"]');
    if (!(input instanceof HTMLInputElement)) throw new Error("Workbook input was not rendered");
    fireEvent.change(input, {
        target: { files: [file] }
    });
}

describe("MysticOSExcelCenter", () => {
    beforeEach(() => {
        runtimeMock.reset();
        runtimeMock.previewWorkbook.mockReset();
        runtimeMock.importWorkbook.mockReset();
        runtimeMock.exportWorkbook.mockReset();
        runtimeMock.previewWorkbook.mockResolvedValue({
            success: true,
            rows: [{
                id: "OA-UI-1",
                journey: "Journey",
                objective: "UI import",
                owner: "Founder",
                domain: "DATA_EXCHANGE",
                resource: "",
                status: "RUNNING"
            }],
            errors: []
        });
        runtimeMock.importWorkbook.mockImplementation(async () => ({
            success: true,
            count: 1,
            imported: [],
            errors: []
        }));
        runtimeMock.exportWorkbook.mockResolvedValue({
            success: true,
            file: "OperationalAssignment.xlsx",
            output: new Uint8Array([1, 2, 3]),
            errors: []
        });
    });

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

    it("previews validated rows without committing or mutating canonical state", async () => {
        render(<MysticOSExcelCenter onClose={vi.fn()} />);
        selectWorkbook();

        const commitButton = screen.getByRole("button", { name: "Commit import" }) as HTMLButtonElement;
        expect(commitButton.disabled).toBe(true);
        fireEvent.click(commitButton);
        expect(runtimeMock.importWorkbook).not.toHaveBeenCalled();

        fireEvent.click(screen.getByRole("button", { name: "Validate & preview" }));

        expect(await screen.findByText("UI import")).toBeTruthy();
        expect(runtimeMock.previewWorkbook).toHaveBeenCalledTimes(1);
        expect(runtimeMock.importWorkbook).not.toHaveBeenCalled();
        expect(runtimeMock.getAssignments()).toHaveLength(0);
        expect((screen.getByRole("button", { name: "Commit import" }) as HTMLButtonElement).disabled).toBe(false);
    });

    it("commits only after preview and refreshes canonical metrics from the runtime", async () => {
        runtimeMock.importWorkbook.mockImplementation(async () => {
            runtimeMock.commit(
                [{ id: "OA-UI-1", objective: "UI import" }],
                [{
                    id: "EV-UI-1",
                    assignmentId: "OA-UI-1",
                    action: "IMPORT",
                    source: "EXCEL",
                    timestamp: "2026-11-12T00:00:00.000Z",
                    details: "Imported through Excel Center"
                }]
            );
            return { success: true, count: 1, imported: [], errors: [] };
        });
        render(<MysticOSExcelCenter onClose={vi.fn()} />);
        selectWorkbook();

        fireEvent.click(screen.getByRole("button", { name: "Validate & preview" }));
        await screen.findByText("UI import");
        fireEvent.click(screen.getByRole("button", { name: "Commit import" }));

        await screen.findByText(/Import committed: 1 assignment/);
        expect(runtimeMock.importWorkbook).toHaveBeenCalledTimes(1);
        expect(runtimeMock.getAssignments()).toHaveLength(1);
        expect(screen.getByText("Canonical assignments").parentElement?.textContent).toContain("1");
        expect(screen.getByText("Imported through Excel Center")).toBeTruthy();
    });

    it("reports a failed commit without presenting it as committed or changing the snapshot", async () => {
        runtimeMock.importWorkbook.mockResolvedValue({
            success: false,
            count: 0,
            imported: [],
            errors: ["Operational Assignment import was rolled back: forced failure"]
        });
        render(<MysticOSExcelCenter onClose={vi.fn()} />);
        selectWorkbook();

        fireEvent.click(screen.getByRole("button", { name: "Validate & preview" }));
        await screen.findByText("UI import");
        fireEvent.click(screen.getByRole("button", { name: "Commit import" }));

        expect(await screen.findByText("Import was not committed.")).toBeTruthy();
        expect(screen.getByText(/rolled back: forced failure/)).toBeTruthy();
        expect(runtimeMock.getAssignments()).toHaveLength(0);
        expect(screen.queryByText(/Import committed:/)).toBeNull();
    });

    it("exports bytes from the canonical runtime snapshot", async () => {
        const createObjectURL = vi.fn(() => "blob:excel-export");
        const revokeObjectURL = vi.fn();
        const anchorClick = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
        vi.stubGlobal("URL", {
            ...URL,
            createObjectURL,
            revokeObjectURL
        });

        try {
            render(<MysticOSExcelCenter onClose={vi.fn()} />);

            fireEvent.click(screen.getByRole("button", { name: "Export OperationalAssignment.xlsx" }));

            await waitFor(() => expect(runtimeMock.exportWorkbook).toHaveBeenCalledTimes(1));
            expect(createObjectURL).toHaveBeenCalledTimes(1);
            expect(anchorClick).toHaveBeenCalledTimes(1);

            // The component intentionally revokes the object URL after one second.
            // Keep Testing Library's own timers intact and observe the real delay.
            await new Promise(resolve => window.setTimeout(resolve, 1100));
            expect(revokeObjectURL).toHaveBeenCalledWith("blob:excel-export");
        } finally {
            anchorClick.mockRestore();
            vi.unstubAllGlobals();
        }
    });

    it("invalidates the previous preview when a different workbook is selected", async () => {
        render(<MysticOSExcelCenter onClose={vi.fn()} />);
        selectWorkbook();

        fireEvent.click(screen.getByRole("button", { name: "Validate & preview" }));
        await screen.findByText("UI import");

        const input = screen.getByLabelText(/select an xlsx file/i);
        const replacement = new File(["replacement"], "replacement.xlsx", {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        });
        fireEvent.change(input, { target: { files: [replacement] } });

        expect(screen.queryByText("UI import")).toBeNull();
        expect((screen.getByRole("button", { name: "Commit import" }) as HTMLButtonElement).disabled).toBe(true);
        fireEvent.click(screen.getByRole("button", { name: "Commit import" }));
        expect(runtimeMock.importWorkbook).not.toHaveBeenCalled();
    });

    it("keeps commit disabled when workbook preview validation fails", async () => {
        runtimeMock.previewWorkbook.mockResolvedValue({
            success: false,
            rows: [],
            errors: ["Workbook is missing the required Operational Assignment sheet."]
        });
        render(<MysticOSExcelCenter onClose={vi.fn()} />);
        selectWorkbook();

        fireEvent.click(screen.getByRole("button", { name: "Validate & preview" }));

        expect(await screen.findByText("Workbook is missing the required Operational Assignment sheet.")).toBeTruthy();
        expect((screen.getByRole("button", { name: "Commit import" }) as HTMLButtonElement).disabled).toBe(true);
        expect(runtimeMock.importWorkbook).not.toHaveBeenCalled();
    });

    it("prevents selecting a different workbook while its preview is pending", async () => {
        let resolvePreview!: (result: {
            success: boolean;
            rows: Array<{
                id: string;
                journey: string;
                objective: string;
                owner: string;
                domain: string;
                resource: string;
                status: string;
            }>;
            errors: string[];
        }) => void;
        runtimeMock.previewWorkbook.mockImplementation(() => new Promise(resolve => {
            resolvePreview = resolve;
        }));
        render(<MysticOSExcelCenter onClose={vi.fn()} />);
        selectWorkbook();

        fireEvent.click(screen.getByRole("button", { name: "Validate & preview" }));

        const input = screen.getByLabelText(/select an xlsx file/i) as HTMLInputElement;
        expect(input.disabled).toBe(true);
        await waitFor(() => expect(runtimeMock.previewWorkbook).toHaveBeenCalledTimes(1));

        resolvePreview({
            success: true,
            rows: [{
                id: "OA-UI-1",
                journey: "Journey",
                objective: "UI import",
                owner: "Founder",
                domain: "DATA_EXCHANGE",
                resource: "",
                status: "RUNNING"
            }],
            errors: []
        });

        await screen.findByText("UI import");
        await waitFor(() => expect(input.disabled).toBe(false));
    });


    it("does not update preview state after the component unmounts", async () => {
        let resolvePreview!: (result: {
            success: boolean;
            rows: Array<{
                id: string;
                journey: string;
                objective: string;
                owner: string;
                domain: string;
                resource: string;
                status: string;
            }>;
            errors: string[];
        }) => void;

        runtimeMock.previewWorkbook.mockImplementation(
            () => new Promise(resolve => {
                resolvePreview = resolve;
            })
        );

        const { unmount } = render(
            <MysticOSExcelCenter onClose={vi.fn()} />
        );

        selectWorkbook();

        fireEvent.click(
            screen.getByRole("button", { name: "Validate & preview" })
        );

        await waitFor(() => {
            expect(runtimeMock.previewWorkbook).toHaveBeenCalledTimes(1);
        });

        unmount();

        await act(async () => {
            resolvePreview({
                success: true,
                rows: [{
                    id: "OA-UI-1",
                    journey: "Journey",
                    objective: "UI import",
                    owner: "Founder",
                    domain: "DATA_EXCHANGE",
                    resource: "",
                    status: "RUNNING"
                }],
                errors: []
            });
        });

        expect(runtimeMock.previewWorkbook).toHaveBeenCalledTimes(1);
    });

    it("allows an accepted import transaction to finish after unmount", async () => {
        let resolveImport!: (result: {
            success: boolean;
            count: number;
            imported: never[];
            errors: string[];
        }) => void;

        runtimeMock.importWorkbook.mockImplementation(
            () => new Promise(resolve => {
                resolveImport = resolve;
            })
        );

        const { unmount } = render(
            <MysticOSExcelCenter onClose={vi.fn()} />
        );

        selectWorkbook();

        fireEvent.click(
            screen.getByRole("button", { name: "Validate & preview" })
        );

        await screen.findByText("UI import");

        fireEvent.click(
            screen.getByRole("button", { name: "Commit import" })
        );

        await waitFor(() => {
            expect(runtimeMock.importWorkbook).toHaveBeenCalledTimes(1);
        });

        unmount();

        await act(async () => {
            resolveImport({
                success: true,
                count: 1,
                imported: [],
                errors: []
            });
        });

        expect(runtimeMock.importWorkbook).toHaveBeenCalledTimes(1);
    });

    it("does not create a download when export resolves after unmount", async () => {
        let resolveExport!: (result: {
            success: boolean;
            file: string;
            output: Uint8Array;
            errors: string[];
        }) => void;

        runtimeMock.exportWorkbook.mockImplementation(
            () => new Promise(resolve => {
                resolveExport = resolve;
            })
        );

        const createObjectURL = vi.fn(() => "blob:late-export");
        const revokeObjectURL = vi.fn();

        vi.stubGlobal("URL", {
            ...URL,
            createObjectURL,
            revokeObjectURL
        });

        const { unmount } = render(
            <MysticOSExcelCenter onClose={vi.fn()} />
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "Export OperationalAssignment.xlsx"
            })
        );

        await waitFor(() => {
            expect(runtimeMock.exportWorkbook).toHaveBeenCalledTimes(1);
        });

        unmount();

        await act(async () => {
            resolveExport({
                success: true,
                file: "OperationalAssignment.xlsx",
                output: new Uint8Array([1, 2, 3]),
                errors: []
            });
        });

        expect(createObjectURL).not.toHaveBeenCalled();
        expect(revokeObjectURL).not.toHaveBeenCalled();

        vi.unstubAllGlobals();
    });

});
