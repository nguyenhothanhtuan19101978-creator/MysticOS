export class UIArchitectReviewer {

    review(report: any) {

        return {
            reviewer: "UIArchitect",
            approved: true,
            report: report ?? null,
        };
    }
}