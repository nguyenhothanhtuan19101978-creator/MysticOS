import { ProposalStorage } from "./ProposalStorage";
import {
    CouncilWorkIntentQueue,
    councilWorkIntentQueue,
} from "../../../src/core/council/work/CouncilWorkIntentSource";

export class ApprovedLearningConsumer {
    private readonly storage: ProposalStorage;
    private readonly queue: CouncilWorkIntentQueue;

    constructor(
        storage = new ProposalStorage(),
        queue = councilWorkIntentQueue,
    ) {
        this.storage = storage;
        this.queue = queue;
    }

    publishApprovedLearning(): number {
        const approved = this.storage.listApproved();
        let publishedCount = 0;

        for (const item of approved) {
            const proposal = item.document;

            const published = this.queue.publish({
                intentId: `LEARNING-${proposal.id}`,
                requester: "COUNCIL-LEARNING",
                objective:
                    "Execute Founder-approved Council learning operationally.",
                question: [
                    "Apply the approved learning through the canonical Council Work pipeline.",
                    `Lessons: ${proposal.proposal.lessons.join("; ")}`,
                    `Improvement areas: ${proposal.proposal.improvementAreas.join("; ")}`,
                    `Recommendations: ${proposal.proposal.recommendations.join("; ")}`,
                    "Determine the next operational continuation using authoritative evidence.",
                ].join(" "),
                checkpoint: `LEARNING-${proposal.id}`,
            });

            if (published) {
                publishedCount += 1;
            }
        }

        return publishedCount;
    }
}
