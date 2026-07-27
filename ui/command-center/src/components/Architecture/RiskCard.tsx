/**
 * MysticOS Architecture Dashboard
 *
 * Risk Card
 *
 * MCK-019.C.6.6.2.1
 */


interface Props {

    level:string;

}



export default function RiskCard(
    {
        level
    }:Props
){

    return (

        <div
            style={{
                padding:"16px",
                border:"1px solid #444",
                borderRadius:"12px"
            }}
        >

            <h3>
                Architecture Risk
            </h3>


            <strong>
                {level}
            </strong>


        </div>

    );

}