import "./../../styles/spatial.css";

type Props = {

    children: React.ReactNode;

};

export default function SpatialScene({

    children,

}: Props) {

    return (

        <div className="spatial-scene">

            {children}

        </div>

    );

}