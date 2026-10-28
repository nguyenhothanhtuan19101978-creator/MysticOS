export class UiSurfaceScanner {

    scan(files: string[]) {

        return files.filter(file =>
            file.includes("Surface") ||
            file.includes("Dashboard") ||
            file.includes("Provider") ||
            file.endsWith(".tsx")
        )
    }
}
