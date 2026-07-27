/**
 * MysticOS Intelligence Message
 *
 * IntelligenceMessage là cấu trúc giao tiếp
 * cấp cao giữa các hệ thống trí tuệ.
 *
 * Signal đại diện cho một xung thần kinh.
 * Message đại diện cho một thông điệp có ý nghĩa.
 *
 * Ví dụ:
 *
 * Memory:
 *   "Đã ghi nhớ một thông tin mới"
 *
 * Decision:
 *   "Cần đánh giá lại mục tiêu"
 *
 * Agent:
 *   "Đã hoàn thành nhiệm vụ"
 */

export type IntelligenceCategory =
    | "memory"
    | "decision"
    | "agent"
    | "world"
    | "system";



export interface IntelligenceMessage {


    /**
     * Định danh duy nhất
     */
    id: string;



    /**
     * Nhóm trí tuệ phát sinh message
     */
    category: IntelligenceCategory;



    /**
     * Hành động / sự kiện
     *
     * Ví dụ:
     * memory.created
     * decision.requested
     */
    action: string;



    /**
     * Dữ liệu truyền tải
     */
    data: unknown;



    /**
     * Thời điểm tạo
     */
    createdAt: number;

}