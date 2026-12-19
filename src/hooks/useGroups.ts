import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { groupsApi, type CreateGroupRequest, type UpdateGroupRequest, type GroupDisplayOrder } from '@/api/endpoints/groups';

export const useGroups = (params?: { page?: number; limit?: number; search?: string }) => {
  return useQuery({
    queryKey: ['groups', params],
    queryFn: () => groupsApi.list(params),
  });
};

export const useGroup = (id: string) => {
  return useQuery({
    queryKey: ['group', id],
    queryFn: () => groupsApi.get(id),
    enabled: !!id,
  });
};

export const useCreateGroup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateGroupRequest) => groupsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
};

export const useUpdateGroup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateGroupRequest }) =>
      groupsApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['group', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
};

export const useDeleteGroup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => groupsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
};

export const useGroupVideos = (id: string, channelId?: string) => {
  const query = useInfiniteQuery({
    queryKey: ['group-videos', id, channelId ?? 'all'],
    queryFn: ({ pageParam }) => groupsApi.videos(id, { page: pageParam, limit: 20, channelId }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last?.pagination && last.pagination.page < last.pagination.totalPages ? last.pagination.page + 1 : undefined,
    enabled: !!id,
  });
  return {
    ...query,
    videos: query.data?.pages.flatMap((p) => p?.data ?? []) ?? [],
    total: query.data?.pages[0]?.pagination?.total ?? 0,
  };
};

export const useSyncGroupVideos = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => groupsApi.syncVideos(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['group-videos', id] });
    },
  });
};

export const useBulkUpdateGroupOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (groups: GroupDisplayOrder[]) => groupsApi.bulkUpdateDisplayOrder(groups),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
};

export const useGroupSubgroups = (groupId: string) => {
  return useQuery({
    queryKey: ['groupSubgroups', groupId],
    queryFn: () => groupsApi.getSubgroups(groupId),
    enabled: !!groupId,
  });
};