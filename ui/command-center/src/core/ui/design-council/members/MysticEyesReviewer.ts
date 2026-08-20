export class MysticEyesReviewer {

    review(issue: any) {

        return {
            reviewer: "MysticEyes",
            approved: true,
            issue: issue ?? null,
        };
    }
}