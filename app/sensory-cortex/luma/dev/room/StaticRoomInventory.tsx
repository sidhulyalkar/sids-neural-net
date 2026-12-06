import { SCENE_OBJECT_COPY } from '@/components/sensory-cortex/luma/scene/composition';
import { buildEstimatedHistoricalRoom } from '@/components/sensory-cortex/luma/scene/layout';

const room = buildEstimatedHistoricalRoom();

export function StaticRoomInventory() {
  return (
    <div className="mx-auto w-full max-w-6xl overflow-x-hidden px-4 py-8 sm:px-6">
      <p className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-cyan">LU-01 · estimated reconstruction</p>
      <h1 className="mt-3 text-4xl font-light text-text-primary">Historical UCSD room</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-text-secondary">
        Poses are estimates from a monocular video. Room dimensions, desk height, monitor models, and the LED pixel count are unknown. The 3D view is optional. This list is the same arrangement.
      </p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {room.objects.map((object) => {
          const copy = SCENE_OBJECT_COPY[object.id];
          return (
            <li key={object.id} className="node-shell p-4">
              <h2 className="text-base text-text-primary">{copy?.title ?? object.id}</h2>
              <p className="mt-1 text-xs uppercase tracking-wide text-cyan">Estimated pose · approximation</p>
              <p className="mt-2 text-sm leading-6 text-text-secondary">{copy?.detail}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
