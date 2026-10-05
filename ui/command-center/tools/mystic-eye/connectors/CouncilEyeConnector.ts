/**
 * Mystic Eye Council Connector
 *
 * MXA-EYE-001.A.4
 *
 * Responsibility:
 * Observe Council governance state.
 *
 * No decision authority.
 */

import fs from "fs";

interface CouncilReview {
    session?: string;
    evaluation?: {
        strengths?: unknown[];
        weaknesses?: unknown[];
    };
    nextAction?: string;
}

function isCouncilReview(value: unknown): value is CouncilReview {
    return typeof value === "object" && value !== null;
}

export class CouncilEyeConnector {
    observe() {
        const reviewFile = "docs/council/reviews/latest-review.json";

        let review: CouncilReview | null = null;

        if (fs.existsSync(reviewFile)) {
            const parsed: unknown = JSON.parse(
                fs.readFileSync(reviewFile, "utf8"),
            );

            if (isCouncilReview(parsed)) {
                review = parsed;
            }
        }

        return {
            source: "COUNCIL_GOVERNANCE",
            status: "OBSERVED",
            signals: {
                reviewAvailable: Boolean(review),
                session: review?.session ?? null,
                strengths: review?.evaluation?.strengths ?? [],
                weaknesses: review?.evaluation?.weaknesses ?? [],
                nextAction: review?.nextAction ?? null,
            },
        };
    }
}