import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { StepBadge } from './step-badge';

type WizardTitleProps = {
  children: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
  badgeIcon?: LucideIcon;
};

export function WizardTitle({
  children,
  description,
  badge,
  badgeIcon,
}: WizardTitleProps) {
  return (
    <div className="space-y-2">
      {badge ? <StepBadge icon={badgeIcon}>{badge}</StepBadge> : null}
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">{children}</h1>
      {description ? <p className="text-base text-gray-500">{description}</p> : null}
    </div>
  );
}
