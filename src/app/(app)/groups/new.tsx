import { useCallback, useMemo } from 'react';
import { Alert } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCreateGroup } from '@/hooks';
import { notify } from '@/theme/haptics';
import { GroupForm } from '@/components/groups/GroupForm';
import { emptyGroupForm, formValuesToPayload } from '@/components/groups/groupForm';
import { useGroupFormPickers } from '@/components/groups/useGroupFormPickers';
import { confirmDiscard, useGroupFormState } from '@/components/groups/useGroupFormState';

export default function CreateGroupScreen() {
  const router = useRouter();
  const createGroup = useCreateGroup();
  const { parentId } = useLocalSearchParams<{ parentId?: string }>();
  const initial = useMemo(() => ({ ...emptyGroupForm, parentId: parentId ?? '' }), [parentId]);
  const { values, errors, onChange, isDirty, trySubmit } = useGroupFormState(initial);
  const { parent, pickIcon, pickParent } = useGroupFormPickers(values, onChange);


  const close = useCallback(() => router.back(), [router]);

  const cancel = useCallback(() => {
    if (isDirty) confirmDiscard(close);
    else close();
  }, [isDirty, close]);

  const submit = useCallback(async () => {
    const parsed = trySubmit();
    if (!parsed) return;
    try {
      await createGroup.mutateAsync(formValuesToPayload(parsed));
      notify('success');
      close();
    } catch {
      Alert.alert('Couldn’t create group', 'Check your connection and try again.');
    }
  }, [trySubmit, createGroup, close]);

  return (
    <>
      <Stack.Screen options={{ title: 'New Group', gestureEnabled: !isDirty }} />
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button onPress={cancel}>Cancel</Stack.Toolbar.Button>
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          variant="done"
          disabled={createGroup.isPending || !values.name.trim()}
          onPress={() => void submit()}
        >
          Create
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
      <GroupForm
        values={values}
        errors={errors}
        onChange={onChange}
        parent={parent}
        onPickIcon={pickIcon}
        onPickParent={pickParent}
        autoFocusName
      />
    </>
  );
}
