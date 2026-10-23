export const RepairStrategy = {

    CREATE_ADAPTER:
        "CREATE_ADAPTER",

    MOVE_DEPENDENCY:
        "MOVE_DEPENDENCY",

    CREATE_CONTRACT:
        "CREATE_CONTRACT",

    REMOVE_UNUSED_REFERENCE:
        "REMOVE_UNUSED_REFERENCE",

    REFACTOR_BOUNDARY:
        "REFACTOR_BOUNDARY",

} as const;


export type RepairStrategyType =
    typeof RepairStrategy[keyof typeof RepairStrategy];