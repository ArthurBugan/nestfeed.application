import type { GroupFormValues } from './groupForm';

export type GroupFormErrors = Partial<Record<keyof GroupFormValues, string>>;

export interface GroupFormProps {
  values: GroupFormValues;
  errors: GroupFormErrors;
  onChange: <K extends keyof GroupFormValues>(key: K, value: GroupFormValues[K]) => void;
  parent?: { label: string; icon?: string };
  onPickIcon: () => void;
  onPickParent: () => void;
  autoFocusName?: boolean;
}
