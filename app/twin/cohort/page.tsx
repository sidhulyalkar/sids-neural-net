import type {Metadata} from 'next';
import Link from 'next/link';
import CrossSessionLab from '@/components/twin/CrossSessionLab';
export const metadata:Metadata={title:'Local motion cohort',robots:{index:false,follow:false}};
export default function CohortPage(){return <div className="mx-auto max-w-6xl px-5 pt-24 pb-20"><Link href="/twin" className="text-sm text-cyan">Living Twin / research</Link><h1 className="mt-4 text-4xl font-light sm:text-6xl">Motion cohort</h1><p className="mt-4 text-text-secondary">Compare geometry and joint configurations across independent recordings. A local research workspace, not an authenticated vault or personal anatomical reconstruction.</p><CrossSessionLab/></div>;}
