import fs from "fs";

const FILE = "docs/council/memory/governance-memory.json";

export type JsonValue =
    | string
    | number
    | boolean
    | null
    | JsonValue[]
    | { [key: string]: JsonValue };

export interface GovernanceMemoryEntry {
    type: string;
    timestamp: string;
    data: JsonValue;
}

function isJsonValue(value: unknown): value is JsonValue {
    if (
        value === null ||
        typeof value === "string" ||
        typeof value === "boolean"
    ) {
        return true;
    }

    if (typeof value === "number") {
        return Number.isFinite(value);
    }

    if (Array.isArray(value)) {
        return value.every(isJsonValue);
    }

    if (typeof value !== "object") {
        return false;
    }

    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
        return false;
    }

    return Object.values(value).every(isJsonValue);
}

function parseMemory(content: string): GovernanceMemoryEntry[] {
    const parsed: unknown = JSON.parse(content);

    if (!Array.isArray(parsed)) {
        throw new Error("Governance memory must be a JSON array.");
    }

    for (const entry of parsed) {
        if (
            typeof entry !== "object" ||
            entry === null ||
            Array.isArray(entry) ||
            !("type" in entry) ||
            typeof entry.type !== "string" ||
            !("timestamp" in entry) ||
            typeof entry.timestamp !== "string" ||
            !("data" in entry) ||
            !isJsonValue(entry.data)
        ) {
            throw new Error("Invalid governance memory entry.");
        }
    }

    return parsed as GovernanceMemoryEntry[];
}

export class GovernanceMemoryConnector {
    store<T>(record: T): T {
        if (!isJsonValue(record)) {
            throw new Error("Governance memory record is not JSON-compatible.");
        }

        let memory: GovernanceMemoryEntry[] = [];

        if (fs.existsSync(FILE)) {
            memory = parseMemory(fs.readFileSync(FILE, "utf8"));
        }

        memory.push({
            type: "GOVERNANCE_DECISION_MEMORY",
            timestamp: new Date().toISOString(),
            data: record,
        });

        fs.mkdirSync("docs/council/memory", { recursive: true });
        fs.writeFileSync(FILE, JSON.stringify(memory, null, 2), "utf8");

        return record;
    }

    read(): GovernanceMemoryEntry[] {
        if (!fs.existsSync(FILE)) {
            return [];
        }

        return parseMemory(fs.readFileSync(FILE, "utf8"));
    }
}
