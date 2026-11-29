import type { Metadata } from 'next';
import Link from 'next/link';
import AtlasExplorer from '@/components/twin/AtlasExplorer';
export const metadata:Metadata={title:'Behavioral Atlas',alternates:{canonical:'/twin/atlas'},description:'Explore evidence-linked synthetic behavioral event representations.'};
export default function AtlasPage(){return <div className="mx-auto max-w-6xl px-5 pb-20 pt-24 sm:px-10">
 <Link href="/twin" className="text-sm text-cyan underline">Living Twin / atlas</Link>
 <h1 className="mt-4 text-4xl font-light sm:text-6xl">Behavioral Atlas</h1>
 <p className="mt-4 max-w-3xl text-text-secondary">Four experimental systems, one event language. Browse simulated examples of evidence, within-session trajectories and compatible feature neighborhoods. No EEG or personal observations are present.</p>
 <AtlasExplorer/>
 </div>;}
