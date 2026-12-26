import { renderHook, act, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { groupsApi } from '@/api/endpoints/groups';
import { useGroupsInfinite } from '@/hooks/useGroupsInfinite';

jest.mock('@/api/endpoints/groups', () => ({
  groupsApi: {
    list: jest.fn(),
  },
}));

const list = groupsApi.list as jest.Mock;

const page = (ids: string[], pageNumber: number, totalPages: number) => ({
  data: ids.map((id) => ({ id, name: `Group ${id}`, createdAt: '', updatedAt: '' })),
  pagination: { total: ids.length * totalPages, page: pageNumber, limit: 2, totalPages },
});

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useGroupsInfinite paging and search', () => {
  beforeEach(() => {
    list.mockReset();
  });

  it('requests the next page number when loading more', async () => {
    list.mockImplementation(({ page: p }: { page: number }) =>
      Promise.resolve(p === 1 ? page(['1', '2'], 1, 2) : page(['3', '4'], 2, 2))
    );

    const { result } = renderHook(() => useGroupsInfinite({ limit: 2 }), {
      wrapper: createWrapper(),
    });

    act(() => result.current.setIsActive(true));
    await waitFor(() => expect(result.current.groups).toHaveLength(2));
    expect(result.current.hasNextPage).toBe(true);

    await act(async () => {
      await result.current.loadMore();
    });

    expect(list).toHaveBeenLastCalledWith({ page: 2, limit: 2, search: '' });
    await waitFor(() =>
      expect(result.current.groups.map((g) => g.id)).toEqual(['1', '2', '3', '4'])
    );
    expect(result.current.hasNextPage).toBe(false);
  });

  it('keeps showing the previous results while a new search loads', async () => {
    let resolveSearch: (value: unknown) => void = () => {};
    list.mockImplementation(({ search }: { search: string }) =>
      search
        ? new Promise((resolve) => {
            resolveSearch = resolve;
          })
        : Promise.resolve(page(['1', '2'], 1, 1))
    );

    const { result } = renderHook(() => useGroupsInfinite({ limit: 2 }), {
      wrapper: createWrapper(),
    });

    act(() => result.current.setIsActive(true));
    await waitFor(() => expect(result.current.groups).toHaveLength(2));

    act(() => result.current.setSearch('Eng'));

    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith({ page: 1, limit: 2, search: 'Eng' })
    );
    expect(result.current.isLoading).toBe(false);
    expect(result.current.groups).toHaveLength(2);

    await act(async () => {
      resolveSearch(page(['9'], 1, 1));
    });

    await waitFor(() => expect(result.current.groups.map((g) => g.id)).toEqual(['9']));
  });
});
