/**
 * Mystic Eye Runtime Connector
 *
 * MXA-EYE-001.A.3
 *
 * Responsibility:
 * Observe runtime environment.
 *
 * No decision authority.
 */

import fs from "fs";

interface PackageManifest {
    scripts?: Record<string, unknown>;
}

function isPackageManifest(value: unknown): value is PackageManifest {
    return typeof value === "object" && value !== null;
}

export class RuntimeEyeConnector {
    observe() {
        const packageFile = "package.json";

        let scripts: Record<string, unknown> = {};

        if (fs.existsSync(packageFile)) {
            const parsed: unknown = JSON.parse(
                fs.readFileSync(packageFile, "utf8"),
            );

            if (isPackageManifest(parsed)) {
                scripts = parsed.scripts ?? {};
            }
        }

        return {
            source: "RUNTIME_ENVIRONMENT",
            status: "OBSERVED",
            signals: {
                nodeVersion: process.version,
                platform: process.platform,
                availableCommands: Object.keys(scripts),
                buildCommandAvailable: Boolean(scripts.build),
            },
        };
    }
}