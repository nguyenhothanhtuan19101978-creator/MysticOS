/**
 * MysticOS Intelligence Signal
 *
 * Signal là đơn vị tín hiệu cơ bản
 * được truyền qua Intelligence Bus.
 *
 * Mọi hệ thống trong MysticOS:
 * - Memory
 * - Decision
 * - Agent
 * - World
 * - Runtime
 *
 * có thể phát hoặc nhận Signal.
 */

export interface Signal<T = unknown> {

    /**
     * Loại tín hiệu
     */
    type: string;


    /**
     * Module tạo tín hiệu
     */
    source: string;


    /**
     * Thời điểm phát tín hiệu
     */
    timestamp: number;


    /**
     * Dữ liệu đi kèm
     */
    payload: T;

}