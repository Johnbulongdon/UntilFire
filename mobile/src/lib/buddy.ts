import { useCallback, useEffect, useSyncExternalStore } from 'react'

import { useToolsAPI } from '@/lib/use-tools-api'
import type { BuddyStatus } from '@engine/buddy-shared.ts'
import type { RungKind } from '@engine/contribution-waterfall.ts'

/**
 * Freedom buddy on the phone: one shared copy of the status so Home, Today and
 * Profile agree. Same /api/buddy routes as the website; a buddy sees a percent,
 * weeks closer and a step name, never money (lib/buddy-shared).
 */
let state: { status: BuddyStatus | null; loaded: boolean } = { status: null, loaded: false }
let owner: string | undefined
let inflight: Promise<void> | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(l => l())
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
const snapshot = () => state

type Api = ReturnType<typeof useToolsAPI>['api']

export function useBuddy() {
  const { api, owner: userId } = useToolsAPI()
  const s = useSyncExternalStore(subscribe, snapshot, snapshot)

  const refresh = useCallback((): Promise<void> => {
    inflight ??= (api as Api)<BuddyStatus>('/api/buddy/status')
      .then(status => { state = { status, loaded: true } })
      .catch(() => { state = { status: state.status, loaded: false } })
      .finally(() => { inflight = null; emit() })
    return inflight
  }, [api])

  useEffect(() => {
    if (!userId) return
    if (owner !== userId) { owner = userId; if (state.loaded) { state = { status: null, loaded: false }; emit(); return } }
    if (!s.loaded) void refresh()
  }, [userId, s.loaded, refresh])

  const invite = useCallback(() => api<{ url: string; expiresAt: string }>('/api/buddy/invite', {}), [api])
  const cheer = useCallback(async (eventId: string) => { await api('/api/buddy/cheer', { eventId }); await refresh() }, [api, refresh])
  const pause = useCallback(async (paused: boolean) => { await api('/api/buddy/pause', { paused }); await refresh() }, [api, refresh])
  const remove = useCallback(async () => { await api('/api/buddy/remove', {}); await refresh() }, [api, refresh])
  /** With a buddy and sharing on: the same whole percent and months to freedom the website sends. */
  const sync = useCallback((pct: number, monthsToFreedom: number | null) => api('/api/buddy/sync', { pct, monthsToFreedom }).catch(() => {}), [api])
  /** A contribution step was marked done: the buddy sees its name, never the amount. */
  const reportStep = useCallback((kind: RungKind) => api('/api/buddy/sync', { step: { kind } }).catch(() => {}).then(() => refresh()), [api, refresh])
  return { status: s.status, loaded: s.loaded, signedIn: !!userId, refresh, invite, cheer, pause, remove, sync, reportStep }
}
