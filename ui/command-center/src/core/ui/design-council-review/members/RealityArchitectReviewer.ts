export class RealityArchitectReviewer {

 review(report: unknown) {

        return {
            reviewer: "RealityArchitect",
            approved: true,
            report: report ?? null,
        };
    }
}
