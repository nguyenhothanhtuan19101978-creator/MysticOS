import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const runtimeMock = vi.hoisted(() => ({
  deactivate: vi.fn(),
}));

const fetchMock = vi.hoisted(() => vi.fn());

vi.mock("../../core/security/authentication/FounderAuthenticationRuntime", () => ({
  FounderAuthenticationRuntime: class {
    deactivate() {
      runtimeMock.deactivate();
    }
    async activate() {
      return { success: true, reason: "" };
    }
    async revalidate() {
      return true;
    }
  },
}));

vi.mock("../../core/security/authentication/ZaloLinkedFounderSessionSource", () => ({
  ZaloLinkedFounderSessionSource: class {},
}));

import { ZaloLoginControl } from "./ZaloLoginControl";

function jsonResponse(value: unknown, ok = true): Response {
  return {
    ok,
    json: async () => value,
  } as Response;
}

const authenticatedSession = {
  authenticated: true,
  founderLinked: true,
  user: {
    id: "zalo-user-1",
    name: "Mystic User",
    pictureUrl: null,
  },
};

describe("ZaloLoginControl logout", () => {
  beforeEach(() => {
    runtimeMock.deactivate.mockClear();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("still revokes the Zalo session when the separate Founder logout endpoint fails", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(authenticatedSession))
      .mockResolvedValueOnce(jsonResponse({ error: "Founder unavailable" }, false))
      .mockResolvedValueOnce(jsonResponse({
        authenticated: false,
        founderRevoked: true,
      }));

    render(<ZaloLoginControl />);
    fireEvent.click(await screen.findByRole("button", { name: "Đăng xuất" }));

    expect(await screen.findByText("Đã đăng xuất Zalo và khóa phiên Founder trên thiết bị.")).toBeTruthy();
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/__mysticos/founder-auth/logout",
      expect.objectContaining({ method: "POST", credentials: "same-origin" }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      "/__mysticos/zalo/logout",
      expect.objectContaining({ method: "POST", credentials: "same-origin" }),
    );
    expect(runtimeMock.deactivate).toHaveBeenCalled();
    expect(await screen.findByRole("button", { name: "Đăng nhập bằng Zalo" })).toBeTruthy();
  });

  it("reports an unconfirmed remote Founder revocation after ending the Zalo session", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(authenticatedSession))
      .mockResolvedValueOnce(jsonResponse({ authenticated: false }))
      .mockResolvedValueOnce(jsonResponse({
        authenticated: false,
        founderRevoked: false,
      }));

    render(<ZaloLoginControl />);
    fireEvent.click(await screen.findByRole("button", { name: "Đăng xuất" }));

    expect(await screen.findByText(
      "Đã đăng xuất Zalo, nhưng máy chủ chưa xác nhận thu hồi phiên Founder. Phiên cục bộ đã bị khóa.",
    )).toBeTruthy();
    expect(await screen.findByRole("button", { name: "Đăng nhập bằng Zalo" })).toBeTruthy();
  });

  it("refreshes the server session state when Zalo logout cannot be confirmed", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(authenticatedSession))
      .mockResolvedValueOnce(jsonResponse({ authenticated: false }))
      .mockResolvedValueOnce(jsonResponse({ error: "logout unavailable" }, false))
      .mockResolvedValueOnce(jsonResponse(authenticatedSession));

    render(<ZaloLoginControl />);
    fireEvent.click(await screen.findByRole("button", { name: "Đăng xuất" }));

    expect(await screen.findByText(
      "Chưa thể xác nhận đăng xuất Zalo. Phiên Founder cục bộ đã bị khóa; hãy thử lại.",
    )).toBeTruthy();
    expect(await screen.findByText("Mystic User")).toBeTruthy();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));
  });
});
