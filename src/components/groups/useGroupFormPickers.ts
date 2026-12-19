import { useCallback, useMemo } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useGroups } from '@/hooks';
import { useFormPickStore } from '@/stores';
import type { GroupFormValues } from './groupForm';

export function useGroupFormPickers(
  values: GroupFormValues,
  onChange: <K extends keyof GroupFormValues>(key: K, value: GroupFormValues[K]) => void,
  editingId?: string
) {
  const router = useRouter();
  const take = useFormPickStore((s) => s.take);
  const { data: groupsData } = useGroups({ limit: 100 });

  useFocusEffect(
    useCallback(() => {
      const icon = take('icon');
      if (icon) onChange('icon', icon);
      const parentId = take('parentId');
      if (parentId !== undefined) onChange('parentId', parentId);
    }, [take, onChange])
  );

  const parent = useMemo(() => {
    if (!values.parentId) return undefined;
    const g = groupsData?.data?.find((x) => x.id === values.parentId);
    return { label: g?.name ?? '…', icon: g?.icon ?? undefined };
  }, [values.parentId, groupsData]);

  const pickIcon = useCallback(
    () => router.push({ pathname: '/groups/choose-icon', params: { current: values.icon } }),
    [router, values.icon]
  );

  const pickParent = useCallback(
    () =>
      router.push({
        pathname: '/groups/choose-parent',
        params: { current: values.parentId ?? '', ...(editingId ? { exclude: editingId } : {}) },
      }),
    [router, values.parentId, editingId]
  );

  return { parent, pickIcon, pickParent };
}
