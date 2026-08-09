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

                height:"100vh",

                display:"flex",

                alignItems:"center",

                justifyContent:"center",

                flexDirection:"column"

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