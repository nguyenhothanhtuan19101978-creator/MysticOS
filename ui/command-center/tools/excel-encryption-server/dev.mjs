import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createConnection, createServer } from "node:net";
import { fileURLToPath } from "node:url";

const directory = new URL(".", import.meta.url);
const serviceEntry = fileURLToPath(new URL("./start.mjs", directory));
const viteEntry = fileURLToPath(new URL("../../node_modules/vite/bin/vite.js", directory));
const host = "127.0.0.1";

function getAvailablePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, host, () => {
      const address = probe.address();
      if (!address || typeof address === "string") {
        probe.close();
        reject(new Error("Could not allocate a local Excel service port."));
        return;
      }
      probe.close((error) => error ? reject(error) : resolve(address.port));
    });
  });
}

function waitForService(port, child) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    const check = () => {
      if (child.exitCode !== null || child.signalCode !== null) {
        reject(new Error("Excel password service stopped before becoming ready."));
        return;
      }
      const socket = createConnection({ host, port });
      socket.setTimeout(300);
      socket.once("connect", () => {
        socket.destroy();
        resolve();
      });
      socket.once("error", () => {
        socket.destroy();
        retry();
      });
      socket.once("timeout", () => {
        socket.destroy();
        retry();
      });
    };
    const retry = () => {
      attempts += 1;
      if (attempts >= 100) {
        reject(new Error("Excel password service did not start within 10 seconds."));
        return;
      }
      setTimeout(check, 100);
    };
    check();
  });
}

const port = await getAvailablePort();
const environment = {
  ...process.env,
  MYSTICOS_EXCEL_ENCRYPTION_PORT: String(port),
  MYSTICOS_EXCEL_ENCRYPTION_SERVICE_TOKEN: randomBytes(32).toString("hex"),
  MYSTICOS_EXCEL_ENCRYPTION_TRUSTED_PROXY_ADDRESSES: "127.0.0.1,::1",
};

const service = spawn(process.execPath, [serviceEntry], {
  cwd: process.cwd(),
  env: environment,
  stdio: "inherit",
});

let vite;
let stopping = false;

function stopChildren(signal = "SIGTERM") {
  if (stopping) return;
  stopping = true;
  if (vite && vite.exitCode === null) vite.kill(signal);
  if (service.exitCode === null) service.kill(signal);
}

process.once("SIGINT", () => stopChildren("SIGINT"));
process.once("SIGTERM", () => stopChildren("SIGTERM"));

try {
  await waitForService(port, service);
  if (stopping) process.exitCode = 1;
  else {
    console.info("[mysticos] Excel password service is ready.");
    const viteArguments = process.argv[2] === "preview" ? ["preview", "--strictPort"] : ["--strictPort"];
    vite = spawn(process.execPath, [viteEntry, ...viteArguments], {
      cwd: process.cwd(),
      env: environment,
      stdio: "inherit",
    });
    const exitCode = await new Promise((resolve, reject) => {
      vite.once("error", reject);
      vite.once("exit", (code, signal) => resolve(code ?? (signal ? 1 : 0)));
    });
    process.exitCode = exitCode;
  }
} catch (error) {
  console.error("[mysticos] Could not start Excel Center password support:", error);
  process.exitCode = 1;
} finally {
  if (service.exitCode === null) service.kill("SIGTERM");
}
