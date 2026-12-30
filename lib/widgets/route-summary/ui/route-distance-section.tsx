import { formatRoutePrice, type RoutePaymentComponents } from '@/lib/entity/route';
import { SectionTitle } from '@/lib/shared/ui/card';

type RouteDistanceSectionProps = {
  paymentComponents: RoutePaymentComponents | null | undefined;
};

/** Optional extra-fees breakdown (outside-zone exit fee, extra km). Returns null if nothing to show. */
export function RouteDistanceSection({ paymentComponents }: RouteDistanceSectionProps) {
  const distance = paymentComponents?.distance;

  if (
    !distance ||
    (distance.outsideExitFee <= 0 && distance.outsideKmPrice <= 0)
  ) {
    return null;
  }

  return (
    <section className="space-y-2 rounded-card border border-gray-200 bg-background p-4">
      <SectionTitle>Дистанция маршрута</SectionTitle>
      {distance.outsideExitFee > 0 ? (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-gray-500">Выезд за зону</span>
          <span className="text-sm font-bold text-gray-900">
            {formatRoutePrice(distance.outsideExitFee)}
          </span>
        </div>
      ) : null}
      {distance.outsideKmPrice > 0 ? (
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-gray-500">
            За городом
            {distance.outsideKm > 0 ? ` · ${distance.outsideKm} км` : ''}
          </span>
          <span className="text-sm font-bold text-gray-900">
            {formatRoutePrice(distance.outsideKmPrice)}
          </span>
        </div>
      ) : null}
    </section>
  );
}
