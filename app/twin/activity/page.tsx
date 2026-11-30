import type {Metadata} from 'next';
import Link from 'next/link';
import ActivityLab from '@/components/twin/ActivityLab';
export const metadata:Metadata={title:'Local activity model',robots:{index:false,follow:false}};
export default function ActivityPage(){return <div className="mx-auto max-w-5xl px-5 pt-24 pb-20"><Link href="/twin" className="text-sm text-cyan">Living Twin / activity</Link><h1 className="mt-4 text-4xl font-light sm:text-6xl">Activity patterns</h1><p className="mt-4 text-text-secondary">Explore how routines can become a historical behavioral prior. Nothing on this page represents the owner&apos;s real-time activity; this is a local workspace, not an authenticated vault.</p><ActivityLab/></div>;}
