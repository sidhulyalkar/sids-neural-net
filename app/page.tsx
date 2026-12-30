import { ArrowRight, TreePalm } from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

/**
 * Homepage - Adaptive Fractal Dendritic Landing
 *
 * The landing neuron owns all eight primary destinations. Its geometry is
 * generated client-side from the actual viewport so wide screens receive a
 * wide arbor, portrait screens receive a taller arbor, and each visit gets a
 * fresh procedural morphology without changing the navigation topology.
 */
const AdaptiveFractalHome = dynamic(
  () => import('@/components/neural-atlas-canvas').then((module) => module.AdaptiveFractalHome),
  {
    loading: () => (
      <div className="fixed inset-0 flex items-center justify-center bg-[#010204]">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-pulse rounded-full border border-white/20" />
          <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-white/40">
            Growing dendritic field
          </p>
        </div>
      </div>
    ),
  }
);

export default function HomePage() {
  return (
    <>
      <AdaptiveFractalHome />
      <Link
        href="/world"
        prefetch={false}
        data-gesture-target
        className="group fixed right-2 top-2 z-40 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-cyan/40 bg-[#06151c] px-2.5 font-mono text-[11px] font-medium text-white shadow-[0_0_20px_rgba(102,227,255,0.08)] transition-colors hover:border-cyan hover:bg-[#0a2530] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan sm:right-4 sm:top-4 sm:gap-2 sm:px-4 sm:text-xs"
      >
        <TreePalm aria-hidden="true" className="hidden size-4 text-cyan min-[320px]:block sm:size-5" />
        <span>
          <span className="sr-only sm:not-sr-only">Enter </span>Sid’s iLand
        </span>
        <ArrowRight
          aria-hidden="true"
          className="hidden size-4 text-cyan motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 sm:block"
        />
      </Link>
    </>
  );
}
