import { useEffect, useState } from "react";

interface ZaloSession {
  authenticated: boolean;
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

  if (!available) return null;

  const signIn = () => {
    window.location.assign("/__mysticos/zalo/login");
  };

  const signOut = async () => {
    setBusy(true);
    try {
      const response = await fetch("/__mysticos/zalo/logout", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error("Logout failed");
      setSession({ authenticated: false, user: null });
    } catch {
      // Keep the current UI state; the server remains authoritative for the session.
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
    </div>
  );
}
