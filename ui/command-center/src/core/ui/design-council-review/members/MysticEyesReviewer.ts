export class MysticEyesReviewer {

    review(report: any) {

        return {
            reviewer: "MysticEyes",
            approved: true,
            report: report ?? null,
        };
    }
}