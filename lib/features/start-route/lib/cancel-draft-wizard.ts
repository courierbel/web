import type { AppDispatch, RootState } from '@/lib/app/store';
import {
  clearDraft,
  publishDraft,
  selectDraftRouteId,
  selectIsEditingDraft,
} from '@/lib/entity/route';
import { ROUTES } from '@/lib/shared/config/routes';

/**
 * Cancel wizard: re-publish when editing, otherwise clear local draft and go home.
 */
export async function cancelDraftWizard(
  getState: () => RootState,
  dispatch: AppDispatch,
  navigate: (path: string) => void,
): Promise<void> {
  const state = getState();
  const isEditing = selectIsEditingDraft(state);
  const draftId = selectDraftRouteId(state);

  if (isEditing && draftId != null) {
    const result = await dispatch(publishDraft(draftId));
    if (publishDraft.fulfilled.match(result)) {
      navigate(ROUTES.delivery(result.payload.id));
      return;
    }
  }

  dispatch(clearDraft());
  navigate(ROUTES.dashboard);
}
