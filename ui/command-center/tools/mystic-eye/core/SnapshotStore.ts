 /**
 * Mystic Eye Snapshot Store
 *
 * MXA-EYE-001.A.1
 */

import fs from "fs";

import type {
    PerceptionSnapshot,
} from "./PerceptionSnapshot";

const FILE =
    "docs/mystic-eye/perception/latest.json";

export class SnapshotStore {
    save(
        snapshot: PerceptionSnapshot,
    ): PerceptionSnapshot {
        fs.mkdirSync(
            "docs/mystic-eye/perception",
            {
                recursive: true,
            },
        );

        fs.writeFileSync(
            FILE,
            JSON.stringify(
                snapshot,
                null,
                2,
            ),
            "utf8",
        );

        return snapshot;
    }
}