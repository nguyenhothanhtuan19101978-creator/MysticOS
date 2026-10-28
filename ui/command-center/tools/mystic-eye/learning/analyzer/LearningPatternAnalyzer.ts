interface LearningLessonEntry {
    readonly lesson?: {
        readonly category?: string;
    };
}

interface LearningPattern {
    readonly category: string;
    readonly frequency: number;
    readonly signal: "RECURRING_LEARNING_AREA";
}

export class LearningPatternAnalyzer {
    analyze(
        lessons: readonly LearningLessonEntry[]
    ): {
        readonly source:
            "MYSTIC_LEARNING_PATTERN_ANALYZER";
        readonly status: "ANALYZED";
        readonly totalLessons: number;
        readonly patterns: LearningPattern[];
    } {
        const categories: Record<string, number> = {};

        for (
            const item of lessons
        ) {
            const category =
                item.lesson?.category;

            if (category) {
                categories[category] =
                    (categories[category] || 0) + 1;
            }
        }

        const patterns =
            Object.entries(categories)
                .map(
                    ([category, count]) => ({
                        category,
                        frequency: count,
                        signal:
                            "RECURRING_LEARNING_AREA" as const
                    })
                );

        return {
            source:
                "MYSTIC_LEARNING_PATTERN_ANALYZER",
            status:
                "ANALYZED",
            totalLessons:
                lessons.length,
            patterns
        };
    }
}