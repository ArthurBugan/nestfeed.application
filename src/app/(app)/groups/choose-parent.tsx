import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { IconifyIcon } from '@/components/IconifyIcon';
import { parentOptionsFor, type ParentOption } from '@/components/groups/groupForm';
import { useGroups } from '@/hooks';
import { useFormPickStore } from '@/stores';
import { tap } from '@/theme/haptics';

const NONE: ParentOption = { value: '', label: 'None', depth: 0 };

export default function ChooseParentScreen() {
  const router = useRouter();
  const { current = '', exclude } = useLocalSearchParams<{ current?: string; exclude?: string }>();
  const pick = useFormPickStore((s) => s.pick);
  const { data, isLoading } = useGroups({ limit: 100 });
  const [query, setQuery] = useState('');

  const options = useMemo(() => {
    const all = parentOptionsFor(data?.data ?? [], exclude);
    const q = query.trim().toLowerCase();
    if (!q) return [NONE, ...all];
    return all.filter((o) => o.label.toLowerCase().includes(q)).map((o) => ({ ...o, depth: 0 }));
  }, [data, exclude, query]);

  const choose = useCallback(
    (value: string) => {
      tap();
      pick('parentId', value);
      router.back();
    },
    [pick, router]
  );

  return (
    <>
      <Stack.Screen options={{ title: 'Parent Group' }} />
      <Stack.SearchBar
        placeholder="Search groups"
        autoCapitalize="none"
        hideWhenScrolling={false}
        onChangeText={(e) => setQuery(e.nativeEvent.text)}
        onCancelButtonPress={() => setQuery('')}
      />
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button onPress={() => router.back()}>Cancel</Stack.Toolbar.Button>
      </Stack.Toolbar>
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="px-5 pt-2 pb-10"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        data={options}
        keyExtractor={(item) => item.value || 'none'}
        ListEmptyComponent={
          <Text className="text-muted text-center py-16">{isLoading ? 'Loading groups…' : 'No groups found'}</Text>
        }
        ItemSeparatorComponent={() => <View className="h-px bg-border ml-14" />}
        renderItem={({ item, index }) => {
          const selected = item.value === current;
          const first = index === 0;
          const last = index === options.length - 1;
          return (
            <Pressable
              onPress={() => choose(item.value)}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              accessibilityState={{ selected }}
              className={`flex-row items-center gap-3 py-3 pr-4 bg-surface active:bg-default ${first ? 'rounded-t-card' : ''} ${last ? 'rounded-b-card' : ''}`}
              style={{ paddingLeft: 16 + Math.min(item.depth, 4) * 20 }}
            >
              <View className="w-8 h-8 items-center justify-center">
                {item.value ? (
                  <IconifyIcon name={item.icon || 'lucide:folder'} size={item.depth ? 22 : 26} />
                ) : (
                  <IconifyIcon name="lucide:circle-slash" size={20} className="text-muted" />
                )}
              </View>
              <Text
                numberOfLines={1}
                className={`flex-1 text-base ${item.depth ? 'text-foreground/80' : 'text-foreground font-medium'}`}
              >
                {item.label}
              </Text>
              {selected ? <IconifyIcon name="lucide:check" size={20} className="text-accent" /> : null}
            </Pressable>
          );
        }}
      />
    </>
  );
}
