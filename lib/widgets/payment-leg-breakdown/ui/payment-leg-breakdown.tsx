'use client';

import type {
  RoutePaymentDistanceComponent,
  RoutePaymentWindowComponent,
} from '@/lib/entity/route';
import { formatRoutePrice, formatWindowHint } from '@/lib/entity/route';
import { PriceRow, SectionTitle } from '@/lib/shared/ui/card';

type PaymentLegBreakdownProps = {
  window: RoutePaymentWindowComponent | null;
  distance?: RoutePaymentDistanceComponent | null;
  showDistance?: boolean;
  title?: string;
  /** Repeat the window price as an emphasised total row (default: true). */
  showTotal?: boolean;
};

export function PaymentLegBreakdown({
  window,
  distance = null,
  showDistance = false,
  title = 'Стоимость доставки',
  showTotal = true,
}: PaymentLegBreakdownProps) {
  const hasExitFee = showDistance && distance != null && distance.outsideExitFee > 0;
  const hasKmPrice = showDistance && distance != null && distance.outsideKmPrice > 0;

  if (!window && !hasExitFee && !hasKmPrice) {
    return null;
  }

  return (
    <div className="space-y-2">
      {title ? <SectionTitle as="h3">{title}</SectionTitle> : null}
      <div className="space-y-2.5 rounded-control border border-gray-100 bg-gray-50 p-3">
        {window ? (
          <PriceRow
            label={`Окно доставки (${formatWindowHint(window.windowMinutes)})`}
            value={formatRoutePrice(window.windowPrice)}
          />
        ) : null}

        {hasExitFee && distance ? (
          <PriceRow
            label="Выезд за зону"
            value={formatRoutePrice(distance.outsideExitFee)}
          />
        ) : null}

        {hasKmPrice && distance ? (
          <PriceRow
            label={`За городом${distance.outsideKm > 0 ? ` (${distance.outsideKm} км)` : ''}`}
            value={formatRoutePrice(distance.outsideKmPrice)}
          />
        ) : null}

        {window && showTotal ? (
          <div className="border-t border-gray-200 pt-2">
            <PriceRow
              emphasis
              label="Окно"
              value={formatRoutePrice(window.windowPrice)}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
