import {

    SpatialScene,

    CommandNode,

} from "../components/Spatial";

export default function

SpatialCommandCenter() {

    return (

        <SpatialScene>

            <CommandNode

                title="Kernel"

                status="ONLINE"

            />

            <CommandNode

                title="Runtime"

                status="ONLINE"

            />

            <CommandNode

                title="Workflow"

                status="ONLINE"

            />

        </SpatialScene>

    );

}