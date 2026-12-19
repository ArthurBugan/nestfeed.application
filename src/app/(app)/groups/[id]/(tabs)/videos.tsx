import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Image, Linking, Pressable, RefreshControl, ScrollView, Share, Text, View } from 'react-native';
import { useGlobalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useGroup, useGroupVideos, useSyncGroupVideos } from '@/hooks';
import type { Channel, Video } from '@/types';
import { IconifyIcon } from '@/components/IconifyIcon';
import { HeaderAction, ScreenHeader } from '@/components/ui/ScreenHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/states';
import { formatDuration, formatRelative, formatViews, youtubeIdFromChannel } from '@/components/videos/videoFormat';
import { useTheme } from '@/theme/ThemeProvider';
import { getThemeColor } from '@/theme/themeColors';
import { notify, tap } from '@/theme/haptics';

interface ChannelInfo {
  key: string;
  name: string;
  avatar?: string;
}

function VideoCard({ video, channel, onPress, onLongPress }: { video: Video; channel?: ChannelInfo; onPress: () => void; onLongPress: () => void }) {
  const duration = formatDuration(video.durationSeconds);
  const meta = [channel?.name, formatRelative(video.publishedAt), formatViews(video.viewsCount)].filter(Boolean).join(' · ');

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="link"
      accessibilityLabel={`${video.title}${meta ? `, ${meta}` : ''}`}
      accessibilityHint="Opens the video"
      className="mb-6 active:opacity-80"
    >
      <View className="rounded-2xl overflow-hidden bg-default" style={{ aspectRatio: 16 / 9 }}>
        {video.thumbnail ? (
          <Image source={{ uri: video.thumbnail }} className="w-full h-full" resizeMode="cover" />
        ) : (
          <View className="flex-1 items-center justify-center">
            <IconifyIcon name="lucide:play" size={32} className="text-muted" />
          </View>
        )}
        {duration ? (
          <View className="absolute right-2 bottom-2 px-1.5 py-0.5 rounded-md bg-black/80">
            <Text className="text-xs font-semibold text-white" style={{ fontVariant: ['tabular-nums'] }}>
              {duration}
            </Text>
          </View>
        ) : null}
      </View>
      <View className="flex-row gap-3 mt-3">
        {channel?.avatar ? (
          <Image source={{ uri: channel.avatar }} className="w-9 h-9 rounded-full bg-default" />
        ) : (
          <View className="w-9 h-9 rounded-full bg-default items-center justify-center">
            <IconifyIcon name="lucide:tv" size={16} className="text-muted" />
          </View>
        )}
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground leading-snug" numberOfLines={2}>
            {video.title}
          </Text>
          {meta ? (
            <Text className="text-sm text-muted mt-1" numberOfLines={1}>
              {meta}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

function ChannelChips({ channels, selected, onSelect }: { channels: ChannelInfo[]; selected?: string; onSelect: (key?: string) => void }) {
  const chips = [{ key: '', name: 'All' } as ChannelInfo, ...channels];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 pb-4" className="-mx-5 px-5">
      {chips.map((c) => {
        const active = (selected ?? '') === c.key;
        return (
          <Pressable
            key={c.key || 'all'}
            onPress={() => {
              tap();
              onSelect(c.key || undefined);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            className={`flex-row items-center gap-2 h-9 px-3.5 rounded-full ${active ? 'bg-foreground' : 'bg-default'}`}
          >
            {c.avatar ? <Image source={{ uri: c.avatar }} className="w-5 h-5 rounded-full" /> : null}
            <Text className={`text-sm font-medium ${active ? 'text-background' : 'text-foreground'}`} numberOfLines={1}>
              {c.name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export default function GroupVideosScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();
  const { id } = useGlobalSearchParams<{ id: string }>();
  const { data: group } = useGroup(id);
  const [channelKey, setChannelKey] = useState<string | undefined>();
  const { videos, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage, isRefetching } =
    useGroupVideos(id, channelKey);
  const sync = useSyncGroupVideos();

  const youtubeChannels = useMemo<ChannelInfo[]>(
    () =>
      (group?.channels ?? [])
        .filter((c: Channel) => !c.contentType || c.contentType === 'youtube')
        .map((c: Channel) => ({
          key: youtubeIdFromChannel(c.channelId || c.id),
          name: c.name,
          avatar: c.thumbnail || c.imageUrl || undefined,
        })),
    [group?.channels]
  );
  const channelByKey = useMemo(() => new Map(youtubeChannels.map((c) => [c.key, c])), [youtubeChannels]);

  const runSync = useCallback(async () => {
    try {
      await sync.mutateAsync(id);
      await refetch();
      notify('success');
    } catch (e) {
      const message = (e as { message?: string })?.message ?? '';
      notify('error');
      if (/google/i.test(message)) {
        Alert.alert('Connect your Google account', 'Sign in with Google to fetch the latest videos from YouTube.');
      } else {
        Alert.alert('Couldn’t refresh videos', 'Check your connection and try again.');
      }
    }
  }, [sync, id, refetch]);

  const openVideo = useCallback((video: Video) => {
    const url = video.url || (video.externalId ? `https://www.youtube.com/watch?v=${video.externalId}` : null);
    if (url) Linking.openURL(url).catch(() => {});
  }, []);

  const shareVideo = useCallback((video: Video) => {
    const url = video.url || (video.externalId ? `https://www.youtube.com/watch?v=${video.externalId}` : '');
    tap();
    Share.share({ message: url ? `${video.title}\n${url}` : video.title, url: url || undefined }).catch(() => {});
  }, []);

  const syncing = sync.isPending;
  const accent = getThemeColor('accent', isDark);

  const header = (
    <View className="px-5">
      <ScreenHeader
        title="Videos"
        size="compact"
        className="pt-4 pb-4"
        right={
          youtubeChannels.length === 0 ? undefined : syncing ? (
            <View className="w-11 h-11 items-center justify-center">
              <ActivityIndicator color={accent} />
            </View>
          ) : (
            <HeaderAction icon="lucide:refresh-cw" accessibilityLabel="Fetch latest videos" onPress={runSync} />
          )
        }
      />
      {youtubeChannels.length > 1 ? (
        <ChannelChips channels={youtubeChannels} selected={channelKey} onSelect={setChannelKey} />
      ) : null}
    </View>
  );

  const empty = () => {
    if (isLoading) return <LoadingState variant="skeleton" rows={3} label="Loading videos" />;
    if (isError) return <ErrorState onRetry={() => refetch()} />;
    if (group && youtubeChannels.length === 0) {
      return (
        <EmptyState
          icon="lucide:youtube"
          title="No YouTube channels yet"
          description="Add YouTube channels to this group to see their latest videos here."
          actionLabel="Add Channel"
          onAction={() => router.push(`/groups/${id}/add-channel`)}
        />
      );
    }
    return (
      <EmptyState
        icon="lucide:clapperboard"
        title={channelKey ? 'No videos from this channel' : 'No videos yet'}
        description="Fetch the latest uploads from this group’s YouTube channels."
        actionLabel={syncing ? 'Fetching…' : 'Fetch Videos'}
        onAction={syncing ? undefined : runSync}
      />
    );
  };

  return (
    <View className="flex-1 bg-background">
      <FlashList
        data={videos}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={header}
        ListEmptyComponent={<View className="px-5 pt-8">{empty()}</View>}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View className="px-5">
            <VideoCard
              video={item}
              channel={channelByKey.get(youtubeIdFromChannel(item.channelId))}
              onPress={() => openVideo(item)}
              onLongPress={() => shareVideo(item)}
            />
          </View>
        )}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        onEndReachedThreshold={0.4}
        ListFooterComponent={isFetchingNextPage ? <ActivityIndicator className="py-4" color={accent} /> : null}
        refreshControl={
          <RefreshControl
            refreshing={syncing || (isRefetching && !isFetchingNextPage)}
            onRefresh={runSync}
            tintColor={accent}
            progressViewOffset={insets.top}
          />
        }
      />
    </View>
  );
}
