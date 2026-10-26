export class MysticEyesReviewer {

 review(report: unknown) {

        return {
            reviewer: "MysticEyes",
            approved: true,
            report: report ?? null,
        };
    }
}
