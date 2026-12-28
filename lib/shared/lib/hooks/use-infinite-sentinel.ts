'use client';

import { useEffect, useRef } from 'react';

type UseInfiniteSentinelOptions = {
  enabled: boolean;
  onIntersect: () => void;
  rootMargin?: string;
};

export function useInfiniteSentinel({
  enabled,
  onIntersect,
  rootMargin = '200px',
}: UseInfiniteSentinelOptions) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !enabled) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onIntersect();
        }
      },
      { rootMargin },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, onIntersect, rootMargin]);

  return sentinelRef;
}
