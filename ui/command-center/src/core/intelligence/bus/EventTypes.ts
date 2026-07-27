/**
 * MysticOS Intelligence Event Types
 *
 * Bộ định nghĩa sự kiện chuẩn của hệ thống.
 *
 * Mục tiêu:
 * - Tránh dùng string rời rạc.
 * - Tạo ngôn ngữ chung giữa các module.
 * - Dễ mở rộng khi MysticOS tiến hóa.
 */


export const IntelligenceEvents = {


    // =========================
    // SYSTEM EVENTS
    // =========================

    SYSTEM_READY:
        "system.ready",


    SYSTEM_STARTED:
        "system.started",



    SYSTEM_ERROR:
        "system.error",



    // =========================
    // MEMORY EVENTS
    // =========================

    MEMORY_CREATED:
        "memory.created",


    MEMORY_UPDATED:
        "memory.updated",


    MEMORY_RECALLED:
        "memory.recalled",



    // =========================
    // DECISION EVENTS
    // =========================

    DECISION_REQUESTED:
        "decision.requested",


    DECISION_CREATED:
        "decision.created",


    DECISION_COMPLETED:
        "decision.completed",



    // =========================
    // AGENT EVENTS
    // =========================

    AGENT_STARTED:
        "agent.started",


    AGENT_THINKING:
        "agent.thinking",


    AGENT_COMPLETED:
        "agent.completed",



    // =========================
    // WORLD EVENTS
    // =========================

    WORLD_CHANGED:
        "world.changed",


    ENTITY_CREATED:
        "world.entity.created",


    ENTITY_UPDATED:
        "world.entity.updated",



    // =========================
    // EVOLUTION EVENTS
    // =========================

    LEARNING_STARTED:
        "learning.started",


    LEARNING_COMPLETED:
        "learning.completed",


    EVOLUTION_TRIGGERED:
        "evolution.triggered"

} as const;



/**
 * Type helper
 *
 * Cho phép lấy type event
 * từ danh sách trên.
 */

export type IntelligenceEventType =
    typeof IntelligenceEvents[
        keyof typeof IntelligenceEvents
    ];