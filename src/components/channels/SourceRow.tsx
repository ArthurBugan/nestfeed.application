import { memo } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { IconifyIcon } from '@/components/IconifyIcon';
import type { Channel } from '@/types';
import type { SourceKind } from './useSourceList';

const fallbackIcon: Record<SourceKind, string> = {
  youtube: 'lucide:tv',
  anime: 'lucide:film',
  website: 'lucide:globe',
};

function hostOf(url?: string) {
  if (!url) return '';
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0];
}

export function subtitleFor(kind: SourceKind, item: Channel, groupId?: string) {
  if (kind === 'anime') return item.groupName && item.groupName !== item.name ? item.groupName : '';
  if (kind === 'website') return hostOf(item.url);
  const parts: string[] = [];
  if (item.subscriberCount) {
    const n = item.subscriberCount;
    parts.push(`${n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : n} subscribers`);
  }
  if (item.groupName && item.groupId !== groupId) parts.push(`In ${item.groupName}`);
  return parts.join(' · ');
}

interface SourceRowProps {
  item: Channel;
  kind: SourceKind;
  selected: boolean;
  groupId?: string;
  onToggle: (item: Channel, kind: SourceKind) => void;
}

export const SourceRow = memo(function SourceRow({ item, kind, selected, groupId, onToggle }: SourceRowProps) {
  const uri = item.thumbnail || item.imageUrl;
  const round = kind === 'youtube';
  const subtitle = subtitleFor(kind, item, groupId);
  return (
    <Pressable
      onPress={() => onToggle(item, kind)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={item.name}
      className="flex-row items-center gap-3 px-5 py-2.5 bg-background active:bg-default"
    >
      {uri ? (
        <Image
          key={uri}
          source={{ uri }}
          className={`w-11 h-11 bg-default ${round ? 'rounded-full' : 'rounded-lg'}`}
          fadeDuration={0}
        />
      ) : (
        <View className={`w-11 h-11 items-center justify-center bg-default ${round ? 'rounded-full' : 'rounded-lg'}`}>
          <IconifyIcon name={fallbackIcon[kind]} size={20} className="text-muted" />
        </View>
      )}
      <View className="flex-1 min-w-0">
        <Text className="text-base text-foreground" numberOfLines={1}>
          {item.name}
        </Text>
        {subtitle ? (
          <Text className="text-xs text-muted mt-0.5" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View
        className={`w-6 h-6 rounded-full items-center justify-center ${
          selected ? 'bg-accent' : 'border-2 border-border'
        }`}
      >
        {selected ? <IconifyIcon name="lucide:check" size={14} className="text-accent-foreground" /> : null}
      </View>
    </Pressable>
  );
});
