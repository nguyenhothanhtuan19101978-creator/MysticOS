import type {
    ReactNode
} from "react";


interface FounderSpaceProps {

    children?: ReactNode;

}



export function FounderSpace(
{
    children
}: FounderSpaceProps
){

    return (

        <section

            style={{

                width:"100%",

                minHeight:0,

                height:"auto",

                flex:1,

                

                display:"flex",

                alignItems:"center",

                justifyContent:"center",

                flexDirection:"column",

                overflow:"hidden"

            }}

        >

            <div

                style={{

                    fontSize:"48px"

                }}

            >

                👑

            </div>



            <h1>

                Không Gian Thánh Chủ

            </h1>



            {children}


        </section>

    );

}


