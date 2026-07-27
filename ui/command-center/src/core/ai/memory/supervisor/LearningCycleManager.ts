/**
 * MysticOS Learning Cycle Manager
 *
 * Quản lý chu kỳ học của Memory Intelligence Layer.
 *
 * Nhiệm vụ:
 *
 * - Trigger learning cycle
 * - Theo dõi trạng thái learning
 * - Chuẩn bị kết nối với:
 *      Experience Analyzer
 *      Memory Evolution
 *      Intelligence Bus
 *
 */


export interface LearningCycleResult {

    success:boolean;

    timestamp:number;

    agentId?:string;

}




export class LearningCycleManager {


    private running:boolean = false;



    private lastRun:number = 0;



    private currentAgent?:string;



    /**
     * Chạy một chu kỳ học
     *
     * agentId optional vì:
     *
     * MemorySupervisor
     * không nhất thiết biết agent cụ thể.
     *
     */
    runCycle(
        agentId?:string
    ):
    LearningCycleResult {



        this.running = true;


        this.currentAgent =
            agentId;



        const result:LearningCycleResult = {


            success:true,


            timestamp:
                Date.now(),


            agentId


        };



        this.lastRun =
            result.timestamp;



        this.running = false;



        return result;


    }





    /**
     * Trạng thái hiện tại
     */
    status():
    string {


        return this.running

            ? "running"

            : "idle";


    }





    /**
     * Kiểm tra cycle gần nhất
     */
    lastCycle():
    number {


        return this.lastRun;


    }





    /**
     * Agent đang học
     */
    activeAgent():
    string | undefined {


        return this.currentAgent;


    }



}




export const learningCycleManager =

    new LearningCycleManager();