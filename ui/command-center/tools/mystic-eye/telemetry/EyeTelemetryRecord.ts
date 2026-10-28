/**
 * Eye Telemetry Record
 *
 * MXA-EYE-004.A.4
 *
 * Responsibility:
 * Store Mystic Eye observations.
 */

export interface EyeTelemetryRecord {

    source:
        "MYSTIC_EYE_TELEMETRY";

    timestamp:
        string;

    metric:
        Record<string, unknown>;

    status:
        "STORED";

}