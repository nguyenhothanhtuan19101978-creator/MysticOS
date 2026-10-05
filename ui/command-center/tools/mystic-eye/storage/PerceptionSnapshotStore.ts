/**
 * Mystic Eye Perception Snapshot Store
 *
 * MXA-EYE-001.A.6
 *
 * Responsibility:
 * Persist unified perception history.
 *
 * No reasoning.
 * No decision.
 */

import fs from "fs";

type JsonPrimitive =
    string
    | number
    | boolean
    | null;

type JsonValue =
    | JsonPrimitive
    | JsonValue[]
    | {
        readonly [key: string]: JsonValue;
    };

interface PerceptionHistoryEntry {
    readonly timestamp: string;
    readonly snapshot: JsonValue;
}

export class PerceptionSnapshotStore {

    private file =
        "docs/mystic-eye/history/perception-history.json";

    save(
        snapshot: JsonValue
    ): {
        saved: true;
        count: number;
    } {

        let history:
            PerceptionHistoryEntry[] = [];

        if (
            fs.existsSync(this.file)
        ) {

            history =
                JSON.parse(
                    fs.readFileSync(
                        this.file,
                        "utf8"
                    )
                ) as PerceptionHistoryEntry[];

        }

        history.push({

            timestamp:
                new Date().toISOString(),

            snapshot

        });

        fs.writeFileSync(

            this.file,

            JSON.stringify(
                history,
                null,
                2
            ),

            "utf8"

        );

        return {

            saved:
                true,

            count:
                history.length

        };

    }

    load():
        PerceptionHistoryEntry[] {

        if (
            !fs.existsSync(this.file)
        ) {

            return [];

        }

        return JSON.parse(

            fs.readFileSync(
                this.file,
                "utf8"
            )

        ) as PerceptionHistoryEntry[];

    }

}