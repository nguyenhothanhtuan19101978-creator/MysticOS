/**
 * MysticOS Architecture Intelligence
 *
 * Repair Strategy Contract
 *
 * Defines possible architecture repair actions.
 *
 * MCK-019.C.6.6.4
 */



export type RepairStrategy =


    "REMOVE_CYCLE"


    |


    "RESTORE_LAYER_BOUNDARY"


    |


    "REDUCE_DEPENDENCY"


    |


    "OPTIMIZE_MODULE_STRUCTURE"


    |


    "NO_ACTION";