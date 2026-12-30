import { useEffect, useMemo, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { channelsApi } from '@/api/endpoints/channels';
import { animesApi } from '@/api/endpoints/animes';
import { websitesApi } from '@/api/endpoints/websites';
import type { Channel, PaginatedResponse } from '@/types';

export type SourceKind = 'youtube' | 'anime' | 'website';

const fetchers: Record<SourceKind, (params: { page: number; limit: number; search?: string }) => Promise<PaginatedResponse<any>>> = {
  youtube: (p) => channelsApi.list(p),
  anime: (p) => animesApi.list(p),
  website: (p) => websitesApi.list(p),
};

export function useDebounced<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function useSourceList(kind: SourceKind, search: string, enabled: boolean) {
  const term = search.trim();
  const query = useInfiniteQuery<PaginatedResponse<Channel>>({
    queryKey: ['add-sources', kind, term],
    queryFn: ({ pageParam }) =>
      fetchers[kind]({ page: pageParam as number, limit: 30, ...(term ? { search: term } : {}) }),
    getNextPageParam: (last) =>
      last?.pagination && last.pagination.page < last.pagination.totalPages ? last.pagination.page + 1 : undefined,
    initialPageParam: 1,
    enabled,
    staleTime: 60_000,
    placeholderData: (prev, prevQuery) => (prevQuery?.queryKey[1] === kind ? prev : undefined),
  });

  const items = useMemo(() => {
    const seen = new Set<string>();
    const out: Channel[] = [];
    for (const page of query.data?.pages ?? []) {
      for (const item of page?.data ?? []) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        out.push(item);
      }
    }
    return out;
  }, [query.data]);

  return {
    items,
    isLoading: query.isLoading,
    isError: query.isError,
    isSearching: query.isFetching && query.isPlaceholderData,
    isFetchingNextPage: query.isFetchingNextPage,
    loadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage();
    },
    refetch: query.refetch,
  };
}
