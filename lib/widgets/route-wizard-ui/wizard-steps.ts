import { ROUTES } from '@/lib/shared/config/routes';

export type WizardStepId =
  | 'intro'
  | 'pickup'
  | 'delivery'
  | 'package'
  | 'review'
  | 'confirm';

export type WizardStep = {
  id: WizardStepId;
  path: string;
  /** Step to return to via the header back button. */
  backHref: string;
  /** 1-based position in the counted flow; 0 for the intro screen. */
  number: number;
};

export const WIZARD_TOTAL_STEPS = 5;

export const WIZARD_STEPS: readonly WizardStep[] = [
  { id: 'intro', path: ROUTES.routeIntro, backHref: ROUTES.dashboard, number: 0 },
  { id: 'pickup', path: ROUTES.routePickup, backHref: ROUTES.dashboard, number: 1 },
  { id: 'delivery', path: ROUTES.routeDelivery, backHref: ROUTES.routePickup, number: 2 },
  { id: 'package', path: ROUTES.routePackage, backHref: ROUTES.routeDelivery, number: 3 },
  { id: 'review', path: ROUTES.routeReview, backHref: ROUTES.routePackage, number: 4 },
  { id: 'confirm', path: ROUTES.routeConfirm, backHref: ROUTES.routeReview, number: 5 },
];

export function resolveWizardStep(pathname: string | null): WizardStep | null {
  if (!pathname) {
    return null;
  }
  return (
    WIZARD_STEPS.find(
      (step) => pathname === step.path || pathname.startsWith(`${step.path}/`),
    ) ?? null
  );
}
