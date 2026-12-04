'use client';
import {useMemo} from 'react';
import type {PoseSequence} from '@/lib/twin/poseReplay';
import {segmentConsistency} from '@/lib/twin/morphology';
export default function SegmentConsistency({sequence}:{sequence:PoseSequence}){
 const rows=useMemo(()=>segmentConsistency(sequence),[sequence]);
 const unit=sequence.coordinateFrame==='reference-units'?'reference units':'model m';
 return <section className="rounded-xl border border-white/15 p-5"><h2 className="text-xl">Geometry consistency</h2><p className="mt-3 text-sm text-text-secondary">Inspect whether reconstructed joint-to-joint lengths remain consistent across the sequence. Median and median absolute deviation (MAD) reduce sensitivity to outliers, but cannot establish anatomical accuracy or true body dimensions.</p>
 <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-xs"><thead><tr className="border-b border-white/15"><th className="p-2">Segment</th><th className="p-2">Samples</th><th className="p-2">Median ({unit})</th><th className="p-2">Relative MAD</th></tr></thead><tbody>{rows.map(row=><tr key={row.id} className="border-b border-white/10"><th scope="row" className="p-2 font-normal">{row.id}</th><td className="p-2">{row.count}/{sequence.frames.length}</td><td className="p-2">{row.medianLength?.toFixed(3)??'Unavailable'}</td><td className="p-2">{row.relativeMad===null?'Unavailable':(row.relativeMad*100).toFixed(1)+'%'}</td></tr>)}</tbody></table></div>
 <p className="mt-3 text-xs text-text-secondary">At least five valid samples and 50% sample coverage are required. No missing joints are filled. Coverage and variation are descriptive, not confidence scores. No personal geometry is fitted or published.</p></section>;
}
