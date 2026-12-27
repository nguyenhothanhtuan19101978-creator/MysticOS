import { createElement } from "react";
import { render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { XSMBLiveResponse } from "./XSMBLiveDataContract";
import { MysticNumberLabLiveResultsPanel } from "./MysticNumberLabLiveResultsPanel";

function createLiveResponse(): XSMBLiveResponse {
  const values = (count: number, offset: number) =>
    Array.from({ length: count }, (_, index) =>
      String(offset + index).padStart(5, "0"),
    );
  return {
    sourceMode: "LIVE",
    snapshot: {
      schemaVersion: 1,
      source: "LIVE",
      sourceUrl: "https://api.xosovnm.net/api/live/today?region=mien-bac",
      resultCount: 27,
      drawDate: new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Ho_Chi_Minh",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date()),
      fetchedAt: new Date().toISOString(),
      contentHash: "sha256:" + "a".repeat(64),
      provider: "XoSoVN",
      results: {
        db: values(1, 12345),
        g1: values(1, 23456),
        g2: values(2, 34567),
        g3: values(6, 45670),
        g4: values(4, 56780),
        g5: values(6, 67890),
        g6: values(3, 78900),
        g7: values(4, 89000),
      },
    },
  };
}

describe("MysticNumberLabLiveResultsPanel", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses the endpoint snapshot-check result for DEMO when no snapshot exists", async () => {
    const noSnapshot: XSMBLiveResponse = {
      sourceMode: "DEMO",
      snapshot: null,
    };
    const onDataChange = vi.fn();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: async () => noSnapshot,
      }),
    );

    const { getByRole, queryByRole, unmount } = render(
      createElement(MysticNumberLabLiveResultsPanel, { onDataChange }),
    );

    expect(
      getByRole("status", { name: "Kiểm tra nguồn dữ liệu XSMB" }),
    ).toBeTruthy();
    await waitFor(() =>
      expect(onDataChange).toHaveBeenLastCalledWith(noSnapshot),
    );
    expect(getByRole("status", { name: "DEMO" })).toBeTruthy();
    expect(queryByRole("status", { name: "Kiểm tra nguồn dữ liệu XSMB" })).toBeNull();
    unmount();
  });

  it("forwards the validated endpoint response to its Workbench consumer", async () => {
    const response = createLiveResponse();
    const onDataChange = vi.fn();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => response,
      }),
    );

    const { getByText, unmount } = render(
      createElement(MysticNumberLabLiveResultsPanel, { onDataChange }),
    );

    await waitFor(() =>
      expect(onDataChange).toHaveBeenLastCalledWith(response),
    );
    expect(
      getByText(/LIVE · API mới nhất đã qua kiểm tra cấu trúc/),
    ).toBeTruthy();
    unmount();
  });
});
