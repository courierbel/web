import { cn } from '@/lib/shared/lib/cn';

type SkeletonProps = {
  className?: string;
};

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn('animate-pulse rounded-control bg-gray-200', className)}
    />
  );
}
