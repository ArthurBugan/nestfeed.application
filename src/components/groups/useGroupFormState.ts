import { useCallback, useMemo, useState } from 'react';
import { ActionSheetIOS, Alert, Platform } from 'react-native';
import { groupFormSchema, type GroupFormValues } from './groupForm';
import type { GroupFormErrors } from './GroupForm.types';

function validate(values: GroupFormValues): GroupFormErrors {
  const result = groupFormSchema.safeParse(values);
  if (result.success) return {};
  const errors: GroupFormErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof GroupFormValues;
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export function useGroupFormState(initial: GroupFormValues) {
  const [values, setValues] = useState(initial);
  const [submitted, setSubmitted] = useState(false);

  const onChange = useCallback(
    <K extends keyof GroupFormValues>(key: K, value: GroupFormValues[K]) =>
      setValues((prev) => ({ ...prev, [key]: value })),
    []
  );

  const liveErrors = useMemo(() => validate(values), [values]);
  const errors = submitted ? liveErrors : {};
  const isValid = Object.keys(liveErrors).length === 0;
  const isDirty = useMemo(
    () => (Object.keys(initial) as (keyof GroupFormValues)[]).some((k) => (initial[k] ?? '') !== (values[k] ?? '')),
    [initial, values]
  );

  const trySubmit = useCallback(() => {
    setSubmitted(true);
    return isValid ? groupFormSchema.parse(values) : null;
  }, [isValid, values]);

  return { values, errors, onChange, isDirty, isValid, trySubmit };
}

export function confirmDiscard(onDiscard: () => void) {
  if (Platform.OS === 'ios') {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        options: ['Discard Changes', 'Keep Editing'],
        destructiveButtonIndex: 0,
        cancelButtonIndex: 1,
      },
      (index) => {
        if (index === 0) onDiscard();
      }
    );
    return;
  }
  Alert.alert('Discard changes?', 'Your changes to this group will be lost.', [
    { text: 'Keep Editing', style: 'cancel' },
    { text: 'Discard', style: 'destructive', onPress: onDiscard },
  ]);
}
