export class UiSurfaceReport {

    generate(items:any[]) {

        return {
            generatedAt:new Date().toISOString(),
            totalArtifacts:items.length,
            artifacts:items
        }
    }
}
