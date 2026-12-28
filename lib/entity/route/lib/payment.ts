import type {
  RoutePaymentComponents,
  RoutePaymentWindowComponent,
} from '../model/types';

export function paymentWindowKey(deliveryWaypointId: number): string {
  return String(deliveryWaypointId);
}

export function findPaymentWindow(
  components: RoutePaymentComponents | null | undefined,
  deliveryWaypointId: number,
): RoutePaymentWindowComponent | null {
  if (!components) {
    return null;
  }

  return components.windows[paymentWindowKey(deliveryWaypointId)] ?? null;
}
