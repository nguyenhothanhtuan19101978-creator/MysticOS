export class MysticEyesReviewer {

 review(issue: unknown) {

        return {
            reviewer: "MysticEyes",
            approved: true,
            issue: issue ?? null,
        };
    }
}
