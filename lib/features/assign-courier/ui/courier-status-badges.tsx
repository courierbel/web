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
        <span
          key={badge.label}
          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${badge.className}`}
        >
          {badge.label}
        </span>
      ))}
    </div>
  );
}
