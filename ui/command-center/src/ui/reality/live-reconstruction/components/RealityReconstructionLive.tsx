import { TempleShell } from "../../../temple/components/TempleShell";

export function RealityReconstructionLive() {
    return (
        <div className="mysticos-reality-live">
            <TempleShell
                title="Reality Reconstruction"
                state="LIVE"
                visualState="ACTIVE"
            >
                <div data-reality-reconstruction="live" />
            </TempleShell>
        </div>
    );
}
