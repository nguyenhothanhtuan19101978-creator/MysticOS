/**
 * MCK-BRIDGE-002.2.2
 * State Synchronization Context
 */

import type {
    WorldStateContract
} from "../contracts/WorldStateContract";


export interface StateSyncContext {


    /**
     * Synchronization request id
     */
    syncId:
        string;


    /**
     * Source state
     */
    source:
        WorldStateContract;


    /**
     * Target worlds
     */
    targets:
        WorldStateContract["world"][];


    /**
     * Synchronization timestamp
     */
    timestamp:
        string;

}