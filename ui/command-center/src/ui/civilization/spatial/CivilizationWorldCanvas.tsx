export interface CivilizationWorldCanvasProps {

    mode?:
        string;

}


export function CivilizationWorldCanvas(
    {
        mode = "3D"
    }: CivilizationWorldCanvasProps
) {

    return (

        <section
            data-testid="civilization-world-canvas"
            data-mode={mode}
        >
            🏛 MysticOS Civilization Spatial Surface
        </section>

    );

}