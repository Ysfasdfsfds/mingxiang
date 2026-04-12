import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { AppState, loadAppState, updateAppState } from '@/storage/app-storage';

type AppStateContextValue = {
  state: AppState | null;
  isReady: boolean;
  updateState: (updater: (state: AppState) => AppState) => Promise<AppState>;
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);

  useEffect(() => {
    let active = true;
    loadAppState().then((loaded) => {
      if (active) {
        setState(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const updateStateValue = useCallback(async (updater: (state: AppState) => AppState) => {
    const next = await updateAppState(updater);
    setState(next);
    return next;
  }, []);

  const value = useMemo(
    () => ({
      state,
      isReady: Boolean(state),
      updateState: updateStateValue,
    }),
    [state, updateStateValue]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return context;
}
