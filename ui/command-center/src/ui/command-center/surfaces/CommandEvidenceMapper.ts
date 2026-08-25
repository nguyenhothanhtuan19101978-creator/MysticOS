/**
 * MysticOS Command Evidence Mapper
 *
 * MCK-UI-REALITY-009.4
 *
 * Converts command feedback into observable
 * evidence timeline items.
 *
 * MUST NOT contain:
 * - execution logic
 * - governance logic
 * - persistence logic
 */

import type {
    CommandFeedback,
} from "./CommandFeedbackContract";


export interface CommandEvidenceItem {

    id:
        string;

    timestamp:
        string;

    relativeLabel:
        string;

    action:
        string;

    status:
        string;

    message:
        string;

    source:
        string;

    metadata?:
        Record<string, unknown>;

}


function formatRelativeTime(
    createdAt: number
): string {

    const elapsed =
        Date.now() - createdAt;


    if (elapsed < 1000) {

        return "NOW";

    }


    if (elapsed < 60_000) {

        return `${Math.floor(elapsed / 1000)}s`;

    }


    if (elapsed < 3_600_000) {

        return `${Math.floor(elapsed / 60_000)}m`;

    }


    return new Date(
        createdAt
    ).toLocaleTimeString();

}


export function mapCommandEvidence(

    feedbacks:
        CommandFeedback[]

):
CommandEvidenceItem[] {

    return feedbacks.map(

        feedback => ({

            id:
                feedback.id,


            timestamp:
                new Date(
                    feedback.createdAt
                ).toLocaleTimeString(),


            relativeLabel:
                formatRelativeTime(
                    feedback.createdAt
                ),


            action:
                feedback.action,


            status:
                feedback.status,


            message:
                feedback.message,


            source:
                feedback.source,


            metadata:
                feedback.metadata,

        })

    );

}