'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Footage that plays itself, muted and looping, only while it is on screen. Until then only
 * the poster loads; with reduced motion nothing plays on its own.
 */
export function SkiVideo({
  src,
  poster,
  alt,
  aspectRatio,
  fit = 'cover',
  priority = false,
  onVideo,
  className = '',
}: {
  src: string;
  poster: string;
  alt: string;
  aspectRatio?: string;
  fit?: 'cover' | 'contain';
  priority?: boolean;
  onVideo?: (el: HTMLVideoElement | null) => void;
  className?: string;
}) {
  const frame = useRef<HTMLDivElement | null>(null);
  const video = useRef<HTMLVideoElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [armed, setArmed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = frame.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting && !reduceMotion) setArmed(true);
      },
      { threshold: 0.4, rootMargin: '160px 0px' }
    );
    watcher.observe(node);
    return () => watcher.disconnect();
  }, [reduceMotion]);

  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (visible && !reduceMotion) void el.play().catch(() => undefined);
    else el.pause();
  }, [visible, armed, reduceMotion]);

  const objectFit = fit === 'cover' ? 'object-cover' : 'object-contain';
  return (
    <div ref={frame} className={`relative overflow-hidden bg-black ${className}`} style={aspectRatio ? { aspectRatio } : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={poster}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`absolute inset-0 h-full w-full ${objectFit}`}
      />
      {armed && (
        <video
          ref={(el) => {
            video.current = el;
            onVideo?.(el);
          }}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full ${objectFit}`}
        />
      )}
    </div>
  );
}
