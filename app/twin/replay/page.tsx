import type {Metadata} from 'next';
import Link from 'next/link';
import PoseReplayLab from '@/components/twin/PoseReplayLab';
export const metadata:Metadata={title:'Local motion replay',robots:{index:false,follow:false}};
export default function ReplayPage(){return <div className="mx-auto max-w-6xl px-5 pt-24 pb-20"><Link href="/twin/body" className="text-sm text-cyan">Living Twin / body</Link><h1 className="mt-4 text-4xl font-light sm:text-6xl">Motion evidence replay</h1><p className="mt-4 text-text-secondary">Inspect a time-indexed 3D pose sequence with explicit missing joints and optional locally attached video. This is a local research workspace, not an authenticated vault.</p><Link href="/twin/cohort" className="mt-5 inline-block rounded-lg border border-cyan/50 px-4 py-3 text-sm text-cyan">Compare multiple recording sessions</Link><PoseReplayLab/></div>;}
