import type {Metadata} from 'next';
import Link from 'next/link';
import SpatialLab from '@/components/twin/SpatialLab';
import DiscountLab from '@/components/twin/DiscountLab';
export const metadata:Metadata={title:'Neural Gym',alternates:{canonical:'/twin/gym'}};
export default function GymPage(){return <div className="mx-auto max-w-5xl px-5 pt-24 pb-20"><Link href="/twin" className="text-sm text-cyan">Living Twin / gym</Link><h1 className="mt-4 text-4xl font-light">Behavioral experiment library</h1><p className="mt-3 text-text-secondary">Task-specific behavior before neural acquisition. All choices remain local unless exported.</p><Link href="/twin/brain" className="mt-6 inline-block text-cyan underline">Probabilistic reversal demonstration</Link><DiscountLab/><SpatialLab/></div>;}
