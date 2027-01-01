import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const runtimeMock = vi.hoisted(() => ({
  deactivate: vi.fn(),
  activate: vi.fn(),
}));

const fetchMock = vi.hoisted(() => vi.fn());

vi.mock(
  "../../core/security/authentication/FounderAuthenticationRuntime",
  () => ({
    FounderAuthenticationRuntime: class {
      deactivate() {
        runtimeMock.deactivate();
      }
      async activate() {
        return runtimeMock.activate();
      }
      async revalidate() {
        return true;
      }
    },
  }),
);

vi.mock(
  "../../core/security/authentication/ZaloLinkedFounderSessionSource",
  () => ({
    ZaloLinkedFounderSessionSource: class {},
  }),
);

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
    runtimeMock.activate.mockReset();
    runtimeMock.activate.mockResolvedValue({ success: true, reason: "" });
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("still revokes the Zalo session when the separate Founder logout endpoint fails", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(authenticatedSession))
      .mockResolvedValueOnce(
        jsonResponse({ error: "Founder unavailable" }, false),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          authenticated: false,
          founderRevoked: true,
        }),
      );

    render(<ZaloLoginControl />);
    fireEvent.click(await screen.findByRole("button", { name: "Đăng xuất" }));

    expect(
      await screen.findByText(
        "Đã đăng xuất Zalo và khóa phiên Founder trên thiết bị.",
      ),
    ).toBeTruthy();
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
    expect(
      await screen.findByRole("button", { name: "Đăng nhập bằng Zalo" }),
    ).toBeTruthy();
  });

  it("reports an unconfirmed remote Founder revocation after ending the Zalo session", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(authenticatedSession))
      .mockResolvedValueOnce(jsonResponse({ authenticated: false }))
      .mockResolvedValueOnce(
        jsonResponse({
          authenticated: false,
          founderRevoked: false,
        }),
      );

    render(<ZaloLoginControl />);
    fireEvent.click(await screen.findByRole("button", { name: "Đăng xuất" }));

    expect(
      await screen.findByText(
        "Đã đăng xuất Zalo, nhưng máy chủ chưa xác nhận thu hồi phiên Founder. Phiên cục bộ đã bị khóa.",
      ),
    ).toBeTruthy();
    expect(
      await screen.findByRole("button", { name: "Đăng nhập bằng Zalo" }),
    ).toBeTruthy();
  });

  it("refreshes the server session state when Zalo logout cannot be confirmed", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(authenticatedSession))
      .mockResolvedValueOnce(jsonResponse({ authenticated: false }))
      .mockResolvedValueOnce(
        jsonResponse({ error: "logout unavailable" }, false),
      )
      .mockResolvedValueOnce(jsonResponse(authenticatedSession));

    render(<ZaloLoginControl />);
    fireEvent.click(await screen.findByRole("button", { name: "Đăng xuất" }));

    expect(
      await screen.findByText(
        "Chưa thể xác nhận đăng xuất Zalo. Phiên Founder cục bộ đã bị khóa; hãy tải lại trước khi đăng nhập lại.",
      ),
    ).toBeTruthy();
    expect(await screen.findByText("Mystic User")).toBeTruthy();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));
  });
});

describe("ZaloLoginControl Founder session restoration", () => {
  beforeEach(() => {
    runtimeMock.activate.mockReset();
    runtimeMock.activate.mockResolvedValue({ success: true, reason: "" });
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("restores an existing Founder HttpOnly session without issuing another session", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(authenticatedSession));

    render(<ZaloLoginControl />);
    fireEvent.click(
      await screen.findByRole("button", { name: "Đăng nhập Founder" }),
    );

    expect(
      await screen.findByText("Đã khôi phục phiên Founder hiện có."),
    ).toBeTruthy();
    expect(await screen.findByText("Founder đang hoạt động")).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Đăng nhập Founder" }),
    ).toBeNull();
    expect(runtimeMock.activate).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/__mysticos/zalo/session",
      expect.objectContaining({
        credentials: "same-origin",
        cache: "no-store",
      }),
    );
  });

  it("issues a linked Founder session only when no valid session assertion exists", async () => {
    runtimeMock.activate
      .mockResolvedValueOnce({
        success: false,
        reason: "Trusted Founder authentication assertion unavailable",
      })
      .mockResolvedValueOnce({ success: true, reason: "" });
    fetchMock
      .mockResolvedValueOnce(jsonResponse(authenticatedSession))
      .mockResolvedValueOnce(
        jsonResponse({ authenticated: true, founderLinked: true }),
      );

    render(<ZaloLoginControl />);
    fireEvent.click(
      await screen.findByRole("button", { name: "Đăng nhập Founder" }),
    );

    expect(
      await screen.findByText(
        "Đã đăng nhập Founder và kích hoạt SecurityContext.",
      ),
    ).toBeTruthy();
    expect(await screen.findByText("Founder đang hoạt động")).toBeTruthy();
    expect(
      screen.queryByRole("button", { name: "Đăng nhập Founder" }),
    ).toBeNull();
    expect(runtimeMock.activate).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/__mysticos/zalo/founder-login",
      expect.objectContaining({ method: "POST", credentials: "same-origin" }),
    );
  });

  it("does not issue a new session when the existing Founder identity mismatches", async () => {
    runtimeMock.activate.mockResolvedValueOnce({
      success: false,
      reason: "Founder authentication identity mismatch",
    });
    fetchMock.mockResolvedValueOnce(jsonResponse(authenticatedSession));

    render(<ZaloLoginControl />);
    fireEvent.click(
      await screen.findByRole("button", { name: "Đăng nhập Founder" }),
    );

    expect(
      await screen.findByText("Founder authentication identity mismatch"),
    ).toBeTruthy();
    expect(runtimeMock.activate).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("ZaloLoginControl QR pairing", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders a local QR and restores the desktop Zalo session after phone OAuth pairing", async () => {
    const expiresAt = Date.now() + 180_000;
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ authenticated: false, user: null }))
      .mockResolvedValueOnce(
        jsonResponse({
          pairingUrl:
            window.location.origin +
            "/__mysticos/zalo/pair/start?code=" +
            "a".repeat(43),
          expiresAt,
        }),
      )
      .mockResolvedValueOnce(jsonResponse({ status: "pending" }))
      .mockResolvedValueOnce(
        jsonResponse({
          status: "complete",
          authenticated: true,
          user: { id: "zalo-user-qr", name: "QR User", pictureUrl: null },
        }),
      );

    render(<ZaloLoginControl />);
    fireEvent.click(
      await screen.findByRole("button", { name: "Đăng nhập bằng QR" }),
    );

    expect(
      await screen.findByRole("dialog", { name: "Đăng nhập Zalo bằng mã QR" }),
    ).toBeTruthy();
    expect(screen.getByRole("dialog").querySelector("svg")).toBeTruthy();
    expect(
      await screen.findByText("QR User", {}, { timeout: 3000 }),
    ).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith(
      "/__mysticos/zalo/pairing",
      expect.objectContaining({
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      }),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "/__mysticos/zalo/pairing/status",
      expect.objectContaining({
        credentials: "same-origin",
        cache: "no-store",
      }),
    );
  });

  it("rejects a pairing URL hosted on a different origin", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ authenticated: false, user: null }))
      .mockResolvedValueOnce(
        jsonResponse({
          pairingUrl:
            "https://attacker.example/__mysticos/zalo/pair/start?code=" +
            "a".repeat(43),
          expiresAt: Date.now() + 180_000,
        }),
      );

    render(<ZaloLoginControl />);
    fireEvent.click(
      await screen.findByRole("button", { name: "Đăng nhập bằng QR" }),
    );
    expect(
      await screen.findByText(
        "Đường dẫn QR không thuộc máy chủ MysticOS hiện tại.",
      ),
    ).toBeTruthy();
    expect(
      screen.queryByRole("dialog", { name: "Đăng nhập Zalo bằng mã QR" }),
    ).toBeNull();
  });
});
