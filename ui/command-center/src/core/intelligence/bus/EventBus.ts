/**
 * MysticOS Intelligence Event Bus
 *
 * Trung tâm giao tiếp giữa các hệ thống trí tuệ.
 *
 * Các module không gọi trực tiếp nhau.
 * Chúng giao tiếp thông qua EventBus.
 *
 * Architecture:
 *
 * Memory
 *    |
 *    | publish
 *    ▼
 * EventBus
 *    |
 *    ├── Decision
 *    ├── Agent
 *    ├── World
 *    └── Evolution
 *
 */


import type {
 IntelligenceMessage
} from "./IntelligenceMessage";



export type EventHandler =
    (
        message: IntelligenceMessage
    ) => void;



export class EventBus {


    private listeners:
        Map<string, EventHandler[]>;



    constructor(){

        this.listeners =
            new Map();

    }



    /**
     * Đăng ký lắng nghe một event
     */
    subscribe(
        event:string,
        handler:EventHandler
    ):()=>void{


        if(
            !this.listeners.has(event)
        ){

            this.listeners.set(
                event,
                []
            );

        }


        this.listeners
            .get(event)!
            .push(handler);



        /**
         * Return unsubscribe function
         *
         * Cho phép module tự rời khỏi Bus.
         */
        return ()=>{

            const handlers =
                this.listeners.get(event);


            if(!handlers)
                return;


            this.listeners.set(
                event,
                handlers.filter(
                    item =>
                    item !== handler
                )
            );

        };

    }





    /**
     * Phát thông điệp vào hệ thống
     */
    publish(
        message: IntelligenceMessage
    ):void{


        const handlers =
            this.listeners.get(
                message.action
            );


        if(!handlers)
            return;



        handlers.forEach(
            handler => {

                try {

                    handler(
                        message
                    );

                }
                catch(error){

                    console.error(
                        "[MysticOS EventBus Error]",
                        error
                    );

                }

            }
        );

    }





    /**
     * Xóa toàn bộ kết nối
     */
    clear():void{

        this.listeners.clear();

    }



    /**
     * Kiểm tra số lượng listener
     */
    listenerCount(
        event:string
    ):number{


        return (
            this.listeners
                .get(event)
                ?.length ?? 0
        );

    }


}