/**
 * MysticOS Memory Port Contract v1.0
 *
 * Role:
 * - Define intelligence access boundary to memory
 * - Prevent direct dependency on MemoryStore implementation
 * - Allow future governance controlled memory providers
 */


import type {
    MemoryRecord
} from "../../ai/memory/MemoryRecord";



export interface MemoryPort {


    add(
        memory: MemoryRecord
    ):
    MemoryRecord;




    getAll():

    MemoryRecord[];





    find(

        predicate:
        (
            memory: MemoryRecord
        ) => boolean

    ):

    MemoryRecord[];





    count():

    number;



}