import fs from "fs";

type JsonPrimitive =
    | string
    | number
    | boolean
    | null;

type JsonValue =
    | JsonPrimitive
    | JsonValue[]
    | {
        readonly [key: string]: JsonValue;
    };

interface LessonHistoryEntry {
    readonly timestamp: string;
    readonly lesson: JsonValue;
}

export class LessonMemoryStore {
    private file =
        "docs/mystic-eye/learning/lesson-history.json";

    save(
        lesson: JsonValue
    ): {
        readonly saved: true;
        readonly count: number;
    } {
        let history: LessonHistoryEntry[] = [];

        if (
            fs.existsSync(this.file)
        ) {
            history =
                JSON.parse(
                    fs.readFileSync(
                        this.file,
                        "utf8"
                    )
                ) as LessonHistoryEntry[];
        }

        history.push({
            timestamp:
                new Date().toISOString(),
            lesson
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
            saved: true,
            count:
                history.length
        };
    }

    load(): LessonHistoryEntry[] {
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
        ) as LessonHistoryEntry[];
    }
}