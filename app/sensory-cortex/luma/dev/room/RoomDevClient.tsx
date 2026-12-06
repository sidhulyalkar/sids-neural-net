'use client';

import dynamic from 'next/dynamic';
import { StaticRoomInventory } from './StaticRoomInventory';

const RoomHarness = dynamic(() => import('./RoomHarness'), {
  ssr: false,
  loading: () => <StaticRoomInventory />,
});

export function RoomDevClient() {
  return <RoomHarness />;
}
