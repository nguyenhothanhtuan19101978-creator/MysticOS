/**
 * Derives the authorization evaluation date from the trusted runtime clock,
 * expressed in the timezone offset carried by the immutable capture request.
 *
 * The request's own date is not trusted as "today": otherwise a caller could
 * backdate both requestedAt and asOfDate to reuse an expired permission.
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
    const requestedAtMs = Date.parse(requestedAt);
    if (requestedAtMs > now.getTime()) {
        throw new Error("XOSOMB request timestamp cannot be in the future.");
    }

    const zone = /(?:Z|([+-])(\d{2}):(\d{2}))$/.exec(requestedAt);
    if (!zone) throw new Error("XOSOMB requestedAt must include a timezone offset.");
    let offsetMinutes = 0;
    if (zone[1]) {
        const hours = Number(zone[2]);
        const minutes = Number(zone[3]);
        if (hours > 14 || minutes > 59 || (hours === 14 && minutes !== 0)) {
            throw new Error("XOSOMB requestedAt contains an invalid timezone offset.");
        }
        offsetMinutes = (hours * 60 + minutes) * (zone[1] === "+" ? 1 : -1);
    }

    return new Date(now.getTime() + offsetMinutes * 60_000).toISOString().slice(0, 10);
}
