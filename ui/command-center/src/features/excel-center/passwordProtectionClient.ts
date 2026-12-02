const BASE_PATH = "/__mysticos/excel-encryption";

function toBase64(bytes: Uint8Array): string {
    let binary = "";
    const chunkSize = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
        const chunk = bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length));
        binary += String.fromCharCode(...chunk);
    }
    return btoa(binary);
}

function fromBase64(value: string): Uint8Array {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index++) {
        bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
}

async function request(
    operation: "inspect" | "encrypt" | "decrypt",
    bytes: Uint8Array,
    password?: string
): Promise<unknown> {
    const body = password === undefined
        ? { data: toBase64(bytes) }
        : { data: toBase64(bytes), password };

    let response: Response;
    try {
        response = await fetch(`${BASE_PATH}/${operation}`, {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            cache: "no-store",
            signal: AbortSignal.timeout(180_000),
            body: JSON.stringify(body)
        });
    } catch (cause) {
        if (cause instanceof DOMException && cause.name === "TimeoutError") {
            throw new Error("Xử lý tệp Excel vượt quá thời gian chờ 3 phút. Hãy kiểm tra tệp và thử lại.", { cause });
        }
        if (cause instanceof TypeError) {
            throw new Error("Không kết nối được dịch vụ bảo vệ Excel. Hãy khởi động lại MysticOS rồi thử lại.", { cause });
        }
        throw cause;
    }

    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
        const message =
            typeof payload === "object" && payload !== null &&
            "error" in payload && typeof payload.error === "string"
                ? payload.error
                : "Excel password service is unavailable.";
        throw new Error(message);
    }
    return payload;
}

export async function isPasswordProtectedWorkbook(
    bytes: Uint8Array
): Promise<boolean> {
    const payload = await request("inspect", bytes);
    if (
        typeof payload !== "object" || payload === null ||
        typeof (payload as { encrypted?: unknown }).encrypted !== "boolean"
    ) {
        throw new Error("Excel password service returned an invalid response.");
    }
    return (payload as { encrypted: boolean }).encrypted;
}

export async function encryptWorkbookBytes(
    bytes: Uint8Array,
    password: string
): Promise<Uint8Array> {
    const payload = await request("encrypt", bytes, password);
    if (
        typeof payload !== "object" || payload === null ||
        typeof (payload as { data?: unknown }).data !== "string"
    ) {
        throw new Error("Excel password service returned an invalid encrypted file.");
    }
    return fromBase64((payload as { data: string }).data);
}

export async function decryptWorkbookBytes(
    bytes: Uint8Array,
    password: string
): Promise<Uint8Array> {
    const payload = await request("decrypt", bytes, password);
    if (
        typeof payload !== "object" || payload === null ||
        typeof (payload as { data?: unknown }).data !== "string"
    ) {
        throw new Error("Excel password service returned an invalid workbook.");
    }
    return fromBase64((payload as { data: string }).data);
}
