import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { IconifyIcon } from '@/components/IconifyIcon';
import { useFormPickStore } from '@/stores';
import { tap } from '@/theme/haptics';

interface Category {
  key: string;
  icons: string[];
}

const CELL = 52;

function normalize(icon: string) {
  return icon.includes(':') ? icon : `twemoji:${icon}`;
}

export default function ChooseIconScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { current = '' } = useLocalSearchParams<{ current?: string }>();
  const pick = useFormPickStore((s) => s.pick);
  const [categories, setCategories] = useState<Category[]>([]);
  const [active, setActive] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    fetch('https://api.iconify.design/collection?prefix=twemoji&chars=true&aliases=true')
      .then((r) => r.json())
      .then((resp) => {
        if (!alive) return;
        const cats = Object.keys(resp.categories ?? {}).map((key) => ({ key, icons: resp.categories[key] }));
        setCategories(cats);
        setActive(cats[0]?.key ?? '');
      })
      .catch(() => {})
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
      clearTimeout(timer.current);
    };
  }, []);

  const search = useCallback((text: string) => {
    setQuery(text);
    clearTimeout(timer.current);
    if (!text.trim()) {
      setResults([]);
      return;
    }
    timer.current = setTimeout(() => {
      fetch(`https://api.iconify.design/search?query=${encodeURIComponent(text)}&limit=200`)
        .then((r) => r.json())
        .then((resp) => setResults(resp?.icons ?? []))
        .catch(() => setResults([]));
    }, 350);
  }, []);

  const icons = useMemo(
    () => (query.trim() ? results : categories.find((c) => c.key === active)?.icons ?? []).map(normalize),
    [query, results, categories, active]
  );

  const columns = Math.max(5, Math.floor((width - 32) / CELL));

  const choose = useCallback(
    (icon: string) => {
      tap();
      pick('icon', icon);
      router.back();
    },
    [pick, router]
  );

  const header = query.trim() ? (
    <Text className="text-sm text-muted px-4 pb-2">
      {results.length} {results.length === 1 ? 'result' : 'results'}
    </Text>
  ) : (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="px-4 gap-2 pb-3"
    >
      {categories.map((c) => {
        const selected = c.key === active;
        return (
          <Pressable
            key={c.key}
            onPress={() => setActive(c.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            className={`px-3.5 py-2 rounded-full ${selected ? 'bg-accent' : 'bg-default'}`}
          >
            <Text className={`text-sm font-medium ${selected ? 'text-accent-foreground' : 'text-foreground'}`}>
              {c.key}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );

  return (
    <>
      <Stack.Screen options={{ title: 'Choose Icon' }} />
      <Stack.SearchBar
        placeholder="Search icons"
        autoCapitalize="none"
        hideWhenScrolling={false}
        onChangeText={(e) => search(e.nativeEvent.text)}
        onCancelButtonPress={() => search('')}
      />
      <Stack.Toolbar placement="left">
        <Stack.Toolbar.Button onPress={() => router.back()}>Cancel</Stack.Toolbar.Button>
      </Stack.Toolbar>
      <FlatList
        key={columns}
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        data={icons}
        numColumns={columns}
        keyExtractor={(item) => item}
        ListHeaderComponent={header}
        columnWrapperClassName="px-4"
        ListEmptyComponent={
          <Text className="text-muted text-center py-16">
            {loading ? 'Loading icons…' : query.trim() ? 'No icons found' : 'Icons are unavailable right now'}
          </Text>
        }
        renderItem={({ item }) => {
          const selected = item === current;
          return (
            <Pressable
              onPress={() => choose(item)}
              accessibilityRole="button"
              accessibilityLabel={item.split(':')[1]?.replace(/-/g, ' ') ?? item}
              accessibilityState={{ selected }}
              style={{ width: (width - 32) / columns, height: CELL }}
              className="items-center justify-center"
            >
              <View
                className={`w-12 h-12 rounded-xl items-center justify-center ${selected ? 'bg-accent-soft border-2 border-accent' : ''}`}
              >
                <IconifyIcon name={item} size={30} />
              </View>
            </Pressable>
          );
        }}
      />
    </>
  );
}
