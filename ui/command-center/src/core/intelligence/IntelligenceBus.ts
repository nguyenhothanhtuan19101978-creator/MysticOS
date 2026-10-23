/**
 * MysticOS Intelligence Bus Provider
 *
 * Singleton instance quản lý
 * Intelligence Event Bus toàn hệ thống.
 *
 * Mọi module:
 * - Kernel
 * - Memory
 * - Decision
 * - Agent
 * - World
 *
 * đều truy cập cùng một Bus.
 */


import {
    EventBus
} from "./bus";



class IntelligenceBusManager {


    private static instance:
        EventBus | null = null;



    /**
     * Lấy Intelligence Bus duy nhất
     */
    static getInstance(): EventBus {


        if(
            !this.instance
        ){

            this.instance =
                new EventBus();

        }


        return this.instance;

    }



    /**
     * Reset Bus
     *
     * Dùng cho:
     * - testing
     * - restart runtime
     */
    static reset():void {


        if(
            this.instance
        ){

            this.instance.clear();

        }


        this.instance = null;

    }

}



export const IntelligenceBus =
    IntelligenceBusManager.getInstance();