export class UIArchitectVisualReviewer {

    review(snapshot: any) {

        return {
            reviewer: "UIArchitect",
            approved: true,
            snapshot: snapshot ?? null,
        };
    }
}