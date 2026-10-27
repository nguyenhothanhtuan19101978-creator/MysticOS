import type { CouncilReviewReport } from "../review/CouncilReviewEngine";
/**
 * MysticOS Council Learning Extractor
 *
 * MXA-AUTO-001.A.5.2
 *
 * Converts review results into improvement proposals.
 */


export interface LearningProposal {


    sourceSession:string;


    lessons:string[];


    improvementAreas:string[];


    recommendations:string[];


    requiresFounderApproval:boolean;


}



export class CouncilLearningExtractor {


    extract(
        review:Pick<CouncilReviewReport, "session" | "evaluation">
    ):
    LearningProposal {


        return {


            sourceSession:
                review.session,


            lessons:
                review.evaluation.lessons,


            improvementAreas:
                review.evaluation.weaknesses,


            recommendations:
            [
                "Increase automation coverage",
                "Improve verification pipeline",
                "Maintain Constitution history"
            ],


            requiresFounderApproval:
                true


        };


    }


}
