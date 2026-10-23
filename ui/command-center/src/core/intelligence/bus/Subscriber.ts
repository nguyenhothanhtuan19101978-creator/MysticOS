/**
 * MysticOS Intelligence Subscriber
 *
 * Subscriber đại diện cho một hệ thống
 * có khả năng tiếp nhận thông điệp trí tuệ
 * từ Intelligence Bus.
 *
 * Các module có thể trở thành Subscriber:
 *
 * - Memory Supervisor
 * - Decision Engine
 * - Agent Runtime
 * - World Runtime
 * - Evolution System
 */

import type {
 IntelligenceMessage
} from "./IntelligenceMessage";



export interface Subscriber {


    /**
     * Tên định danh của subscriber
     */
    id: string;



    /**
     * Xử lý message nhận được
     */
    onMessage(
        message: IntelligenceMessage
    ): void;


}