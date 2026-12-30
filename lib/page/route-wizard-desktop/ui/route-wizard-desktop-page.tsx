'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, FileText, MapPin, Package, Plus, Trash2 } from 'lucide-react';

import { useAppDispatch, useAppSelector, useAppStore } from '@/lib/app/store/hooks';
import {
  addDraftDelivery,
  addDraftPickup,
  createDraft,
  deleteDraftWaypoint,
  formatArrivalWindowShort,
  formatWaypointPhone,
  isPlaceholderDeliveryItem,
  PLACEHOLDER_DELIVERY_ITEMS,
  publishDraft,
  selectDeliveryWaypoints,
  selectDraftRoute,
  selectDraftRouteId,
  selectIsEditingDraft,
  selectPickupWaypoint,
  selectPickupWaypointId,
  setActiveDeliveryWaypointId,
  updateDraftWaypoint,
  updateDraftWaypointItems,
  type DraftDeliveryItem,
  type DraftWaypointFields,
  type Waypoint,
} from '@/lib/entity/route';
import {
  listSenderDataRequest,
  type CustomerSenderData,
} from '@/lib/entity/user';
import {
  cancelDraftWizard,
  getSkipRouteIntro,
  setSkipRouteIntro,
} from '@/lib/features/start-route';
import { ROUTES } from '@/lib/shared/config/routes';
import { cn } from '@/lib/shared/lib/cn';
import { Button, IconButton } from '@/lib/shared/ui/button';
import { SectionTitle } from '@/lib/shared/ui/card';
import { ConfirmModal } from '@/lib/shared/ui/modal';
import { PageState } from '@/lib/shared/ui/state';
import { RouteDeliveryForm } from '@/lib/widgets/route-delivery-form';
import { RoutePackageForm } from '@/lib/widgets/route-package-form';
import { RoutePickupForm } from '@/lib/widgets/route-pickup-form';
import { RouteDistanceSection } from '@/lib/widgets/route-summary';
import {
  IntroCard,
  SummarySidebar,
  WizardSection,
} from '@/lib/widgets/route-wizard-desktop';
import { InfoNote } from '@/lib/widgets/route-wizard-ui';

const MAX_DELIVERIES = 3;

type SectionKey = 'pickup' | 'confirm' | `delivery:${string}`;

function deliveryKey(waypointId: number | 'new'): SectionKey {
  return `delivery:${waypointId}` as SectionKey;
}

function deliveryOrdinalTitle(number: number): string {
  switch (number) {
    case 1:
      return 'Первая доставка';
    case 2:
      return 'Вторая доставка';
    case 3:
      return 'Третья доставка';
    default:
      return `Доставка #${number}`;
  }
}

function pickupSummary(pickup: Waypoint | null): string | null {
  if (!pickup) return null;
  const window = formatArrivalWindowShort(pickup.arrivalStart, pickup.arrivalEnd);
  const phone = formatWaypointPhone(pickup.phone);
  const parts = [pickup.address, window, phone].filter(Boolean);
  return parts.join(' · ') || null;
}

function deliverySummary(delivery: Waypoint): string | null {
  const window = formatArrivalWindowShort(delivery.arrivalStart, delivery.arrivalEnd);
  const parts = [delivery.address, window].filter(Boolean);
  return parts.join(' · ') || null;
}

function deliveryPackageAnchorId(waypointId: number): string {
  return `delivery-package-${waypointId}`;
}

function DeliveryStepTrail({
  addressDone,
  packageDone,
}: {
  addressDone: boolean;
  packageDone: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span
        className={cn(
          'rounded-full px-2.5 py-1 text-2xs font-bold tracking-label uppercase',
          addressDone ? 'bg-success-tint text-success' : 'bg-primary text-white',
        )}
      >
        1. Адрес
      </span>
      <span className="text-gray-300" aria-hidden>
        →
      </span>
      <span
        className={cn(
          'rounded-full px-2.5 py-1 text-2xs font-bold tracking-label uppercase',
          packageDone
            ? 'bg-success-tint text-success'
            : addressDone
              ? 'bg-primary text-white'
              : 'bg-gray-100 text-gray-500',
        )}
      >
        2. Состав посылки
      </span>
    </div>
  );
}

export function RouteWizardDesktopPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const store = useAppStore();

  const draft = useAppSelector(selectDraftRoute);
  const draftId = useAppSelector(selectDraftRouteId);
  const pickup = useAppSelector(selectPickupWaypoint);
  const pickupWaypointId = useAppSelector(selectPickupWaypointId);
  const deliveries = useAppSelector(selectDeliveryWaypoints);
  const isEditing = useAppSelector(selectIsEditingDraft);
  const profile = useAppSelector((state) => state.user.profile);
  const isAdmin = profile?.role === 'ADMIN';
  const balance = profile?.balance ?? 0;

  // One section open at a time. `null` = "pick the default based on draft state".
  const [userExpanded, setUserExpanded] = useState<SectionKey | null>(null);
  const [introHidden, setIntroHidden] = useState<boolean>(() =>
    typeof window === 'undefined' ? false : getSkipRouteIntro(),
  );

  // Senders + loading guards
  const [senderList, setSenderList] = useState<CustomerSenderData[]>([]);
  const [isSenderReady, setIsSenderReady] = useState(false);
  const draftCreatingRef = useRef(false);
  const [draftError, setDraftError] = useState<string | null>(null);

  // Publish / delete flow
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [focusPackageForId, setFocusPackageForId] = useState<number | null>(null);

  const canAddMore = deliveries.length < MAX_DELIVERIES;
  const totalKopecks =
    draft?.paymentComponents?.totalPrice ?? draft?.paymentAmount ?? 0;

  // Computed default section (used when the user hasn't manually chosen one).
  const defaultSection: SectionKey = isEditing
    ? 'confirm'
    : !pickup
      ? 'pickup'
      : deliveries.length === 0
        ? deliveryKey('new')
        : 'confirm';

  const expandedSection: SectionKey = userExpanded ?? defaultSection;

  // Mobile guard — if someone lands on this URL from a small viewport, redirect
  // to the mobile flow. We query `matchMedia` directly rather than reading
  // `useIsDesktop` (which starts as `false` before its effect runs) so we don't
  // accidentally redirect desktop users on the first paint.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const query = window.matchMedia('(min-width: 768px)');
    if (!query.matches) {
      router.replace(ROUTES.routePickup);
    }
  }, [router]);

  // Load sender list for the pickup form. Admin edits addresses manually.
  useEffect(() => {
    if (!profile || isAdmin) {
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        const list = await listSenderDataRequest();
        if (!cancelled) setSenderList(list);
      } catch (error) {
        console.error(error);
        if (!cancelled) setSenderList([]);
      } finally {
        if (!cancelled) setIsSenderReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAdmin, profile]);

  // Lazy-create the draft if we landed here directly without one.
  useEffect(() => {
    if (!profile || draftId != null || draftCreatingRef.current) {
      return;
    }
    if (isAdmin) {
      router.replace(ROUTES.dashboard);
      return;
    }
    draftCreatingRef.current = true;
    void (async () => {
      const result = await dispatch(createDraft());
      draftCreatingRef.current = false;
      if (createDraft.rejected.match(result)) {
        setDraftError((result.payload as string) ?? 'Не удалось создать черновик');
      }
    })();
  }, [draftId, dispatch, isAdmin, profile, router]);

  const expandSection = (key: SectionKey) => {
    setUserExpanded(key);
    // Keep the Redux "active delivery" aligned with the expanded section.
    if (key === 'pickup' || key === 'confirm') {
      dispatch(setActiveDeliveryWaypointId(null));
    } else if (key === deliveryKey('new')) {
      dispatch(setActiveDeliveryWaypointId(null));
    } else {
      const idPart = key.slice('delivery:'.length);
      const id = Number(idPart);
      if (Number.isFinite(id)) {
        dispatch(setActiveDeliveryWaypointId(id));
      }
    }
  };

  const toggleSection = (key: SectionKey) => {
    expandSection(expandedSection === key ? ('confirm' as SectionKey) : key);
  };

  const onDismissIntro = () => {
    setSkipRouteIntro(true);
    setIntroHidden(true);
  };

  useEffect(() => {
    if (focusPackageForId == null) return;
    const frame = requestAnimationFrame(() => {
      document
        .getElementById(deliveryPackageAnchorId(focusPackageForId))
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [focusPackageForId]);

  // ---------- Submit handlers ----------

  const onPickupSubmit = async (body: DraftWaypointFields) => {
    if (draftId == null) throw new Error('Черновик не создан');

    const result =
      pickupWaypointId != null
        ? await dispatch(
            updateDraftWaypoint({
              routeId: draftId,
              waypointId: pickupWaypointId,
              body,
            }),
          )
        : await dispatch(addDraftPickup({ routeId: draftId, body }));

    if (
      updateDraftWaypoint.rejected.match(result) ||
      addDraftPickup.rejected.match(result)
    ) {
      throw new Error((result.payload as string) ?? 'Не удалось сохранить точку забора');
    }

    // Advance.
    if (deliveries.length === 0) {
      expandSection(deliveryKey('new'));
    } else {
      expandSection('confirm');
    }
  };

  const onDeliverySubmit = async (
    waypointId: number | null,
    body: DraftWaypointFields,
  ) => {
    if (draftId == null) throw new Error('Черновик не создан');

    if (waypointId != null) {
      const result = await dispatch(
        updateDraftWaypoint({ routeId: draftId, waypointId, body }),
      );
      if (updateDraftWaypoint.rejected.match(result)) {
        throw new Error(
          (result.payload as string) ?? 'Не удалось сохранить адрес доставки',
        );
      }
      // Stay expanded so the user can tweak items.
      return;
    }

    const result = await dispatch(
      addDraftDelivery({
        routeId: draftId,
        body: { ...body, delivery: { items: PLACEHOLDER_DELIVERY_ITEMS } },
      }),
    );
    if (addDraftDelivery.rejected.match(result)) {
      throw new Error(
        (result.payload as string) ?? 'Не удалось сохранить адрес доставки',
      );
    }
    const createdId = result.payload.id;
    // The thunk set activeDeliveryWaypointId; re-key this section.
    setUserExpanded(deliveryKey(createdId));
    setFocusPackageForId(createdId);
  };

  const persistItemsFor = (waypointId: number) => async (
    items: DraftDeliveryItem[],
  ) => {
    if (draftId == null) throw new Error('Черновик не создан');
    const result = await dispatch(
      updateDraftWaypointItems({
        routeId: draftId,
        waypointId,
        body: { items },
      }),
    );
    if (updateDraftWaypointItems.rejected.match(result)) {
      throw new Error((result.payload as string) ?? 'Не удалось сохранить товар');
    }
  };

  const onFinishDelivery = () => {
    // Collapse delivery section and open the summary.
    expandSection('confirm');
  };

  const onDeleteDelivery = (waypointId: number) => {
    if (deliveries.length <= 1) {
      setPublishError('Нужна хотя бы одна доставка в маршруте');
      return;
    }
    setDeleteTargetId(waypointId);
  };

  const onConfirmDelete = async () => {
    if (draftId == null || deleteTargetId == null) return;
    setIsDeleting(true);
    try {
      const result = await dispatch(
        deleteDraftWaypoint({ routeId: draftId, waypointId: deleteTargetId }),
      );
      if (deleteDraftWaypoint.rejected.match(result)) {
        setPublishError(
          (result.payload as string) ?? 'Не удалось удалить доставку',
        );
      } else if (
        expandedSection === deliveryKey(deleteTargetId)
      ) {
        expandSection('confirm');
      }
    } finally {
      setIsDeleting(false);
      setDeleteTargetId(null);
    }
  };

  const onAddDeliveryClick = () => {
    expandSection(deliveryKey('new'));
  };

  const onPublish = async () => {
    if (draftId == null) return;
    setPublishError(null);
    setIsPublishing(true);
    try {
      const result = await dispatch(publishDraft(draftId));
      if (publishDraft.rejected.match(result)) {
        throw new Error(
          (result.payload as string) ?? 'Не удалось опубликовать доставку',
        );
      }
      router.replace(ROUTES.routeSuccess(result.payload.id, { edited: isEditing }));
    } catch (error) {
      setPublishError(
        error instanceof Error ? error.message : 'Не удалось опубликовать доставку',
      );
    } finally {
      setIsPublishing(false);
    }
  };

  const onCancelConfirm = async () => {
    setIsCancelling(true);
    try {
      await cancelDraftWizard(() => store.getState(), dispatch, (path) =>
        router.replace(path),
      );
      setCancelOpen(false);
    } finally {
      setIsCancelling(false);
    }
  };

  // ---------- Render ----------

  if (draftError) {
    return (
      <PageState className="md:px-6" tone="error">
        {draftError}
      </PageState>
    );
  }

  if (!profile || draftId == null || (!isAdmin && !isSenderReady)) {
    return <PageState className="md:px-6">Готовим мастер…</PageState>;
  }

  const pickupSummaryText = pickupSummary(pickup);
  const pickupSubtitle = pickup ? null : 'Адрес и окно времени забора';
  const canPublish = pickup != null && deliveries.length > 0;

  const cancelButton = (
    <Button
      variant="secondary"
      disabled={isPublishing || isCancelling}
      onClick={() => setCancelOpen(true)}
    >
      {isCancelling ? 'Отмена…' : 'Отменить маршрут'}
    </Button>
  );

  return (
    <div className="h-full overflow-y-auto bg-page">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 px-4 py-5 md:px-6 md:py-6 lg:flex-row lg:items-start lg:gap-6 lg:px-8 lg:py-8">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {!introHidden && !isEditing ? (
            <IntroCard onDismiss={onDismissIntro} />
          ) : null}

          <WizardSection
            stepLabel="1"
            title="Забор"
            subtitle={pickupSubtitle ?? undefined}
            summary={pickupSummaryText}
            isExpanded={expandedSection === 'pickup'}
            isComplete={pickup != null}
            onToggle={() => toggleSection('pickup')}
            aside={
              pickup ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-midnight px-2 py-0.5 text-2xs font-bold tracking-label text-white uppercase">
                  <Building2 className="size-3" />
                  Общий
                </span>
              ) : undefined
            }
          >
            <RoutePickupForm
              key={pickupWaypointId ?? 'new-pickup'}
              initialWaypoint={pickup}
              senderList={isAdmin ? [] : senderList}
              onSubmit={onPickupSubmit}
              footerMode="inline"
              submitLabel={pickup ? 'Сохранить забор' : 'Сохранить и продолжить'}
              hideStepHeader
              showCancel={false}
            />
          </WizardSection>

          {deliveries.map((delivery, index) => {
            const key = deliveryKey(delivery.id);
            const expanded = expandedSection === key;
            const items = delivery.deliveries[0]?.delivery.items ?? [];
            const realItems = items.filter((item) => !isPlaceholderDeliveryItem(item));
            const deliveryNumber = index + 1;
            const packageReady = realItems.length > 0;

            return (
              <WizardSection
                key={delivery.id}
                stepLabel={String(deliveryNumber + 1)}
                title={deliveryOrdinalTitle(deliveryNumber)}
                subtitle={
                  packageReady
                    ? `Точка #${deliveryNumber}`
                    : 'Адрес сохранён — укажите состав посылки'
                }
                summary={deliverySummary(delivery)}
                isExpanded={expanded}
                isComplete={packageReady}
                onToggle={() => toggleSection(key)}
                aside={
                  <IconButton
                    aria-label="Удалить доставку"
                    className="text-error hover:bg-error-tint hover:text-error"
                    onClick={(event) => {
                      event.stopPropagation();
                      onDeleteDelivery(delivery.id);
                    }}
                  >
                    <Trash2 className="size-4" />
                  </IconButton>
                }
              >
                <div className="flex flex-col gap-6">
                  <DeliveryStepTrail addressDone packageDone={packageReady} />

                  <RouteDeliveryForm
                    key={`delivery-${delivery.id}`}
                    initialWaypoint={delivery}
                    onSubmit={(body) => onDeliverySubmit(delivery.id, body)}
                    footerMode="inline"
                    submitLabel="Сохранить адрес"
                    showCancel={false}
                    hideStepHeader
                  />

                  <div
                    id={deliveryPackageAnchorId(delivery.id)}
                    className={cn(
                      'scroll-mt-4 border-t pt-4',
                      packageReady
                        ? 'border-gray-100'
                        : 'rounded-card border border-primary/20 bg-primary-tint/30 p-4',
                    )}
                  >
                    <SectionTitle className="mb-3">Состав посылки</SectionTitle>
                    {packageReady ? null : (
                      <InfoNote className="mb-3">
                        Адрес сохранён. Добавьте предметы в посылку и укажите
                        объявленную ценность.
                      </InfoNote>
                    )}
                    <RoutePackageForm
                      key={`package-${delivery.id}`}
                      items={realItems}
                      onPersist={persistItemsFor(delivery.id)}
                      onNext={onFinishDelivery}
                      nextLabel="Готово — к итогу"
                      footerMode="inline"
                      showCancel={false}
                    />
                  </div>
                </div>
              </WizardSection>
            );
          })}

          {canAddMore && expandedSection === deliveryKey('new') ? (
            <WizardSection
              stepLabel={String(deliveries.length + 2)}
              title={deliveryOrdinalTitle(deliveries.length + 1)}
              subtitle="Сначала адрес, затем состав посылки"
              isExpanded
              onToggle={() => expandSection('confirm')}
            >
              <div className="flex flex-col gap-6">
                <DeliveryStepTrail addressDone={false} packageDone={false} />

                <RouteDeliveryForm
                  key={`delivery-new-${deliveries.length}`}
                  initialWaypoint={null}
                  onSubmit={(body) => onDeliverySubmit(null, body)}
                  footerMode="inline"
                  submitLabel="Сохранить и указать состав"
                  showCancel={false}
                  hideStepHeader
                />

                <div className="rounded-card border border-dashed border-gray-200 bg-gray-50 px-4 py-5">
                  <SectionTitle className="mb-2">Состав посылки</SectionTitle>
                  <p className="text-sm text-gray-500">
                    После сохранения адреса здесь можно будет добавить предметы и
                    объявленную ценность.
                  </p>
                </div>
              </div>
            </WizardSection>
          ) : null}

          {canAddMore && expandedSection !== deliveryKey('new') ? (
            <button
              type="button"
              onClick={onAddDeliveryClick}
              disabled={!pickup}
              className="flex w-full items-center justify-center gap-2 rounded-card-lg border-2 border-dashed border-gray-300 bg-background px-4 py-6 text-sm font-bold text-primary transition hover:border-primary hover:bg-primary-tint/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="size-4" />
              Добавить доставку {deliveries.length + 1} из {MAX_DELIVERIES}
            </button>
          ) : null}

          <WizardSection
            stepLabel={String(deliveries.length + 2)}
            title="Итог и подтверждение"
            subtitle="Расчёт стоимости и запуск маршрута"
            isExpanded={expandedSection === 'confirm'}
            isComplete={false}
            onToggle={() => toggleSection('confirm')}
            aside={
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-tint px-2 py-0.5 text-2xs font-bold tracking-label text-primary uppercase">
                <FileText className="size-3" />
                Финал
              </span>
            }
          >
            <div className="flex flex-col gap-4">
              <RouteDistanceSection paymentComponents={draft?.paymentComponents} />
              <p className="text-sm text-gray-500">
                Проверьте данные в секциях выше. Стоимость и баланс рассчитаны в правой колонке — оттуда же запускайте маршрут.
              </p>
              {!pickup ? (
                <div className="flex items-center gap-2 rounded-control bg-warning-tint px-3 py-2 text-sm text-warning-strong">
                  <MapPin className="size-4" /> Нужен адрес забора.
                </div>
              ) : null}
              {deliveries.length === 0 ? (
                <div className="flex items-center gap-2 rounded-control bg-warning-tint px-3 py-2 text-sm text-warning-strong">
                  <Package className="size-4" /> Добавьте хотя бы одну доставку.
                </div>
              ) : null}
            </div>
          </WizardSection>
        </div>

        <SummarySidebar
          pickup={pickup}
          deliveries={deliveries}
          totalKopecks={totalKopecks}
          balanceKopecks={balance}
          showBalance={!isAdmin}
          isEditing={isEditing}
          canPublish={canPublish}
          isPublishing={isPublishing}
          onPublish={() => void onPublish()}
          errorMessage={publishError}
          cancelButton={cancelButton}
        />
      </div>

      <ConfirmModal
        open={deleteTargetId != null}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={() => void onConfirmDelete()}
        title="Удалить доставку?"
        description="Точка доставки и товары будут удалены из черновика."
        confirmLabel="Удалить"
        danger
        loading={isDeleting}
      />

      <ConfirmModal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => void onCancelConfirm()}
        title="Отменить создание маршрута?"
        description="Черновик будет сброшен в приложении."
        confirmLabel="Отменить маршрут"
        cancelLabel="Продолжить"
        danger
        loading={isCancelling}
      />
    </div>
  );
}
