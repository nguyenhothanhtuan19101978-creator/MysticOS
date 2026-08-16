/**
 * MysticOS Command Feedback Contract
 *
 * MCK-UI-REALITY-009.1
 *
 * Defines immutable feedback returned
 * after command execution.
 *
 * Boundary:
 *
 * Command Runtime
 *        ↓
 * Feedback Contract
 *        ↓
 * Memory Layer
 *
 *
 * MUST NOT contain:
 * - execution logic
 * - storage logic
 * - UI rendering logic
 */



export type CommandFeedbackStatus =

    | "SUCCESS"

    | "DENIED"

    | "FAILED";





export interface CommandFeedback {


    /**
     * Unique feedback identifier
     */
    id:
        string;



    /**
     * Original command identifier
     */
    commandId:
        string;



    /**
     * Executed action
     */
    action:
        string;



    /**
     * Execution source
     */
    source:
        string;



    /**
     * Feedback status
     */
    status:
        CommandFeedbackStatus;



    /**
     * Runtime explanation
     */
    message:
        string;



    /**
     * Creation timestamp
     */
    createdAt:
        number;



    /**
     * Optional runtime metadata
     */
    metadata?:
        Record<string, unknown>;

}