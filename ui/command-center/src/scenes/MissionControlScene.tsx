import {
    SpatialScene,
    CommandNode,
} from "../components/Spatial";

export default function MissionControlScene() {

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

            <CommandNode
                title="Decision"
                status="ONLINE"
            />

        </SpatialScene>

    );

}