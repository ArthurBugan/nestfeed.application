import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBatchUpdateChannels, useGroup } from '@/hooks';
import { channelsApi } from '@/api/endpoints/channels';
import type { Channel, Group } from '@/types';
import { IconifyIcon } from '@/components/IconifyIcon';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { ErrorState, LoadingState } from '@/components/states';
import { SourceRow } from '@/components/channels/SourceRow';
import { useDebounced, useSourceList, type SourceKind } from '@/components/channels/useSourceList';
import { confirmDiscard } from '@/components/groups/useGroupFormState';
import { useTheme } from '@/theme/ThemeProvider';
import { getThemeColor } from '@/theme/themeColors';
import { notify, tap } from '@/theme/haptics';

const KINDS: { key: SourceKind; label: string; search: string; noun: string }[] = [
  { key: 'youtube', label: 'YouTube', search: 'Search your channels', noun: 'channels' },
  { key: 'anime', label: 'Animes', search: 'Search animes', noun: 'animes' },
  { key: 'website', label: 'Websites', search: 'Search or paste a URL', noun: 'websites' },
];

const kindOf = (c: Channel): SourceKind =>
  c.contentType === 'anime' || c.contentType === 'website' ? c.contentType : 'youtube';

const looksLikeUrl = (text: string) => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(text.trim());

export default function AddChannelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: group, isLoading, isError, refetch } = useGroup(id);

  if (group) return <AddChannels key={group.id} group={group} />;

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: 'Add Channels' }} />
      {isLoading ? <LoadingState label="Loading group" /> : isError ? <ErrorState onRetry={() => refetch()} /> : null}
    </View>
  );
}

function AddChannels({ group }: { group: Group }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const accent = getThemeColor('accent', isDark);
  const batchUpdate = useBatchUpdateChannels();

  const initial = useMemo(() => {
    const map = new Map<string, Channel>();
    for (const c of group.channels ?? []) map.set(c.id, c);
    return map;
  }, [group.channels]);

  const [selected, setSelected] = useState(initial);
  const [kind, setKind] = useState<SourceKind>('youtube');
  const [query, setQuery] = useState('');
  const search = useDebounced(query);
  const [fetchingUrl, setFetchingUrl] = useState(false);

  const list = useSourceList(kind, kind === 'website' && looksLikeUrl(search) ? '' : search, true);

  const counts = useMemo(() => {
    const out: Record<SourceKind, number> = { youtube: 0, anime: 0, website: 0 };
    for (const c of selected.values()) out[kindOf(c)] += 1;
    return out;
  }, [selected]);

  const isDirty = useMemo(() => {
    if (selected.size !== initial.size) return true;
    for (const key of selected.keys()) if (!initial.has(key)) return true;
    return false;
  }, [selected, initial]);

  const toggle = useCallback(
    (item: Channel, itemKind: SourceKind) => {
      tap();
      setSelected((prev) => {
        const next = new Map(prev);
        if (next.has(item.id)) next.delete(item.id);
        else next.set(item.id, { ...item, contentType: itemKind, groupId: group.id });
        return next;
      });
    },
    [group.id]
  );

  const data = useMemo(() => {
    if (search.trim()) return list.items;
    const pinned = [...initial.values()].filter((c) => kindOf(c) === kind);
    if (kind === 'website') {
      const pinnedIds = new Set(pinned.map((c) => c.id));
      for (const c of selected.values()) if (kindOf(c) === 'website' && !pinnedIds.has(c.id)) pinned.unshift(c);
    }
    if (!pinned.length) return list.items;
    const ids = new Set(pinned.map((c) => c.id));
    return [...pinned, ...list.items.filter((i) => !ids.has(i.id))];
  }, [kind, search, list.items, initial, selected]);

  const pendingUrl = kind === 'website' && looksLikeUrl(query) ? query.trim() : '';

  const addFromUrl = useCallback(async () => {
    if (!pendingUrl || fetchingUrl) return;
    setFetchingUrl(true);
    try {
      const url = /^https?:\/\//i.test(pendingUrl) ? pendingUrl : `https://${pendingUrl}`;
      const site = await channelsApi.fetchUrl(url);
      notify('success');
      setSelected((prev) => {
        const next = new Map(prev);
        next.set(site.id, { ...site, contentType: 'website', groupId: group.id });
        return next;
      });
      setQuery('');
    } catch {
      Alert.alert('Couldn’t add website', 'Check the address and try again.');
    } finally {
      setFetchingUrl(false);
    }
  }, [pendingUrl, fetchingUrl, group.id]);

  const close = useCallback(() => router.back(), [router]);

  const cancel = useCallback(() => {
    if (isDirty) confirmDiscard(close);
    else close();
  }, [isDirty, close]);

  const save = useCallback(async () => {
    try {
      const channels = [...selected.values()].map((c) => ({
        ...c,
        contentType: kindOf(c),
        groupId: c.groupId || group.id,
        newContent: false,
      }));
      await batchUpdate.mutateAsync({ groupId: group.id, data: { channels } });
      notify('success');
      close();
    } catch {
      Alert.alert('Couldn’t save channels', 'Check your connection and try again.');
    }
  }, [selected, batchUpdate, group.id, close]);

  const current = KINDS.find((k) => k.key === kind)!;

  const renderItem = useCallback(
    ({ item }: { item: Channel }) => (
      <SourceRow item={item} kind={kind} selected={selected.has(item.id)} groupId={group.id} onToggle={toggle} />
    ),
    [kind, selected, toggle, group.id]
  );

  const empty = list.isLoading ? (
    <View className="py-16 items-center">
      <ActivityIndicator color={accent} />
    </View>
  ) : list.isError ? (
    <ErrorState onRetry={() => list.refetch()} />
  ) : pendingUrl ? null : (
    <View className="py-16 px-8 items-center">
      <IconifyIcon name={search ? 'lucide:search-x' : 'lucide:inbox'} size={36} className="text-muted mb-3" />
      <Text className="text-foreground font-medium text-center">
        {search ? `No ${current.noun} match “${search}”` : `No ${current.noun} yet`}
      </Text>
      {kind === 'website' && !search ? (
        <Text className="text-muted text-sm text-center mt-1">Paste a website address in the search bar to add it.</Text>
      ) : null}
    </View>
  );

  return (
    <>
      <Stack.Screen options={{ title: 'Add Channels', gestureEnabled: !isDirty }} />
      <Stack.SearchBar
        placeholder={current.search}
        autoCapitalize="none"
        hideWhenScrolling={false}
        onChangeText={(e) => setQuery(e.nativeEvent.text)}
        onCancelButtonPress={() => setQuery('')}
      />
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button onPress={cancel}>Cancel</Stack.Toolbar.Button>
      </Stack.Toolbar>
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button variant="done" disabled={!isDirty || batchUpdate.isPending} onPress={() => void save()}>
          Save
        </Stack.Toolbar.Button>
      </Stack.Toolbar>
      <View className="flex-1 bg-background">
        <View className="px-5 pt-2 pb-3">
          <SegmentedControl
            options={KINDS.map((k) => ({ value: k.key, label: counts[k.key] ? `${k.label} · ${counts[k.key]}` : k.label }))}
            value={kind}
            onChange={setKind}
          />
          <Text className="text-xs text-muted mt-2 px-1">
            {selected.size === 1 ? '1 item' : `${selected.size} items`} in {group.name}
            {list.isSearching ? ' · Searching…' : ''}
          </Text>
        </View>
        <FlashList
          key={kind}
          data={data}
          renderItem={renderItem}
          extraData={selected}
          keyExtractor={(item) => item.id}
          onEndReached={list.loadMore}
          onEndReachedThreshold={0.6}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          ItemSeparatorComponent={Separator}
          ListHeaderComponent={
            pendingUrl ? (
              <Pressable
                onPress={() => void addFromUrl()}
                disabled={fetchingUrl}
                accessibilityRole="button"
                accessibilityLabel={`Add ${pendingUrl}`}
                className="flex-row items-center gap-3 mx-5 mb-3 px-4 py-3 rounded-card bg-surface active:bg-default"
              >
                <View className="w-11 h-11 rounded-lg items-center justify-center bg-accent/15">
                  {fetchingUrl ? (
                    <ActivityIndicator color={accent} />
                  ) : (
                    <IconifyIcon name="lucide:globe" size={20} className="text-accent" />
                  )}
                </View>
                <View className="flex-1 min-w-0">
                  <Text className="text-base text-foreground font-medium">Add website</Text>
                  <Text className="text-xs text-muted" numberOfLines={1}>
                    {pendingUrl}
                  </Text>
                </View>
                <IconifyIcon name="lucide:plus" size={20} className="text-accent" />
              </Pressable>
            ) : null
          }
          ListEmptyComponent={empty}
          ListFooterComponent={
            list.isFetchingNextPage ? (
              <View className="py-5 items-center">
                <ActivityIndicator color={accent} />
              </View>
            ) : null
          }
        />
      </View>
    </>
  );
}

function Separator() {
  return <View className="h-px bg-border ml-[72px]" />;
}
