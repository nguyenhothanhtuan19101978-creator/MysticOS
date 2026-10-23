export class RealityArchitectReviewer {

    review(report: any) {

        return {
            reviewer: "RealityArchitect",
            approved: true,
            report: report ?? null,
        };
    }
}