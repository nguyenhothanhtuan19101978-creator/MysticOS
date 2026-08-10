export class UiSurfaceClassifier {

    classify(file: string) {

        if(file.includes("Constitution"))
            return "CONSTITUTION_SPACE"

        if(file.includes("Runtime"))
            return "RUNTIME_SPACE"

        if(file.includes("Agent"))
            return "AGENT_SPACE"

        if(file.includes("Memory"))
            return "MEMORY_SPACE"

        if(file.includes("Intelligence"))
            return "INTELLIGENCE_SPACE"

        if(file.includes("MysticEye"))
            return "FOUNDER_SPACE"

        return "UNKNOWN"
    }
}
