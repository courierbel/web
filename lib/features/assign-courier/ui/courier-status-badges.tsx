import { Badge } from '@/lib/shared/ui/badge';

import type { CourierBadge } from '../lib/courier-badges';

type CourierStatusBadgesProps = {
  badges: CourierBadge[];
};

export function CourierStatusBadges({ badges }: CourierStatusBadgesProps) {
  if (badges.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {badges.map((badge) => (
        <Badge key={badge.label} className="text-2xs" tone={badge.tone}>
          {badge.label}
        </Badge>
      ))}
    </div>
  );
}
