import { useCallback, useMemo } from 'react';
import { Alert, View } from 'react-native';
import { Stack, useGlobalSearchParams, useRouter } from 'expo-router';
import { useGroup, useUpdateGroup } from '@/hooks';
import { notify } from '@/theme/haptics';
import type { Group } from '@/types';
import { ErrorState, LoadingState } from '@/components/states';
import { GroupForm } from '@/components/groups/GroupForm';
import { formValuesToPayload, groupToFormValues } from '@/components/groups/groupForm';
import { useGroupFormPickers } from '@/components/groups/useGroupFormPickers';
import { confirmDiscard, useGroupFormState } from '@/components/groups/useGroupFormState';

export default function EditGroupScreen() {
  const router = useRouter();
  const { id } = useGlobalSearchParams<{ id: string }>();
  const { data: group, isLoading, isError, refetch } = useGroup(id);

  if (group) return <EditGroupForm key={group.id} group={group} />;

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: 'Edit Group' }} />
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button onPress={() => router.back()}>Cancel</Stack.Toolbar.Button>
      </Stack.Toolbar>
      {isLoading ? <LoadingState label="Loading group" /> : isError ? <ErrorState onRetry={() => refetch()} /> : null}
    </View>
  );
}

function EditGroupForm({ group }: { group: Group }) {
  const router = useRouter();
  const updateGroup = useUpdateGroup();
  const initial = useMemo(() => groupToFormValues(group), [group]);
  const { values, errors, onChange, isDirty, trySubmit } = useGroupFormState(initial);
  const { parent, pickIcon, pickParent } = useGroupFormPickers(values, onChange, group.id);


  const close = useCallback(() => router.back(), [router]);

  const cancel = useCallback(() => {
    if (isDirty) confirmDiscard(close);
    else close();
  }, [isDirty, close]);

  const submit = useCallback(async () => {
    const parsed = trySubmit();
    if (!parsed) return;
    try {
      await updateGroup.mutateAsync({
        id: group.id,
        data: {
          ...formValuesToPayload(parsed),
          description: parsed.description?.trim() ?? '',
          parentId: parsed.parentId || null,
        },
      });
      notify('success');
      close();
    } catch {
      Alert.alert('Couldn’t save changes', 'Check your connection and try again.');
    }
  }, [trySubmit, updateGroup, group.id, close]);

  return (
    <>
      <Stack.Screen options={{ title: 'Edit Group', gestureEnabled: !isDirty }} />
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button onPress={cancel}>Cancel</Stack.Toolbar.Button>
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          variant="done"
          disabled={updateGroup.isPending || !isDirty || !values.name.trim()}
          onPress={() => void submit()}
        >
          Save
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
      <GroupForm
        values={values}
        errors={errors}
        onChange={onChange}
        parent={parent}
        onPickIcon={pickIcon}
        onPickParent={pickParent}
      />
    </>
  );
}
