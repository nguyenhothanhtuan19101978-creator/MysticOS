/**
 * Eye Telemetry Store
 *
 * MXA-EYE-004.A.4
 */

import {
    EyeTelemetryRecord,
} from "./EyeTelemetryRecord";

export class EyeTelemetryStore {

    private history:
        EyeTelemetryRecord[] = [];

    save(
        metric: Record<string, unknown>
    ): EyeTelemetryRecord {

        const record:
            EyeTelemetryRecord = {

            source:
                "MYSTIC_EYE_TELEMETRY",

            timestamp:
                new Date().toISOString(),

            metric,

            status:
                "STORED"

        };

        this.history.push(record);

        return record;

    }

    getHistory():
        EyeTelemetryRecord[] {

        return this.history;

    }

}