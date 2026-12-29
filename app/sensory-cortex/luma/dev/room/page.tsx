import type { Metadata } from 'next';
import { RoomDevClient } from './RoomDevClient';

export const metadata: Metadata = {
  title: 'Historical room harness',
  robots: { index: false, follow: false },
};

export default function HistoricalRoomDevPage() {
  return (
    <section aria-label="Historical UCSD room harness" className="overflow-x-hidden">
      <style>{'nextjs-portal{display:none !important}'}</style>
      <RoomDevClient />
    </section>
  );
}
