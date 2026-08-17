/**
 * MysticOS Command Feedback Memory Buffer
 *
 * MCK-UI-REALITY-009.2
 *
 * Session memory boundary for
 * command execution feedback.
 *
 * MUST NOT contain:
 * - persistence logic
 * - database access
 * - execution logic
 */


import type {
    CommandFeedback
}
from "./CommandFeedbackContract";



export interface CommandFeedbackMemory {


    add(
        feedback:
            CommandFeedback
    ):
        void;



    list():
        CommandFeedback[];



    latest():
        CommandFeedback | undefined;



    clear():
        void;


}





export class DefaultCommandFeedbackMemoryBuffer

implements CommandFeedbackMemory {



    private feedbacks:
        CommandFeedback[] = [];





    add(

        feedback:
            CommandFeedback

    ):
    void {


        this.feedbacks.push(
            feedback
        );


    }







    list():

    CommandFeedback[] {


        return [

            ...this.feedbacks

        ];


    }







    latest():

    CommandFeedback | undefined {


        return this.feedbacks.at(-1);


    }







    clear():

    void {


        this.feedbacks = [];


    }


}