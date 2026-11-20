import { useEffect, useState } from "react";
import { FounderAuthenticationRuntime } from "../../core/security/authentication/FounderAuthenticationRuntime";
import { ZaloLinkedFounderSessionSource } from "../../core/security/authentication/ZaloLinkedFounderSessionSource";

interface ZaloSession {
  authenticated: boolean;
  founderLinked?: boolean;
  user: {
    id: string;
    name: string;
    pictureUrl: string | null;
  } | null;
}

export function ZaloLoginControl() {
  const [session, setSession] = useState<ZaloSession | null>(null);
  const [available, setAvailable] = useState(true);
  const [busy, setBusy] = useState(false);
  const [founderSecret, setFounderSecret] = useState("");
  const [linkStatus, setLinkStatus] = useState("");
  const [founderSessionActive, setFounderSessionActive] = useState(false);

  useEffect(() => {
    let active = true;
    void fetch("/__mysticos/zalo/session", {
      credentials: "same-origin",
      cache: "no-store",
    }).then(async (response) => {
      if (!response.ok) throw new Error("Zalo auth service unavailable");
      return await response.json() as ZaloSession;
    }).then((value) => {
      if (active) setSession(value);
    }).catch(() => {
      if (active) setAvailable(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!founderSessionActive) return;
    let active = true;
    let checking = false;
    const runtime = new FounderAuthenticationRuntime(
      new ZaloLinkedFounderSessionSource(),
    );
    const revalidate = async () => {
      if (!active || checking) return;
      checking = true;
      let valid = false;
      try {
        valid = await runtime.revalidate();
      } catch {
        runtime.deactivate();
      } finally {
        checking = false;
      }
      if (active && !valid) {
        setFounderSessionActive(false);
        setLinkStatus("Phiên Founder đã hết hạn hoặc bị thu hồi.");
      }
    };
    const interval = window.setInterval(() => void revalidate(), 30_000);
    window.addEventListener("focus", revalidate);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", revalidate);
    };
  }, [founderSessionActive]);

  if (!available) return null;

  const signIn = () => {
    window.location.assign("/__mysticos/zalo/login");
  };

  const linkFounder = async () => {
    setBusy(true);
    setLinkStatus("");
    try {
      const response = await fetch("/__mysticos/zalo/founder-step-up", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: founderSecret }),
      });
      if (!response.ok) throw new Error("Không thể xác thực Founder hoặc tài khoản đã liên kết khác.");
      setFounderSecret("");
      setSession(current => current ? { ...current, founderLinked: true } : current);
      setLinkStatus("Đã xác thực và liên kết Zalo với Founder.");
    } catch (error) {
      setLinkStatus(error instanceof Error ? error.message : "Liên kết thất bại.");
    } finally {
      setBusy(false);
    }
  };

  const loginFounder = async () => {
    setBusy(true);
    setLinkStatus("");
    let founderSessionIssued = false;
    try {
      const runtime = new FounderAuthenticationRuntime(
        new ZaloLinkedFounderSessionSource(),
      );

      // A valid HttpOnly Founder cookie may already exist after a page reload.
      // Revalidate it first instead of minting another server-side session.
      const existingSession = await runtime.activate();
      if (existingSession.success) {
        setFounderSessionActive(true);
        setLinkStatus("Đã khôi phục phiên Founder hiện có.");
        return;
      }
      if (existingSession.reason !== "Trusted Founder authentication assertion unavailable") {
        throw new Error(existingSession.reason || "Phiên Founder hiện có không hợp lệ.");
      }

      const response = await fetch("/__mysticos/zalo/founder-login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error("Không thể cấp phiên đăng nhập Founder từ liên kết Zalo.");
      founderSessionIssued = true;

      const activation = await runtime.activate();
      if (!activation.success) {
        throw new Error(activation.reason || "Danh tính Founder không khớp với SecurityContext.");
      }
      setFounderSessionActive(true);
      setLinkStatus("Đã đăng nhập Founder và kích hoạt SecurityContext.");
    } catch (error) {
      if (founderSessionIssued) {
        setFounderSessionActive(false);
        new FounderAuthenticationRuntime().deactivate();
        await fetch("/__mysticos/founder-auth/logout", {
          method: "POST",
          credentials: "same-origin",
        }).catch(() => undefined);
      }
      setLinkStatus(error instanceof Error ? error.message : "Đăng nhập Founder thất bại.");
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setBusy(true);
    setFounderSessionActive(false);
    new FounderAuthenticationRuntime().deactivate();

    // Always attempt Zalo logout, even if the separate Founder logout endpoint
    // is unavailable. The Zalo endpoint also revokes the linked Founder cookie
    // before deleting the Zalo session, and the local SecurityContext is already
    // deactivated above.
    try {
      await fetch("/__mysticos/founder-auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } catch {
      // Continue: Zalo logout is the second server-side revocation path.
    }

    try {
      const zaloLogout = await fetch("/__mysticos/zalo/logout", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
      });
      if (!zaloLogout.ok) throw new Error("Zalo logout failed");

      let founderRevoked: boolean | undefined;
      try {
        const result = await zaloLogout.json() as { founderRevoked?: unknown };
        if (typeof result.founderRevoked === "boolean") {
          founderRevoked = result.founderRevoked;
        }
      } catch {
        // A successful HTTP logout still ends the Zalo session; report only
        // the missing Founder-revocation confirmation below when available.
      }

      setSession({ authenticated: false, user: null });
      setLinkStatus(
        founderRevoked === false
          ? "Đã đăng xuất Zalo, nhưng máy chủ chưa xác nhận thu hồi phiên Founder. Phiên cục bộ đã bị khóa."
          : "Đã đăng xuất Zalo và khóa phiên Founder trên thiết bị.",
      );
    } catch {
      // Refresh the server-authoritative Zalo state instead of pretending that
      // logout succeeded or leaving the UI silently unchanged.
      try {
        const response = await fetch("/__mysticos/zalo/session", {
          credentials: "same-origin",
          cache: "no-store",
        });
        if (response.ok) setSession(await response.json() as ZaloSession);
      } catch {
        // Keep the last known server state when the service is unreachable.
      }
      setLinkStatus("Chưa thể xác nhận đăng xuất Zalo. Phiên Founder cục bộ đã bị khóa; hãy thử lại.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        zIndex: 10000,
        top: 12,
        right: 16,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 12px",
        border: "1px solid rgba(148,163,184,.35)",
        borderRadius: 999,
        background: "rgba(8,15,30,.92)",
        color: "#f8fafc",
        boxShadow: "0 8px 28px rgba(0,0,0,.28)",
        font: "500 13px/1.2 system-ui, sans-serif",
      }}
    >
      {session?.authenticated && session.user ? (
        <>
          {session.user.pictureUrl ? (
            <img
              src={session.user.pictureUrl}
              alt=""
              referrerPolicy="no-referrer"
              style={{ width: 28, height: 28, borderRadius: "50%", objectFit: "cover" }}
            />
          ) : null}
          <span>{session.user.name}</span>
          {session.founderLinked ? (
            <><span role="status">Zalo đã liên kết Founder</span><button type="button" disabled={busy} onClick={() => void loginFounder()}>Đăng nhập Founder</button></>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void linkFounder();
              }}
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <input
                type="password"
                autoComplete="current-password"
                aria-label="Mật khẩu Founder"
                placeholder="Mật khẩu Founder"
                value={founderSecret}
                onChange={(event) => setFounderSecret(event.target.value)}
                minLength={12}
                maxLength={1024}
                required
                style={{ width: 150 }}
              />
              <button type="submit" disabled={busy || founderSecret.length < 12}>
                Xác thực Founder
              </button>
            </form>
          )}
          <button type="button" disabled={busy} onClick={() => void signOut()}>
            Đăng xuất
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={signIn}
          style={{
            border: 0,
            borderRadius: 999,
            padding: "8px 14px",
            background: "#0866ff",
            color: "white",
            cursor: "pointer",
            fontWeight: 650,
          }}
        >
          Đăng nhập bằng Zalo
        </button>
      )}
      {linkStatus ? <span role="status">{linkStatus}</span> : null}
    </div>
  );
}
