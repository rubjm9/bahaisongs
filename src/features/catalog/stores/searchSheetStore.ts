'use client';

import { create } from 'zustand';

interface SearchSheetState {
  open: boolean;
  /** Optional query to prefill when the sheet opens. */
  initialQuery: string;
  openSheet: (initialQuery?: string) => void;
  closeSheet: () => void;
}

/**
 * Global open/close state for the full-screen mobile search sheet. Any
 * trigger (topbar pill, bottom-nav tab, hero field) opens the same sheet so
 * there is a single, large, legible search surface on small screens.
 */
export const useSearchSheet = create<SearchSheetState>((set) => ({
  open: false,
  initialQuery: '',
  openSheet: (initialQuery = '') => set({ open: true, initialQuery }),
  closeSheet: () => set({ open: false }),
}));
