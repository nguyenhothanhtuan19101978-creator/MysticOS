import { TempleShell } from "../../../temple/components/TempleShell";

export function LiveMysticOSComponentComposition() {
  return (
    <div className="mysticos-live-composition">
      <TempleShell
        title="MysticOS Live Composition"
        state="LIVE"
        visualState="ACTIVE"
      >
        <div data-mysticos-live-composition="active" />
      </TempleShell>
    </div>
  );
}
