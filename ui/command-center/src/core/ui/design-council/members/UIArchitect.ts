export class UIArchitect {

    review(issue: any) {

        return {
            reviewer: "UIArchitect",
            approved: true,
            issue: issue ?? null,
        };
    }
}