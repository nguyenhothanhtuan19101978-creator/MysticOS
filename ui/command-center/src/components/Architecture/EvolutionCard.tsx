/**
 * MysticOS Architecture Dashboard
 *
 * Evolution Card
 *
 * MCK-019.C.6.6.2.1
 */


interface Props {

    trend:string;

    evolution:string;

}



export default function EvolutionCard(
    {
        trend,
        evolution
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
                Evolution
            </h3>


            <div>
                Trend:
                {" "}
                {trend}
            </div>


            <div>
                {evolution}
            </div>


        </div>

    );

}