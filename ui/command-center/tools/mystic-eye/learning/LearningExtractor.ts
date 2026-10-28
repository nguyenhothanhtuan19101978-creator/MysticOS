interface LearningTrendItem {
    readonly signal?: string;
}

interface LearningTrend {
    readonly trends?: readonly LearningTrendItem[];
}

interface LearningLesson {
    readonly category: string;
    readonly lesson: string;
    readonly source: "MYSTIC_EYE";
}

export class LearningExtractor {
    extract(
        trend: LearningTrend
    ): {
        readonly source: "MYSTIC_LEARNING_EXTRACTOR";
        readonly status: "LEARNED";
        readonly lessons: LearningLesson[];
    } {
        const lessons: LearningLesson[] = [];

        if (
            trend?.trends?.some(
                item =>
                    item.signal ===
                    "WARNING_PRESENT"
            )
        ) {
            lessons.push({
                category:
                    "SYSTEM_HEALTH",
                lesson:
                    "Warning signals should be tracked continuously",
                source:
                    "MYSTIC_EYE"
            });
        }

        return {
            source:
                "MYSTIC_LEARNING_EXTRACTOR",
            status:
                "LEARNED",
            lessons
        };
    }
}