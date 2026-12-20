import { timestamp } from "./db";
import { discoveryTick } from "./discovery";
import { failInterruptedRuns } from "./repo";

const globalForScheduler = globalThis as unknown as { __tcScheduler?: boolean; __tcTick?: boolean };

export function startScheduler() {
  if (globalForScheduler.__tcScheduler) return;
  globalForScheduler.__tcScheduler = true;
  failInterruptedRuns(timestamp());
  const tick = () => {
    if (globalForScheduler.__tcTick) return;
    globalForScheduler.__tcTick = true;
    void discoveryTick()
      .catch((error) => console.error("Discovery scheduler", error))
      .finally(() => {
        globalForScheduler.__tcTick = false;
      });
  };
  tick();
  setInterval(tick, 60_000);
}
