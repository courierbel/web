import type { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/shared/lib/cn';

type SectionTitleVariant = 'section' | 'sub' | 'eyebrow';

const variantClass: Record<SectionTitleVariant, string> = {
  section: 'text-xs font-bold tracking-label text-gray-500 uppercase',
  sub: 'text-xs font-bold tracking-label text-gray-500 uppercase',
  eyebrow: 'text-2xs font-bold tracking-label text-gray-500 uppercase',
};

type SectionTitleProps = HTMLAttributes<HTMLHeadingElement> & {
  variant?: SectionTitleVariant;
  as?: 'h2' | 'h3' | 'h4' | 'p';
  children: ReactNode;
};

export function SectionTitle({
  variant = 'section',
  as: Tag = 'h2',
  className,
  children,
  ...props
}: SectionTitleProps) {
  return (
    <Tag className={cn(variantClass[variant], className)} {...props}>
      {children}
    </Tag>
  );
}
