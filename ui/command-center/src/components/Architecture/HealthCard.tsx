/**
 * MysticOS Architecture Dashboard
 *
 * Health Card
 *
 * MCK-019.C.6.6.2.1
 */


interface Props {

    score:number;

    status:string;

}



export default function HealthCard(
    {
        score,
        status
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
                Architecture Health
            </h3>


            <div
                style={{
                    fontSize:"32px"
                }}
            >
                {score}/100
            </div>


            <div>
                Status:
                {" "}
                {status}
            </div>


        </div>

    );

}