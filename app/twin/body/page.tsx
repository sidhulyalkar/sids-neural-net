import type {Metadata} from 'next';
import Link from 'next/link';
import BodyLab from '@/components/twin/BodyLab';
export const metadata:Metadata={title:'Body Dynamics',alternates:{canonical:'/twin/body'}};
export default function BodyPage(){return <div className="mx-auto max-w-6xl px-5 pt-24 pb-20"><Link href="/twin" className="text-sm text-cyan">Living Twin / body</Link><h1 className="mt-4 text-4xl font-light sm:text-6xl">Body dynamics</h1><p className="mt-4 text-text-secondary">Explore a procedural joint rig and kinematics before personalized video-based reconstruction. Indo Board, climbing and board-sport sessions will eventually supply the measured poses.</p><Link href="/twin/replay" className="mt-5 inline-block rounded-lg border border-cyan/50 px-4 py-3 text-sm text-cyan">Open local pose and video replay</Link><BodyLab/></div>;}
