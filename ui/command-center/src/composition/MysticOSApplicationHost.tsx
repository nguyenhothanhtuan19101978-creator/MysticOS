import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { ZaloLoginControl } from "../features/zalo-auth/ZaloLoginControl";

const ProtectedApplication = lazy(() => import("../App"));

type StartupPhase =
  | "DEV_AUTHENTICATING"
  | "AWAITING_FOUNDER"
  | "BOOTSTRAPPING"
  | "READY"
  | "FAILED"
  | "SESSION_ENDING"
  | "SESSION_ENDED";

export function MysticOSApplicationHost() {
  const [phase, setPhase] = useState<StartupPhase>(
    import.meta.env.DEV ? "DEV_AUTHENTICATING" : "AWAITING_FOUNDER",
  );
  const [failure, setFailure] = useState<string | null>(null);
  const [sessionEndMessage, setSessionEndMessage] = useState<string | null>(
    null,
  );
  const mounted = useRef(false);
  const sessionEnding = useRef(false);
  const sessionShutdownPromise = useRef<Promise<void> | null>(null);
  const bootstrapPromise = useRef<Promise<void> | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const startProtectedBootstrap = useCallback((): Promise<void> => {
    if (bootstrapPromise.current) {
      return bootstrapPromise.current;
    }

    const operation = (async () => {
      setFailure(null);
      setPhase("BOOTSTRAPPING");

      try {
        const lifecycle = await import("./MysticOSApplicationBootstrap");
        await lifecycle.MysticOSApplicationBootstrap();

        if (mounted.current && !sessionEnding.current) {
          setPhase("READY");
        }
      } catch (error) {
        try {
          const lifecycle = await import("./MysticOSApplicationBootstrap");
          await lifecycle.MysticOSApplicationShutdown();
        } catch (shutdownError) {
          console.error(
            "[MYSTICOS-BOOT] Cleanup after protected bootstrap failure failed",
            shutdownError,
          );
        }

        if (mounted.current && !sessionEnding.current) {
          setFailure(error instanceof Error ? error.message : String(error));
          setPhase("FAILED");
        }
      }
    })();

    bootstrapPromise.current = operation;
    return operation;
  }, []);

  const handleFounderAuthenticated = useCallback(() => {
    void startProtectedBootstrap();
  }, [startProtectedBootstrap]);

  const handleFounderSessionEnding = useCallback((): Promise<void> => {
    if (sessionShutdownPromise.current) {
      return sessionShutdownPromise.current;
    }

    sessionEnding.current = true;
    setPhase("SESSION_ENDING");

    if (!bootstrapPromise.current) {
      sessionShutdownPromise.current = Promise.resolve();
      return sessionShutdownPromise.current;
    }

    const shutdown = (async () => {
      try {
        const lifecycle = await import("./MysticOSApplicationBootstrap");
        await lifecycle.MysticOSApplicationShutdown();
      } catch (error) {
        console.error(
          "[MYSTICOS-BOOT] Shutdown after Founder session end failed",
          error,
        );
      }
    })();

    sessionShutdownPromise.current = shutdown;
    return shutdown;
  }, []);

  const handleFounderSessionEnded = useCallback(
    (message?: string) => {
      setSessionEndMessage(message ?? "Phiên Founder đã kết thúc.");
      void handleFounderSessionEnding().then(() => {
        if (mounted.current) {
          setPhase("SESSION_ENDED");
        }
      });
    },
    [handleFounderSessionEnding],
  );

  useEffect(() => {
    if (!import.meta.env.DEV) {
      return;
    }

    let active = true;

    void (async () => {
      let runtime: {
        activate: () => Promise<{ success: boolean; reason: string }>;
        deactivate: () => void;
      };

      try {
        const [runtimeModule, sourceModule] = await Promise.all([
          import("../core/security/authentication/FounderAuthenticationRuntime"),
          import("../core/security/authentication/LocalFounderAuthenticationSource"),
        ]);

        if (!active) {
          return;
        }

        runtime = new runtimeModule.FounderAuthenticationRuntime(
          new sourceModule.LocalFounderAuthenticationSource(),
        );

        const authentication = await runtime.activate();

        if (!active) {
          if (authentication.success) {
            runtime.deactivate();
          }
          return;
        }

        if (!authentication.success) {
          setFailure(authentication.reason);
          setPhase("FAILED");
          return;
        }

        await startProtectedBootstrap();
      } catch (error) {
        if (active) {
          setFailure(error instanceof Error ? error.message : String(error));
          setPhase("FAILED");
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [startProtectedBootstrap]);

  useEffect(() => {
    if (phase !== "READY") {
      return;
    }

    const handlePageHide = (event: PageTransitionEvent) => {
      if (event.persisted) {
        return;
      }

      void import("./MysticOSApplicationBootstrap")
        .then(({ MysticOSApplicationShutdown }) =>
          MysticOSApplicationShutdown(),
        )
        .catch((error) => {
          console.error("[MYSTICOS-BOOT] Application shutdown failed", error);
        });
    };

    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, [phase]);

  const shellHeading =
    phase === "SESSION_ENDED"
      ? "Phiên Founder đã kết thúc"
      : phase === "DEV_AUTHENTICATING"
        ? "Đang xác thực môi trường phát triển"
        : phase === "BOOTSTRAPPING"
          ? "Đang khởi tạo MysticOS"
          : phase === "SESSION_ENDING"
            ? "Đang khóa phiên Founder"
            : phase === "FAILED"
              ? "Không thể mở phiên làm việc"
              : "Xác thực Founder để tiếp tục";

  const shellMessage =
    phase === "SESSION_ENDED"
      ? "Các thành phần vận hành đã dừng. Tải lại MysticOS khi sẵn sàng bắt đầu phiên mới."
      : phase === "DEV_AUTHENTICATING"
        ? "Đang thực hiện xác thực cục bộ chỉ dành cho môi trường phát triển."
        : phase === "BOOTSTRAPPING"
          ? "Danh tính Founder đã được xác thực. Các dịch vụ bảo vệ đang được khởi tạo; giao diện vận hành vẫn đang khóa."
          : phase === "SESSION_ENDING"
            ? "Phiên xác thực đã kết thúc. MysticOS đang dừng các thành phần vận hành."
            : phase === "FAILED"
              ? "MysticOS giữ trạng thái không vận hành vì xác thực hoặc protected bootstrap không hoàn tất."
              : "Đăng nhập Zalo và hoàn tất liên kết Founder, sau đó chọn Đăng nhập Founder. Phiên Founder hiện có cũng được kiểm tra qua cùng nguồn xác thực server-backed.";

  return (
    <>
      {phase === "READY" ? (
        <Suspense
          fallback={
            <div role="status" aria-busy="true">
              Đang tải giao diện MysticOS đã được bảo vệ...
            </div>
          }
        >
          <ProtectedApplication />
        </Suspense>
      ) : (
        <main
          aria-labelledby="mysticos-founder-gate-title"
          aria-busy={
            phase === "DEV_AUTHENTICATING" || phase === "BOOTSTRAPPING"
          }
          style={{
            alignItems: "center",
            background:
              "radial-gradient(circle at 50% 35%, rgba(37, 99, 235, 0.16), transparent 42%), #070b16",
            color: "#e5e7eb",
            display: "flex",
            justifyContent: "center",
            minHeight: "100vh",
            padding: "96px 24px 40px",
          }}
        >
          <section
            style={{
              border: "1px solid rgba(148, 163, 184, 0.24)",
              borderRadius: 20,
              maxWidth: 620,
              padding: "36px 32px",
              textAlign: "center",
              width: "100%",
            }}
          >
            <p
              style={{
                color: "#93c5fd",
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.2em",
                marginBottom: 16,
              }}
            >
              MYSTICOS · FOUNDER GATE
            </p>
            <h1
              id="mysticos-founder-gate-title"
              style={{ fontSize: 28, margin: "0 0 14px" }}
            >
              {shellHeading}
            </h1>
            <p
              role="status"
              style={{
                color: "#aab6ca",
                lineHeight: 1.7,
                margin: "0 auto",
                maxWidth: 520,
              }}
            >
              {shellMessage}
            </p>
            {sessionEndMessage ? (
              <p
                role="status"
                style={{
                  color: "#fca5a5",
                  lineHeight: 1.6,
                  marginTop: 20,
                  overflowWrap: "anywhere",
                }}
              >
                {sessionEndMessage}
              </p>
            ) : null}
            {failure ? (
              <p
                role="alert"
                style={{
                  color: "#fca5a5",
                  lineHeight: 1.6,
                  marginTop: 20,
                  overflowWrap: "anywhere",
                }}
              >
                {failure}
              </p>
            ) : null}
            {phase === "FAILED" || phase === "SESSION_ENDED" ? (
              <button
                type="button"
                onClick={() => window.location.reload()}
                style={{
                  background: "#1d4ed8",
                  border: 0,
                  borderRadius: 8,
                  color: "#fff",
                  cursor: "pointer",
                  fontWeight: 650,
                  marginTop: 20,
                  padding: "10px 16px",
                }}
              >
                Tải lại MysticOS
              </button>
            ) : null}
          </section>
        </main>
      )}
      {phase !== "SESSION_ENDED" ? (
        <ZaloLoginControl
          onFounderAuthenticated={handleFounderAuthenticated}
          onFounderSessionEnding={handleFounderSessionEnding}
          onFounderSessionEnded={handleFounderSessionEnded}
        />
      ) : null}
    </>
  );
}
