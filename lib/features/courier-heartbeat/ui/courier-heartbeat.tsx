'use client';

import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '@/lib/app/store/hooks';
import { sendHeartbeat } from '@/lib/entity/courier-presence';

const HEARTBEAT_INTERVAL_MS = 60_000;

/** Heartbeat while courier is ONLINE or BREAK (server TTL is 90s). */
export function CourierHeartbeat() {
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.user.profile);
  const shiftStatus =
    profile?.role === 'COURIER'
      ? profile.courier.courierPresence.shiftStatus
      : null;

  const shouldBeat = shiftStatus === 'ONLINE' || shiftStatus === 'BREAK';

  useEffect(() => {
    if (!shouldBeat) {
      return;
    }

    void dispatch(sendHeartbeat());

    const timerId = window.setInterval(() => {
      void dispatch(sendHeartbeat());
    }, HEARTBEAT_INTERVAL_MS);

    return () => {
      window.clearInterval(timerId);
    };
  }, [dispatch, shouldBeat]);

  return null;
}
