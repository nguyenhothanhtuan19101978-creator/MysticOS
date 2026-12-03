/**
 * Derives the authorization evaluation date from the trusted runtime clock
 * in the source's operating timezone. The request's own date/offset is not
 * trusted as "today": otherwise a caller could backdate both requestedAt and
 * asOfDate, or choose an arbitrary timezone, to reuse an expired permission.
 */
export function getXosombAuthorizationEvaluationDate(
    requestedAt: unknown,
    now: Date
): string {
    if (typeof requestedAt !== "string" || !Number.isFinite(Date.parse(requestedAt))) {
        throw new Error("XOSOMB request must include a valid requestedAt timestamp.");
    }
    if (!(now instanceof Date) || !Number.isFinite(now.getTime())) {
        throw new Error("XOSOMB authorization clock returned an invalid date.");
    }
    if (Date.parse(requestedAt) > now.getTime()) {
        throw new Error("XOSOMB request timestamp cannot be in the future.");
    }

    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Ho_Chi_Minh",
        calendar: "iso8601",
        numberingSystem: "latn",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(now);
    const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
    if (!values.year || !values.month || !values.day) {
        throw new Error("Unable to derive the XOSOMB source-local authorization date.");
    }
    return values.year + "-" + values.month + "-" + values.day;
}
