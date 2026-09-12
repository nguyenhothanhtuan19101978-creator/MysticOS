import { CouncilReviewEngine } from "./CouncilReviewEngine";
import { CouncilLearningExtractor } from "../learning/CouncilLearningExtractor";
import { ProposalStorage } from "../learning/ProposalStorage";
import type { LearningProposalDocument } from "../learning/LearningProposal";
import fs from "fs";
import path from "path";


const engine =
    new CouncilReviewEngine();


const report =
    engine.generate(
        "MXA-AUTO-001.A.4"
    );


const output =
    path.resolve(
        "docs/council/reviews",
        "latest-review.json"
    );


fs.writeFileSync(
    output,
    JSON.stringify(
        report,
        null,
        2
    ),
    "utf8"
);


// MXA-AUTO-001.A.5.2
// Convert the completed review into a
// Founder-gated learning proposal.

const learningProposal =
    new CouncilLearningExtractor()
        .extract(
            report
        );


const proposalDocument:
    LearningProposalDocument = {

    id:
        "LEARNING-" +
        Date.now(),

    createdAt:
        new Date().toISOString(),

    proposal:
        learningProposal,

    status:
        "PENDING_FOUNDER_APPROVAL"

};


// MXA-AUTO-001.A.5.3.2
// Persist the proposal for Founder review.

const proposalPath =
    new ProposalStorage()
        .save(
            proposalDocument
        );


console.log(
    "🧠 Council Self Review Completed"
);


console.log(
    JSON.stringify(
        report,
        null,
        2
    )
);


console.log(
    "Saved:",
    output
);


console.log(
    "Learning Proposal Created:",
    proposalPath
);


console.log(
    JSON.stringify(
        proposalDocument,
        null,
        2
    )
);