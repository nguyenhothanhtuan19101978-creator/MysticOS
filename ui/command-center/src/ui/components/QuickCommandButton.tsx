// src/ui/components/QuickCommandButton.tsx


/**
 * Quick Command Button UI
 *
 * MCK-002.8.5.3
 *
 * One-click MysticOS command trigger.
 */



import {

    commandExecutor

} from "../../core/command/CommandExecutor";







export interface QuickCommandButtonProps {


    commandId:string;


    label:string;


    description?:string;


    payload?:unknown;


    onResult?:

        (
            result:unknown
        ) => void;


}







export function QuickCommandButton(

    props:
    QuickCommandButtonProps

){


    const {


        commandId,


        label,


        description,


        payload,


        onResult



    } = props;







    const execute = ():void => {



        const result =

            commandExecutor.execute(

                commandId,

                payload

            );



        if(onResult){


            onResult(

                result

            );


        }


    };







    return (

        <button

            onClick={
                execute
            }

            title={
                description
            }

            style={{


                padding:
                    "12px 20px",



                borderRadius:
                    "12px",



                cursor:
                    "pointer",



                fontWeight:
                    700



            }}

        >

            {label}


        </button>

    );

}