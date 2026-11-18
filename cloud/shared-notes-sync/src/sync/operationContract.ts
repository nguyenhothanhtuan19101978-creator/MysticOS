export const MAX_PUSH_OPERATIONS = 50;
export const MAX_NOTE_TITLE_CODE_POINTS = 200;
export const MAX_NOTE_CONTENT_BYTES = 100_000;

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const UTC_ISO_MILLIS = /^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{3}Z$/;

export type NoteOperationKind = "CREATE" | "UPDATE" | "DELETE" | "RESTORE";

export interface PushOperation {
  operationId: string;
  schemaVersion: 1;
  workspaceId: string;
  deviceId: string;
  entityType: "note";
  entityId: string;
  operation: NoteOperationKind;
  baseVersion: number | null;
  createdAt: string;
  payload: Record<string, unknown>;
}

export interface PushBatch {
  schemaVersion: 1;
  workspaceId: string;
  operations: PushOperation[];
}

export interface PushValidationContext {
  workspaceId: string;
  deviceId: string;
}

export interface PushValidationError {
  code: "VALIDATION_FAILED";
  message: string;
  path: string;
}

export type PushValidationResult =
  | { ok: true; batch: PushBatch }
  | { ok: false; errors: PushValidationError[] };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasExactKeys(value: Record<string, unknown>, keys: string[]): boolean {
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  return actual.length === expected.length && actual.every((key, index) => key === expected[index]);
}

function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_V4.test(value);
}

function isUtcIsoMillis(value: unknown): value is string {
  if (typeof value !== "string" || !UTC_ISO_MILLIS.test(value)) return false;
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString() === value;
}

function isValidTitle(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  return trimmed.length > 0 && Array.from(trimmed).length <= MAX_NOTE_TITLE_CODE_POINTS;
}

function isValidContent(value: unknown): value is string {
  return typeof value === "string" && new TextEncoder().encode(value).byteLength <= MAX_NOTE_CONTENT_BYTES;
}

function validateOperation(
  value: unknown,
  index: number,
  context: PushValidationContext,
  errors: PushValidationError[],
): value is PushOperation {
  const prefix = `operations[${index}]`;
  if (!isRecord(value) || !hasExactKeys(value, [
    "operationId", "schemaVersion", "workspaceId", "deviceId", "entityType",
    "entityId", "operation", "baseVersion", "createdAt", "payload",
  ])) {
    errors.push({ code: "VALIDATION_FAILED", message: "Operation must contain exactly the documented fields.", path: prefix });
    return false;
  }

  let valid = true;
  const issue = (field: string, message: string) => {
    errors.push({ code: "VALIDATION_FAILED", message, path: `${prefix}.${field}` });
    valid = false;
  };

  if (!isUuid(value.operationId)) issue("operationId", "Must be a UUIDv4.");
  if (value.schemaVersion !== 1) issue("schemaVersion", "Only schema version 1 is supported.");
  if (value.workspaceId !== context.workspaceId || !isUuid(value.workspaceId)) issue("workspaceId", "Workspace does not match the authenticated workspace.");
  if (value.deviceId !== context.deviceId || !isUuid(value.deviceId)) issue("deviceId", "Device does not match the authenticated device.");
  if (value.entityType !== "note") issue("entityType", "Only note entities are supported.");
  if (!isUuid(value.entityId)) issue("entityId", "Must be a UUIDv4.");
  if (!isUtcIsoMillis(value.createdAt)) issue("createdAt", "Must be a UTC RFC 3339 timestamp with millisecond precision.");

  const operation = value.operation;
  if (operation !== "CREATE" && operation !== "UPDATE" && operation !== "DELETE" && operation !== "RESTORE") {
    issue("operation", "Unsupported operation.");
    return false;
  }

  if (!isRecord(value.payload)) {
    issue("payload", "Payload must be an object.");
    return false;
  }

  const payload = value.payload;
  if (operation === "CREATE") {
    if (value.baseVersion !== null) issue("baseVersion", "CREATE requires baseVersion null.");
    if (!hasExactKeys(payload, ["kind", "note"]) || payload.kind !== "CREATE" || !isRecord(payload.note) ||
        !hasExactKeys(payload.note, ["id", "title", "content"])) {
      issue("payload", "CREATE payload must contain kind and note with exactly id, title and content.");
    } else {
      if (payload.note.id !== value.entityId) issue("payload.note.id", "Must equal entityId.");
      if (!isValidTitle(payload.note.title)) issue("payload.note.title", "Title must contain 1–200 Unicode code points after trimming.");
      if (!isValidContent(payload.note.content)) issue("payload.note.content", "Content exceeds the 100,000-byte UTF-8 limit.");
    }
  } else {
    if (!Number.isSafeInteger(value.baseVersion) || (value.baseVersion as number) <= 0) {
      issue("baseVersion", "This operation requires a positive integer baseVersion.");
    }
    if (operation === "UPDATE") {
      if (!hasExactKeys(payload, ["kind", "changes"]) || payload.kind !== "UPDATE" || !isRecord(payload.changes)) {
        issue("payload", "UPDATE payload must contain kind and changes.");
      } else {
        const changes = payload.changes;
        const keys = Object.keys(changes);
        if (keys.length === 0 || keys.some(key => key !== "title" && key !== "content")) {
          issue("payload.changes", "UPDATE requires title and/or content only.");
        }
        if ("title" in changes && !isValidTitle(changes.title)) {
          issue("payload.changes.title", "Title must contain 1–200 Unicode code points after trimming.");
        }
        if ("content" in changes && !isValidContent(changes.content)) {
          issue("payload.changes.content", "Content exceeds the 100,000-byte UTF-8 limit.");
        }
      }
    } else if (operation === "DELETE") {
      if (!hasExactKeys(payload, ["kind", "deletedAt"]) || payload.kind !== "DELETE" || !isUtcIsoMillis(payload.deletedAt)) {
        issue("payload", "DELETE payload requires kind DELETE and a UTC timestamp with millisecond precision.");
      }
    } else if (!hasExactKeys(payload, ["kind"]) || payload.kind !== "RESTORE") {
      issue("payload", "RESTORE payload must contain only kind RESTORE.");
    }
  }

  return valid;
}

export function validatePushBatch(
  value: unknown,
  context: PushValidationContext,
): PushValidationResult {
  const errors: PushValidationError[] = [];
  if (!isRecord(value) || !hasExactKeys(value, ["schemaVersion", "workspaceId", "operations"])) {
    return { ok: false, errors: [{ code: "VALIDATION_FAILED", message: "Push body must contain exactly schemaVersion, workspaceId and operations.", path: "$" }] };
  }
  if (value.schemaVersion !== 1) errors.push({ code: "VALIDATION_FAILED", message: "Only schema version 1 is supported.", path: "schemaVersion" });
  if (value.workspaceId !== context.workspaceId || !isUuid(value.workspaceId)) {
    errors.push({ code: "VALIDATION_FAILED", message: "Workspace does not match the authenticated workspace.", path: "workspaceId" });
  }
  if (!Array.isArray(value.operations) || value.operations.length < 1 || value.operations.length > MAX_PUSH_OPERATIONS) {
    errors.push({ code: "VALIDATION_FAILED", message: "Push batch must contain 1–50 operations.", path: "operations" });
    return { ok: false, errors };
  }

  const operationIds = new Set<string>();
  value.operations.forEach((operation, index) => {
    validateOperation(operation, index, context, errors);
    if (isRecord(operation) && isUuid(operation.operationId)) {
      if (operationIds.has(operation.operationId)) {
        errors.push({ code: "VALIDATION_FAILED", message: "Operation IDs must be unique within a batch.", path: `operations[${index}].operationId` });
      }
      operationIds.add(operation.operationId);
    }
  });

  return errors.length > 0
    ? { ok: false, errors }
    : { ok: true, batch: value as unknown as PushBatch };
}
