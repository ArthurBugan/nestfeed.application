import { create } from 'zustand';

type PickKey = 'icon' | 'parentId';

interface FormPickState {
  picked: Partial<Record<PickKey, string>>;
  pick: (key: PickKey, value: string) => void;
  take: (key: PickKey) => string | undefined;
}

export const useFormPickStore = create<FormPickState>((set, get) => ({
  picked: {},
  pick: (key, value) => set((s) => ({ picked: { ...s.picked, [key]: value } })),
  take: (key) => {
    const value = get().picked[key];
    if (value !== undefined) set((s) => ({ picked: { ...s.picked, [key]: undefined } }));
    return value;
  },
}));
