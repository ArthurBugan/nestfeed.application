import { View, Text, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/stores';
import { Avatar } from 'heroui-native';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ListGroup, ListRow } from '@/components/ui/ListRow';
import { PressableScale } from '@/components/ui/PressableScale';
import { useCurrentUser } from '@/hooks';

const menuItems = [
  { label: 'Websites', path: '/websites', icon: 'lucide:globe' },
  { label: 'Share Links', path: '/share-links', icon: 'lucide:link-2' },
  { label: 'Groupshelf', path: '/groupshelf', icon: 'lucide:library' },
  { label: 'Blog', path: '/blog', icon: 'lucide:newspaper' },
  { label: 'Settings', path: '/settings', icon: 'lucide:settings' },
];

const initialsFor = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

export default function MoreScreen() {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);
  const { data: user } = useCurrentUser();
  const displayName = user?.name?.trim() || user?.email || 'Your account';
  const detail = user?.name?.trim() ? user?.email : 'Add your name';

  const handleLogout = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <Screen scroll edges={['top', 'bottom']}>
      <View className="pt-4 pb-6">
        <ScreenHeader title="More" leading="none" />
      </View>

      <PressableScale
        onPress={() => router.push('/settings/account')}
        className="mb-6 flex-row items-center gap-4 p-4 bg-surface border border-border rounded-card"
        accessible
        accessibilityRole="button"
        accessibilityLabel={`Account: ${displayName}. Opens account settings.`}
      >
        <Avatar size="lg" alt={displayName}>
          <Avatar.Fallback>{initialsFor(user?.name?.trim() || user?.email || 'U')}</Avatar.Fallback>
        </Avatar>
        <View className="flex-1 min-w-0">
          <Text numberOfLines={1} className="text-base font-semibold text-foreground">
            {displayName}
          </Text>
          {detail ? (
            <Text numberOfLines={1} className="text-sm text-muted">
              {detail}
            </Text>
          ) : null}
        </View>
      </PressableScale>

      <ListGroup className="mb-6">
        {menuItems.map((item) => (
          <ListRow
            key={item.path}
            icon={item.icon}
            title={item.label}
            onPress={() => router.push(item.path)}
          />
        ))}
      </ListGroup>

      <ListGroup className="pb-8">
        <ListRow
          icon="lucide:log-out"
          title="Sign Out"
          destructive
          chevron={false}
          onPress={handleLogout}
        />
      </ListGroup>
    </Screen>
  );
}
