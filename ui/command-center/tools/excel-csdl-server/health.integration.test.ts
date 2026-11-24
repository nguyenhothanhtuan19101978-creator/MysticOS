import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:net";
import ExcelJS from "exceljs";
import { afterEach, describe, expect, it } from "vitest";

const START_SCRIPT = "tools/excel-csdl-server/start.ts";
const SYNTHETIC_TOKEN = "synthetic-excel-csdl-health-token-0001";
const children: ChildProcessWithoutNullStreams[] = [];
const temporaryDirectories: string[] = [];

async function reserveLoopbackPort(): Promise<number> {
  const reservation = createServer();
  await new Promise<void>((resolve, reject) => {
    reservation.once("error", reject);
    reservation.listen(0, "127.0.0.1", resolve);
  });
  const address = reservation.address();
  if (!address || typeof address === "string") throw new Error("Unable to reserve test port");
  await new Promise<void>((resolve, reject) => reservation.close(error => error ? reject(error) : resolve()));
  return address.port;
}

async function requestHealth(port: number, path: string) {
  const response = await fetch(`http://127.0.0.1:${port}${path}`, {
    method: "GET",
    signal: AbortSignal.timeout(2_000),
  });
  return {
    status: response.status,
    body: await response.text(),
    contentType: response.headers.get("content-type"),
  };
}

async function waitForHealth(port: number, child: ChildProcessWithoutNullStreams, stderr: () => string) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`Excel CSDL exited before readiness: ${stderr()}`);
    try { return await requestHealth(port, "/_ops/live"); }
    catch { await new Promise(resolve => setTimeout(resolve, 100)); }
  }
  throw new Error(`Excel CSDL did not open its test listener: ${stderr()}`);
}

afterEach(async () => {
  for (const child of children.splice(0)) {
    if (child.exitCode === null && child.signalCode === null) {
      child.kill("SIGTERM");
      await Promise.race([
        once(child, "exit").then(() => undefined),
        new Promise(resolve => setTimeout(resolve, 3_000)),
      ]);
      if (child.exitCode === null && child.signalCode === null) child.kill();
    }
  }
  for (const directory of temporaryDirectories.splice(0)) {
    await rm(directory, { recursive: true, force: true });
  }
});

describe("Excel CSDL local health integration", () => {
  it("reports ready only after opening a temporary workbook and CSDL worksheet", async () => {
    const directory = await mkdtemp(join(tmpdir(), "mysticos-csdl-health-"));
    temporaryDirectories.push(directory);
    const workbookPath = join(directory, "synthetic-csdl.xlsx");
    const workbook = new ExcelJS.Workbook();
    workbook.addWorksheet("CSDL").getCell("A1").value = "synthetic";
    await workbook.xlsx.writeFile(workbookPath);

    const port = await reserveLoopbackPort();
    const child = spawn(process.execPath, ["node_modules/tsx/dist/cli.mjs", START_SCRIPT], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        MYSTICOS_EXCEL_CSDL_PORT: String(port),
        MYSTICOS_EXCEL_CSDL_FILE: workbookPath,
        MYSTICOS_EXCEL_CSDL_SHEET: "CSDL",
        MYSTICOS_EXCEL_CSDL_TRUSTED_PROXY_ADDRESSES: "127.0.0.1",
        MYSTICOS_EXCEL_CSDL_SERVICE_TOKEN: SYNTHETIC_TOKEN,
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    children.push(child);

    let stderr = "";
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (chunk: string) => { stderr += chunk; });

    const live = await waitForHealth(port, child, () => stderr);
    expect(live).toEqual({
      status: 200,
      body: '{"status":"live"}',
      contentType: "application/json; charset=utf-8",
    });

    const ready = await requestHealth(port, "/_ops/ready");
    expect(ready.status).toBe(200);
    expect(ready.body).toBe('{"status":"ready"}');
    expect(ready.contentType).toBe("application/json; charset=utf-8");
    expect(ready.body).not.toContain(SYNTHETIC_TOKEN);
    expect(ready.body).not.toContain(workbookPath);

    const protectedRoute = await fetch(`http://127.0.0.1:${port}/__mysticos/excel-csdl/lookup`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sheetName: "CSDL", range: "A1:A1", lookupValue: "synthetic", columnIndex: 1 }),
      signal: AbortSignal.timeout(2_000),
    });
    expect(protectedRoute.status).toBe(401);
  }, 15_000);
});
