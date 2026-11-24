import { resolve } from "node:path";
import { CsdlWorkbookReader } from "./CsdlWorkbookReader.js";
import { createCsdlHttpServer } from "./CsdlHttpServer.js";

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required`);
  return value;
}

function parsePort(value: string | undefined): number {
  if (!value) return 5177;
  if (!/^[0-9]+$/.test(value)) throw new Error("MYSTICOS_EXCEL_CSDL_PORT must be a TCP port");
  const port = Number(value);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    throw new Error("MYSTICOS_EXCEL_CSDL_PORT must be a valid TCP port");
  }
  return port;
}

function parseTrustedProxyAddresses(value: string): Set<string> {
  const entries = value.split(",").map((part) => part.trim());
  if (entries.some((part) => !part)) throw new Error("Trusted proxy list contains an empty entry");
  const addresses = new Set(entries);
  if (addresses.size === 0) throw new Error("At least one trusted proxy address is required");
  return addresses;
}

const host = "127.0.0.1";
const port = parsePort(process.env.MYSTICOS_EXCEL_CSDL_PORT);
const filePath = resolve(required("MYSTICOS_EXCEL_CSDL_FILE"));
const physicalSheetName = process.env.MYSTICOS_EXCEL_CSDL_SHEET?.trim() || "CSDL";
const trustedProxyAddresses = parseTrustedProxyAddresses(
  required("MYSTICOS_EXCEL_CSDL_TRUSTED_PROXY_ADDRESSES"),
);
const serviceToken = required("MYSTICOS_EXCEL_CSDL_SERVICE_TOKEN");

const reader = new CsdlWorkbookReader({ filePath, physicalSheetName });
await reader.initialize();
const server = createCsdlHttpServer({ reader, trustedProxyAddresses, serviceToken });

server.headersTimeout = 10_000;
server.requestTimeout = 15_000;
server.keepAliveTimeout = 5_000;
server.maxHeadersCount = 32;
server.maxConnections = 32;

server.listen(port, host, () => {
  console.info("[excel-csdl] listening", {
    host,
    port,
    workbookConfigured: true,
    worksheetAlias: "CSDL",
  });
});

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  server.close((error) => {
    if (error) {
      console.error("[excel-csdl] shutdown failed");
      process.exitCode = 1;
    }
  });
  setTimeout(() => server.closeAllConnections(), 5_000).unref();
}
process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
