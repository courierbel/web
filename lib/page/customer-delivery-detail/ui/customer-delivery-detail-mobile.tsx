'use client';

import type { Route } from '@/lib/entity/route';
import { DeliveryDetailMobile } from '@/lib/widgets/delivery-detail-mobile';

type CustomerDeliveryDetailMobileProps = {
  dashboardHref: string;
  route: Route;
};

export function CustomerDeliveryDetailMobile({
  dashboardHref,
  route,
}: CustomerDeliveryDetailMobileProps) {
  return <DeliveryDetailMobile dashboardHref={dashboardHref} route={route} />;
}
