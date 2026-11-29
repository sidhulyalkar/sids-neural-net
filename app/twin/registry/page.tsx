import type {Metadata} from 'next';
import Link from 'next/link';
import RegistryLab from '@/components/twin/RegistryLab';
export const metadata:Metadata={title:'Private observation workspace',robots:{index:false,follow:false}};
export default function RegistryPage(){return <main className="mx-auto max-w-5xl px-5 pt-24 pb-20"><Link href="/twin" className="text-sm text-cyan">Living Twin / workspace</Link><h1 className="mt-4 text-4xl font-light">Observation workspace</h1><p className="mt-3 text-text-secondary">Inspect local, user-supplied observations. No files are uploaded or published; this workspace is not an authenticated vault. Closing the tab clears the in-memory registry.</p><RegistryLab/></main>;}
